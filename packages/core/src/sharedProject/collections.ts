/**
 * What a shared project is made of, as data (S-3; ADR 0236 §1.4, §4 "Everything else in a
 * project"). A shared project is two kinds of thing on the server:
 *
 *  - Each document's MANUSCRIPT: one ProseMirror document per document, kept in step by a
 *    step log (`prosemirror-collab`, the server the authority).
 *  - Everything else, as RECORDS by id (`records.ts`, Figma's model in
 *    `research/live-records-by-id.md`): collection name to record id to a flat map of
 *    properties, the last value the server received winning per property.
 *
 * This file names the collections and says who may write each. The collection names are
 * the studio's own field names, so a record in `comments` is one `RangeComment`, a record
 * in `takes` is one `Take`, and so on; a record in a document's collection carries its
 * `documentId` among its properties. How each record is made from what the studio holds,
 * and its id, is written once in `seed.ts` (S-5, which sends a project to the server the
 * first time it is shared); S-6 reads the records back by the same rule.
 *
 * `DOCUMENT_FIELD_HOMES` and `PROJECT_FIELD_HOMES` are checked against `StudioDocument`
 * and `Project` by the compiler: a field added to either type does not compile until it is
 * given a home here, so nothing a writer keeps can be quietly left out of a shared project.
 */

import type { StudioDocument } from '../document'
import type { Project } from '../project'
import type { RecordOp, RecordProperties } from './records'
import { may, type ProjectRole } from './roles'

/**
 * Where one field lives in a shared project:
 *  - `id`: the record's own id, never a property;
 *  - `manuscript`: the document's ProseMirror text (its title node, its sections' text);
 *  - `record`: a property of the one record for this document (or the project);
 *  - `collection`: a collection of its own, one record per element of the array;
 *  - `local`: kept on this machine only and never sent (the project's `sharedId`, S-5).
 */
export type FieldHome = 'id' | 'manuscript' | 'record' | 'collection' | 'local'

/** Every field of a document, and where it lives. */
export const DOCUMENT_FIELD_HOMES = {
  id: 'id',
  title: 'manuscript',
  // A section's id, role, title and body are the manuscript; its other fields (threads,
  // reel, intention, obstacle, the hand-off note, the rung) are a record in `sections`.
  sections: 'manuscript',
  formatId: 'record',
  status: 'record',
  promises: 'collection',
  keptPromises: 'collection',
  heldBeats: 'collection',
  comments: 'collection',
  breathMarks: 'collection',
  passageLinks: 'collection',
  markedPassages: 'collection',
  notes: 'record',
  materials: 'collection',
  links: 'collection',
  projectId: 'record',
  sectionLinks: 'record',
  ancestry: 'record',
  importRecord: 'record',
  dismissedFindings: 'collection',
  beatSheet: 'record',
  scaffoldSheets: 'record',
  sequenceStep: 'record',
  spark: 'record',
  worries: 'collection',
  obviousTakes: 'record',
  constraints: 'collection',
  packaging: 'record',
  deliverables: 'record',
  target: 'record',
  brief: 'record',
  translations: 'collection',
  translatorNotes: 'record',
  createdAt: 'record',
  updatedAt: 'record',
} as const satisfies { readonly [K in keyof Required<StudioDocument>]: FieldHome }

/** Every field of a project, and where it lives. */
export const PROJECT_FIELD_HOMES = {
  id: 'id',
  title: 'record',
  createdAt: 'record',
  updatedAt: 'record',
  // The project's list of documents: one record per document in `projectDocuments`, its
  // place in the list an order key (`orderKey.ts`), so two people reordering converge.
  documentIds: 'collection',
  sharedMaterials: 'collection',
  metadata: 'record',
  // The link from this machine's copy to the server (S-5): meaningless on the server.
  sharedId: 'local',
} as const satisfies { readonly [K in keyof Required<Project>]: FieldHome }

type CollectionFieldOf<T extends Readonly<Record<string, FieldHome>>> = {
  [K in keyof T]: T[K] extends 'collection' ? K : never
}[keyof T]

/** The project's own record: one record, its id the project's id. */
export const PROJECT_COLLECTION = 'project'

/** The project's list of documents: one record per document, its id the document's id,
 *  with an `order` property holding an order key. */
