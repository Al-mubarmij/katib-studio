/**
 * Katib core — document version history (the "File → Version history" checkpoint
 * model). A DocumentVersion is a restorable snapshot recorded at an explicit save,
 * never a running diff/edit log. PURE: no I/O, no clock — `createdAt` is passed in
 * by the caller so this stays deterministic and unit-testable (mirrors document.ts).
 *
 * Deliberately does NOT import `@katib/packs` — packs sits above core (ADR 0002).
 */
import { documentWordCount, type StudioDocument } from './document'

export interface DocumentVersion {
  id: string
  docId: string
  /** Short human label, e.g. an ISO timestamp or "Save". Defaults to `createdAt`. */
  label: string
  createdAt: string // ISO
  wordCount: number
  /** A structural clone of the document at save time — later edits to the live doc never touch this. */
  snapshot: StudioDocument
}

/**
 * Record a restorable snapshot of `doc`. The snapshot is deep-cloned so the caller
 * can keep editing the live document afterward without mutating the stored version.
 */
export function makeVersion(doc: StudioDocument, createdAt: string, label?: string): DocumentVersion {
  return {
    id: crypto.randomUUID(),
    docId: doc.id,
    label: label ?? createdAt,
    createdAt,
    wordCount: documentWordCount(doc),
    snapshot: structuredClone(doc),
  }
}
