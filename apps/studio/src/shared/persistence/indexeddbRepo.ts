import { type DocumentRepository } from '@katib/core'
import { DOCUMENTS_STORE, readEachRecord, withDb } from './db'
import { readableSummaries } from './librarySummaries'

/**
 * Production persistence adapter — the durable store behind the port (ADR 0011).
 * One IndexedDB database, one object store keyed by the document id, so the whole
 * library survives reloads and scales past what a single localStorage key can hold.
 * A drop-in replacement for `localStorageRepo.ts`: the same `DocumentRepository`
 * shape, so swapping the store never touches a feature (dependency inversion).
 *
 * The database itself (name, version, stores) is declared once in `db.ts` and shared
 * with the projects store, so the two can never disagree about the schema version.
 *
 * Every call is one piece of work on the kept connection (`withDb`), and the list leaves
 * out a record it cannot read rather than failing whole (`librarySummaries.ts`; L13).
 */
export function createIndexedDbRepository(): DocumentRepository {
  return {
    async list() {
      return readableSummaries(await readEachRecord(DOCUMENTS_STORE))
    },
    whole: () => readEachRecord(DOCUMENTS_STORE),
    get(id) {
      return withDb((db) => db.get(DOCUMENTS_STORE, id))
    },
    async save(doc) {
      await withDb((db) => db.put(DOCUMENTS_STORE, doc))
    },
    async delete(id) {
      await withDb((db) => db.delete(DOCUMENTS_STORE, id))
    },
  }
}
