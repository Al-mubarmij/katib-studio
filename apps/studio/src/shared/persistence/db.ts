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
 */
import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { type Project, type StudioDocument } from '@katib/core'

export const DB_NAME = 'katib-studio'
/** Bumped 1 → 2 to add the `projects` store. See the schema history above. */
export const DB_VERSION = 2

export const DOCUMENTS_STORE = 'documents'
export const PROJECTS_STORE = 'projects'
export const UPDATED_AT_INDEX = 'by-updatedAt'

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
}

/**
 * Opened once and memoised, so every repository call reuses the same connection
 * instead of re-opening the database. Lazy — nothing touches IndexedDB until the
 * first real operation.
 */
let dbPromise: Promise<IDBPDatabase<KatibStudioDB>> | undefined

export function getDb(): Promise<IDBPDatabase<KatibStudioDB>> {
  dbPromise ??= openDB<KatibStudioDB>(DB_NAME, DB_VERSION, {
    // Every branch is guarded by `contains`, so the upgrade runs correctly whether the
    // browser is arriving from nothing (fresh install) or from v1 (an existing library).
    upgrade(db) {
      if (!db.objectStoreNames.contains(DOCUMENTS_STORE)) {
        const store = db.createObjectStore(DOCUMENTS_STORE, { keyPath: 'id' })
        // Cheap ordering aid for list(); we still sort in memory to stay adapter-agnostic.
        store.createIndex(UPDATED_AT_INDEX, 'updatedAt')
      }
      if (!db.objectStoreNames.contains(PROJECTS_STORE)) {
        db.createObjectStore(PROJECTS_STORE, { keyPath: 'id' })
      }
    },
  })
  return dbPromise
}
