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

import type { RangeComment, StudioDocument } from '../document'
import { pageAuthorId } from '../pageComments'
import type { Project, ProjectFact } from '../project'
import type { RecordOp, RecordProperties } from './records'
import { may, type ProjectRole } from './roles'
import { mayWithoutAccount } from './visitors'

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
  finalFor: 'record',
  promises: 'collection',
  motifs: 'collection',
  usual: 'collection',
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
  episodeStage: 'record',
  season: 'record',
  episodeNumber: 'record',
  episodeType: 'record',
  day: 'record',
  hour: 'record',
  makes: 'record',
  pinned: 'record',
  creator: 'record',
  goesTo: 'record',
  leadsTo: 'record',
  place: 'record',
  toldFrom: 'record',
  picture: 'record',

  publishedAt: 'record',
  fromIdea: 'record',
  guestIds: 'record',
  cutSeconds: 'record',
  spark: 'record',
  worries: 'collection',
  obviousTakes: 'record',
  constraints: 'collection',
  piles: 'collection',
  counted: 'collection',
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
  // One record per material deleted for good, its id the material's id, written by the project
  // server alone (`apps/share/src/projectRoom.ts`, `deleteMaterials`).
  deletedMaterials: 'collection',
  // One record per fact, its id the fact's id; what was answered and asked about it is among the
  // comments (`factToRecord`).
  facts: 'collection',
  // One record per hand-over, and one per page as it went; neither is ever changed but by letting words go
  // (`handOver.ts`).
  handOvers: 'collection',
  wentOut: 'collection',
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

/** The materials deleted for good, one record per material (ADR 0259 point 2). */
export const DELETED_MATERIALS_COLLECTION = 'deletedMaterials'

/** What the project keeps once (ADR 0259 point 5), one record per fact. */
export const FACTS_COLLECTION = 'facts'

/** What went out, and the pages as they went (ADR 0259 point 9). */
export const HAND_OVERS_COLLECTION = 'handOvers'
export const WENT_OUT_COLLECTION = 'wentOut'

/** A record per document for its `record` fields, its id the document's id. */
export const DOCUMENT_COLLECTION = 'document'

/**
 * A record change that sets a document's change time and nothing else: no change of the
 * person's own. The studio sends one while someone types (S-6b); the server keeps the records
 * snapshot it has for it (ADR 0249 point 6).
 */
export function isChangeTimeOnly(op: RecordOp): boolean {
  return op.op === 'set' && op.collection === DOCUMENT_COLLECTION && Object.keys(op.properties).every((key) => key === 'updatedAt')
}

/** A section's fields the manuscript does not hold, one record per section, its id
 *  `documentRecordId(documentId, sectionId)` (`seed.ts`), with `documentId` among its
 *  properties. */
export const SECTIONS_COLLECTION = 'sections'

/** One collection per array field of a document, read from the homes above in their order. */
export const DOCUMENT_ARRAY_COLLECTIONS = (Object.keys(DOCUMENT_FIELD_HOMES) as (keyof typeof DOCUMENT_FIELD_HOMES)[]).filter(
  (field): field is CollectionFieldOf<typeof DOCUMENT_FIELD_HOMES> => DOCUMENT_FIELD_HOMES[field] === 'collection',
)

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
  DELETED_MATERIALS_COLLECTION,
  FACTS_COLLECTION,
  HAND_OVERS_COLLECTION,
  WENT_OUT_COLLECTION,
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
 * viewer none. A name that is not one of the project's collections is written by nobody, and
 * what was deleted for good only by the server, as its owner asks (`deleteMaterials`).
 */
export function mayWriteCollection(role: ProjectRole | null, collection: string, signedOut = false): boolean {
  if (!isSharedCollection(collection) || collection === DELETED_MATERIALS_COLLECTION) return false
  // Without an account (S-13), the comments are read and never written: a comment needs a name.
  if (signedOut && COMMENT_COLLECTIONS.includes(collection)) return false
  const mayHere = signedOut ? mayWithoutAccount : may
  if (mayHere(role, 'edit')) return true
  return mayHere(role, 'comment') && COMMENT_COLLECTIONS.includes(collection)
}

/** The person a comment's record names as its author (`RangeComment.author`), or `null`.
 *  A reply names its author the same way (`CommentReply.author`, S-9). */
export function commentAuthorId(properties: RecordProperties | undefined): string | null {
  const author = properties?.author
  if (typeof author !== 'object' || author === null) return null
  const id = (author as { id?: unknown }).id
  return typeof id === 'string' ? id : null
}

/**
 * A comment's replies are part of its record (S-9; ADR 0236 §1.10), one property each: the
 * reply's id after `reply:`, holding the reply whole. The last value winning per property
 * (`records.ts`), two people replying to one comment at the same moment both keep their reply,
 * and removing a reply is setting its property to `null`, as removing any property is
 * (`read.ts`). In the studio a comment holds its replies as a list (`RangeComment.replies`);
 * `commentToRecord` and `commentFromRecord` turn one into the other, and nothing else does.
 */
