/**
 * The wire between a studio and the project server (S-3; ADR 0236 §4): what a studio says
 * to the one Durable Object that holds a shared project, and what the object says back.
 * Plain JSON text over a WebSocket, one frame per message, parsed strictly both ways in the
 * style of the co-writing link's own protocol (ADR 0235, removed by S-10) and of
 * `@katib/core/handoffPage`: `hasExactlyKeys`, so an extra or missing field is refused outright, never a best-effort
 * guess. A frame that "mostly" parses is exactly how a corrupted or hostile payload gets
 * treated as real content.
 *
 * The shapes follow three named precedents and add nothing of their own:
 *  - The manuscript is `prosemirror-collab` with the server as the central authority, as the
 *    ProseMirror website's collab demo server runs it (grounding part C §1): a client submits
 *    steps against a version; the server confirms them, in order, with the client id of each
 *    step; a client too far behind gets the whole document.
 *  - Everything else is records by id (`records.ts`), the server ordering them, the last value
 *    winning per property (Figma, `research/live-records-by-id.md`).
 *  - A section move goes as what the person meant, "this section before that one", and the
 *    server performs it on its current document (ADR 0236 §4, "Moves").
 *
 * Every frame that names a document carries its id. Who sent a frame is never taken from the
 * frame: the server knows the person from the signed-in socket, and stamps their id, name and
 * colour itself.
 *
 * A client counts the frames it sends that change records, move a section or add a document
 * (`ref`, from 1). The server keeps the last number it accepted from each client, so a frame
 * sent again after a dropped connection is never applied twice, and it answers every
 * confirmation and refusal with the number, so the client knows which of its changes it is.
 */

import type { RecordOp, RecordProperties } from './records'
import { isProjectRole, type ProjectRole } from './roles'

// ---------------------------------------------------------------------------
// Limits
// ---------------------------------------------------------------------------

export const SHARED_PROJECT_LIMITS = {
  /**
   * One WebSocket message's ceiling, in UTF-8 bytes: 1 MiB. Cloudflare lets a Durable Object
   * receive a WebSocket message of up to 32 MiB ("WebSocket message size | 32 MiB (only for
   * received messages)", developers.cloudflare.com/durable-objects/platform/limits/, read
   * 2026-09-23); a thirty-second of that stays well under it. Anything larger goes in pieces.
   */
  maxWireFrameBytes: 1_048_576,
  /** The largest frame the server joins back together from pieces: 16 MiB. */
  maxJoinedFrameBytes: 16_777_216,
  /** Steps kept per document, as the reference server caps its history (`MAX_STEP_HISTORY`). */
  maxStepHistory: 10_000,
  /** The longest id any frame may carry: a client, a document, a section, a record, a collection. */
  maxIdLength: 200,
} as const

/**
 * The close code the server ends a socket with when the person no longer has access: their
 * membership was removed, or the link's access they came in by was turned off (S-5). An
 * application code (4000 to 4999 are the application's own, RFC 6455 §7.4.2), 4403 after
 * HTTP's "Forbidden". A studio that sees it does not reconnect; the Worker would refuse it.
 */
export const ACCESS_ENDED_CLOSE_CODE = 4403