export const PROJECT_DOCUMENTS_COLLECTION = 'projectDocuments'

/** The project's shared materials, one record per material. */
export const PROJECT_MATERIALS_COLLECTION = 'sharedMaterials'

/** A record per document for its `record` fields, its id the document's id. */
export const DOCUMENT_COLLECTION = 'document'

/** A section's fields the manuscript does not hold, one record per section, its id
 *  `documentRecordId(documentId, sectionId)` (`seed.ts`), with `documentId` among its
 *  properties. */
export const SECTIONS_COLLECTION = 'sections'

/** One collection per array field of a document. */
export const DOCUMENT_ARRAY_COLLECTIONS = [
  'promises',
  'keptPromises',
  'heldBeats',
  'comments',
  'breathMarks',
  'passageLinks',
  'markedPassages',
  'materials',
  'links',
  'dismissedFindings',
  'worries',
  'constraints',
  'translations',
] as const satisfies readonly CollectionFieldOf<typeof DOCUMENT_FIELD_HOMES>[]

/** What the studio keeps beside each document rather than in it: its takes, its cuts, its
 *  saved lines and its versions, one record each, with the document's id among the
 *  properties. A shared document's versions are kept here from S-6b (the version its device
 *  keeps of offline work that did not merge, and every version made in a shared project)
 *  until S-7 builds the project's own history; S-5's seed sends none. */
export const DOCUMENT_STORE_COLLECTIONS = ['takes', 'cuts', 'savedLines', 'versions'] as const

export const SHARED_COLLECTIONS = [
  PROJECT_COLLECTION,
  PROJECT_DOCUMENTS_COLLECTION,
  PROJECT_MATERIALS_COLLECTION,
  DOCUMENT_COLLECTION,
  SECTIONS_COLLECTION,
  ...DOCUMENT_ARRAY_COLLECTIONS,
  ...DOCUMENT_STORE_COLLECTIONS,
] as const
export type SharedCollection = (typeof SHARED_COLLECTIONS)[number]

/** The collections a commenter may write: comments, and nothing else (ADR 0236 §1.8). */
export const COMMENT_COLLECTIONS: readonly SharedCollection[] = ['comments']

export function isSharedCollection(value: unknown): value is SharedCollection {
  return typeof value === 'string' && (SHARED_COLLECTIONS as readonly string[]).includes(value)
}

/**
 * May a person with this role create, change or delete a record in this collection? An
 * editor (and the owner) may write every collection; a commenter only the comments; a
 * viewer none. A name that is not one of the project's collections is written by nobody.
 */
export function mayWriteCollection(role: ProjectRole | null, collection: string): boolean {
  if (!isSharedCollection(collection)) return false
  if (may(role, 'edit')) return true
  return may(role, 'comment') && COMMENT_COLLECTIONS.includes(collection)
}

/** The person a comment's record names as its author (`RangeComment.author`), or `null`. */
export function commentAuthorId(properties: RecordProperties | undefined): string | null {
  const author = properties?.author
  if (typeof author !== 'object' || author === null) return null
  const id = (author as { id?: unknown }).id
  return typeof id === 'string' ? id : null
}

/**
 * May this person make this one change, given the record as it stands (`stored`, `undefined`
 * when there is none)? The collection's rule first (`mayWriteCollection`); then a commenter
 * writes only their own comments, as in Google Docs: a comment they add names them as its
 * author, and a comment someone else wrote they may neither change nor delete. An editor and
 * the owner change any comment (S-6b; ADR 0236 §1.8).
 */
export function mayWriteRecord(role: ProjectRole | null, userId: string, op: RecordOp, stored: RecordProperties | undefined): boolean {
  if (!mayWriteCollection(role, op.collection)) return false
  if (may(role, 'edit')) return true
  // A commenter, on a comment: a new one names them, and one that stands must be theirs.
  if (stored === undefined) return op.op === 'create' && commentAuthorId(op.properties) === userId
  if (commentAuthorId(stored) !== userId) return false
  return op.op === 'delete' || !('author' in op.properties) || commentAuthorId(op.properties) === userId
}

/** May a person with this role change a manuscript: type, move a section, add a document? */
export function mayEditManuscript(role: ProjectRole | null): boolean {
  return may(role, 'edit')
}
