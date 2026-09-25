/**
 * The protocol on the routes that carry a document (G-1; ADR 0240 §1, D-1): sharing a project
 * and opening one version of a document say the protocol this studio speaks, and the other
 * routes say nothing; a 426 (this studio is older than the server serves) has the studio ask
 * for the new app at once, with the words it already had for a failure. `fetch` is stubbed.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SHARED_PROJECT_PROTOCOL } from '@katib/core/sharedProject'
import { createSharedProject, fetchVersion, fetchVersions, SERVER_URL } from './sharingClient'

const checkForAppUpdate = vi.hoisted(() => vi.fn())
vi.mock('@/shared/pwa/registerStudioSw', () => ({ checkForAppUpdate }))

const calls: string[] = []

function answer(status: number, body: unknown): void {
  vi.stubGlobal(
    'fetch',
    vi.fn((input: string) => {
      calls.push(input)
      return Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }))
    }),
  )
}

beforeEach(() => {
  calls.length = 0
  checkForAppUpdate.mockClear()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('the routes that carry a document say the protocol (G-1)', () => {
  it('sharing a project and opening one version say it; listing the versions does not', async () => {
    answer(201, { id: 'srv-1' })
    expect(await createSharedProject({ name: 'Episode 12', documents: [], collections: {} })).toEqual({ ok: true, value: 'srv-1' })
    answer(200, { versions: [], named: null, next: null, people: [] })
    await fetchVersion('srv-1', 'd1', 7)
    await fetchVersions('srv-1', 'd1', 7)
    expect(calls).toEqual([
      `${SERVER_URL}/api/projects?protocol=${SHARED_PROJECT_PROTOCOL}`,
      `${SERVER_URL}/api/projects/srv-1/documents/d1/versions/7?protocol=${SHARED_PROJECT_PROTOCOL}`,
      `${SERVER_URL}/api/projects/srv-1/documents/d1/versions?before=7`,
    ])
    expect(checkForAppUpdate).not.toHaveBeenCalled()
  })

  it('asks for the new app when the server says this studio is too old, and says what it always said', async () => {
    answer(426, { error: 'update-required' })
    expect(await createSharedProject({ name: 'Episode 12', documents: [], collections: {} })).toEqual({ ok: false, message: 'The project could not be shared. Try again.' })
    expect(await fetchVersion('srv-1', 'd1', 7)).toBeNull()
    expect(checkForAppUpdate).toHaveBeenCalledTimes(2)
    // A server behind this studio is not this studio's to fix.
    answer(503, { error: 'server-behind' })
    expect(await fetchVersion('srv-1', 'd1', 7)).toBeNull()
    expect(checkForAppUpdate).toHaveBeenCalledTimes(2)
  })
})