/**
 * The version of this wire and of the manuscript's shape together (G-1; ADR 0240 §1, D-1). A
 * studio says it in the socket's address (`…/live?protocol=2`) and on the routes that carry a
 * document; a missing one is 1, every studio before G-1.
 *
 * The rule: any change to `canvasSchema` or to a frame that the other side's strict parser
 * would refuse raises the protocol (`protocol.test.ts` fails until it is), and the server
 * deploys first. A breaking change (a node, mark or attribute removed or renamed, a content
 * expression narrowed) is Fowler's expand and contract, in two deploys: the first raises the
 * protocol and compacts every document to a checkpoint at its current version on wake, with
 * the old schema still in code; the second ships the new schema and an upgrade function over
 * checkpoints and snapshots only. It needs its own ADR section in the unit that proposes it.
 *
 * So does a change in what every copy must do alike with the same frames. Protocol 2 (ADR
 * 0245 §5) keeps protocol 1's shape: the typing copy re-anchors everyone's records and sends
 * them, and from 2 a record never takes text typed at its edge, so a copy still on 1 would
 * keep growing records for everyone.
 *
 * Protocol 3 (S-13, ADR 0236 §2a) adds `animal` to each person here: someone in the project by
 * its link alone shows as an anonymous animal. The server still serves 2 and sends a studio on
 * 2 each person without the key (`personOnProtocol`), the name already "Anonymous Panda".
 *
 * Protocol 4 (S-16, ADR 0236 §6) adds to each person here their profile picture (`picture`) and
 * whether they are looking at the project now (`away`), which a studio says in its presence
 * (`away`, left out by a studio on 3 or below); and the `requests` frame, how many requests for
 * access wait, sent to those who may answer them. A studio on 3 is sent each person without the
 * two keys and no `requests` frame.
 *
 * Protocol 5 (S-17, ADR 0236) adds the suggestion marks and the paragraph's `split` and `join`,
 * canvas schema 2, and each person's colour to the join's answer (`ProjectFrame.colors`).
 *
 * Protocol 6 (VD-18, ADR 0257) adds the paragraph's `lang` and `unchecked`, canvas schema 3.
 *
 * Protocol 7 (C9-1, ADR 0259 point 1) adds to a studio's steps which of them were made with the
 * connection down, and on what version (`SubmitStepsFrame.offline`), and the `returned` frame, a
 * page kept because such steps took out somebody else's words. The server still serves 6: a
 * studio on 6 sends no `offline`, so nothing is kept for its returns, and is sent no `returned`.
 *
 * Protocol 8 (C9-2, ADR 0259 point 2) keeps protocol 7's shape: a new material is the project's
 * (`sharedMaterials`), and a link names a material any page may store. A copy on 7 reads a link
 * against its own page's materials alone, so it shows a whole one as a link whose material is gone.
 *
 * Protocol 9 (SU-1, ADR 0262) keeps the shape too: a section may hold lines with other takes (`line:`,
 * `take:`). A copy on 8 does not move them with their words, and drops the second joke's where it joins two.
 *
 * Protocol 10 (C9-6, ADR 0259 point 5) keeps the shape as well: a section may hold passages linked to
 * facts (`fact:`), which a copy on 9 would leave behind their words, and lose in the same way.
 *
 * Protocol 11 (C9-8, ADR 0259 point 8) keeps the shape too: a section may hold words that stand until a
 * day, with the usual ones under them (`until:`, `usual:`, `ends:`). A copy on 10 would not move the mark
 * with its words, and drops the usual words of the second part where it joins two.
 *
 * Protocol 12 (C9-11, ADR 0259 point 9) keeps the shape: what went out is two collections more
 * (`handOvers`, `wentOut`). A server on 11 refuses a change that writes one (`mayWriteCollection`), and a
 * project that holds one, so a studio on 12 waits for the server as for any newer one. The server still
 * serves 11: that studio reads past both, sends only what it changed, and so takes nothing away.
 *
 * Protocol 13 (C9-12, ADR 0259 point 10) adds to the project frame what somebody was invited to where
 * it is not the whole project, or not for good (`ProjectFrame.limits`). A copy on 11 or 12 is served as it
 * was; one whose person has some pages only is refused, since it would show the rest as gone.
 */
export const SHARED_PROJECT_PROTOCOL = 13

/** The first protocol whose studio can stand on some of a project's pages. */
export const SOME_PAGES_PROTOCOL = 13

/** The oldest protocol the server still serves. A studio below it is refused with
 *  `UPDATE_REQUIRED_CLOSE_CODE`. Raised with the protocol to 2 (ADR 0245 §5): a copy on 1, or
 *  one that says none, is closed with 4426 and told to update. Raised to 5 with it (S-17): a
 *  copy on 4 or below cannot read a suggestion's marks, so it updates before it opens a project.
 *  And to 6 (VD-18): a copy on 5 would drop which Arabic a paragraph is in from what it writes. And
 *  to 8 with it (C9-2): a person on 7 would mend or take off links that are whole, for everyone. And
 *  to 9 (SU-1): a person on 8 could lose another's ending without a word to either, and
 *  to 10 (C9-6): one on 9 could lose which words rest on a fact, and
 *  to 11 (C9-8): one on 10 could lose the usual words of a passage. */
export const MIN_SHARED_PROJECT_PROTOCOL = 11

/**
 * The close code the server ends a socket with when the studio is older than the server serves
 * (below `MIN_SHARED_PROJECT_PROTOCOL`): 4426, after HTTP's 426 "Upgrade Required", in
 * `ACCESS_ENDED_CLOSE_CODE`'s idiom. The studio does not reconnect; it looks for the new app,
 * and its changes wait in the device's copy for the reload.
 */
export const UPDATE_REQUIRED_CLOSE_CODE = 4426

/** The close code for a studio newer than the server (above `SHARED_PROJECT_PROTOCOL`): 4503,
 *  after HTTP's 503. The server has not been updated to this studio yet; the studio tries again
 *  in a minute. */
export const SERVER_BEHIND_CLOSE_CODE = 4503

