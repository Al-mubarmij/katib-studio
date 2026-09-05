import {
  documentWordCount,
  type DocumentRepository,
  type DocumentSummary,
  type StudioDocument,
} from '@katib/core'

/**
 * Foundation persistence adapter — the whole document set under ONE localStorage
 * key. Real persistence (survives reload) with zero setup, so the walking skeleton
 * is a working vertical slice from the start. The IndexedDB adapter
 * (`indexeddbRepo.ts`) supersedes it for durability and scale; this stays as a
 * simple, always-available fallback. Its async signatures match the port exactly,
 * so the two are interchangeable (ADR 0011 — storage is behind a port).
 */
const KEY = 'katib.documents.v1'

function readAll(): Record<string, StudioDocument> {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Record<string, StudioDocument>) : {}
  } catch {
    return {}
  }
}

function writeAll(map: Record<string, StudioDocument>): void {
  localStorage.setItem(KEY, JSON.stringify(map))
}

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

export function createLocalStorageRepository(): DocumentRepository {
  return {
    list() {
      const all = Object.values(readAll())
      // Newest-updated first; tie-break by id so equal timestamps have a stable order.
      all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id))
      return Promise.resolve(all.map(summarise))
    },
    get(id) {
      return Promise.resolve(readAll()[id])
    },
    save(doc) {
      const all = readAll()
      all[doc.id] = doc
      writeAll(all)
      return Promise.resolve()
    },
    delete(id) {
      const all = readAll()
      delete all[id]
      writeAll(all)
      return Promise.resolve()
    },
  }
}
