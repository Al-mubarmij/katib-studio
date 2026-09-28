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
 * WHAT SHOWS A COPY READS IT LIVE (ACCT-3; `reference/sync-mechanisms-grounding-2026-09-28.md`
 * Part 1 A): every write to a copy, whoever makes it, tells whoever watches (`watch`), in this tab
 * and in this browser's others, once it is written, so a view of the copies re-reads what changed
 * as Replicache's subscriptions, Firestore's `onSnapshot` and PowerSync's watch queries re-run
 * against their local store. Nothing that writes a copy says why, and no view is told by name.
 *
 * ACCESS ENDED, FENCED (S-8, S-12; the grounding's Part 2 B): when a person's access to a project
 * ends here, its copy goes and a fence takes its row in the same write (`end`): a row holding
 * nothing but when access ended. While it stands, no write makes or changes the copy (`update`
 * refuses it, inside the write's own transaction), so work begun before the access ended, or a
 * list read before it, cannot bring the copy back, whichever part of the studio it comes from.
 * Only a sign that the project is theirs again takes the fence down (`reopen`): a list asked for
 * after it that names the project, or the server letting them in.
 *
 * Reached only through the storage door (`studioStorage.ts`, member `sharedCopies`); the memory
 * door keeps the same rows in a `Map`.
 */
import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { ClientSnapshot, ProjectContents } from '@katib/core/sharedProject'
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
  /**
   * What the project holds as `snapshot` holds it, read when the snapshot is written (ACCT-3):
   * its documents and when one last changed, for its card in the library, which reads them here
   * rather than the whole snapshot. Absent with no snapshot, and on a copy written before.
   */
  contents?: ProjectContents
  /** When this person's access to the project ended here (ms): the row is its fence, and holds
   *  nothing else (`end`). */
  endedAt?: number
  /** ISO time of the last write. */
  savedAt: string
}

/** What a write changes: any of these, the rest kept. */
export type SharedCopyChange = Partial<Pick<SharedCopy, 'personName' | 'listing' | 'snapshot' | 'keptAt' | 'contents'>>

/** A change written to this person's copies: `sharedId` for one copy, `null` for many. */
export interface SharedCopiesChange {
  userId: string
  sharedId: string | null
}

/** The person signed in on this device, as their account names them. */
export interface DevicePerson {
  id: string
  name: string
  email: string
}

export interface SharedCopies {
  /** Every copy this person has on this device; a fence is none (`endedAt` reads it). */
  list: (userId: string) => Promise<SharedCopy[]>
  get: (userId: string, sharedId: string) => Promise<SharedCopy | undefined>
  /**
   * Changes one copy in one transaction, keeping what the change leaves out, and answers whether
   * it wrote. A copy that does not exist yet is made only when `create` is set; otherwise nothing
   * happens. Nothing is written where access to the project ended (`end`).
   */
  update: (userId: string, sharedId: string, change: SharedCopyChange, create: boolean) => Promise<boolean>
  /** This person's access to the project ended here at `at`: its copy goes, and its fence stands
   *  in the same write. */
  end: (userId: string, sharedId: string, at: number) => Promise<void>
  /** When access to the project ended here, while its fence stands; `null` when none does. */
  endedAt: (userId: string, sharedId: string) => Promise<number | null>
  /** The project is theirs again: its fence goes, and its copy may be written. */
  reopen: (userId: string, sharedId: string) => Promise<void>
  remove: (userId: string, sharedId: string) => Promise<void>
  /** Every copy of this person's, and every fence (they signed out, or their account was deleted). */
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
  /** Hears each change to the copies once it is written, here and in this browser's other tabs;
   *  the answer stops it. */
  watch: (listener: (change: SharedCopiesChange) => void) => () => void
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

/** The channel this browser's tabs tell each other of a change to the copies on. */
const CHANGES_CHANNEL = 'katib-shared-copies'

/** Who hears of the copies' changes: this tab's watchers, and with `acrossTabs` the other tabs'
 *  on a channel of their own (`BroadcastChannel`, as the sign-out is told, `useAccountState.ts`),
 *  open only while someone here watches. A tab passes over what it said itself. */
function watchers(acrossTabs: boolean): { tell: (change: SharedCopiesChange) => void; watch: SharedCopies['watch'] } {
  const listeners = new Set<(change: SharedCopiesChange) => void>()
  const tab = `${Date.now()}:${Math.random()}`
  let channel: BroadcastChannel | null = null
  const hear = (change: SharedCopiesChange) => {
    for (const listener of [...listeners]) listener(change)
  }
  return {
    tell(change) {
      hear(change)
      if (!acrossTabs) return
      try {
        const out = new BroadcastChannel(CHANGES_CHANNEL)
        out.postMessage({ ...change, tab })
        out.close()
      } catch {
        // A browser with no channel: the other tabs read the copies again when they next show them.
      }
    },
    watch(listener) {
      listeners.add(listener)
      if (acrossTabs && channel === null) {
        try {
          channel = new BroadcastChannel(CHANGES_CHANNEL)
          channel.onmessage = (event: MessageEvent<unknown>) => {
            const change = event.data as (Partial<SharedCopiesChange> & { tab?: unknown }) | null
            if (change?.tab === tab || typeof change?.userId !== 'string') return
            if (typeof change.sharedId === 'string' || change.sharedId === null) hear({ userId: change.userId, sharedId: change.sharedId })
          }
        } catch {
          channel = null
        }
      }
      return () => {
        listeners.delete(listener)
        if (listeners.size === 0 && channel !== null) {
          channel.close()
          channel = null
        }
      }
    },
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

/** A fence where access to the project ended at `at` (`end`). */
function fence(userId: string, sharedId: string, at: number): SharedCopy {
  return { userId, sharedId, personName: '', listing: null, snapshot: null, endedAt: at, savedAt: new Date().toISOString() }
}

function merged(existing: SharedCopy | undefined, userId: string, sharedId: string, change: SharedCopyChange, at: string): SharedCopy {
  return {
    userId,
    sharedId,
    personName: change.personName ?? existing?.personName ?? '',
    listing: change.listing !== undefined ? change.listing : (existing?.listing ?? null),
    snapshot: change.snapshot !== undefined ? change.snapshot : (existing?.snapshot ?? null),
    ...(change.keptAt !== undefined ? { keptAt: change.keptAt } : existing?.keptAt !== undefined ? { keptAt: existing.keptAt } : {}),
    // The contents describe the snapshot they were written with: a new snapshot brings its own.
    ...(change.contents !== undefined ? { contents: change.contents } : change.snapshot === undefined && existing?.contents !== undefined ? { contents: existing.contents } : {}),
    savedAt: at,
  }
}

/** The device's copies in IndexedDB. */
export function createBrowserSharedCopies(): SharedCopies {
  const { tell, watch } = watchers(true)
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
      return (await (await database()).getAllFromIndex(COPIES, BY_USER, userId)).filter((copy) => copy.endedAt === undefined)
    },
    async get(userId, sharedId) {
      const copy = await (await database()).get(COPIES, [userId, sharedId])
      return copy?.endedAt === undefined ? copy : undefined
    },
    async update(userId, sharedId, change, create) {
      const tx = (await database()).transaction(COPIES, 'readwrite')
      const existing = await tx.store.get([userId, sharedId])
      const written = existing?.endedAt === undefined && (existing !== undefined || create)
      if (written) await tx.store.put(merged(existing, userId, sharedId, change, new Date().toISOString()))
      await tx.done
      if (written) tell({ userId, sharedId })
      return written
    },
    async end(userId, sharedId, at) {
      await (await database()).put(COPIES, fence(userId, sharedId, at))
      tell({ userId, sharedId })
    },
    async endedAt(userId, sharedId) {
      return (await (await database()).get(COPIES, [userId, sharedId]))?.endedAt ?? null
    },
    async reopen(userId, sharedId) {
      const tx = (await database()).transaction(COPIES, 'readwrite')
      if ((await tx.store.get([userId, sharedId]))?.endedAt !== undefined) await tx.store.delete([userId, sharedId])
      await tx.done
    },
    async remove(userId, sharedId) {
      await (await database()).delete(COPIES, [userId, sharedId])
      tell({ userId, sharedId })
    },
    async removeAll(userId) {
      const tx = (await database()).transaction(COPIES, 'readwrite')
      for (const key of await tx.store.index(BY_USER).getAllKeys(userId)) await tx.store.delete(key)
      await tx.done
      tell({ userId, sharedId: null })
    },
    async removeSettled(userId) {
      const tx = (await database()).transaction(COPIES, 'readwrite')
      for (const copy of await tx.store.index(BY_USER).getAll(userId)) if (settled(copy)) await tx.store.delete([copy.userId, copy.sharedId])
      await tx.done
      tell({ userId, sharedId: null })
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
    watch,
  }
}

/** The same rows in the tab's own memory (the memory door, and every test). */
export function createMemorySharedCopies(): SharedCopies {
  const { tell, watch } = watchers(false)
  const rows = new Map<string, SharedCopy>()
  const people = new Map<string, KeptPerson>()
  const key = (userId: string, sharedId: string) => JSON.stringify([userId, sharedId])
  return {
    list: (userId) => Promise.resolve([...rows.values()].filter((copy) => copy.userId === userId && copy.endedAt === undefined).map((copy) => structuredClone(copy))),
    get: (userId, sharedId) => {
      const found = rows.get(key(userId, sharedId))
      return Promise.resolve(found && found.endedAt === undefined ? structuredClone(found) : undefined)
    },
    update: (userId, sharedId, change, create) => {
      const existing = rows.get(key(userId, sharedId))
      const written = existing?.endedAt === undefined && (existing !== undefined || create)
      if (written) {
        rows.set(key(userId, sharedId), structuredClone(merged(existing, userId, sharedId, change, new Date().toISOString())))
        tell({ userId, sharedId })
      }
      return Promise.resolve(written)
    },
    end: (userId, sharedId, at) => {
      rows.set(key(userId, sharedId), fence(userId, sharedId, at))
      tell({ userId, sharedId })
      return Promise.resolve()
    },
    endedAt: (userId, sharedId) => Promise.resolve(rows.get(key(userId, sharedId))?.endedAt ?? null),
    reopen: (userId, sharedId) => {
      if (rows.get(key(userId, sharedId))?.endedAt !== undefined) rows.delete(key(userId, sharedId))
      return Promise.resolve()
    },
    remove: (userId, sharedId) => {
      rows.delete(key(userId, sharedId))
      tell({ userId, sharedId })
      return Promise.resolve()
    },
    removeAll: (userId) => {
      for (const [id, copy] of [...rows]) if (copy.userId === userId) rows.delete(id)
      tell({ userId, sharedId: null })
      return Promise.resolve()
    },
    removeSettled: (userId) => {
      for (const [id, copy] of [...rows]) if (copy.userId === userId && settled(copy)) rows.delete(id)
      tell({ userId, sharedId: null })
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
    watch,
  }
}
