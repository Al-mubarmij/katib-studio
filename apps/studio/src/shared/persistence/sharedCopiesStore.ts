/**
 * EACH DEVICE'S COPY OF A SHARED PROJECT (S-12; ADR 0236 §1 point 2 and §4, "Each device's
 * copy"). Once a project is shared it lives on the studio's server, as a Google Doc lives in
 * Drive; this device keeps one copy of it for offline work, never a second project. The copy is
 * one row per person and project in a database of its own, `katib-shared-copies`, kept apart
 * from the writer's own library (`db.ts`) so a copy can never be read as one of the writer's
 * own projects, and so the library's schema version never moves for it:
 *
 *  - `listing`: the project as the person's list on the server last named it (its name, their
 *    role, its owner, when it was shared with them, whether it is in its owner's Trash), so
 *    the library can show the card without the server;
 *  - `snapshot`: everything the project's client held the last time it was open here
 *    (`@katib/core/sharedProject`'s `ClientSnapshot`): the records, each document, and every
 *    change not yet confirmed by the server;
 *  - `personName`: the name the person's account gave, which their changes carry.
 *
 * The rows are keyed by the person's id as well as the project's, so a second account signed
 * in on the same browser never reads, changes or removes another's copies.
 *
 * Reached only through the storage door (`studioStorage.ts`, member `sharedCopies`); the memory
 * door keeps the same rows in a `Map`.
 */
import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { ClientSnapshot } from '@katib/core/sharedProject'
import type { ProjectRole } from '@katib/core/sharedProject/roles'

/** A shared project as the person's list on the server names it (`GET /api/projects`). */
export interface SharedCopyListing {
  id: string
  name: string
  role: ProjectRole
  ownerId: string
  ownerName: string
  /** Milliseconds since the epoch: when it last changed on the server. */
  updatedAt: number
  /** When it was shared with this person. */
  sharedAt: number
  /** When its owner moved it to the Trash, or `null`. */
  trashedAt: number | null
  /** How many people are in it, the owner among them. */
  members: number
}

export interface SharedCopy {
  userId: string
  sharedId: string
  personName: string
  /** `null` until the person's list has been read with the project in it. */
  listing: SharedCopyListing | null
  /** `null` until the project has been open on this device. */
  snapshot: ClientSnapshot | null
  /** ISO time of the last write. */
  savedAt: string
}

/** What a write changes: any of the three, the rest kept. */
export type SharedCopyChange = Partial<Pick<SharedCopy, 'personName' | 'listing' | 'snapshot'>>

export interface SharedCopies {
  /** Every copy this person has on this device. */
  list: (userId: string) => Promise<SharedCopy[]>
  get: (userId: string, sharedId: string) => Promise<SharedCopy | undefined>
  /**
   * Changes one copy in one transaction, keeping what the change leaves out. A copy that does
   * not exist yet is made only when `create` is set; otherwise nothing happens.
   */
  update: (userId: string, sharedId: string, change: SharedCopyChange, create: boolean) => Promise<void>
  remove: (userId: string, sharedId: string) => Promise<void>
  /** Every copy of this person's (their account was deleted). */
  removeAll: (userId: string) => Promise<void>
}

export const SHARED_COPIES_DB = 'katib-shared-copies'
export const SHARED_COPIES_VERSION = 1
const COPIES = 'copies'
const BY_USER = 'by-user'

interface SharedCopiesSchema extends DBSchema {
  [COPIES]: {
    key: [string, string]
    value: SharedCopy
    indexes: { [BY_USER]: string }
  }
}

function merged(existing: SharedCopy | undefined, userId: string, sharedId: string, change: SharedCopyChange, at: string): SharedCopy {
  return {
    userId,
    sharedId,
    personName: change.personName ?? existing?.personName ?? '',
    listing: change.listing !== undefined ? change.listing : (existing?.listing ?? null),
    snapshot: change.snapshot !== undefined ? change.snapshot : (existing?.snapshot ?? null),
    savedAt: at,
  }
}

/** The device's copies in IndexedDB. */
export function createBrowserSharedCopies(): SharedCopies {
  let opened: Promise<IDBPDatabase<SharedCopiesSchema>> | undefined
  const database = () =>
    (opened ??= openDB<SharedCopiesSchema>(SHARED_COPIES_DB, SHARED_COPIES_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(COPIES)) {
          const store = db.createObjectStore(COPIES, { keyPath: ['userId', 'sharedId'] })
          store.createIndex(BY_USER, 'userId')
        }
      },
    }))
  return {
    async list(userId) {
      return (await database()).getAllFromIndex(COPIES, BY_USER, userId)
    },
    async get(userId, sharedId) {
      return (await database()).get(COPIES, [userId, sharedId])
    },
    async update(userId, sharedId, change, create) {
      const tx = (await database()).transaction(COPIES, 'readwrite')
      const existing = await tx.store.get([userId, sharedId])
      if (existing || create) await tx.store.put(merged(existing, userId, sharedId, change, new Date().toISOString()))
      await tx.done
    },
    async remove(userId, sharedId) {
      await (await database()).delete(COPIES, [userId, sharedId])
    },
    async removeAll(userId) {
      const tx = (await database()).transaction(COPIES, 'readwrite')
      for (const key of await tx.store.index(BY_USER).getAllKeys(userId)) await tx.store.delete(key)
      await tx.done
    },
  }
}

/** The same rows in the tab's own memory (the memory door, and every test). */
export function createMemorySharedCopies(): SharedCopies {
  const rows = new Map<string, SharedCopy>()
  const key = (userId: string, sharedId: string) => JSON.stringify([userId, sharedId])
  return {
    list: (userId) => Promise.resolve([...rows.values()].filter((copy) => copy.userId === userId).map((copy) => structuredClone(copy))),
    get: (userId, sharedId) => {
      const found = rows.get(key(userId, sharedId))
      return Promise.resolve(found ? structuredClone(found) : undefined)
    },
    update: (userId, sharedId, change, create) => {
      const existing = rows.get(key(userId, sharedId))
      if (existing || create) rows.set(key(userId, sharedId), structuredClone(merged(existing, userId, sharedId, change, new Date().toISOString())))
      return Promise.resolve()
    },
    remove: (userId, sharedId) => {
      rows.delete(key(userId, sharedId))
      return Promise.resolve()
    },
    removeAll: (userId) => {
      for (const [id, copy] of [...rows]) if (copy.userId === userId) rows.delete(id)
      return Promise.resolve()
    },
  }
}
