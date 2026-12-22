/**
 * The ONE IndexedDB database the studio uses, and the ONE place its shape is
 * declared. Both durable stores live in it — `documents` (the library, ADR 0011) and
 * `projects` (the grouping above them, ADR 0012) — so they open the same connection
 * at the same version. Two modules each calling `openDB` with a different version
 * number would make whichever ran second throw a VersionError, which is exactly the
 * bug this file exists to prevent.
 *
 * SCHEMA HISTORY — every step is additive, and nothing already written is touched:
 *   v1: `documents`, keyed by document id, with a `by-updatedAt` index.
 *   v2: adds `projects`, keyed by project id. NOTHING ELSE CHANGES. Existing
 *       documents are not rewritten, re-keyed or re-stamped: a document with no
 *       `projectId` simply reads as belonging to the default project (`projectIdOf`
 *       in @katib/core). That is the whole migration — lossless by construction,
 *       and reversible, because there is nothing to roll back.
 *   v3: adds `backupHandle` (ADR 0115) — a single-row, fixed-key store holding the
 *       remembered `FileSystemDirectoryHandle` for the automatic `.ktb` safety copy,
 *       plus when it was granted. NOTHING ELSE CHANGES — `documents` and `projects`
 *       are untouched, and a library that has never chosen a backup folder simply
 *       finds no row there, which `backupFolderStore.ts` reads as "not connected".
 *   v4: adds `materialFiles` (ADR 0244 §1) — the bytes of the files materials keep, by
 *       the key each material's `file` names (out-of-line keys, as `backupHandle`).
 *       NOTHING ELSE CHANGES: a material written before it has no `file` and names no
 *       key, and `materialFilesStore.ts` reads a key it does not hold as no bytes.
 */
import { type DBSchema, type IDBPDatabase } from 'idb'
import { type Project, type StudioDocument } from '@katib/core'
import { keepConnection } from './keptConnection'

export const DB_NAME = 'katib-studio'
/** Bumped 3 → 4 to add the `materialFiles` store. See the schema history above. */
export const DB_VERSION = 4

export const DOCUMENTS_STORE = 'documents'
export const PROJECTS_STORE = 'projects'
export const UPDATED_AT_INDEX = 'by-updatedAt'
export const BACKUP_HANDLE_STORE = 'backupHandle'
/** The store's one fixed row — there is only ever one remembered backup folder. */
export const BACKUP_HANDLE_KEY = 'default'
export const MATERIAL_FILES_STORE = 'materialFiles'

/** The one row `BACKUP_HANDLE_STORE` ever holds (ADR 0115). */
export interface StoredBackupHandle {
  handle: FileSystemDirectoryHandle
  /** ISO time the writer granted this folder. */
  grantedAt: string
}

/** The bytes of one file a material keeps (ADR 0244 §1; `materialFilesStore.ts`). */
export interface StoredMaterialFile {
  /** The media type the browser gave the file; empty when it gave none. */
  type: string
  bytes: ArrayBuffer
}

/** The typed shape of the database — lets `idb` check store names, keys, and values. */
export interface KatibStudioDB extends DBSchema {
  [DOCUMENTS_STORE]: {
    key: string
    value: StudioDocument
    indexes: { [UPDATED_AT_INDEX]: string }
  }
  [PROJECTS_STORE]: {
    key: string
    value: Project
  }
  [BACKUP_HANDLE_STORE]: {
    key: string
    value: StoredBackupHandle
  }
  [MATERIAL_FILES_STORE]: {
    key: string
    value: StoredMaterialFile
  }
}

/**
 * Opened once and reused, so every repository call shares one connection instead of
 * re-opening the database. Lazy: nothing touches IndexedDB until the first real operation.
 * What happens when the open fails, or the browser takes the connection away, is
 * `keptConnection.ts`'s (roadmap row L13).
 */
const connection = keepConnection<KatibStudioDB>(DB_NAME, DB_VERSION, (db) => {
  // Every branch is guarded by `contains`, so the upgrade runs correctly whether the
  // browser is arriving from nothing (fresh install) or from v1 (an existing library).
  if (!db.objectStoreNames.contains(DOCUMENTS_STORE)) {
    const store = db.createObjectStore(DOCUMENTS_STORE, { keyPath: 'id' })
    // Cheap ordering aid for list(); we still sort in memory to stay adapter-agnostic.
    store.createIndex(UPDATED_AT_INDEX, 'updatedAt')
  }
  if (!db.objectStoreNames.contains(PROJECTS_STORE)) {
    db.createObjectStore(PROJECTS_STORE, { keyPath: 'id' })
  }
  if (!db.objectStoreNames.contains(BACKUP_HANDLE_STORE)) {
    // No keyPath: the one row is written and read by the fixed `BACKUP_HANDLE_KEY`
    // (out-of-line keys), the same shape `documents`/`projects` would need if they
    // ever held a single record rather than many.
    db.createObjectStore(BACKUP_HANDLE_STORE)
  }
  if (!db.objectStoreNames.contains(MATERIAL_FILES_STORE)) {
    // Keyed by the key a material's `file` names, out of line like `backupHandle`:
    // the bytes carry no id of their own.
    db.createObjectStore(MATERIAL_FILES_STORE)
  }
})

/** The connection itself, for a caller that only reads the database's shape. */
export function getDb(): Promise<IDBPDatabase<KatibStudioDB>> {
  return connection.open()
}

/**
 * Runs one piece of work on the database: the way every store reads and writes it. When the
 * connection turns out to be gone, the work runs once more on a new one, so `work` is one
 * transaction that can run twice.
 */
export function withDb<Result>(work: (db: IDBPDatabase<KatibStudioDB>) => Promise<Result>): Promise<Result> {
  return connection.run(work)
}

/**
 * Every record a store holds, without the ones the browser cannot read back. One `getAll`
 * fails whole when a single value cannot be read (Chrome's "Failed to read large IndexedDB
 * value", when the file behind a large record is gone), while the other records still open
 * one by one. So when the whole read fails, the store is read again key by key, and a record
 * that fails is left out and left where it is; the console names it. A failure the keys
 * themselves meet (the database blocked or refused) still fails the read, as before, and so
 * does a store of which not one record can be read: an empty list would tell the writer they
 * have no writing.
 */
export async function readEachRecord<Store extends typeof DOCUMENTS_STORE | typeof PROJECTS_STORE>(
  store: Store,
): Promise<KatibStudioDB[Store]['value'][]> {
  try {
    return await withDb((db) => db.getAll(store))
  } catch (whole) {
    const keys = await withDb((db) => db.getAllKeys(store))
    const records: KatibStudioDB[Store]['value'][] = []
    const unreadable: string[] = []
    for (const key of keys) {
      try {
        const record = await withDb((db) => db.get(store, key))
        if (record !== undefined) records.push(record)
      } catch {
        unreadable.push(String(key))
      }
    }
    if (records.length === 0 && unreadable.length > 0) throw whole
    console.error(`Records in "${store}" the browser could not read were left out`, unreadable, whole)
    return records
  }
}
