import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import {
  documentWordCount,
  type DocumentRepository,
  type DocumentSummary,
  type StudioDocument,
} from '@katib/core'

/**
 * Production persistence adapter — the durable store behind the port (ADR 0011).
 * One IndexedDB database, one object store keyed by the document id, so the whole
 * library survives reloads and scales past what a single localStorage key can hold.
 * A drop-in replacement for `localStorageRepo.ts`: the same `DocumentRepository`
 * shape, so swapping the store never touches a feature (dependency inversion).
 */
const DB_NAME = 'katib-studio'
const DB_VERSION = 1
const STORE = 'documents'
const UPDATED_AT_INDEX = 'by-updatedAt'

/** The typed shape of the database — lets `idb` check store names, keys, and values. */
interface KatibStudioDB extends DBSchema {
  [STORE]: {
    key: string
    value: StudioDocument
    indexes: { [UPDATED_AT_INDEX]: string }
  }
}

/**
 * Opened once and memoised, so every repository call reuses the same connection
 * instead of re-opening the database. Lazy — nothing touches IndexedDB until the
 * first real operation.
 */
let dbPromise: Promise<IDBPDatabase<KatibStudioDB>> | undefined

function getDb(): Promise<IDBPDatabase<KatibStudioDB>> {
  dbPromise ??= openDB<KatibStudioDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      const store = db.createObjectStore(STORE, { keyPath: 'id' })
      // Cheap ordering aid for list(); we still sort in memory to stay adapter-agnostic.
      store.createIndex(UPDATED_AT_INDEX, 'updatedAt')
    },
  })
  return dbPromise
}

function summarise(doc: StudioDocument): DocumentSummary {
  return {
    id: doc.id,
    title: doc.title,
    formatId: doc.formatId,
    status: doc.status,
    updatedAt: doc.updatedAt,
    wordCount: documentWordCount(doc),
  }
}

export function createIndexedDbRepository(): DocumentRepository {
  return {
    async list() {
      const db = await getDb()
      const all = await db.getAll(STORE)
      // Newest-updated first; tie-break by id so equal timestamps have a stable order.
      all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id))
      return all.map(summarise)
    },
    async get(id) {
      const db = await getDb()
      return db.get(STORE, id)
    },
    async save(doc) {
      const db = await getDb()
      await db.put(STORE, doc)
    },
    async delete(id) {
      const db = await getDb()
      await db.delete(STORE, id)
    },
  }
}
