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
 *  - `personName`: the name the person's account gave, which their changes carry;
 *  - `keptAt`: the change time on the server the snapshot was last brought up to, so a device
 *    keeping every project (ACCT-6) fetches only the projects whose change time moved.
 *
 * The rows are keyed by the person's id as well as the project's, so a second account signed
 * in on the same browser never reads, changes or removes another's copies.
 *
 * WHO THE COPIES ARE FOR, WITH NO CONNECTION: the person last signed in here (`person`, their
 * id, name and address), so a studio opened with no connection can open that person's copies
 * (`working-offline-on-a-shared-item.md`: the project opens and edits from the device). It is
 * forgotten when they sign out.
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
  /** The project type's id, when the server's list names it (S-12b); absent in a copy written
   *  before the list carried it. */
  type?: string | null
}

export interface SharedCopy {
  userId: string
  sharedId: string
  personName: string
  /** `null` until the person's list has been read with the project in it. */
  listing: SharedCopyListing | null
  /** `null` until the project has been open on this device, or kept on it (ACCT-6). */
  snapshot: ClientSnapshot | null
  /**
   * The project's change time on the server, as the person's list named it, that `snapshot` was
   * last brought up to by keeping every project on this device (ACCT-6; ADR 0249 point 8): a
   * list naming a later time fetches the project again, and one naming the same time does not.
   * Absent until the project is first kept here.
   */
  keptAt?: number
  /** ISO time of the last write. */
  savedAt: string
}

/** What a write changes: any of these, the rest kept. */
export type SharedCopyChange = Partial<Pick<SharedCopy, 'personName' | 'listing' | 'snapshot' | 'keptAt'>>

/** The person signed in on this device, as their account names them. */
export interface DevicePerson {
  id: string
  name: string
  email: string
}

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
  /** Every copy of this person's with nothing left to send (they signed out); a copy still
   *  holding work not yet on the server stays, for their next sign-in to send. */
  removeSettled: (userId: string) => Promise<void>
  /** The person signed in now, kept for a studio opened with no connection. */
  rememberPerson: (person: DevicePerson) => Promise<void>
  /** The person last signed in here, or `null`. */
  lastPerson: () => Promise<DevicePerson | null>
  /** They signed out, or their account went: no studio opens as them with no connection. */
  forgetPerson: (userId: string) => Promise<void>
}

export const SHARED_COPIES_DB = 'katib-shared-copies'
export const SHARED_COPIES_VERSION = 1
const COPIES = 'copies'
const BY_USER = 'by-user'
const PERSON = 'person'

interface KeptPerson extends DevicePerson {
  /** When they were last seen signed in: the most recent is the one a studio opens as. */
  seenAt: string
}

interface SharedCopiesSchema extends DBSchema {
  [COPIES]: {
    key: [string, string]
    value: SharedCopy
    indexes: { [BY_USER]: string }
  }
  [PERSON]: {
    key: string
    value: KeptPerson
  }
}

/** Nothing in the copy is waiting for the server. */
function settled(copy: SharedCopy): boolean {
  return copy.snapshot === null || (copy.snapshot.outbox.length === 0 && copy.snapshot.documents.every((document) => document.steps.length === 0))
}

/** The copy holds work not yet on the server (S-12b): changes made here, offline or before the
 *  tab closed, that the project sends when it next opens here. */
export function holdsUnsentWork(copy: SharedCopy): boolean {
  return !settled(copy)
}

/** The project's name for a copy: as the person's list last named it, else as the copy's own
 *  record does. */
export function copyName(copy: SharedCopy): string {
  if (copy.listing) return copy.listing.name
  const record = copy.snapshot ? Object.values(copy.snapshot.records.collections.project ?? {})[0] : undefined
  return typeof record?.title === 'string' ? record.title : ''
}

/** Now, strictly later than any person kept before, even within one millisecond. */
function laterThan(people: readonly KeptPerson[]): string {
  const last = people.reduce((latest, kept) => (kept.seenAt > latest ? kept.seenAt : latest), '')
  const now = new Date().toISOString()
  return now > last ? now : `${last}+`
}

function newest(people: readonly KeptPerson[]): DevicePerson | null {
  const found = [...people].sort((a, b) => b.seenAt.localeCompare(a.seenAt))[0]
  return found ? { id: found.id, name: found.name, email: found.email } : null
}

function merged(existing: SharedCopy | undefined, userId: string, sharedId: string, change: SharedCopyChange, at: string): SharedCopy {
  return {
    userId,
    sharedId,
    personName: change.personName ?? existing?.personName ?? '',
    listing: change.listing !== undefined ? change.listing : (existing?.listing ?? null),
    snapshot: change.snapshot !== undefined ? change.snapshot : (existing?.snapshot ?? null),
    ...(change.keptAt !== undefined ? { keptAt: change.keptAt } : existing?.keptAt !== undefined ? { keptAt: existing.keptAt } : {}),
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
        if (!db.objectStoreNames.contains(PERSON)) db.createObjectStore(PERSON, { keyPath: 'id' })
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
    async removeSettled(userId) {
      const tx = (await database()).transaction(COPIES, 'readwrite')
      for (const copy of await tx.store.index(BY_USER).getAll(userId)) if (settled(copy)) await tx.store.delete([copy.userId, copy.sharedId])
      await tx.done
    },
    async rememberPerson(person) {
      const tx = (await database()).transaction(PERSON, 'readwrite')
      const kept = await tx.store.getAll()
      await tx.store.put({ ...person, seenAt: laterThan(kept) })
      await tx.done
    },
    async lastPerson() {
      return newest(await (await database()).getAll(PERSON))
    },
    async forgetPerson(userId) {
      await (await database()).delete(PERSON, userId)
    },
  }
}

/** The same rows in the tab's own memory (the memory door, and every test). */
export function createMemorySharedCopies(): SharedCopies {
  const rows = new Map<string, SharedCopy>()
  const people = new Map<string, KeptPerson>()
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
    removeSettled: (userId) => {
      for (const [id, copy] of [...rows]) if (copy.userId === userId && settled(copy)) rows.delete(id)
      return Promise.resolve()
    },
    rememberPerson: (person) => {
      people.set(person.id, { ...person, seenAt: laterThan([...people.values()]) })
      return Promise.resolve()
    },
    lastPerson: () => Promise.resolve(newest([...people.values()])),
    forgetPerson: (userId) => {
      people.delete(userId)
      return Promise.resolve()
    },
  }
}
