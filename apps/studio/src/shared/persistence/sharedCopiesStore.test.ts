import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import type { ClientSnapshot } from '@katib/core/sharedProject'
import { createBrowserSharedCopies, createMemorySharedCopies, type SharedCopies, type SharedCopyListing } from './sharedCopiesStore'
import { storeChanges } from './storeChanges'

/**
 * Each device's copy of a shared project (S-12): one row per person and project, kept apart
 * from the writer's own library; the person last signed in here, for a studio opened with no
 * connection. The IndexedDB store and the memory one are held to the same behaviour.
 */

const LISTING: SharedCopyListing = {
  id: 'srv-1',
  name: 'Episode 12',
  role: 'editor',
  ownerId: 'sam',
  ownerName: 'Sam',
  updatedAt: 1,
  sharedAt: 1,
  trashedAt: null,
  members: 2,
}

function snapshot(unsent: boolean): ClientSnapshot {
  return {
    clientId: 'me:1',
    lastRef: 0,
    lastSeq: 3,
    role: 'editor',
    records: { collections: {} },
    outbox: [],
    documents: [{ id: 'd1', version: 3, doc: { type: 'doc', content: [] }, steps: unsent ? [{ stepType: 'replace', from: 0, to: 0 }] : [] }],
  } as unknown as ClientSnapshot
}

describe.skipIf(typeof BroadcastChannel === 'undefined')("the device copies, in this browser's other tabs", () => {
  it('tells a tab watching of a change another tab wrote, and a tab nothing of its own twice (ACCT-3)', async () => {
    const here = createBrowserSharedCopies()
    const there = createBrowserSharedCopies()
    const heardHere: string[] = []
    const heardThere: string[] = []
    const stopHere = here.watch((change) => heardHere.push(change.sharedId ?? 'all'))
    const stopThere = there.watch((change) => heardThere.push(change.sharedId ?? 'all'))
    await here.update('me', 'srv-tabs', { personName: 'Mona' }, true)
    for (let wait = 0; wait < 100 && heardThere.length === 0; wait += 1) await new Promise((resolve) => setTimeout(resolve, 5))
    expect(heardThere).toEqual(['srv-tabs'])
    expect(heardHere).toEqual(['srv-tabs'])
    expect((await there.get('me', 'srv-tabs'))?.personName).toBe('Mona')
    stopHere()
    stopThere()
    await here.remove('me', 'srv-tabs')
  })
})

const stores: [string, () => SharedCopies][] = [
  // This tab's feed only: a store made by an earlier test still tells the channel after that
  // test ends, and a late message would read here as another tab's change. Across tabs is the
  // test above's.
  ['in IndexedDB', () => createBrowserSharedCopies(storeChanges(false))],
  ['in memory', createMemorySharedCopies],
]

