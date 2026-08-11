/**
 * Katib core — the persistence PORT (ADR 0011). The domain depends on this
 * interface, not on any storage technology. Adapters implement it: browser-local
 * IndexedDB now, a server later — swapping the store never touches a feature
 * (dependency inversion). Front-end-first, but real (not frozen mock) — ADR 0005.
 */
import { type StudioDocument } from './document'

/** A lightweight row for the library list — avoids loading every full body to draw the list. */
export interface DocumentSummary {
  id: string
  title: string
  formatId: string
  status: string
  updatedAt: string
  wordCount: number
}

/** The storage contract every adapter fulfils. */
export interface DocumentRepository {
  /** All documents, as summaries. Newest-updated first is the adapter's job. */
  list(): Promise<DocumentSummary[]>
  /** One full document, or undefined if it does not exist. */
  get(id: string): Promise<StudioDocument | undefined>
  /** Create-or-replace the whole document (explicit-save checkpoint — DEV-D-025). */
  save(doc: StudioDocument): Promise<void>
  /** Remove a document permanently. */
  delete(id: string): Promise<void>
}