/**
 * What a server running this code does for a studio that says `said` (the `protocol` query
 * parameter, `null` when there is none): `serve` it, refuse it as too old (`update-required`) or
 * too new (`server-behind`), or `bad`, a value no studio sends.
 */
export function protocolAnswer(said: string | null): 'serve' | 'update-required' | 'server-behind' | 'bad' {
  const protocol = said === null ? 1 : /^\d{1,9}$/.test(said) ? Number(said) : null
  if (protocol === null) return 'bad'
  if (protocol < MIN_SHARED_PROJECT_PROTOCOL) return 'update-required'
  if (protocol > SHARED_PROJECT_PROTOCOL) return 'server-behind'
  return 'serve'
}

/** The client id the server stamps on the steps of a move it performed itself. No client may
 *  use it: a client's id always starts with its person's id and a colon. */
export const SERVER_CLIENT_ID = 'server'

// ---------------------------------------------------------------------------
// Client to server
// ---------------------------------------------------------------------------

/** One document a client already holds, and the version its copy stands at. */
export interface HeldDocument {
  readonly documentId: string
  readonly version: number
}

/**
 * Join, or join again after a dropped connection. `clientId` is the client's own id, kept for
 * the life of the client object across reconnects (`prosemirror-collab` recognises a client's
 * own confirmed steps by it); it must start with the signed-in person's id and a colon.
 * `documents` is every document the client already holds; empty on a first join.
 */
export interface JoinFrame {
  readonly t: 'join'
  readonly clientId: string
  readonly documents: readonly HeldDocument[]
}

/**
 * Steps made with the connection down (C9-1): the first `steps` of a frame's, written on the
 * document as it stood at version `since`, before whatever others have done to it meanwhile.
 * `kept` is the version record the studio kept its own page as before the merge ("Offline
 * changes by [name], [time]"), or `null` when it kept none.
 */
export interface OfflineSteps {
  readonly since: number
  readonly steps: number
  readonly kept: string | null
}

/** Steps for one document (`sendableSteps`' own shape), against `version`. `offline` (protocol
 *  7) when some of them were made with the connection down; none, they were not. */
export interface SubmitStepsFrame {
  readonly t: 'steps'
  readonly documentId: string
  readonly version: number
  readonly steps: readonly unknown[]
  readonly offline?: OfflineSteps
}

/** Record changes, applied by the server all together or not at all. */
export interface SubmitRecordsFrame {
  readonly t: 'records'
  readonly ref: number
  readonly ops: readonly RecordOp[]
}

/** Move a section before another one, or to the end (`before: null`). */
export interface MoveSectionFrame {
  readonly t: 'move'
  readonly ref: number
  readonly documentId: string
  readonly sectionId: string
  readonly before: string | null
}

/** Add a new document to the project, its manuscript as ProseMirror JSON. */
export interface AddDocumentFrame {
  readonly t: 'add-document'
  readonly ref: number
  readonly documentId: string
  readonly doc: unknown
}

/**
 * Where I am: the document I am in (`null` for none), and my selection in it, true of that
 * document at `version` (a confirmed version: a client sends this only while it has no
 * unconfirmed steps there, as the studio's own co-writing presence does). `away` (protocol 4):
 * the project is not in front of me, its tab hidden, so my face shows faded (S-16,
 * `faces-of-who-is-here.md` row 5, Notion: "not currently looking at the page"); a studio on 3
 * or below leaves it out, which is never away.
 */
export interface SendPresenceFrame {
  readonly t: 'presence'
  readonly documentId: string | null
  readonly version: number | null
  readonly anchor: number | null
  readonly head: number | null
  readonly away?: boolean
}

/** One numbered slice of a frame too large to send whole (`pieces.ts`). Either direction. */
export interface PieceFrame {
  readonly t: 'piece'
  readonly batch: string
  readonly index: number
  readonly count: number
  readonly chunk: string
}

export type ClientFrame =
  | JoinFrame
  | SubmitStepsFrame
  | SubmitRecordsFrame
  | MoveSectionFrame
  | AddDocumentFrame
  | SendPresenceFrame
  | PieceFrame

// ---------------------------------------------------------------------------
// Server to client
// ---------------------------------------------------------------------------

/** One document in the answer to a join: its version, and the whole manuscript, or `null`
 *  when the client holds it at a version the step log still reaches (the missing steps follow
 *  as `steps` frames). */
export interface ProjectDocument {
  readonly documentId: string
  readonly version: number
  readonly doc: unknown
}

