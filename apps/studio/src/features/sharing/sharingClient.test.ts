/**
 * The protocol on the routes that carry a document (G-1; ADR 0240 §1, D-1): sharing a project
 * and opening one version of a document say the protocol this studio speaks, and the other
 * routes say nothing; a 426 (this studio is older than the server serves) has the studio ask
 * for the new app at once, with the words it already had for a failure. `fetch` is stubbed.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SHARED_PROJECT_PROTOCOL } from '@katib/core/sharedProject'
import { addPeople, approveRequest, createSharedProject, fetchVersion, fetchVersions, requestAccess, SERVER_URL, transferOwnership } from './sharingClient'

const checkForAppUpdate = vi.hoisted(() => vi.fn())
vi.mock('@/shared/pwa/registerStudioSw', () => ({ checkForAppUpdate }))

const calls: string[] = []
/** The key a studio mints once for a project it makes on the account (ACCT-3). */
const CREATE_KEY = '0b8f3c2e-5a41-4d7e-9c36-2f1e8a7b6d50'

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
    expect(await createSharedProject({ name: 'Episode 12', documents: [], collections: {}, createKey: CREATE_KEY })).toEqual({ ok: true, value: 'srv-1' })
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
    expect(await createSharedProject({ name: 'Episode 12', documents: [], collections: {}, createKey: CREATE_KEY })).toEqual({ ok: false, message: 'The project could not be shared. Try again.', reason: 'unreachable' })
    expect(await fetchVersion('srv-1', 'd1', 7)).toBeNull()
    expect(checkForAppUpdate).toHaveBeenCalledTimes(2)
    // A server behind this studio is not this studio's to fix.
    answer(503, { error: 'server-behind' })
    expect(await fetchVersion('srv-1', 'd1', 7)).toBeNull()
    expect(checkForAppUpdate).toHaveBeenCalledTimes(2)
  })
})

describe('a limit on use the server reached (G-2; `a-limit-on-use.md`)', () => {
  it('says the record\'s sentence for each limit, and the old sentences for anything else', async () => {
    answer(429, { error: 'sharing-quota' })
    const quota = 'Sorry, you have exceeded your sharing quota. Try again later.'
    expect(await addPeople('srv-1', { emails: ['a@example.com'], role: 'editor', notify: true, note: '' })).toEqual({ ok: false, message: quota })
    expect(await requestAccess('srv-1')).toEqual({ ok: false, message: quota })
    expect(await transferOwnership('srv-1', 'u2')).toEqual({ ok: false, message: quota })
    answer(409, { error: 'project-full' })
    expect(await approveRequest('srv-1', 'u2', 'editor')).toEqual({ ok: false, message: 'You can share a project with up to 20 people.' })
    answer(413, { error: 'storage-full' })
    expect(await createSharedProject({ name: 'Episode 12', documents: [], collections: {}, createKey: CREATE_KEY })).toEqual({ ok: false, message: 'Your projects are over the 1 GB limit.', reason: 'storage-full' })
    answer(413, { error: 'too-large' })
    expect(await createSharedProject({ name: 'Episode 12', documents: [], collections: {}, createKey: CREATE_KEY })).toEqual({ ok: false, message: 'This project is too large to share.', reason: 'too-large' })
    // ACCT-2: a project the server did not answer for is tried again; one it refused is not.
    answer(503, { error: 'server-behind' })
    expect(await createSharedProject({ name: 'Episode 12', documents: [], collections: {}, createKey: CREATE_KEY })).toMatchObject({ ok: false, reason: 'unreachable' })
    answer(400, { error: 'bad-request' })
    expect(await createSharedProject({ name: 'Episode 12', documents: [], collections: {}, createKey: CREATE_KEY })).toMatchObject({ ok: false, reason: 'refused' })
    answer(500, { error: 'not-stored' })
    expect(await requestAccess('srv-1')).toEqual({ ok: false, message: 'The request could not be sent. Try again.' })
  })
})
