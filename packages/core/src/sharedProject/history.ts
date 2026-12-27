/**
 * A shared document's version history (S-7; ADR 0236 §1 point 7, §4 "History"): what the
 * project server and the studio both need to know about it, pure, no I/O.
 *
 * A VERSION is each history snapshot the project server already writes (S-3: after ten
 * minutes of change, and when the last person leaves), as the brief decides where Google
 * Docs' own grouping rule could not be confirmed (grounding part A §7, part C §5). A version
 * of one document holds its manuscript and the records that make up the document itself:
 * its own record, its sections' records and each of its lists (`versionCollections`), the
 * same things a writer's own saved version holds (`DocumentVersion.snapshot`, a whole
 * `StudioDocument`). What the studio keeps BESIDE a document (its takes, cuts, saved lines
 * and versions) is not part of a version, as it is not part of a saved one.
 *
 * Restoring a version makes the document's records hold the version's again by the studio's
 * own rule for writing a document to the server (`documentChanges`, `read.ts`), so an element
 * whose record was deleted since comes back under a new record, as the tombstone rule needs.
 */

import { DOCUMENT_ARRAY_COLLECTIONS, DOCUMENT_COLLECTION, SECTIONS_COLLECTION } from './collections'
import { documentChanges, readDocument, type NewKey, type RecordsView } from './read'
import type { RecordOp, RecordProperties } from './records'
import { documentRecordId } from './seed'

/** When the project server writes its history snapshots (their one home, `historyCadence.ts`). */
export { HISTORY_EVERY_MS, HISTORY_QUIET_MS } from '../historyCadence'

/**
 * The collections whose records a version of a document holds. A function rather than a
 * constant, so a studio chunk that imports this folder for something else carries none of
 * this file (a module-level spread reads to the bundler as work done on loading).
 */
export function versionCollections(): string[] {
  return [DOCUMENT_COLLECTION, SECTIONS_COLLECTION, ...DOCUMENT_ARRAY_COLLECTIONS]
}

/** The longest name a version can be given. */
export const MAX_VERSION_NAME_LENGTH = 200

/**
 * Is this record part of this document's versions? `properties` is the record as the
 * change or the store holds it, when it has any: a record in a document's collection names
 * its document there, and its id starts with the document's id (`documentRecordId`).
 */
export function isVersionRecordOf(documentId: string, collection: string, id: string, properties?: RecordProperties): boolean {
  if (collection === DOCUMENT_COLLECTION) return id === documentId
  if (!versionCollections().includes(collection)) return false
  if (typeof properties?.documentId === 'string') return properties.documentId === documentId
  return id.startsWith(documentRecordId(documentId, ''))
}

/** Of a set of collections, only the records of this document's versions. */
export function versionRecords(
  collections: Readonly<Record<string, Readonly<Record<string, RecordProperties>>>>,
  documentId: string,
): Record<string, Record<string, RecordProperties>> {
  const out: Record<string, Record<string, RecordProperties>> = {}
  for (const collection of versionCollections()) {
    for (const [id, properties] of Object.entries(collections[collection] ?? {})) {
      if (!isVersionRecordOf(documentId, collection, id, properties)) continue
      ;(out[collection] ??= {})[id] = properties
    }
  }
  return out
}

/**
 * The record changes that make a document's records hold a version's again: `current` is the
 * project as it stands, `version` the records as the version holds them, `sectionIds` the
 * sections of the version's manuscript, in order. The document's change time becomes `at`,
 * because restoring is a change made now. Nothing when the version holds no record of it.
 */
export function restoreChanges(
  current: RecordsView,
  version: RecordsView,
  documentId: string,
  sectionIds: readonly string[],
  at: string,
  newKey: NewKey,
): RecordOp[] {
  const document = readDocument(version, documentId, { title: '', sections: sectionIds.map((id) => ({ id, title: '', body: '' })) })
  if (!document) return []
  // An answer is not part of what a version puts back (ADR 0259 point 3): those given since stay,
  // and one taken back stays taken back.
  const isAnswer = (id: string) => Boolean((current.record('comments', id) ?? version.record('comments', id))?.verdict)
  return documentChanges(current, { ...document, updatedAt: at }, newKey).filter(
    (op) => op.collection !== 'comments' || !(isAnswer(op.id) || (op.op === 'create' && op.properties.verdict)),
  )
}

// ---------------------------------------------------------------------------
// What the server's history routes answer (`apps/share/src/historyRoutes.ts`)
// ---------------------------------------------------------------------------

/** One version of one document, as the list shows it. `id` is the change the version reaches. */
export interface HistoryVersion {
  readonly id: number
  /** Milliseconds since the epoch: when the version was written. */
  readonly at: number
  readonly name: string | null
  /** The people whose changes it holds, since the version before, each once, in order. */
  readonly editors: readonly string[]
}

/** Someone who changed the document, with their colour in the history (0, 1, 2, …). */
export interface HistoryPerson {
  readonly userId: string
  readonly name: string
  readonly color: number
}

/** `GET …/versions`: a page of versions, newest first. */
export interface HistoryPage {
  readonly versions: readonly HistoryVersion[]
  /** Every named version, newest first; only on the first page (`null` on the others). */
  readonly named: readonly HistoryVersion[] | null
  /** Where the next page starts (`?before=`), or `null` when this is the last. */
  readonly next: number | null
  readonly people: readonly HistoryPerson[]
}

/** `GET …/versions/:id`: one version whole, with what the page needs to colour it. */
export interface HistoryVersionContent {
  readonly version: HistoryVersion
  /** The manuscript as it was: ProseMirror JSON of the canvas schema. */
  readonly doc: unknown
  /** The document's records as they were (`versionCollections`). */
  readonly records: Readonly<Record<string, Readonly<Record<string, RecordProperties>>>>
  /** The version before it, or `null` for the first. */
  readonly previous: { readonly id: number; readonly at: number; readonly doc: unknown } | null
  /** The steps from the version before to this one, and whose each is (`null`: not known);
   *  `null` when the server no longer keeps them. */
  readonly steps: { readonly steps: readonly unknown[]; readonly authors: readonly (string | null)[] } | null
  readonly people: readonly HistoryPerson[]
}