export const REPLY_PROPERTY_PREFIX = 'reply:'

export function replyProperty(replyId: string): string {
  return `${REPLY_PROPERTY_PREFIX}${replyId}`
}

export function isReplyProperty(key: string): boolean {
  return key.startsWith(REPLY_PROPERTY_PREFIX)
}

function isRecordLike(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** A comment as its record holds it: every property but its list of replies, and each reply
 *  under a property of its own. */
export function commentToRecord(comment: Readonly<Record<string, unknown>>): Record<string, unknown> {
  const { replies, ...rest } = comment
  const out: Record<string, unknown> = { ...rest }
  if (Array.isArray(replies)) {
    for (const reply of replies) {
      if (isRecordLike(reply) && typeof reply.id === 'string') out[replyProperty(reply.id)] = reply
    }
  }
  return out
}

/** A comment's record read back: its replies gathered into its list, oldest first. A
 *  property holding no reply (a removed one) is passed over. */
export function commentFromRecord(properties: Readonly<Record<string, unknown>>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  const replies: Record<string, unknown>[] = []
  for (const [key, value] of Object.entries(properties)) {
    if (!isReplyProperty(key)) out[key] = value
    else if (isRecordLike(value)) replies.push(value)
  }
  if (replies.length > 0) {
    const at = (reply: Record<string, unknown>) => `${reply.createdAt ?? ''} ${reply.id ?? ''}`
    out.replies = replies.sort((a, b) => (at(a) < at(b) ? -1 : 1))
  }
  return out
}

/**
 * A fact's record is the fact without its comments, a property to each thing it holds and to each way
 * it was said (ADR 0259 point 5). What was answered and asked about it is among the project's comments,
 * each naming the fact and no document, so who may answer and what an answer keeps is decided by the
 * same rule as for a page's (`mayWriteRecord`).
 */
export const FACT_COMMENTS = 'fact'
export const factCommentToRecord = (factId: string, comment: RangeComment): Record<string, unknown> => ({ ...commentToRecord({ ...comment }), factId })

/**
 * What a project says a line at a time is a property to a line in its record, as a comment's replies
 * are, so two people who write two of them at once both keep theirs: its days (`posts.ts`,
 * `metadata.dayNotes`), what stands for a field a mailer fills in, who its emails and its messages
 * come from (`mergeFields.ts`), which kinds of piece owe a Must say line (`owes.ts`), how its
 * pages stand (`pageOrder.ts`), the names its strings and its ads went out by (`handOver.ts`), and what came
 * back about an ad (`adSheet.ts`).
 */
const LINE_BY_LINE = [['dayNotes', 'dayNote:'], ['mergeFields', 'field:'], ['senders', 'sender:'], ['owed', 'owed:'], ['folders', 'folder:'], ['folderOrder', 'folderAt:'], ['inFolder', 'inFolder:'], ['otherLanguage', 'other:'], ['outKeys', 'outKey:'], ['adNames', 'adName:'], ['refused', 'refused:'], ['adFigures', 'figure:']] as const satisfies readonly (readonly [ProjectFact, string])[]
export type LineFact = (typeof LINE_BY_LINE)[number][0]
/** Each by the prefix its lines have in the record. */
export const PROJECT_LINES: readonly (readonly [LineFact, string])[] = LINE_BY_LINE

/** A project's record fields as its record holds them. */
export function projectToRecord({ metadata, ...fields }: Readonly<Record<string, unknown>>): Record<string, unknown> {
  const rest = { ...(metadata as Record<string, object | undefined>) }
  const out: Record<string, unknown> = { ...fields, metadata: metadata && rest }
  for (const [key, prefix] of LINE_BY_LINE) {
    for (const [line, said] of Object.entries(rest[key] ?? {})) out[prefix + line] = said
    delete rest[key]
  }
  return out
}

/** The metadata of a project's record read back, each of those gathered into it. */
export function metadataFromRecord(record: Readonly<Record<string, unknown>>): unknown {
  let metadata = record.metadata
  for (const [key, prefix] of LINE_BY_LINE) {
    const lines = Object.keys(record).filter((name) => name.startsWith(prefix))
    if (lines[0]) metadata = { ...(metadata as object), [key]: Object.fromEntries(lines.map((name) => [name.slice(prefix.length), record[name]])) }
  }
  return metadata
}

/** What an answer keeps as it was given, whoever asks (ADR 0259 point 3): another answer is
 *  another record. Its replies, whether it is resolved and its place in the page are not among them. */
const ANSWER_KEPT = ['verdict', 'material', 'author', 'body', 'createdAt', 'fromSentPage'] as const

/**
 * Who answered, when, how, and to which words, as one string; `null` for a comment that is no answer.
 * The ids are not in it, so an answer that comes back in a new record, or on a copy of its page, is
 * the same answer.
 */
export function answerText(properties: RecordProperties | undefined): string | null {
  const { verdict, author, createdAt, body, fromSentPage, material } = (properties ?? {}) as Partial<RangeComment>
  if (!verdict) return null
  return JSON.stringify([author?.id, author?.name, createdAt, body, fromSentPage?.id, Boolean(material), verdict.said, Boolean(verdict.whole), (verdict.covers ?? []).map(({ title, body }) => [title, body]), ...(verdict.pictures ? [verdict.pictures.map(({ key }) => key)] : [])])
}

/**
 * May an answer come in that this record did not hold (ADR 0259 point 3)? In the name of the person
 * who sends it, whatever their role. One from a sent page is in the name typed there, whose id says
 * which page (`pageAuthorId`) and so is never an account's. Any other has to have been `given` in
 * this project before: it comes back by Undo, or with a copy of its page.
 */
function mayAnswer(userId: string, answer: RecordProperties, given: (answer: string) => boolean): boolean {
  const { author, fromSentPage } = answer as Partial<RangeComment>
  if (fromSentPage) return typeof author?.name === 'string' && author.id === pageAuthorId(fromSentPage.id, author.name)
  return author?.id === userId || given(answerText(answer)!)
}

/**
 * May this person make this one change, given the record as it stands (`stored`, `undefined`
 * when there is none)? The collection's rule first (`mayWriteCollection`); then a commenter
 * writes only their own comments, as in Google Docs: a comment they add names them as its
 * author, and a comment someone else wrote they may neither change nor delete. An editor and
 * the owner change any comment (S-6b; ADR 0236 §1.8).
 *
 * Replies (S-9): a commenter adds replies to anyone's comment, each in their own name, and
 * changes or removes only their own; on someone else's comment a change that is not only
 * replies is refused. Deleting a comment takes its replies with it, and only its author (or an
 * editor or the owner) may.
 *
 * A RESOLVED COMMENT TAKES NO NEW REPLY (the remains brief, ADR 0236 §6 "Stated limits"), on
 * the server exactly as in the studio: `CommentReplies.tsx` never offers Reply once a
 * comment's `state` is `'resolved'`, for every role alike, and this is that same rule
 * enforced here — before the editor short-circuit below, so it binds an editor and the owner
 * too. Reopening it first (a change that itself sets `state` back to `'open'`) is the only
 * way in; removing a reply (its property set to `null`) is never blocked by this, only adding
 * or changing one is.
 *
 * `given` says whether an answer (`answerText`) was given in this project before (`mayAnswer`).
 */
export function mayWriteRecord(role: ProjectRole | null, userId: string, op: RecordOp, stored: RecordProperties | undefined, signedOut = false, given: (answer: string) => boolean = () => false): boolean {
  if (!mayWriteCollection(role, op.collection, signedOut)) return false
  if (op.collection === 'comments' && op.op !== 'delete') {
    if (stored?.verdict && ANSWER_KEPT.some((key) => key in op.properties && JSON.stringify(op.properties[key]) !== JSON.stringify(stored[key]))) return false
    // A set on a record that is not there changes nothing.
    if (!stored?.verdict && op.properties.verdict && (stored || op.op === 'create') && !mayAnswer(userId, { ...stored, ...op.properties }, given)) return false
  }
  if (op.op === 'set' && stored?.state === 'resolved' && op.properties.state !== 'open') {
    for (const [key, value] of Object.entries(op.properties)) {
      if (isReplyProperty(key) && value !== null) return false
    }
  }
  if (may(role, 'edit')) return true
  // A commenter, on a comment: a new one names them, and one that stands must be theirs.
  if (op.op === 'delete') return stored !== undefined && commentAuthorId(stored) === userId
  // Every reply the change writes: one of theirs before, and theirs after (or removed).
  for (const [key, value] of Object.entries(op.properties)) {
    if (!isReplyProperty(key)) continue
    const before = stored?.[key]
    if (before !== undefined && before !== null && commentAuthorId(before as RecordProperties) !== userId) return false
    if (value !== null && commentAuthorId(value as RecordProperties) !== userId) return false
  }
  if (stored === undefined) return op.op === 'create' && commentAuthorId(op.properties) === userId
  if (commentAuthorId(stored) !== userId) return op.op === 'set' && Object.keys(op.properties).every(isReplyProperty)
  return !('author' in op.properties) || commentAuthorId(op.properties) === userId
}

/** May a person with this role change a manuscript: type, move a section, add a document? */
export function mayEditManuscript(role: ProjectRole | null): boolean {
  return may(role, 'edit')
}
