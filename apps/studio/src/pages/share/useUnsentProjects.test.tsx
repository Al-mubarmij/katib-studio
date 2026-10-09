import 'fake-indexeddb/auto'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { ClientSnapshot } from '@katib/core/sharedProject'
import { createBrowserSharedCopies } from '@/shared/persistence/sharedCopiesStore'
import type { UnsyncedProject } from './OfflineChangesWindow'
import { useUnsentProjects } from './useUnsentProjects'

/**
 * Sign out's "Show changes" lists the projects with work not yet on the server, read live from
 * this device's copies (`useUnsentProjects`): a project whose work reaches the server, written
 * by this tab or another, leaves the list while it shows. Two tabs are two copies stores over the
 * same IndexedDB, each with its own feed.
 */

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

function snapshot(unsent: boolean): ClientSnapshot {
  return {
    clientId: 'me:1',
    lastRef: 0,
    lastSeq: 3,
    role: 'editor',
    records: { collections: { project: { p1: { title: 'Episode 12' } } } },
    outbox: [],
    documents: [{ id: 'd1', version: 3, doc: { type: 'doc', content: [] }, steps: unsent ? [{ stepType: 'replace', from: 0, to: 0 }] : [] }],
  } as unknown as ClientSnapshot
}

let root: Root | null = null
let container: HTMLElement | null = null
let rows: readonly UnsyncedProject[] = []

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
})

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

async function until(done: () => boolean, what: string) {
  const deadline = Date.now() + 10_000
  while (!done() && Date.now() < deadline) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10))
    })
  }
  if (!done()) throw new Error(`never happened: ${what}`)
}

describe.skipIf(typeof BroadcastChannel === 'undefined')('the projects with work not yet on the server, read live', () => {
  it('lists what waits, and a project leaves the list once its work is on the server, whichever tab wrote it', async () => {
    const here = createBrowserSharedCopies()
    const there = createBrowserSharedCopies()
    await here.update('me', 'srv-unsent-1', { snapshot: snapshot(true) }, true)
    await here.update('me', 'srv-unsent-2', { snapshot: snapshot(true) }, true)
    function Probe() {
      rows = useUnsentProjects(here, 'me', true)
      return null
    }
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    act(() => root?.render(<Probe />))
    await until(() => rows.length === 2, 'both projects listed')
    expect(rows.map((row) => row.name)).toEqual(['Episode 12', 'Episode 12'])

    // Sent from this tab.
    await here.update('me', 'srv-unsent-1', { snapshot: snapshot(false) }, false)
    await until(() => rows.map((row) => row.id).join() === 'srv-unsent-2', 'the first one gone from the list')
    // Sent from another tab.
    await there.update('me', 'srv-unsent-2', { snapshot: snapshot(false) }, false)
    await until(() => rows.length === 0, 'the list empty')
  }, 30_000)
})