/**
 * The answer to a join: the person's role; `ref`, the last change of this client's that the
 * server accepted (everything numbered up to it is in what follows); `seq`, the last record
 * change the snapshot holds; every record; every document; and `colors`, each person's colour
 * in this project by their id (`person_color`, S-14), everyone given one so far, this person
 * included. Someone given one later comes with it in `presence`. Protocol 4 on.
 */
export interface ProjectFrame {
  readonly t: 'project'
  readonly role: ProjectRole
  readonly ref: number
  readonly seq: number
  readonly collections: RecordsCollections
  readonly documents: readonly ProjectDocument[]
  readonly colors: Readonly<Record<string, number>>
  /** Absent for somebody on the whole project with no end. Protocol 13 on. */
  readonly limits?: PlaceLimits
}

/** What somebody has of a project where it is less than all of it: some of its pages, and until when.
 *  `now` is the server's clock as it said so, since the moment is by that clock. */
export interface PlaceLimits {
  readonly somePages: boolean
  readonly until: number | null
  readonly now: number
}

export type RecordsCollections = Readonly<Record<string, Readonly<Record<string, RecordProperties>>>>

/**
 * Steps the server accepted for one document, `version` being the version before them, with
 * each step's client id. `move` is present when the server made these steps itself, moving a
 * section for client `origin` (its frame `ref`); a move that changed nothing has no steps.
 */
export interface ConfirmedStepsFrame {
  readonly t: 'steps'
  readonly documentId: string
  readonly version: number
  readonly steps: readonly unknown[]
  readonly clientIDs: readonly string[]
  readonly move?: { readonly origin: string; readonly ref: number }
}

/** One document whole: a client too far behind, a client whose steps were refused, or a
 *  document just added. */
export interface DocumentFrame {
  readonly t: 'document'
  readonly documentId: string
  readonly version: number
  readonly doc: unknown
}

/** Record changes the server accepted: their sequence number, who made them (`by`, the
 *  person's id), when (`at`, milliseconds), and the client and frame they came from. `ops` are
 *  only those that changed something, so it may be empty: a change to a record someone had
 *  deleted is still an answer to its sender. */
export interface ConfirmedRecordsFrame {
  readonly t: 'records'
  readonly seq: number
  readonly by: string
  readonly at: number
  readonly origin: string
  readonly ref: number
  readonly ops: readonly RecordOp[]
}

/** The animals someone here by the link alone shows as (S-13), in the order they are given,
 *  the first one free (`visitors.ts`). On the wire, so here with the frame that carries one. */
export const ANONYMOUS_ANIMALS = ['panda', 'rabbit', 'squirrel', 'turtle'] as const
export type AnonymousAnimal = (typeof ANONYMOUS_ANIMALS)[number]

export function isAnonymousAnimal(value: unknown): value is AnonymousAnimal {
  return typeof value === 'string' && (ANONYMOUS_ANIMALS as readonly string[]).includes(value)
}

/** One person here: one open studio (a person with two tabs open is here twice). */
export interface Person {
  /** The client's id. */
  readonly id: string
  readonly userId: string
  /** The name the others see: "Anonymous Panda" for someone here by the link alone (S-13). */
  readonly name: string
  /** The animal someone here by the link alone shows as (S-13), `null` for someone invited by
   *  name. Protocol 3 on; a studio on 2 is sent the person without it (`personOnProtocol`). */
  readonly animal: AnonymousAnimal | null
  /** Their profile picture, an `https:` address their account holds (Google's), or `null` for
   *  none and for someone shown as an animal (S-16). Protocol 4 on. */
  readonly picture: string | null
  /** The project is not in front of them now (S-16, `SendPresenceFrame.away`). Protocol 4 on. */
  readonly away: boolean
  /** Their colour in this project (`person_color`, S-14): their caret's, their changes' in the
   *  history and their suggestions'. The studio draws it as one of its five (`colourIndex`, `sharedProjectsEngine.ts`). */
  readonly color: number
  readonly documentId: string | null
  readonly version: number | null
  readonly anchor: number | null
  readonly head: number | null
}

/** Everyone here, whole, each time anyone arrives, leaves or moves. */
export interface PresenceFrame {
  readonly t: 'presence'
  readonly people: readonly Person[]
}

/** This person's role changed while they were here (S-5): someone who may share changed it,
 *  or the link's role changed. Everything they send from now on is checked against it. */
export interface RoleFrame {
  readonly t: 'role'
  readonly role: ProjectRole
}

/** How many requests for access wait on the project (S-16; `a-waiting-access-request.md` row 6,
 *  the dot on Share), sent to each person here who may answer them as they join and whenever
 *  the number changes. Protocol 4 on. */
export interface RequestsFrame {
  readonly t: 'requests'
  readonly waiting: number
}

