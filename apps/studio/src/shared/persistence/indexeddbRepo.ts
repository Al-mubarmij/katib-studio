import {
  documentWordCount,
  type DocumentRepository,
  type DocumentSummary,
  type StudioDocument,
} from '@katib/core'
import { DOCUMENTS_STORE, getDb } from './db'

/**
 * Production persistence adapter — the durable store behind the port (ADR 0011).
 * One IndexedDB database, one object store keyed by the document id, so the whole
 * library survives reloads and scales past what a single localStorage key can hold.
 * A drop-in replacement for `localStorageRepo.ts`: the same `DocumentRepository`
 * shape, so swapping the store never touches a feature (dependency inversion).
 *
 * The database itself (name, version, stores) is declared once in `db.ts` and shared
 * with the projects store, so the two can never disagree about the schema version.
 */
function summarise(doc: StudioDocument): DocumentSummary {
  return {
    id: doc.id,
    title: doc.title,
    formatId: doc.formatId,
    status: doc.status,
    updatedAt: doc.updatedAt,
    wordCount: documentWordCount(doc),
    // Carried so the library can group without loading every body. Absent on
    // everything written before projects existed — read as "the default project".
    projectId: doc.projectId,
    // Carried for the same reason: the Shorts lens says "already a document" beside a
    // promoted short without loading every body to find out (ADR 0037 §4).
    ...(doc.ancestry === undefined ? {} : { ancestry: doc.ancestry }),
    // Carried for the same reason: the Sequence view draws a whole job's steps and
    // their spacing without loading every body (ADR 0205).
    ...(doc.sequenceStep === undefined ? {} : { sequenceStep: doc.sequenceStep }),
  }
}

export function createIndexedDbRepository(): DocumentRepository {
  return {
    async list() {
      const db = await getDb()
      const all = await db.getAll(DOCUMENTS_STORE)
      // Newest-updated first; tie-break by id so equal timestamps have a stable order.
      all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id))
      return all.map(summarise)
    },
    async get(id) {
      const db = await getDb()
      return db.get(DOCUMENTS_STORE, id)
    },
    async save(doc) {
      const db = await getDb()
      await db.put(DOCUMENTS_STORE, doc)
    },
    async delete(id) {
      const db = await getDb()
      await db.delete(DOCUMENTS_STORE, id)
    },
  }
}
