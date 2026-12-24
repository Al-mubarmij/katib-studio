/**
 * The one feed every store tells its changes through (`storeChanges.ts`): this tab hears after
 * the write's own task, another tab over the channel, never its own twice; and the door tells
 * every write to a store the studio shows, and nothing for a write that failed.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Project, StudioDocument } from '@katib/core'
import { oneAtATime, storeChanges, STORE_CHANGES_CHANNEL, type StoreChange } from './storeChanges'
import { createMemoryStorage } from './studioStorage'

const AT = '2026-09-28T10:00:00.000Z'
const stops: (() => void)[] = []

afterEach(() => {
  for (const stop of stops.splice(0)) stop()
})

async function settle(ms = 30) {
  await new Promise((resolve) => setTimeout(resolve, ms))
}

function heard(feed: ReturnType<typeof storeChanges>): { change: StoreChange; elsewhere: boolean }[] {
  const out: { change: StoreChange; elsewhere: boolean }[] = []
  stops.push(feed.watch((change, elsewhere) => out.push({ change, elsewhere })))
  return out
}

describe('the one feed of the stores’ changes', () => {
  it('tells this tab after the task that wrote, never inside it', async () => {
    const feed = storeChanges(false)
    const told = heard(feed)
    feed.tell({ store: 'documents', id: 'd1' })
    expect(told).toEqual([])
    await Promise.resolve()
    expect(told).toEqual([{ change: { store: 'documents', id: 'd1' }, elsewhere: false }])
  })

  it('tells the other tabs over the channel, and a tab hears its own change once', async () => {
    const here = storeChanges(true)
    const there = storeChanges(true)
    const toldHere = heard(here)
    const toldThere = heard(there)
    here.tell({ store: 'trash' })
    here.tell({ store: 'sharedCopies', userId: 'ana', sharedId: null })
    // The channel is as quick as the machine is free; the last word there is the end of both.
    await vi.waitFor(() => expect(toldThere).toHaveLength(2))
    await settle()
    expect(toldHere).toEqual([
      { change: { store: 'trash' }, elsewhere: false },
      { change: { store: 'sharedCopies', userId: 'ana', sharedId: null }, elsewhere: false },
    ])
    expect(toldThere).toEqual([
      { change: { store: 'trash' }, elsewhere: true },
      { change: { store: 'sharedCopies', userId: 'ana', sharedId: null }, elsewhere: true },
    ])
  })

  it('reads nothing a tab did not send as a change, and stops hearing once no one watches', async () => {
    const there = storeChanges(true)
    const stop = there.watch(() => {})
    const told = heard(there)
    const stranger = new BroadcastChannel(STORE_CHANGES_CHANNEL)
    stranger.postMessage({ store: 'everything' })
    stranger.postMessage({ store: 'sharedCopies', userId: 3 })
    stranger.postMessage('documents')
    stranger.postMessage({ store: 'versions', id: 'd1', tab: 'another' })
    await settle()
    expect(told).toEqual([{ change: { store: 'versions', id: 'd1' }, elsewhere: true }])
    stop()
    stops.splice(0).forEach((each) => each())
    stranger.postMessage({ store: 'trash' })
    await settle()
    stranger.close()
    expect(told).toHaveLength(1)
  })

  it('reads one at a time: a burst of changes reads at most twice, the later read last', async () => {
    const reads: number[] = []
    let open = 0
    let most = 0
    let count = 0
    const again = oneAtATime(async () => {
      open += 1
      most = Math.max(most, open)
      const mine = (count += 1)
      await settle(5)
      reads.push(mine)
      open -= 1
    })
    again()
    again()
    again()
    again()
    await settle(60)
    expect(most).toBe(1)
    expect(reads).toEqual([1, 2])
  })
})

describe('the door tells every write to a store the studio shows', () => {
  const doc: StudioDocument = { id: 'd1', title: 'Script', formatId: 'format.long-video', status: 'draft', sections: [], projectId: 'p1', createdAt: AT, updatedAt: AT }
  const project: Project = { id: 'p1', title: 'Episode 12', createdAt: AT, updatedAt: AT, documentIds: ['d1'], sharedMaterials: [] }

  it('names the store and the item of each write, once it is done', async () => {
    const door = createMemoryStorage()
    const told: StoreChange[] = []
    stops.push(door.changes.watch((change) => told.push(change)))
    await door.documents.save(doc)
    await door.projects.save(project)
    door.takes.writeTakes('d1', { anchors: [], takes: [] })
    door.cuts.appendCut({ id: 'c1', docId: 'd1', sectionId: 's1', text: 'cut', cutAt: AT } as never)
    door.versions.appendVersion({ id: 'v1', docId: 'd1', savedAt: AT, snapshot: doc } as never)
    door.savedLines.writeSavedLines([])
    door.preferences.write(door.preferences.read())
    door.backupFolder.recordBackupSuccess('p1', AT, 'automatic')
    await door.trash.moveToTrash(doc, door.documents, AT)
    door.trash.eraseTrashPermanently('d1')
    await door.projects.delete('p1')
    await door.sharedCopies.update('ana', 'srv-1', { listing: null }, true)
    await settle()
    expect(told).toEqual([
      { store: 'documents', id: 'd1' },
      { store: 'projects', id: 'p1' },
      { store: 'takes', id: 'd1' },
      { store: 'cuts' },
      { store: 'versions' },
      { store: 'savedLines' },
      { store: 'preferences' },
      { store: 'backupFolder' },
      // The Trash move deletes the document through the door it was handed, then is done.
      { store: 'documents', id: 'd1' },
      { store: 'trash' },
      { store: 'trash' },
      { store: 'projects', id: 'p1' },
      { store: 'sharedCopies', userId: 'ana', sharedId: 'srv-1' },
    ])
  })

  it('tells nothing for a write that failed', async () => {
    const door = createMemoryStorage()
    const told: StoreChange[] = []
    stops.push(door.changes.watch((change) => told.push(change)))
    const refusing = { ...door.documents, delete: () => Promise.reject(new Error('blocked')) }
    await expect(door.trash.moveToTrash(doc, refusing, AT)).rejects.toThrow('blocked')
    await settle()
    expect(told).toEqual([])
  })
})