/**
 * Somebody came back from offline and their changes took out words somebody else had written
 * since (C9-1, ADR 0259 point 1), so the page was kept as it stood before them. Sent once to the
 * person who came back (`by`, named `name`) and once to each person whose words went, here now or
 * the next time they open a page of the project. `before` is that version of the document's history, by its id, its time
 * and its name; `kept` the returning person's own page, a version among the project's records, or
 * `null`. Protocol 7 on.
 */
export interface ReturnedFrame {
  readonly t: 'returned'
  readonly documentId: string
  readonly by: string
  readonly name: string
  readonly before: { readonly id: number; readonly at: number; readonly name: string }
  readonly kept: string | null
}

export const REFUSAL_REASONS = ['bad-frame', 'not-allowed', 'gone', 'exists', 'too-large', 'no-project', 'storage-full'] as const
export type RefusalReason = (typeof REFUSAL_REASONS)[number]

/**
 * A change the server did not accept, and why: `bad-frame` (malformed, or steps that do not
 * apply), `not-allowed` (the sender's role), `gone` (a move whose section or target no longer
 * exists), `exists` (a document id already in the project), `too-large` (more than storage
 * holds in one row), `no-project` (the project has not been created on the server),
 * `storage-full` (the project's owner has reached their storage limit; ADR 0240 §4, sent from
 * G-2, and in protocol 1 from the start so that the limit needs no raise). `ref`
 * names the refused frame; `documentId` the document. Refused steps are followed by the
 * document whole, so the sender starts again from what is there.
 */
export interface RefusedFrame {
  readonly t: 'refused'
  readonly reason: RefusalReason
  readonly ref?: number
  readonly documentId?: string
}

export type ServerFrame =
  | ProjectFrame
  | ConfirmedStepsFrame
  | DocumentFrame
  | ConfirmedRecordsFrame
  | PresenceFrame
  | RoleFrame
  | RequestsFrame
  | ReturnedFrame
  | RefusedFrame
  | PieceFrame

// ---------------------------------------------------------------------------
// Parsing — strict both ways
// ---------------------------------------------------------------------------

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasExactlyKeys(record: Record<string, unknown>, keys: readonly string[]): boolean {
  const actual = Object.keys(record)
  return actual.length === keys.length && keys.every((key) => actual.includes(key))
}

/** The keys `required`, plus each of `optional` the record actually has. */
function withOptional(record: Record<string, unknown>, required: readonly string[], optional: readonly string[]): string[] {
  return [...required, ...optional.filter((key) => key in record)]
}