describe.each(stores)('the device copies, %s', (_, make) => {
  let copies: SharedCopies

  beforeEach(async () => {
    copies = make()
    for (const person of ['me', 'you']) await copies.removeAll(person)
    for (const person of ['me', 'you']) await copies.forgetPerson(person)
  })

  it('makes a copy only when asked to, and keeps what a change leaves out', async () => {
    await copies.update('me', 'srv-1', { listing: LISTING }, false)
    expect(await copies.get('me', 'srv-1')).toBeUndefined()
    await copies.update('me', 'srv-1', { listing: LISTING, personName: 'Mona' }, true)
    await copies.update('me', 'srv-1', { snapshot: snapshot(false) }, false)
    const copy = (await copies.get('me', 'srv-1'))!
    expect(copy.listing).toEqual(LISTING)
    expect(copy.personName).toBe('Mona')
    expect(copy.snapshot!.lastSeq).toBe(3)
  })

  it("keeps each person's copies apart", async () => {
    await copies.update('me', 'srv-1', { listing: LISTING }, true)
    await copies.update('you', 'srv-1', { listing: { ...LISTING, role: 'viewer' } }, true)
    await copies.update('you', 'srv-2', {}, true)
    expect((await copies.list('me')).map((copy) => copy.sharedId)).toEqual(['srv-1'])
    expect((await copies.list('you')).map((copy) => copy.sharedId).sort()).toEqual(['srv-1', 'srv-2'])
    await copies.removeAll('you')
    expect(await copies.list('you')).toEqual([])
    expect(await copies.get('me', 'srv-1')).toBeDefined()
    await copies.remove('me', 'srv-1')
    expect(await copies.list('me')).toEqual([])
  })

  it('at sign-out, keeps only the copies still holding work not yet on the server', async () => {
    await copies.update('me', 'srv-1', { snapshot: snapshot(false) }, true)
    await copies.update('me', 'srv-2', { snapshot: snapshot(true) }, true)
    await copies.update('me', 'srv-3', { listing: LISTING }, true)
    await copies.update('you', 'srv-4', { snapshot: snapshot(false) }, true)
    await copies.removeSettled('me')
    expect((await copies.list('me')).map((copy) => copy.sharedId)).toEqual(['srv-2'])
    expect(await copies.get('you', 'srv-4')).toBeDefined()
  })

  it('tells whoever watches of each change once it is written, and of nothing that writes none (ACCT-3)', async () => {
    const told: string[] = []
    const stop = copies.watch((change) => {
      told.push(`${change.userId} ${change.sharedId ?? 'all'}`)
    })
    await copies.update('me', 'srv-1', { listing: LISTING }, false)
    expect(told).toEqual([])
    // What a watcher reads when it is told is what was written.
    const read: (string | undefined)[] = []
    const reading = copies.watch((change) => {
      if (change.sharedId !== null) void copies.get(change.userId, change.sharedId).then((copy) => read.push(copy?.personName))
    })
    await copies.update('me', 'srv-1', { personName: 'Mona' }, true)
    await copies.update('you', 'srv-2', { snapshot: snapshot(false) }, true)
    await copies.remove('me', 'srv-1')
    await copies.removeSettled('you')
    await copies.removeAll('me')
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(told).toEqual(['me srv-1', 'you srv-2', 'me srv-1', 'you all', 'me all'])
    expect(read.slice(0, 2)).toEqual(['Mona', ''])
    reading()
    stop()
    await copies.update('me', 'srv-3', {}, true)
    expect(told).toHaveLength(5)
  })

  it('fences a copy where access ended: no write makes it again until the project is theirs again (S-8)', async () => {
    await copies.update('me', 'srv-1', { listing: LISTING, snapshot: snapshot(false) }, true)
    const told: string[] = []
    const stop = copies.watch((change) => told.push(change.sharedId ?? 'all'))
    await copies.end('me', 'srv-1', 1_000)
    expect(told).toEqual(['srv-1'])
    stop()
    // No copy: a fence, read on its own.
    expect(await copies.get('me', 'srv-1')).toBeUndefined()
    expect((await copies.list('me')).map((copy) => copy.sharedId)).toEqual([])
    expect(await copies.endedAt('me', 'srv-1')).toBe(1_000)
    expect(await copies.endedAt('me', 'srv-2')).toBeNull()
    // Refused, whether it would make the copy or change it.
    expect(await copies.update('me', 'srv-1', { snapshot: snapshot(false) }, true)).toBe(false)
    expect(await copies.update('me', 'srv-1', { listing: LISTING }, false)).toBe(false)
    expect(await copies.get('me', 'srv-1')).toBeUndefined()
    expect(await copies.endedAt('me', 'srv-1')).toBe(1_000)
    // Another person's copy of the same project is theirs.
    expect(await copies.update('you', 'srv-1', { listing: LISTING }, true)).toBe(true)
    // Theirs again: the fence goes, and the copy may be written.
    await copies.reopen('me', 'srv-1')
    expect(await copies.endedAt('me', 'srv-1')).toBeNull()
    expect(await copies.update('me', 'srv-1', { snapshot: snapshot(false) }, true)).toBe(true)
    // Reopening a copy that is not fenced leaves it.
    await copies.reopen('me', 'srv-1')
    expect((await copies.get('me', 'srv-1'))?.snapshot).not.toBeNull()
    // Signed out, the fences go with the copies.
    await copies.end('me', 'srv-2', 2_000)
    await copies.removeAll('me')
    expect(await copies.endedAt('me', 'srv-2')).toBeNull()
  })

  it('remembers the person last signed in here, and forgets them', async () => {
    expect(await copies.lastPerson()).toBeNull()
    await copies.rememberPerson({ id: 'me', name: 'Mona', email: 'mona@example.com' })
    await copies.rememberPerson({ id: 'you', name: 'Yusuf', email: 'yusuf@example.com' })
    expect(await copies.lastPerson()).toEqual({ id: 'you', name: 'Yusuf', email: 'yusuf@example.com' })
    await copies.rememberPerson({ id: 'me', name: 'Mona K.', email: 'mona@example.com' })
    expect(await copies.lastPerson()).toEqual({ id: 'me', name: 'Mona K.', email: 'mona@example.com' })
    await copies.forgetPerson('me')
    expect((await copies.lastPerson())?.id).toBe('you')
    await copies.forgetPerson('you')
    expect(await copies.lastPerson()).toBeNull()
  })
})
