import 'fake-indexeddb/auto'
import { forceCloseDatabase } from 'fake-indexeddb'
import { deleteDB, openDB, unwrap, type DBSchema, type IDBPDatabase } from 'idb'
import { describe, expect, it } from 'vitest'
import { isBlockedByAnotherTab, isNewerDatabase, isStorageRefused, keepConnection } from './keptConnection'

/**
 * The kept connection (roadmap row L13; `research/a-failed-or-dropped-indexeddb-connection.md`),
 * one class of loss per check: an open that fails, a connection the browser ends, a connection
 * closed under the studio, another tab's upgrade, another tab that will not close, and work
 * that fails because the database behind the connection is gone.
 */
interface Notes extends DBSchema {
  notes: { key: string; value: { id: string; text: string } }
}

let made = 0
/** A database of this check's own, so no check meets another's connections. */
function fresh(version = 1) {
  const name = `kept-connection-${(made += 1)}`
  const kept = keepConnection<Notes>(name, version, (db) => {
    if (!db.objectStoreNames.contains('notes')) db.createObjectStore('notes', { keyPath: 'id' })
  })
  return { name, kept }
}

const tick = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('an open that fails', () => {
  it('is not kept: the next call opens again', async () => {
    const { name, kept } = fresh(1)
    // The database stands one version up, as after a newer studio opened it.
    const newer = await openDB(name, 2, { upgrade: (db) => void db.createObjectStore('notes', { keyPath: 'id' }) })
    newer.close()
    const failed = await kept.open().then(
      () => null,
      (error: unknown) => error,
    )
    expect(isNewerDatabase(failed)).toBe(true)

    // The cause goes; nothing is reloaded; the same holder opens.
    await deleteDB(name)
    const db = await kept.open()
    expect([...db.objectStoreNames]).toEqual(['notes'])
  })

  it('names a database newer than this tab as that, and nothing else as that', () => {
    expect(isNewerDatabase(new DOMException('older', 'VersionError'))).toBe(true)
    expect(isNewerDatabase(new DOMException('lost', 'UnknownError'))).toBe(false)
    expect(isStorageRefused(new DOMException('The operation is insecure.', 'SecurityError'))).toBe(true)
    expect(isStorageRefused(new Error('other'))).toBe(false)
  })
})

/** The browser ends a connection itself: fake-indexeddb's own act for it, which sends `close`.
 *  Its types name its own database class; the connection here is that class at run time. */
function endByTheBrowser(db: IDBPDatabase<Notes>): void {
  forceCloseDatabase(unwrap(db) as unknown as Parameters<typeof forceCloseDatabase>[0])
}

describe('a connection the browser ends', () => {
  it('is forgotten on its close event: the next call opens a new one', async () => {
    const { kept } = fresh()
    const first = await kept.open()
    await kept.run((db) => db.put('notes', { id: 'a', text: 'kept' }))

    endByTheBrowser(first)

    const second = await kept.open()
    expect(second).not.toBe(first)
    expect(await kept.run((db) => db.get('notes', 'a'))).toEqual({ id: 'a', text: 'kept' })
  })

  it('opens again when the connection was closed with no event at all', async () => {
    const { kept } = fresh()
    const first = await kept.open()
    await kept.run((db) => db.put('notes', { id: 'a', text: 'kept' }))

    // Closed under the holder, which hears nothing: the next use finds it closed.
    first.close()

    expect(await kept.run((db) => db.getAll('notes'))).toEqual([{ id: 'a', text: 'kept' }])
    expect(await kept.open()).not.toBe(first)
  })
})

describe('work that fails because the database behind the connection is gone', () => {
  it('runs once more, on a new connection', async () => {
    const { kept } = fresh()
    const seen: unknown[] = []
    const answer = await kept.run((db) => {
      seen.push(db)
      if (seen.length === 1) return Promise.reject(new DOMException('Connection to Indexed Database server lost. Refresh the page to try again', 'UnknownError'))
      return Promise.resolve('read')
    })
    expect(answer).toBe('read')
    expect(seen).toHaveLength(2)
    expect(seen[1]).not.toBe(seen[0])
  })

  it('runs a second time only: a second failure is the caller\'s', async () => {
    const { kept } = fresh()
    let runs = 0
    const failed = await kept
      .run(() => {
        runs += 1
        return Promise.reject(new DOMException('lost', 'UnknownError'))
      })
      .then(
        () => null,
        (error: unknown) => error,
      )
    expect(runs).toBe(2)
    expect(failed).toBeInstanceOf(DOMException)
  })

  it('does not run again for a failure of the work itself', async () => {
    const { kept } = fresh()
    let runs = 0
    await expect(
      kept.run(() => {
        runs += 1
        return Promise.reject(new DOMException('full', 'QuotaExceededError'))
      }),
    ).rejects.toThrow('full')
    expect(runs).toBe(1)
  })
})

describe('another tab running a newer studio', () => {
  it('is not kept waiting: this connection closes when it asks to upgrade', async () => {
    const { name, kept } = fresh(1)
    await kept.run((db) => db.put('notes', { id: 'a', text: 'kept' }))

    let waited = false
    const newer = await openDB(name, 2, { blocked: () => void (waited = true) })
    expect(newer.version).toBe(2)
    expect(waited).toBe(false)
    newer.close()

    // This tab's studio is the older one now, and says so by the error's name.
    const failed = await kept.open().then(
      () => null,
      (error: unknown) => error,
    )
    expect(isNewerDatabase(failed)).toBe(true)
  })
})

describe('another tab running an older studio that will not close', () => {
  it('fails the open with a name of its own, and opens once that tab is gone', async () => {
    const { name, kept } = fresh(2)
    // The older tab: a connection at version 1 that hears no versionchange.
    const older = await openDB(name, 1, { upgrade: (db) => void db.createObjectStore('notes', { keyPath: 'id' }) })

    const failed = await kept.open().then(
      () => null,
      (error: unknown) => error,
    )
    expect(isBlockedByAnotherTab(failed)).toBe(true)

    older.close()
    await tick()
    const db = await kept.open()
    expect(db.version).toBe(2)
    // The open that was kept waiting has not left a connection behind to hold the database.
    const next = await openDB(name, 3, { blocked: () => expect.unreachable('a leftover connection held the database') })
    next.close()
  })
})