export function isId(value: unknown): value is string {
  return typeof value === 'string' && value !== '' && value.length <= SHARED_PROJECT_LIMITS.maxIdLength
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function isRef(value: unknown): value is number {
  return isCount(value) && value >= 1
}

function isCountOrNull(value: unknown): value is number | null {
  return value === null || isCount(value)
}

function isIdOrNull(value: unknown): value is string | null {
  return value === null || isId(value)
}

export function parseRecordOp(value: unknown): RecordOp | null {
  if (!isPlainObject(value)) return null
  if (value.op === 'delete') {
    return hasExactlyKeys(value, ['op', 'collection', 'id']) && isId(value.collection) && isId(value.id)
      ? { op: 'delete', collection: value.collection, id: value.id }
      : null
  }
  if (value.op === 'create' || value.op === 'set') {
    return hasExactlyKeys(value, ['op', 'collection', 'id', 'properties']) &&
      isId(value.collection) &&
      isId(value.id) &&
      isPlainObject(value.properties)
      ? { op: value.op, collection: value.collection, id: value.id, properties: value.properties }
      : null
  }
  return null
}

function parseRecordOps(value: unknown, allowEmpty = false): readonly RecordOp[] | null {
  if (!Array.isArray(value) || (value.length === 0 && !allowEmpty)) return null
  const ops: RecordOp[] = []
  for (const item of value) {
    const op = parseRecordOp(item)
    if (!op) return null
    ops.push(op)
  }
  return ops
}

/** Collection name to record id to properties; property VALUES are the studio's own and are
 *  not looked into, as a manuscript's content is checked only where it is applied. */
export function parseCollections(value: unknown): RecordsCollections | null {
  if (!isPlainObject(value)) return null
  for (const [name, collection] of Object.entries(value)) {
    if (!isId(name) || !isPlainObject(collection)) return null
    for (const [id, record] of Object.entries(collection)) {
      if (!isId(id) || !isPlainObject(record)) return null
    }
  }
  return value as RecordsCollections
}

function parseSteps(value: unknown): readonly unknown[] | null {
  return Array.isArray(value) && value.length > 0 && value.every(isPlainObject) ? value : null
}

function parsePiece(value: Record<string, unknown>): PieceFrame | null {
  if (!hasExactlyKeys(value, ['t', 'batch', 'index', 'count', 'chunk'])) return null
  if (!isId(value.batch) || !isCount(value.index) || !isRef(value.count)) return null
  if (value.index >= value.count || typeof value.chunk !== 'string') return null
  return { t: 'piece', batch: value.batch, index: value.index, count: value.count, chunk: value.chunk }
}

function parseJoin(value: Record<string, unknown>): JoinFrame | null {
  if (!hasExactlyKeys(value, ['t', 'clientId', 'documents']) || !isId(value.clientId) || !Array.isArray(value.documents)) return null
  const documents: HeldDocument[] = []
  const seen = new Set<string>()
  for (const item of value.documents) {
    if (!isPlainObject(item) || !hasExactlyKeys(item, ['documentId', 'version'])) return null
    if (!isId(item.documentId) || !isCount(item.version) || seen.has(item.documentId)) return null
    seen.add(item.documentId)
    documents.push({ documentId: item.documentId, version: item.version })
  }
  return { t: 'join', clientId: value.clientId, documents }
}

function parseSubmitSteps(value: Record<string, unknown>): SubmitStepsFrame | null {
  if (!hasExactlyKeys(value, withOptional(value, ['t', 'documentId', 'version', 'steps'], ['offline']))) return null
  if (!isId(value.documentId) || !isCount(value.version)) return null
  const steps = parseSteps(value.steps)
  if (!steps) return null
  const base = { t: 'steps' as const, documentId: value.documentId, version: value.version, steps }
  if (!('offline' in value)) return base
  const offline = value.offline
  if (!isPlainObject(offline) || !hasExactlyKeys(offline, ['since', 'steps', 'kept']) || !isIdOrNull(offline.kept)) return null
  // Made on this version or an older one, and no more of them than there are.
  if (!isCount(offline.since) || offline.since > value.version || !isRef(offline.steps) || offline.steps > steps.length) return null
  return { ...base, offline: { since: offline.since, steps: offline.steps, kept: offline.kept } }
}

function parseSubmitRecords(value: Record<string, unknown>): SubmitRecordsFrame | null {
  if (!hasExactlyKeys(value, ['t', 'ref', 'ops']) || !isRef(value.ref)) return null
  const ops = parseRecordOps(value.ops)
  return ops ? { t: 'records', ref: value.ref, ops } : null
}

function parseMove(value: Record<string, unknown>): MoveSectionFrame | null {
  if (!hasExactlyKeys(value, ['t', 'ref', 'documentId', 'sectionId', 'before'])) return null
  if (!isRef(value.ref) || !isId(value.documentId) || !isId(value.sectionId) || !isIdOrNull(value.before)) return null
  if (value.before === value.sectionId) return null
  return { t: 'move', ref: value.ref, documentId: value.documentId, sectionId: value.sectionId, before: value.before }
}

function parseAddDocument(value: Record<string, unknown>): AddDocumentFrame | null {
  if (!hasExactlyKeys(value, ['t', 'ref', 'documentId', 'doc'])) return null
  if (!isRef(value.ref) || !isId(value.documentId) || !isPlainObject(value.doc)) return null
  return { t: 'add-document', ref: value.ref, documentId: value.documentId, doc: value.doc }
}

/** A place in a document: no document and no positions; or a document, with both positions
 *  and their version, or none of the three. */
function isPlace(documentId: unknown, version: unknown, anchor: unknown, head: unknown): boolean {
  if (!isIdOrNull(documentId) || !isCountOrNull(version) || !isCountOrNull(anchor) || !isCountOrNull(head)) return false
  const positions = [version, anchor, head]
  if (documentId === null) return positions.every((item) => item === null)
  return positions.every((item) => item === null) || positions.every((item) => item !== null)
}

function parseSendPresence(value: Record<string, unknown>): SendPresenceFrame | null {
  if (!hasExactlyKeys(value, withOptional(value, ['t', 'documentId', 'version', 'anchor', 'head'], ['away']))) return null
  if (!isPlace(value.documentId, value.version, value.anchor, value.head)) return null
  if ('away' in value && typeof value.away !== 'boolean') return null
  // Its keys are exactly the frame's, each checked: the value itself, as `parseCollections` does.
  return value as unknown as SendPresenceFrame
}

/** `value` (already-parsed JSON) to a frame a client sends, or `null` for anything malformed. */
export function parseClientFrame(value: unknown): ClientFrame | null {
  if (!isPlainObject(value)) return null
  switch (value.t) {
    case 'join':
      return parseJoin(value)
    case 'steps':
      return parseSubmitSteps(value)
    case 'records':
      return parseSubmitRecords(value)
    case 'move':
      return parseMove(value)
    case 'add-document':
      return parseAddDocument(value)
    case 'presence':
      return parseSendPresence(value)
    case 'piece':
      return parsePiece(value)
    default:
      return null
  }
}

function parseProjectDocuments(value: unknown): readonly ProjectDocument[] | null {
  if (!Array.isArray(value)) return null
  const documents: ProjectDocument[] = []
  const seen = new Set<string>()
  for (const item of value) {
    if (!isPlainObject(item) || !hasExactlyKeys(item, ['documentId', 'version', 'doc'])) return null
    if (!isId(item.documentId) || !isCount(item.version) || seen.has(item.documentId)) return null
    if (item.doc !== null && !isPlainObject(item.doc)) return null
    seen.add(item.documentId)
    documents.push({ documentId: item.documentId, version: item.version, doc: item.doc })
  }
  return documents
}

function parseProject(value: Record<string, unknown>): ProjectFrame | null {
  if (!hasExactlyKeys(value, withOptional(value, ['t', 'role', 'ref', 'seq', 'collections', 'documents', 'colors'], ['limits']))) return null
  const limits = 'limits' in value ? parsePlaceLimits(value.limits) : undefined
  if (limits === null || !isProjectRole(value.role) || !isCount(value.ref) || !isCount(value.seq)) return null
  const collections = parseCollections(value.collections)
  const documents = parseProjectDocuments(value.documents)
  // Each person's colour by their id; an id is only ever looked up, so its colour is all to check.
  const colors = value.colors
  if (!collections || !documents || !isPlainObject(colors) || !Object.values(colors).every(isCount)) return null
  return { t: 'project', role: value.role, ref: value.ref, seq: value.seq, collections, documents, colors: colors as Record<string, number>, ...(limits && { limits }) }
}

export function parsePlaceLimits(value: unknown): PlaceLimits | null {
  if (!isPlainObject(value) || !hasExactlyKeys(value, ['somePages', 'until', 'now'])) return null
  if (typeof value.somePages !== 'boolean' || !isCountOrNull(value.until) || !isCount(value.now)) return null
  return { somePages: value.somePages, until: value.until, now: value.now }
}

function parseConfirmedSteps(value: Record<string, unknown>): ConfirmedStepsFrame | null {
  if (!hasExactlyKeys(value, withOptional(value, ['t', 'documentId', 'version', 'steps', 'clientIDs'], ['move']))) return null
  if (!isId(value.documentId) || !isCount(value.version)) return null
  if (!Array.isArray(value.steps) || !value.steps.every(isPlainObject)) return null
  if (!Array.isArray(value.clientIDs) || value.clientIDs.length !== value.steps.length || !value.clientIDs.every(isId)) return null
  const base = {
    t: 'steps' as const,
    documentId: value.documentId,
    version: value.version,
    steps: value.steps,
    clientIDs: value.clientIDs as string[],
  }
  if (!('move' in value)) return value.steps.length > 0 ? base : null
  const move = value.move
  if (!isPlainObject(move) || !hasExactlyKeys(move, ['origin', 'ref']) || !isId(move.origin) || !isRef(move.ref)) return null
  return { ...base, move: { origin: move.origin, ref: move.ref } }
}

function parseDocument(value: Record<string, unknown>): DocumentFrame | null {
  if (!hasExactlyKeys(value, ['t', 'documentId', 'version', 'doc'])) return null
  if (!isId(value.documentId) || !isCount(value.version) || !isPlainObject(value.doc)) return null
  return { t: 'document', documentId: value.documentId, version: value.version, doc: value.doc }
}

function parseConfirmedRecords(value: Record<string, unknown>): ConfirmedRecordsFrame | null {
  if (!hasExactlyKeys(value, ['t', 'seq', 'by', 'at', 'origin', 'ref', 'ops'])) return null
  if (!isRef(value.seq) || !isId(value.by) || !isCount(value.at) || !isId(value.origin) || !isRef(value.ref)) return null
  const ops = parseRecordOps(value.ops, true)
  return ops ? { t: 'records', seq: value.seq, by: value.by, at: value.at, origin: value.origin, ref: value.ref, ops } : null
}

/** A person as a studio speaking `protocol` reads them: before 4, without `picture` and `away`
 *  (S-16); before 3, without `animal` too (S-13). */
export function personOnProtocol(person: Person, protocol: number): Person | Omit<Person, 'picture' | 'away'> | Omit<Person, 'picture' | 'away' | 'animal'> {
  if (protocol >= 4) return person
  const { picture: _picture, away: _away, ...three } = person
  if (protocol >= 3) return three
  const { animal: _animal, ...two } = three
  return two
}

/** The longest picture address a frame carries: Google's are well under it. */
const MAX_PICTURE_LENGTH = 2048

/** A profile picture's address: `https:` only, so a page never loads one any other way. */
export function isPictureAddress(value: unknown): value is string {
  return typeof value === 'string' && value.length <= MAX_PICTURE_LENGTH && value.startsWith('https://')
}

function parsePerson(value: unknown): Person | null {
  if (!isPlainObject(value)) return null
  if (!hasExactlyKeys(value, ['id', 'userId', 'name', 'animal', 'picture', 'away', 'color', 'documentId', 'version', 'anchor', 'head'])) return null
  if (!isId(value.id) || !isId(value.userId) || typeof value.name !== 'string' || !isCount(value.color)) return null
  if (value.animal !== null && !isAnonymousAnimal(value.animal)) return null
  if (value.picture !== null && !isPictureAddress(value.picture)) return null
  if (typeof value.away !== 'boolean') return null
  if (!isPlace(value.documentId, value.version, value.anchor, value.head)) return null
  // Its keys are exactly a person's, each checked: the value itself, as `parseCollections` does.
  return value as unknown as Person
}

function parsePresence(value: Record<string, unknown>): PresenceFrame | null {
  // Each frame below whose keys are exactly checked is the value itself, as `parseCollections` is.
  const ok = hasExactlyKeys(value, ['t', 'people']) && Array.isArray(value.people) && value.people.every((item) => parsePerson(item) !== null)
  return ok ? (value as unknown as PresenceFrame) : null
}

function parseRole(value: Record<string, unknown>): RoleFrame | null {
  return hasExactlyKeys(value, ['t', 'role']) && isProjectRole(value.role) ? (value as unknown as RoleFrame) : null
}

function parseRequests(value: Record<string, unknown>): RequestsFrame | null {
  return hasExactlyKeys(value, ['t', 'waiting']) && isCount(value.waiting) ? (value as unknown as RequestsFrame) : null
}

function parseReturned(value: Record<string, unknown>): ReturnedFrame | null {
  if (!hasExactlyKeys(value, ['t', 'documentId', 'by', 'name', 'before', 'kept'])) return null
  const { before } = value
  if (!isPlainObject(before) || !hasExactlyKeys(before, ['id', 'at', 'name']) || !isRef(before.id) || !isCount(before.at) || typeof before.name !== 'string') return null
  return isId(value.documentId) && isId(value.by) && typeof value.name === 'string' && isIdOrNull(value.kept) ? (value as unknown as ReturnedFrame) : null
}

function parseRefused(value: Record<string, unknown>): RefusedFrame | null {
  if (!hasExactlyKeys(value, withOptional(value, ['t', 'reason'], ['ref', 'documentId']))) return null
  if (typeof value.reason !== 'string' || !(REFUSAL_REASONS as readonly string[]).includes(value.reason)) return null
  if ('ref' in value && !isRef(value.ref)) return null
  if ('documentId' in value && !isId(value.documentId)) return null
  return value as unknown as RefusedFrame
}

/** `value` (already-parsed JSON) to a frame the server sends, or `null` for anything malformed. */
export function parseServerFrame(value: unknown): ServerFrame | null {
  if (!isPlainObject(value)) return null
  switch (value.t) {
    case 'project':
      return parseProject(value)
    case 'steps':
      return parseConfirmedSteps(value)
    case 'document':
      return parseDocument(value)
    case 'records':
      return parseConfirmedRecords(value)
    case 'presence':
      return parsePresence(value)
    case 'role':
      return parseRole(value)
    case 'requests':
      return parseRequests(value)
    case 'returned':
      return parseReturned(value)
    case 'refused':
      return parseRefused(value)
    case 'piece':
      return parsePiece(value)
    default:
      return null
  }
}

/** A frame's JSON text — what goes on the wire, whole or cut into pieces (`pieces.ts`). */
export function encodeFrame(frame: ClientFrame | ServerFrame): string {
  return JSON.stringify(frame)
}

function parseText<F>(text: string, parse: (value: unknown) => F | null): F | null {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return null
  }
  return parse(value)
}

/** One message's text to a client frame, or `null` for anything that is not one. */
export function decodeClientFrame(text: string): ClientFrame | null {
  return parseText(text, parseClientFrame)
}

/** One message's text to a server frame, or `null` for anything that is not one. */
export function decodeServerFrame(text: string): ServerFrame | null {
  return parseText(text, parseServerFrame)
}
