/**
 * One shared project's whole server logic (S-3; ADR 0236 §4 and §6) — a plain class, no
 * Cloudflare type anywhere in it, the shape the co-writing relay's room had (ADR 0235). `src/index.ts` is the only
 * file that knows this runs inside a Durable Object (`ProjectRoom`, one per shared project);
 * everything here talks to small interfaces instead, so the tests build it over `node:sqlite`
 * and fake sockets and exercise exactly the logic that ships.
 *
 * WHAT IT IS, BY PRECEDENT, and nothing of its own:
 *  - The text is `prosemirror-collab` with this object as the central authority, as the
 *    ProseMirror website's collab demo server is (grounding part C §1): one step log per
 *    document, steps accepted only against the current version, each one applied to the
 *    server's own copy with the canvas schema before it is kept, the log capped at 10,000
 *    steps, and a client further behind than that sent the whole document.
 *  - A section move is sent as an intent; the server performs it on its current document and
 *    sends everyone the resulting steps, and refuses a move whose section or target is gone
 *    (ADR 0236 §4, "Moves"). It inserts the section at its new place and then deletes it from
 *    the old one, so the document is valid after each step and nobody else's text moves.
 *  - Everything else is records by id, ordered by this object, the last value winning per
 *    property (`@katib/core/sharedProject`'s `records.ts`, Figma's model).
 *  - Durable Objects with WebSocket hibernation, as the co-writing relay ran them: this object
 *    can be thrown away between any two messages, so every fact that matters is in storage
 *    or in a socket's attachment. The one thing held in memory is each open document as a
 *    ProseMirror node, a cache rebuilt from storage whenever it is missing.
 *
 * Every change is checked against the sender's role (`@katib/core/sharedProject`'s
 * `mayEditManuscript`, `mayWriteCollection`, `mayWriteRecord`): a viewer changes nothing, a
 * commenter only their own comments and their own suggestions (S-17, `onlySuggestionsBy`), an
 * editor and the owner everything inside the project. The role comes from the
 * Worker, which read it from the database before it opened the socket (`projectRoutes.ts`).
 *
 * When the project's access changes (S-5: someone is removed, a role is changed, the link's
 * access is changed), the Worker sends this object the whole of it (`updateAccess`): a person
 * who no longer has a role is closed out (`ACCESS_ENDED_CLOSE_CODE`), and a person whose role
 * changed is told (`{ t: 'role' }`) and checked against the new one from then on.
 *
 * When the project leaves the server (S-8: its owner deletes it), the Worker asks this object
 * to `purge`: every socket is closed out, its history in R2 goes, and so does everything in
 * its storage (the adapter then deletes the storage itself).
 *
 * Every accepted change is written to storage, and to the change log with who made it and
 * when, BEFORE its confirmation goes out: the write is one transaction, and the sends come
 * after it (the platform also holds outgoing messages until the writes before them are
 * durable). History snapshots go to R2 from an alarm, by Notion's rule (`armHistory`): every
 * ten minutes while someone keeps changing the project, and two minutes after the last change
 * (`writeHistory`).
 *
 * Comment emails (S-9, S-15): a change that adds a comment or a reply keeps a notice for it in the
 * same transaction (`commentNotices.ts`), due `NOTICE_WAIT_MS` later, or with the notices already
 * waiting, whoever wrote them, so half an hour of the project's comments go to each reader in one
 * email, as Figma groups them. The object
 * has one alarm, so it is set for whichever is due first, the notices or the history
 * (`history_due` in `meta`); an alarm with no notice due is the history's, as every alarm was
 * before S-9.
 *
 * SOMEBODY RETURNS FROM OFFLINE (C9-1; ADR 0259 point 1): their studio says which steps it made
 * with the connection down and on what version. When those would take out words somebody else has
 * written since (`wordsLost`), the page is kept as a version first ("Before [name]'s offline
 * changes"), and only then are the steps applied; both people are told, now or when they are next
 * here (`offlineReturn.ts`). Nothing is kept for steps made while connected, nor for a return that
 * leaves everyone else's words where they are.
 *
 * A version on what is stored (G-1; ADR 0240 §1, D-1): the object keeps the canvas schema its
 * checkpoints and steps are in (`schema_version` in `meta`, written by `create`; 1 when there is
 * none), and each history snapshot carries its own (`schemaVersion`, 1 when there is none).
 * Everything is upgraded as it is read (`upgradeCanvasJSON`), and the first read after a schema
 * change writes every document again at the new version (`upgradeStored`). Nothing in R2 is
 * rewritten.
 */

import { createHash } from 'node:crypto'
import type { Node as PMNode } from 'prosemirror-model'
import { Step, Transform } from 'prosemirror-transform'
import { CANVAS_VERSIONING, canvasSchema, type CanvasVersioning } from '@katib/core/canvasSchema'
import {
  ACCESS_ENDED_CLOSE_CODE,
  DELETED_MATERIALS_COLLECTION,
  DOCUMENT_COLLECTION,
  HISTORY_EVERY_MS,
  HISTORY_QUIET_MS,
  decodeClientFrame,
  collectionsView,
  commentAuthorId,
  commentFromRecord,
  isGeneralAccess,
  isChangeTimeOnly,
  isId,
  isVersionRecordOf,
  may,
  mayEditManuscript,
  mayWriteCollection,
  mayWriteRecord,
  nextRecordState,
  parseCollections,
  PROJECT_DOCUMENTS_COLLECTION,
  PieceJoiner,
  PiecesTooLargeError,
  readWireText,
  restoreChanges,
  SERVER_CLIENT_ID,
  toWireTexts,
  versionRecords,
  anonymousName,
  freeAnimal,
  isAnonymousAnimal,
  isProjectStanding,
  personOnProtocol,
  type AddDocumentFrame,
  type ClientFrame,
  type GeneralAccess,
  type HistoryVersion,
  type HistoryVersionContent,
  type JoinFrame,
  type MoveSectionFrame,
  type OfflineSteps,
  type Person,
  type ProjectDocument,
  type ProjectRole,
  type ProjectStanding,
  type AnonymousAnimal,
  type RecordOp,
  type RecordState,
  type RecordsCollections,
  type RecordsView,
  type RefusalReason,
  type ReturnedFrame,
  type SendPresenceFrame,
  type ServerFrame,
  type SubmitRecordsFrame,
  type SubmitStepsFrame,
  SOME_PAGES_PROTOCOL,
  UPDATE_REQUIRED_CLOSE_CODE,
} from '@katib/core/sharedProject'
import {
  accessNow,
  fileKeysIn,
  isPast,
  keepingHolds,
  materialMadeHere,
  materialsOnTheirs,
  mayChangeHere,
  mayWith,
  changesSight,
  putBackHere,
  readPlace,
  sameSight,
  saysTwoPages,
  seenFrame,
  seenRecord,
  seenRecords,
  sightOf,
  sightWith,
  type Access,
  type Changed,
  type Chosen,
  type Place,
  type Sight,
  type Towards,
} from '@katib/core/sharedProject/reach'
import { saidBack } from '@katib/core/catchUp'
import { sameWhen, whenOf, type DayMove } from '@katib/core/movedDay'
import { collectionsWithout, goneMaterials, type DeletedMaterial } from '@katib/core/deleteForGood'
import type { RangeComment, StudioDocument } from '@katib/core'
import { isDay } from '@katib/core/posts'
import { documentWithoutSuggestions, onlySuggestionsBy } from '@katib/core/sharedProject/suggestions'
import { wordsLost } from '@katib/core/sharedProject/wordsLost'
import { CHECKPOINT_EVERY, fitsInARow, MAX_ROW_BYTES, MAX_STEPS_BEHIND, storedBytes, type ChangeRow, type HistoryRow, type ProjectRoomStore } from './projectRoomStore'
import { LIMITS_ON_USE } from './limits'
import { commentNoticesFor, NOTICE_WAIT_MS, readCommentNotice, suggestionNoticesFor, type CommentNotice, type CommentNoticeSender } from './commentNotices'
import { logFailure } from './failureLog'
import { accessNumberFrom } from './projectRoles'
import { changesWithoutDeleted, deletedHere, deleteFromStore, DELETING, materialsOfHistory, rewriteHistory, type AskedToDelete } from './deleteForGood'
import { beforeReturnName, keptForReturnKey, MOST_TO_TELL, toTellKey, type KeptForReturn } from './offlineReturn'

/** How soon a failed history write is tried again. */
export const HISTORY_RETRY_MS = 60 * 1000

/**
 * How long a client's row (`client`, its de-duplication `ref`) is kept once nothing more has
 * been heard from it (the remains brief, ADR 0236 §6 "Stated limits": "the per-client rows
 * are never trimmed"). Cloudflare's own point-in-time recovery for the object's storage is 30
 * days (ADR 0236 §4, "The project server"); this is that same span, comfortably longer than
 * any real reconnect — the studio's own backoff (`projectConnection.ts`) only ever retries
 * for as long as its tab stays open, never for weeks.
 */
export const CLIENT_STALE_MS = 30 * 24 * 60 * 60 * 1000

/** When the history is next to be written (`meta`), so an alarm set for comment emails leaves it be. */
const HISTORY_DUE = 'history_due'
/** When the first change since the last history write came (`meta`): the ten minutes count from it. */
const HISTORY_SINCE = 'history_since'

/** The canvas schema the stored checkpoints and steps are in (`meta`, G-1); none is 1. */
const SCHEMA_VERSION = 'schema_version'

/** What this project's history holds in R2, in bytes (`meta`, G-2): added at each snapshot
 *  written, taken off at each one a merge deletes. */
const HISTORY_BYTES = 'history_bytes'

/** What this project's materials' kept files hold in R2, in bytes (`meta`, MB-3; ADR 0249
 *  point 1): added at each file kept, taken off when its material is deleted for good (C9-4).
 *  The others go with the project, in `purge` (ADR 0254). */
const FILES_BYTES = 'files_bytes'

// ---------------------------------------------------------------------------
// The seams
// ---------------------------------------------------------------------------

/** One connected socket: send, close, and the attachment that survives hibernation. */
export interface ProjectSocket {
  send(data: string): void
  close(code?: number, reason?: string): void
  getAttachment(): unknown
  setAttachment(value: unknown): void
}

/** Who is connected right now — always asked fresh, never held onto. */
export interface ProjectSocketRegistry {
  sockets(): ProjectSocket[]
}

/** The object's one alarm (`ctx.storage.getAlarm`/`setAlarm`/`deleteAlarm`). */
export interface ProjectAlarms {
  get(): Promise<number | null>
  set(scheduledTimeMs: number): Promise<void>
  /** No alarm any more (S-8, when the project leaves the server). */
  clear(): Promise<void>
}

/** Where history snapshots go: the `HISTORY` R2 bucket. `get` answers `null` for a key it
 *  does not hold (S-7 reads the versions back). `list` and `delete` (S-8) take a project's
 *  history away: a page of keys under a prefix with the cursor to the next page (`null` for
 *  the last), and up to a page of keys deleted at once (R2's own list and delete). */
export interface HistoryBucket {
  put(key: string, body: string, customMetadata: Record<string, string>): Promise<void>
  /** `put` that fails when the snapshot's copy could not be written too (`backupCopy.ts`): what
   *  is deleted for good must leave both. Absent where there is no copy. */
  rewrite?(key: string, body: string, customMetadata: Record<string, string>): Promise<void>
  get(key: string): Promise<string | null>
  list(prefix: string, cursor: string | null): Promise<{ keys: string[]; cursor: string | null }>
  delete(keys: readonly string[]): Promise<void>
}

/** Where a material's kept file goes (MB-3; ADR 0244 §1, ADR 0249 points 1 and 8): the
 *  `MATERIAL_FILES` R2 bucket, under the key its document already names (`MaterialFile.key`),
 *  minted once on the device that added it and never naming other bytes, so the same key
 *  reaches the same bytes on the server and on every device. `get` answers `null` for a key it
 *  does not hold. A file goes when its material is deleted for good (C9-4), or with the whole
 *  project, in `purge` (ADR 0254). */
export interface MaterialFileBucket {
  has(key: string): Promise<boolean>
  put(key: string, bytes: ArrayBuffer, contentType: string): Promise<void>
  get(key: string): Promise<{ bytes: ArrayBuffer; contentType: string } | null>
  /** The bytes from `from` to `to`, both counted, of those there are (C9-3: a recording is played
   *  as it comes); `size` is the whole file's. */
  part(key: string, from: number, to: number): Promise<FilePart | null>
  list(prefix: string, cursor: string | null): Promise<{ keys: string[]; cursor: string | null }>
  delete(keys: readonly string[]): Promise<void>
}

/** Some of a kept file's bytes, and how many it has in all. */
export interface FilePart {
  bytes: ArrayBuffer
  contentType: string
  size: number
}

/** Every object under `prefix` gone, a page of keys at a time (R2's own list and delete). */
async function deleteUnder(bucket: Pick<HistoryBucket, 'list' | 'delete'>, prefix: string): Promise<void> {
  let cursor: string | null = null
  do {
    const page: { keys: string[]; cursor: string | null } = await bucket.list(prefix, cursor)
    if (page.keys.length > 0) await bucket.delete(page.keys)
    cursor = page.cursor
  } while (cursor !== null)
}

export interface ProjectRoomDeps {
  store: ProjectRoomStore
  sockets: ProjectSocketRegistry
  alarms: ProjectAlarms
  history: HistoryBucket
  /** MB-3: where a material's kept file goes. */
  files: MaterialFileBucket
  nowMs: () => number
  /** A fresh random id, for telling sockets apart. */
  newId: () => string
  /** Tells the list of projects when this one last changed (S-5: "when each changed" in a
   *  person's library), and since G-2 what it holds on the server (`bytes`, `bytesHeld`, for its
   *  owner's 1 GB); called after history is written. Absent in tests that do not ask. */
  touch?: (projectId: string, at: number, bytes: number) => Promise<void>
  /** Whether the projects of this project's owner are at their storage limit (G-2): a new
   *  document is then refused with `storage-full`; typing never is. Absent: never full. */
  storageFull?: (projectId: string) => Promise<boolean>
  /** Tells the list of projects the project's new name when its own record's title changes
   *  (S-12: a rename shows in every person's library). Absent in tests that do not ask. */
  rename?: (projectId: string, name: string) => Promise<void>
  /** Sends the emails of comments and replies (S-9). Absent, none is kept or sent. */
  notices?: CommentNoticeSender
  /** The canvas schema's version and its upgrade (G-1): the schema's own unless a test raises it. */
  canvas?: CanvasVersioning
}

/** Who may be in the project now: every member's role, with their limits where they have any (C9-12),
 *  and what the link gives (S-5). */
export interface ProjectAccess {
  /** How many requests for access wait (S-16): told to everyone here who may answer them. */
  requestsWaiting: number
  generalAccess: GeneralAccess
  members: Record<string, Place>
}

/** The body the Worker sends when access changes, checked strictly. */
export function readProjectAccess(value: unknown): ProjectAccess | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  const body = value as Record<string, unknown>
  const keys = Object.keys(body)
  if (keys.length !== 3 || !keys.includes('generalAccess') || !keys.includes('members') || !keys.includes('requestsWaiting')) return null
  if (!isGeneralAccess(body.generalAccess)) return null
  const waiting = body.requestsWaiting
  if (typeof waiting !== 'number' || !Number.isSafeInteger(waiting) || waiting < 0) return null
  const members = body.members
  if (typeof members !== 'object' || members === null || Array.isArray(members)) return null
  for (const [userId, role] of Object.entries(members)) if (!isId(userId) || !readPlace(role)) return null
  return { generalAccess: body.generalAccess, members: members as Record<string, Place>, requestsWaiting: waiting }
}

/** The Worker tells the object who may be in the project now; `null` for any other request. */
export async function handleRoomAccessRequest(core: ProjectRoomCore, request: Request): Promise<Response | null> {
  if (request.method !== 'POST' || new URL(request.url).pathname !== '/access') return null
  const access = readProjectAccess(await request.json().catch(() => null))
  const number = accessNumberFrom(request.headers)
  if (!access || number === undefined) return new Response('Not an access list.', { status: 400 })
  core.updateAccess(access, number)
  return new Response('updated', { status: 200 })
}

/** The person on a socket, as the Worker established them (`admitToProject`). `name` is their
 *  own, for a comment's email; who is here shows someone in by the link alone as their animal. */
export interface ProjectPerson extends Access {
  userId: string
  name: string
  /** How they came in (S-13): invited by name, by the link signed in, or without an account. */
  standing: ProjectStanding
  /** The protocol their studio speaks (G-1): who is here is sent to them in its shape. */
  protocol: number
  /** Their profile picture (S-16), `null` for none and for someone shown as an animal. */
  picture: string | null
  /** How many requests for access waited when they came in (S-16): sent once they join, if they
   *  may answer them. */
  requestsWaiting: number
}

/** What a socket's attachment holds; it survives hibernation (16 KiB at most, far above this). */
interface Connection extends ProjectPerson, Access {
  /** The animal someone in by the link alone shows as (S-13); `null` for a member. */
  animal: AnonymousAnimal | null
  socketId: string
  clientId: string | null
  color: number | null
  documentId: string | null
  version: number | null
  anchor: number | null
  head: number | null
  /** The project is not in front of them now (S-16): their tab is hidden. */
  away: boolean
  /** The last list of who is here that somebody with some pages was sent, as a digest (`deliver`). */
  heard?: string
}

/**
 * A connection as its socket keeps it, which outlives a release: a hibernating socket stays open when
 * the object takes up other code (developers.cloudflare.com/durable-objects/best-practices/
 * websockets/, read 2026-12-29). So one with limits is kept a level down, where
 * the server before C9-12, were it brought back, finds no connection and closes it; that server would
 * send it the whole project. And one kept by that server names no limits, and is to the whole project,
 * as it was. One that has lost only one of its limits says nothing to go by.
 */
const kept = (connection: Connection): unknown => (connection.only === null && connection.until === null ? connection : { limited: connection })
function wasKept(value: unknown): unknown {
  if (typeof value !== 'object' || value === null) return null
  if ('limited' in value) return value.limited
  return 'only' in value || 'until' in value ? value : { ...value, only: null, until: null }
}

function isConnection(value: unknown): value is Connection {
  if (typeof value !== 'object' || value === null) return false
  const connection = value as Connection
  return (
    typeof connection.socketId === 'string' &&
    typeof connection.userId === 'string' &&
    typeof connection.name === 'string' &&
    // Their role and their limits, all three: a connection that cannot say how much it may see is
    // no connection.
    readPlace({ role: connection.role, only: connection.only, until: connection.until }) !== null &&
    isProjectStanding(connection.standing) &&
    typeof connection.protocol === 'number' &&
    (connection.animal === null || isAnonymousAnimal(connection.animal)) &&
    (connection.picture === null || typeof connection.picture === 'string') &&
    (connection.clientId === null || typeof connection.clientId === 'string')
  )
}

// ---------------------------------------------------------------------------
// The project a writer sends when they share it (`POST /api/projects`)
// ---------------------------------------------------------------------------

export interface ProjectSeed {
  name: string
  documents: { documentId: string; doc: PMNode }[]
  collections: RecordsCollections
  /** When a project in the browser's Trash went there (ACCT-1), in milliseconds; `null` for
   *  a project that is not. Only the Worker reads it, for the project's row. */
  trashedAt: number | null
}

/** `fileBytes`: what the files its materials keep come to, which the studio sends next (0 when
 *  the seed names none); only the Worker reads it, for the owner's 1 GB. */
export type SeedReading = { ok: true; seed: ProjectSeed; fileBytes: number; createKey: string | null } | { ok: false; reason: 'bad-frame' | 'too-large' }

const MAX_NAME_LENGTH = 500

/** The files new to the project that one change of somebody with some pages may name, which the file store
 *  is asked about one by one. The studio brings files in one at a time; only notes brought over from another
 *  project name several at once, the files of the sources they quote. Well over what those can be, and far
 *  under the 10,000 calls a paid Worker makes by default (Workers limits, read 2026-12-30). */
const MOST_NEW_FILES = 200

/** The keys a seed must have, and the ones it may: ACCT-1's for a project in the browser's
 *  Trash, what the files its materials keep come to (ADR 0248 point 5), and the create key that
 *  makes the same project sent again made once (ACCT-3, `projectRoutes.ts`, which answers a
 *  create without one 426). */
const SEED_KEYS = ['name', 'documents', 'collections'] as const
const SEED_OPTIONAL_KEYS = ['trashedAt', 'fileBytes', 'createKey'] as const

/** A create key: what a browser mints once for a project it makes on the account, and sends
 *  again with every retry of it. */
const CREATE_KEY = /^[A-Za-z0-9_-]{16,64}$/

/**
 * The body of `POST /api/projects`, checked whole before anything is stored: a name, every
 * document's manuscript (each one a valid document of the canvas schema) and every record
 * (only in the project's own collections), and, for a project in the browser's Trash, when it
 * went there. The Worker reads it before it writes the project's row; the object reads it again
 * before it stores anything.
 *
 * ACCT-1 (ADR 0248 point 4): a moving project brings its saved versions as records, at most
 * `versionsBroughtPerDocument` a document (`seed.ts`'s `versionsBrought`), and its deleted
 * documents as documents with no place in the project, which need nothing more here.
 */
export function readProjectSeed(value: unknown): SeedReading {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return { ok: false, reason: 'bad-frame' }
  const body = value as Record<string, unknown>
  const keys = Object.keys(body)
  if (!SEED_KEYS.every((key) => keys.includes(key))) return { ok: false, reason: 'bad-frame' }
  if (keys.some((key) => !(SEED_KEYS as readonly string[]).includes(key) && !(SEED_OPTIONAL_KEYS as readonly string[]).includes(key))) return { ok: false, reason: 'bad-frame' }
  if (typeof body.name !== 'string' || body.name.trim() === '' || body.name.length > MAX_NAME_LENGTH) return { ok: false, reason: 'bad-frame' }
  if (!Array.isArray(body.documents)) return { ok: false, reason: 'bad-frame' }
  const fileBytes = 'fileBytes' in body ? body.fileBytes : 0
  if (typeof fileBytes !== 'number' || !Number.isSafeInteger(fileBytes) || fileBytes < 0) return { ok: false, reason: 'bad-frame' }
  const createKey = 'createKey' in body ? body.createKey : null
  if (createKey !== null && (typeof createKey !== 'string' || !CREATE_KEY.test(createKey))) return { ok: false, reason: 'bad-frame' }
  let trashedAt: number | null = null
  if ('trashedAt' in body) {
    trashedAt = typeof body.trashedAt === 'string' ? Date.parse(body.trashedAt) : Number.NaN
    if (!Number.isFinite(trashedAt)) return { ok: false, reason: 'bad-frame' }
  }
  const sent = parseCollections(body.collections)
  if (!sent) return { ok: false, reason: 'bad-frame' }
  // A project that deleted something for good arrives without it, whatever sent it (C9-4).
  const deleted = Object.values(sent[DELETED_MATERIALS_COLLECTION] ?? {}) as unknown as DeletedMaterial[]
  const collections = deleted.length === 0 ? sent : collectionsWithout(sent, goneMaterials(deleted))
  for (const [name, records] of Object.entries(collections)) {
    if (name !== DELETED_MATERIALS_COLLECTION && !mayWriteCollection('owner', name)) return { ok: false, reason: 'bad-frame' }
    for (const properties of Object.values(records)) if (!fitsInARow(JSON.stringify(properties))) return { ok: false, reason: 'too-large' }
  }
  const brought = new Map<unknown, number>()
  for (const properties of Object.values(collections.versions ?? {})) brought.set(properties.documentId, (brought.get(properties.documentId) ?? 0) + 1)
  if ([...brought.values()].some((count) => count > LIMITS_ON_USE.versionsBroughtPerDocument)) return { ok: false, reason: 'bad-frame' }
  const documents: ProjectSeed['documents'] = []
  const seen = new Set<string>()
  for (const item of body.documents) {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) return { ok: false, reason: 'bad-frame' }
    const entry = item as Record<string, unknown>
    const entryKeys = Object.keys(entry)
    if (entryKeys.length !== 2 || !('documentId' in entry) || !('doc' in entry)) return { ok: false, reason: 'bad-frame' }
    if (!isId(entry.documentId) || seen.has(entry.documentId)) return { ok: false, reason: 'bad-frame' }
    const doc = readDoc(entry.doc)
    if (!doc) return { ok: false, reason: 'bad-frame' }
    if (!fitsInARow(JSON.stringify(entry.doc))) return { ok: false, reason: 'too-large' }
    seen.add(entry.documentId)
    documents.push({ documentId: entry.documentId, doc })
  }
  return { ok: true, seed: { name: body.name, documents, collections, trashedAt }, fileBytes, createKey }
}

/** ProseMirror JSON to a valid document of the canvas schema, or `null`. */
function readDoc(json: unknown): PMNode | null {
  try {
    const doc = canvasSchema.nodeFromJSON(json)
    doc.check()
    return doc.type === canvasSchema.topNodeType ? doc : null
  } catch {
    return null
  }
}

// ---------------------------------------------------------------------------
// The object
// ---------------------------------------------------------------------------

interface LoadedDocument {
  version: number
  doc: PMNode
  checkpointVersion: number
}

/** A record's properties, where there is one. */
const live = (state: RecordState | undefined) => (state && !state.deleted ? state.properties : undefined)

const pad = (value: number) => String(value).padStart(12, '0')

/** Where a document's manuscript at one version is kept in R2. */
export function documentSnapshotKey(projectId: string, documentId: string, version: number): string {
  return `${projectId}/documents/${encodeURIComponent(documentId)}/${pad(version)}.json`
}

/** Where the project's records, as they were after one change, are kept in R2. */
export function recordsSnapshotKey(projectId: string, seq: number): string {
  return `${projectId}/records/${pad(seq)}.json`
}

/** The name a restore asked for, kept until the version it names is written. */
const pendingNameKey = (documentId: string) => `pending_name:${documentId}`

/** When a question's person was reminded of it (C9-7), and how long that stands. */
const remindedKey = (commentId: string, userId: string) => `reminded:${commentId} ${userId}`
export const REMINDED_FOR_MS = 86_400_000

/** A question, as the email that reminds somebody of it needs it. */
export interface AskedQuestion {
  commentId: string
  /** The page it was asked on, by its title; empty for a fact, whose name is what is quoted. */
  page: string
  /** The titles of the pages that cannot be finished without the answer. */
  holds: string[]
  askedBy: string
  quote: string
  text: string
  /** The day it is wanted by. */
  by: string | null
}

/** The number of the last list of members taken (`updateAccess`). */
const ACCESS_NUMBER = 'access_number'

/** How far the history has read the change log for a document that did not change. */
const checkedKey = (documentId: string) => `history_checked:${documentId}`

export class ProjectRoomCore {
  /** The last accepted change's time, in memory only (`armHistory`). */
  private lastChangeAt: number | null = null
  /** Each open document, rebuilt from storage whenever it is missing (see the header). */
  private readonly documents = new Map<string, LoadedDocument>()
  private readonly joiners = new Map<string, PieceJoiner>()
  /** The writes of the history on their way: what is deleted for good waits for them. */
  private readonly writingHistory = new Set<Promise<void>>()
  /** Whether what is stored has been brought up to this code's schema since the object woke. */
  private schemaChecked = false

  constructor(private readonly deps: ProjectRoomDeps) {}

  private get store(): ProjectRoomStore {
    return this.deps.store
  }

  private get canvas(): CanvasVersioning {
    return this.deps.canvas ?? CANVAS_VERSIONING
  }

  // ---- creating the project ------------------------------------------------------------

  /** Fills a new project from what its owner sent. `exists` when this object already holds one. */
  async create(projectId: string, ownerUserId: string, seed: ProjectSeed): Promise<'created' | 'exists'> {
    if (this.store.meta('project_id') !== null) return 'exists'
    const at = this.deps.nowMs()
    this.store.transaction(() => {
      this.store.setMeta('project_id', projectId)
      this.store.setMeta('created_at', String(at))
      this.store.setMeta(SCHEMA_VERSION, String(this.canvas.version))
      for (const { documentId, doc } of seed.documents) this.store.insertDocument(documentId, 0, JSON.stringify(doc.toJSON()))
      for (const [collection, records] of Object.entries(seed.collections)) {
        for (const [id, properties] of Object.entries(records)) this.store.putRecord(collection, id, JSON.stringify(properties))
      }
      this.store.appendChange({
        at,
        userId: ownerUserId,
        clientId: SERVER_CLIENT_ID,
        kind: 'create',
        documentId: null,
        body: { name: seed.name, documents: seed.documents.map(({ documentId }) => documentId) },
      })
    })
    // The project as it was shared is the first point in its history.
    await this.armHistoryAt(at)
    return 'created'
  }

  // ---- sockets ---------------------------------------------------------------------------

  /** A socket the Worker has just let in, for this person. Someone in by the link alone is given
   *  the first animal nobody else here has (S-13): picked for them, never doubled up while one
   *  is free (Google Docs). */
  accept(socket: ProjectSocket, person: ProjectPerson): void {
    const connection: Connection = {
      userId: person.userId,
      name: person.name,
      role: person.role,
      only: person.only,
      until: person.until,
      standing: person.standing,
      protocol: person.protocol,
      picture: person.standing === 'member' ? person.picture : null,
      requestsWaiting: person.requestsWaiting,
      animal: person.standing === 'member' ? null : this.animalFor(),
      socketId: this.deps.newId(),
      clientId: null,
      color: null,
      documentId: null,
      version: null,
      anchor: null,
      head: null,
      away: false,
    }
    socket.setAttachment(kept(connection))
  }

  /** The first animal no one here shows as. */
  private animalFor(): AnonymousAnimal {
    return freeAnimal(this.deps.sockets.sockets().map((socket) => this.connectionOf(socket)?.animal ?? null))
  }

  private connectionOf(socket: ProjectSocket): Connection | null {
    const value = wasKept(socket.getAttachment())
    return isConnection(value) ? value : null
  }

  /** Sockets that have joined, each with its connection. */
  private joined(exceptSocketId?: string): { socket: ProjectSocket; connection: Connection & { clientId: string } }[] {
    const out: { socket: ProjectSocket; connection: Connection & { clientId: string } }[] = []
    for (const socket of this.deps.sockets.sockets()) {
      const connection = this.connectionOf(socket)
      if (!connection || connection.clientId === null || connection.socketId === exceptSocketId) continue
      out.push({ socket, connection: { ...connection, clientId: connection.clientId } })
    }
    return out
  }

  /**
   * The one way out to a socket. Nothing goes to a person whose last day has passed: they are closed
   * out instead. What goes to somebody with some pages goes through `seenFrame`, and what it does not
   * know goes to nobody (ADR 0259 point 10). Everyone else is sent the frame as it is.
   */
  private deliver(socket: ProjectSocket, connection: Connection, frame: ServerFrame, change?: Pick<Towards, 'changed' | 'earlier'>): void {
    if (isPast(connection.until, this.deps.nowMs())) return this.end(socket, connection)
    const seen = connection.only === null ? frame : seenFrame(frame, { sight: this.sightOf(connection.only), userId: connection.userId, clientId: connection.clientId, ...change, seq: this.numberForSome() })
    if (seen && !(connection.only !== null && seen.t === 'presence' && this.hasHeard(socket, seen))) this.send(socket, seen)
  }

  /** Who is here is told to somebody with some pages when their own list changed, and not each time
   *  somebody goes about where they do not see. Kept with the socket, so a project that slept knows. */
  private hasHeard(socket: ProjectSocket, { people }: Extract<ServerFrame, { t: 'presence' }>): boolean {
    const now = this.connectionOf(socket)
    const heard = createHash('sha256').update(JSON.stringify(people)).digest('base64').slice(0, 16)
    if (now && now.heard !== heard) socket.setAttachment(kept({ ...now, heard }))
    return now?.heard === heard
  }

  /** Sends to one socket and tolerates one that has already closed. Only `deliver` and `sendProject`
   *  call it. */
  private send(socket: ProjectSocket, frame: ServerFrame): void {
    try {
      for (const text of toWireTexts(frame)) socket.send(text)
    } catch {
      // already closed; there is nobody to tell
    }
  }

  /** Somebody's access is over: forgotten first, so nothing this socket still sends is taken and
   *  nobody counts it here, and then closed. */
  private end(socket: ProjectSocket, connection: Connection, code = ACCESS_ENDED_CLOSE_CODE, reason = 'Access ended'): void {
    socket.setAttachment(null)
    this.joiners.delete(connection.socketId)
    this.shut(socket, code, reason)
    if (connection.clientId !== null) this.broadcastPresence(connection.socketId)
  }

  // ---- some pages (C9-12) --------------------------------------------------------------------

  /** What each choice of pages shows, as the project stands: worked out once, and again after any
   *  change of the pages, their folders or the materials. */
  private readonly sights = new Map<string, Sight>()

  private sightOf(only: Chosen): Sight {
    const key = JSON.stringify(only)
    let sight = this.sights.get(key)
    if (!sight) this.sights.set(key, (sight = sightOf(only, { ...collectionsView(this.recordsOfSome(['project', 'projectDocuments'])), documentIds: () => this.store.documentIds(), materialsHeld: () => this.store.materialIds() })))
    return sight
  }

  /** The same with the sources these changes make on their pages, whatever stands first in them: a link comes
   *  with the source it rests on. `no`: one has an id nobody here made and something held back rests on, as a
   *  source removed before this server kept their ids (`gone_material`) has. */
  private sightMaking(sight: Sight, ops: readonly RecordOp[]): Sight | 'no' {
    const made = ops.flatMap((op) => (op.collection === 'materials' ? (materialMadeHere(sight, op, live(this.store.record(op.collection, op.id))) ?? []) : []))
    if (made.some((id) => !sight.known.has(id) && this.store.namesMaterial(id))) return 'no'
    return sightWith(sight, made)
  }

  /** The same for a version's records: the sources that stood on their pages then. */
  private sightThen(only: Chosen, then: RecordsCollections): Sight {
    const sight = this.sightOf(only)
    return sightWith(sight, materialsOnTheirs(sight, then))
  }

  private recordsOfSome(collections: readonly string[]): RecordsCollections {
    return Object.fromEntries(collections.map((name) => [name, Object.fromEntries(this.store.recordsOf(name).map(({ id, properties }) => [id, properties]))]))
  }

  /** The people here with some pages, and what each of them saw until now: asked before a change, so
   *  that after it each is told of it from where they stood. */
  private someHere(): { socket: ProjectSocket; connection: Connection; sight: Sight }[] {
    return this.joined().flatMap(({ socket, connection }) => (connection.only === null ? [] : [{ socket, connection, sight: this.sightOf(connection.only) }]))
  }

  /** The number of a frame to somebody with some pages. The project's own counts every change there
   *  is, theirs to see or not; this one only grows. */
  private lastNumber = 0
  private numberForSome(): number {
    this.lastNumber = Math.max(this.lastNumber + 1, this.deps.nowMs())
    return this.lastNumber
  }

  /** Is this page there for somebody with this choice? `null` is the whole project. */
  seesPage(only: Chosen | null, documentId: string): boolean {
    return only === null || this.sightOf(only).pages.has(documentId)
  }

  /** Is this comment, suggestion or question there for them? */
  sees(only: Chosen | null, what: { kind: string; commentId: string; page: string | null }): boolean {
    if (only === null) return true
    // Kept before a notice said its page: nobody can say whose it is to see.
    if (what.page === null || !this.seesPage(only, what.page)) return false
    if (what.kind === 'suggestion') return true
    return this.store.recordsOf('comments').some(({ id, properties }) => properties.id === what.commentId && properties.documentId === what.page && seenRecord(this.sightOf(only), 'comments', id, properties) !== null)
  }

  /** The project whole, as this person has it. `held`: the pages their studio has already, each at
   *  this version, so that they are not sent again. */
  private sendProject(socket: ProjectSocket, connection: Connection & { clientId: string }, held: (documentId: string, version: number) => boolean): void {
    if (isPast(connection.until, this.deps.nowMs())) return this.end(socket, connection)
    const some = connection.only === null ? null : this.sightOf(connection.only)
    const documents: ProjectDocument[] = []
    for (const documentId of some ? some.pages : this.store.documentIds()) {
      const row = this.store.document(documentId)
      if (!row) continue
      // Whose colours somebody with some pages needs is read from the pages too, so they are whole
      // until that is done.
      const known = held(documentId, row.version)
      const loaded = known && !some ? null : this.load(documentId)
      if (loaded || known) documents.push({ documentId, version: row.version, doc: loaded ? loaded.doc.toJSON() : null })
    }
    const frame: ServerFrame = {
      t: 'project',
      role: connection.role,
      ref: this.store.clientRef(connection.clientId),
      seq: this.store.lastChangeSeq(),
      collections: this.store.liveRecords(),
      documents,
      colors: Object.fromEntries(this.store.personColors([connection.userId])),
      ...(connection.protocol >= SOME_PAGES_PROTOCOL && (some || connection.until !== null) && { limits: { somePages: some !== null, until: connection.until, now: this.deps.nowMs() } }),
    }
    if (!some) return this.send(socket, frame)
    const seen = seenFrame(frame, { sight: some, userId: connection.userId, clientId: connection.clientId, seq: this.numberForSome() })
    if (seen?.t === 'project') this.send(socket, { ...seen, documents: seen.documents.map((page) => (held(page.documentId, page.version) ? { ...page, doc: null } : page)) })
  }

  /** The project again, to everybody here with some pages: after a change that is not told record by
   *  record. Their studios have the pages they saw. */
  private sendProjectAgain(some: ReturnType<ProjectRoomCore['someHere']>): void {
    for (const { socket, sight } of some) {
      const now = this.connectionOf(socket)
      if (now && now.clientId !== null) this.sendProject(socket, { ...now, clientId: now.clientId }, (documentId) => sight.pages.has(documentId))
    }
  }

  /** A change of the records, to everyone here: whole to those on the whole project; to the others
   *  what they see of it, or the project again where it changed which pages those are. */
  private broadcastRecords(frame: Extract<ServerFrame, { t: 'records' }>, changed: readonly Changed[], some: ReturnType<ProjectRoomCore['someHere']>): void {
    const before = new Map(some.map(({ connection, sight }) => [connection.socketId, sight]))
    for (const { socket, connection } of this.joined()) {
      const was = before.get(connection.socketId)
      if (connection.only !== null && (!was || !sameSight(was, this.sightOf(connection.only)))) this.sendProject(socket, connection, (documentId) => was?.pages.has(documentId) === true)
      else this.deliver(socket, connection, frame, { changed, earlier: was })
    }
  }

  private shut(socket: ProjectSocket, code: number, reason: string): void {
    try {
      socket.close(code, reason)
    } catch {
      // already closed
    }
  }

  private broadcast(frame: ServerFrame): void {
    for (const { socket, connection } of this.joined()) this.deliver(socket, connection, frame)
  }

  /** An answer to what this socket sent, which names nothing it did not name itself. */
  private refuse(socket: ProjectSocket, reason: RefusalReason, details: { ref?: number; documentId?: string } = {}): void {
    this.send(socket, { t: 'refused', reason, ...details })
  }

  // ---- messages ----------------------------------------------------------------------------

  /** What somebody with some pages sends is taken in the order it came: a change of theirs may wait for
   *  a look at the files (`filesNotThere`), and one that overtook it would have it dropped by its number. */
  private readonly turns = new Map<string, Promise<void>>()

  async onMessage(socket: ProjectSocket, message: string | ArrayBuffer): Promise<void> {
    const connection = this.connectionOf(socket)
    const before = connection && this.turns.get(connection.socketId)
    if (!connection || (connection.only === null && !before)) return this.takeMessage(socket, message)
    const take = () => this.takeMessage(socket, message)
    const turn = before ? before.then(take, take) : take()
    this.turns.set(connection.socketId, turn)
    try {
      await turn
    } finally {
      if (this.turns.get(connection.socketId) === turn) this.turns.delete(connection.socketId)
    }
  }

  private async takeMessage(socket: ProjectSocket, message: string | ArrayBuffer): Promise<void> {
    const connection = this.connectionOf(socket)
    if (!connection) {
      this.shut(socket, 1011, 'Unknown connection')
      return
    }
    // The last day passes for whoever is here at that minute too: the first thing they send after it
    // is not taken, and nothing more is sent to them (`deliver`).
    if (isPast(connection.until, this.deps.nowMs())) return this.end(socket, connection)
    if (typeof message !== 'string') {
      this.refuse(socket, 'bad-frame')
      return
    }
    // What is stored is brought up to this code's schema before any frame reads or adds to it:
    // steps go out from the log as they are stored, and a new document is written in this schema.
    this.upgradeStored()
    let joiner = this.joiners.get(connection.socketId)
    if (!joiner) {
      joiner = new PieceJoiner()
      this.joiners.set(connection.socketId, joiner)
    }
    let read: ReturnType<typeof readWireText<ClientFrame>>
    try {
      read = readWireText<ClientFrame>(message, joiner, decodeClientFrame)
    } catch (error) {
      if (!(error instanceof PiecesTooLargeError)) throw error
      this.refuse(socket, 'too-large')
      this.shut(socket, 1009, 'Too large')
      return
    }
    if (!read) {
      this.refuse(socket, 'bad-frame')
      return
    }
    if ('pending' in read) return
    const frame = read.frame

    if (frame.t === 'join') {
      await this.onJoin(socket, connection, frame)
      return
    }
    if (connection.clientId === null) {
      this.refuse(socket, 'bad-frame')
      this.shut(socket, 1002, 'Join first')
      return
    }
    const joined = { ...connection, clientId: connection.clientId }
    switch (frame.t) {
      case 'steps':
        await this.onSteps(socket, joined, frame)
        return
      case 'records': {
        const files = joined.only === null ? null : this.filesNotSeen(joined.only, frame.ops).filter((file) => !this.store.hasOwnFile(joined.userId, file))
        if (files === null || files.length === 0) return this.onRecords(socket, joined, frame)
        if (files.length > MOST_NEW_FILES) return this.onRecords(socket, joined, frame, null)
        let notThere: ReadonlySet<string>
        try {
          notThere = await this.filesNotThere(files)
        } catch {
          // Nobody can say whose these are now. Nothing of this is taken, nor of what waits behind it, whose
          // number would drop this one: their studio comes in again and sends all of it.
          const still = this.connectionOf(socket)
          if (still) this.end(socket, still, 1011, 'Files not read')
          return
        }
        // What they may do can have changed meanwhile, and their day can be over.
        const now = this.connectionOf(socket)
        if (now && isPast(now.until, this.deps.nowMs())) return this.end(socket, now)
        if (now && now.clientId !== null) await this.onRecords(socket, { ...now, clientId: now.clientId }, frame, notThere)
        return
      }
      case 'move':
        await this.onMove(socket, joined, frame)
        return
      case 'add-document':
        await this.onAddDocument(socket, joined, frame)
        return
      case 'presence':
        this.onPresence(socket, connection, frame)
        return
      case 'piece':
        return // joined by `readWireText`; a piece never reaches here
    }
  }

  // ---- joining -----------------------------------------------------------------------------

  private async onJoin(socket: ProjectSocket, connection: Connection, frame: JoinFrame): Promise<void> {
    // A client's id always starts with its own person's id, so nobody can pass their steps
    // off as someone else's (`prosemirror-collab` takes steps with a client's id as its own).
    if (!frame.clientId.startsWith(`${connection.userId}:`) || (connection.clientId !== null && connection.clientId !== frame.clientId)) {
      this.refuse(socket, 'bad-frame')
      this.shut(socket, 1008, 'Not your client id')
      return
    }
    if (this.store.meta('project_id') === null) {
      this.refuse(socket, 'no-project')
      this.shut(socket, 1000, 'No project here')
      return
    }
    const held = new Map(frame.documents.map(({ documentId, version }) => [documentId, version]))
    const catchUp: { documentId: string; from: number }[] = []
    const known = (documentId: string, current: number): boolean => {
      const version = held.get(documentId)
      return version !== undefined && this.canCatchUp(documentId, version, current)
    }

    // One colour per person, the one their changes have in the history (`colorsFor`), and
    // everyone's, so a suggestion of someone not here is drawn in theirs (S-17).
    const colors = this.store.personColors([connection.userId])
    const color = connection.color ?? colors.get(connection.userId) ?? 0
    const updated = { ...connection, clientId: frame.clientId, color }
    socket.setAttachment(kept(updated))
    this.sendProject(socket, updated, known)
    for (const [documentId, from] of held) {
      const row = this.store.document(documentId)
      if (row && from < row.version && known(documentId, row.version)) catchUp.push({ documentId, from })
    }
    for (const { documentId, from } of catchUp) {
      const rows = this.store.stepsFrom(documentId, from)
      this.deliver(socket, updated, {
        t: 'steps',
        documentId,
        version: from,
        steps: rows.map((row) => row.step),
        clientIDs: rows.map((row) => row.client_id),
      })
    }
    // S-16: the dot on Share, for someone who may answer a request (`a-waiting-access-request.md` row 6).
    if (updated.protocol >= 4 && mayWith(updated, 'share')) this.deliver(socket, updated, { t: 'requests', waiting: updated.requestsWaiting })
    this.broadcastPresence()
  }

  /** Can a client at `version` be sent the steps it is missing, rather than the whole document? */
  private canCatchUp(documentId: string, version: number, current: number): boolean {
    if (version > current || current - version > MAX_STEPS_BEHIND) return false
    if (version === current) return true
    const oldest = this.store.oldestStep(documentId)
    return oldest !== null && oldest <= version
  }

  // ---- the text ----------------------------------------------------------------------------

  /** A document from the cache, or rebuilt from its checkpoint and the steps since. */
  private load(documentId: string): LoadedDocument | null {
    this.upgradeStored()
    const cached = this.documents.get(documentId)
    if (cached) return cached
    const loaded = this.readStored(documentId, this.storedSchemaVersion())
    if (loaded) this.documents.set(documentId, loaded)
    return loaded
  }

  /** A document rebuilt from its stored checkpoint and the steps since, each upgraded from
   *  schema version `from` as it is read (G-1). */
  private readStored(documentId: string, from: number): LoadedDocument | null {
    const row = this.store.document(documentId)
    if (!row) return null
    const read = (text: string): unknown => this.canvas.upgrade(JSON.parse(text), from)
    let doc = canvasSchema.nodeFromJSON(read(row.checkpoint))
    if (row.version > row.checkpoint_version) {
      for (const stepRow of this.store.stepsFrom(documentId, row.checkpoint_version)) {
        if (stepRow.version >= row.version) break
        const result = Step.fromJSON(canvasSchema, this.canvas.upgrade(stepRow.step, from)).apply(doc)
        if (!result.doc) throw new Error(`Stored step ${stepRow.version} of ${documentId} does not apply: ${result.failed}`)
        doc = result.doc
      }
    }
    return { version: row.version, doc, checkpointVersion: row.checkpoint_version }
  }

  /** The canvas schema the stored checkpoints and steps are in; 1 for a project stored before G-1. */
  private storedSchemaVersion(): number {
    const text = this.store.meta(SCHEMA_VERSION)
    return text === null ? 1 : Number(text)
  }

  /**
   * Brings what is stored up to this code's schema, once each time the object wakes (G-1; ADR
   * 0240 §1, D-1). Stored at an older version, every document is read, upgraded as it is
   * (`readStored`); then one transaction writes each document's checkpoint at its current
   * version, empties its step log below it, and sets `schema_version`. Studios then catch up by
   * the whole document (`canCatchUp` finds no steps), and a past version shows without colours
   * where its steps are gone, S-7's own stated limit. Stored at a newer version, the upgrade
   * throws: this code cannot read what a newer one wrote.
   *
   * A document too large for one row cannot be written whole, so then nothing is written: the
   * stored version stays, and what is stored is upgraded as it is read on every wake. For an
   * additive change the upgrade is the identity, so what is written meanwhile reads the same.
   */
  private upgradeStored(): void {
    if (this.schemaChecked) return
    const stored = this.storedSchemaVersion()
    // An object that holds no project yet has nothing to bring up; `create` writes the version.
    if (stored === this.canvas.version || this.store.meta('project_id') === null) {
      this.schemaChecked = true
      return
    }
    const documents: { documentId: string; loaded: LoadedDocument; checkpoint: string }[] = []
    for (const documentId of this.store.documentIds()) {
      const loaded = this.readStored(documentId, stored)
      if (loaded) documents.push({ documentId, loaded, checkpoint: JSON.stringify(loaded.doc.toJSON()) })
    }
    this.schemaChecked = true
    for (const { documentId, loaded } of documents) this.documents.set(documentId, loaded)
    if (!documents.every(({ checkpoint }) => fitsInARow(checkpoint))) return
    this.store.transaction(() => {
      for (const { documentId, loaded, checkpoint } of documents) {
        this.store.setCheckpoint(documentId, checkpoint, loaded.version)
        this.store.trimSteps(documentId, loaded.version, loaded.version)
      }
      this.store.setMeta(SCHEMA_VERSION, String(this.canvas.version))
    })
    for (const { loaded } of documents) loaded.checkpointVersion = loaded.version
  }

  /** A document as this object holds it now (S-7's history reads it; so do the tests). */
  currentDocument(documentId: string): { version: number; doc: PMNode } | null {
    const loaded = this.load(documentId)
    return loaded ? { version: loaded.version, doc: loaded.doc } : null
  }

  /**
   * The project whole, for its owner's account export (ACCT-1; ADR 0248 point 4), in the shape
   * of the seed that made it (`readProjectSeed`) less its name, which the project's row holds:
   * every document's manuscript as it is now, the deleted ones too, and every record, saved
   * versions among them. `null` when this object holds no project.
   */
  exportContent(): { documents: { documentId: string; doc: unknown }[]; collections: RecordsCollections } | null {
    if (this.store.meta('project_id') === null) return null
    const documents: { documentId: string; doc: unknown }[] = []
    for (const documentId of this.store.documentIds()) {
      const loaded = this.load(documentId)
      if (loaded) documents.push({ documentId, doc: loaded.doc.toJSON() })
    }
    return { documents, collections: this.store.liveRecords() }
  }

  /**
   * Every snapshot in R2 this project's history reads (G-4; ADR 0240 §3): each version's
   * manuscript and records, each document's latest snapshot and the latest records. What a
   * restore brings back from the copy (`backupCopy.ts`, `bringBackFromCopy`), with the project's
   * id, under which its files are kept. `null` when this object holds no project.
   */
  snapshotKeys(): { projectId: string; keys: string[] } | null {
    const projectId = this.store.meta('project_id')
    if (projectId === null) return null
    const keys = new Set<string>()
    for (const row of this.store.historySnapshots()) {
      keys.add(documentSnapshotKey(projectId, row.document_id, row.version))
      keys.add(recordsSnapshotKey(projectId, row.records_seq))
    }
    for (const documentId of this.store.documentIds()) {
      const document = this.store.document(documentId)
      if (document) keys.add(documentSnapshotKey(projectId, documentId, document.snapshot_version))
    }
    const recordsSeq = this.store.meta('records_snapshot_seq')
    if (recordsSeq !== null) keys.add(recordsSnapshotKey(projectId, Number(recordsSeq)))
    return { projectId, keys: [...keys] }
  }

  /** Refuses a client's steps and sends it the document whole, so it starts again from there. */
  private refuseSteps(socket: ProjectSocket, connection: Connection, reason: RefusalReason, documentId: string): void {
    this.refuse(socket, reason, { documentId })
    const loaded = this.load(documentId)
    if (loaded) this.deliver(socket, connection, { t: 'document', documentId, version: loaded.version, doc: loaded.doc.toJSON() })
  }

  private async onSteps(socket: ProjectSocket, connection: Connection & { clientId: string }, frame: SubmitStepsFrame): Promise<void> {
    // A page somebody was not given is not there for them, whatever they would do to it.
    if (!this.seesPage(connection.only, frame.documentId)) {
      this.refuse(socket, 'gone', { documentId: frame.documentId })
      return
    }
    // A commenter's steps are suggestions or nothing (S-17): checked below, once they are applied.
    // A suggestion carries a name, so with no account (S-13) a commenter makes none.
    const suggestsOnly = !mayEditManuscript(connection.role)
    if (suggestsOnly && (!may(connection.role, 'suggest') || connection.standing === 'signed-out')) {
      this.refuseSteps(socket, connection, 'not-allowed', frame.documentId)
      return
    }
    const loaded = this.load(frame.documentId)
    if (!loaded) {
      this.refuse(socket, 'gone', { documentId: frame.documentId })
      return
    }
    // Behind: someone else's steps landed first, and they are on their way to this client,
    // which will rebase over them and send again. The reference server answers this the same
    // way (a version conflict the client resolves by catching up), never with the document.
    if (frame.version < loaded.version) return
    if (frame.version > loaded.version) {
      this.refuseSteps(socket, connection, 'bad-frame', frame.documentId)
      return
    }
    const applied = applySteps(loaded.doc, frame.steps)
    if (!applied) {
      this.refuseSteps(socket, connection, 'bad-frame', frame.documentId)
      return
    }
    // With the commenter's own suggestions taken out, the document must be the one before:
    // they may add, change and withdraw their own suggestions, and nothing else.
    if (suggestsOnly && !onlySuggestionsBy(loaded.doc, applied, connection.userId)) {
      this.refuseSteps(socket, connection, 'not-allowed', frame.documentId)
      return
    }
    const texts = frame.steps.map((step) => JSON.stringify(step))
    if (!texts.every(fitsInARow) || !fitsInARow(JSON.stringify(frame.steps))) {
      this.refuseSteps(socket, connection, 'too-large', frame.documentId)
      return
    }
    // C9-1: made with the connection down, and about to take out words somebody else has written
    // since: the page is kept as it stands before anything of this is stored.
    let kept: KeptForReturn | null = null
    if (frame.offline) {
      const found = this.lostToReturn(connection, frame.documentId, loaded, frame.steps, frame.offline)
      if (found.lost.length > 0) {
        try {
          await this.keepBefore(connection, frame.documentId, loaded.version, frame.offline, found)
        } catch (error) {
          // Not kept, so not applied: the steps stay on the person's device, and their studio
          // sends them again on its next connection.
          logFailure('history-snapshot', error, this.store.meta('project_id'))
          this.shut(socket, 1011, 'Try again')
          return
        }
        // While it was kept, others went on: the frame is taken from the start, on the page and
        // with the role as they are now. What was kept is not kept again.
        const now = this.connectionOf(socket)
        if (now) await this.onSteps(socket, { ...now, clientId: connection.clientId }, frame)
        return
      }
      kept = found.kept
    }
    const version = loaded.version
    const clientIDs = frame.steps.map(() => connection.clientId)
    // The owner is told of each new suggestion (S-17), as of a new comment (S-9).
    const notices = this.deps.notices ? suggestionNoticesFor(loaded.doc, applied, connection, this.deps.nowMs(), frame.documentId) : []
    // Who and when: the steps themselves are in the step log (ADR 0249 point 5).
    this.keepSteps(frame.documentId, loaded, applied, texts, clientIDs, {
      userId: connection.userId,
      clientId: connection.clientId,
      kind: 'steps',
      body: null,
    }, () => {
      for (const notice of notices) this.keepNotice(notice)
      if (kept) this.returnApplied(connection, frame.documentId, frame.offline?.kept ?? null, kept)
    })
    if (notices.length > 0) {
      const due = this.store.nextNoticeDue()
      if (due !== null) await this.alarmNoLaterThan(due)
    }
    // Before the steps, so the returning person's studio knows of it as its work arrives.
    if (kept) for (const userId of new Set([connection.userId, ...kept.people])) this.tellReturned(userId, connection.clientId)
    this.broadcast({ t: 'steps', documentId: frame.documentId, version, steps: frame.steps, clientIDs })
    await this.armHistory()
  }

  // ---- somebody returns from offline (C9-1) --------------------------------------------------

  /**
   * The people whose words, written since the returning person last saw the document, their
   * offline steps would take out; and the page already kept for this same return, if the
   * connection was lost before the steps were applied. What that page holds is safe, so only what
   * came after it counts.
   */
  private lostToReturn(
    connection: Connection & { clientId: string },
    documentId: string,
    loaded: LoadedDocument,
    steps: readonly unknown[],
    offline: OfflineSteps,
  ): { lost: (string | null)[]; kept: KeptForReturn | null } {
    const text = this.store.meta(keptForReturnKey(documentId, connection.clientId))
    const stored = text === null ? null : (JSON.parse(text) as KeptForReturn)
    const kept = stored?.since === offline.since ? stored : null
    const from = kept?.version ?? offline.since
    if (from >= loaded.version) return { lost: [], kept }
    const rows = this.store.stepsFrom(documentId, from)
    // The log no longer reaches back to where they wrote, so nobody can say what would go: kept.
    if (rows[0]?.version !== from) return { lost: [null], kept }
    // Whose the server's own steps are (a section moved, a version put back) is in the change
    // log, read from the last version of the history they had when they wrote.
    const before = this.store.history(documentId, Number.MAX_SAFE_INTEGER, 100).find((row) => row.version <= from)
    const made = rows.some((row) => row.client_id === SERVER_CLIENT_ID)
      ? madeOnServer(documentId, this.store.changesAfter(before?.seq ?? 0, this.store.lastChangeSeq()))
      : new Map<number, string>()
    const since = rows.map((row) => ({
      step: Step.fromJSON(canvasSchema, row.step),
      author: row.client_id === SERVER_CLIENT_ID ? (made.get(row.version) ?? null) : personOfClient(row.client_id),
    }))
    const theirs = steps.slice(0, offline.steps).map((step) => Step.fromJSON(canvasSchema, step))
    return { lost: wordsLost(loaded.doc, since, theirs, connection.userId), kept }
  }

  /**
   * Keeps the page as it stands, at `version`, before a return is applied: the history is written,
   * and the version that holds the page takes the name that says whose changes come after it. A
   * version somebody has named keeps their name. Remembered until the steps are applied, so the
   * same return, sent again, is not kept twice; when others wrote on in between and the return
   * would take that out too, the name moves on to the later page.
   */
  private async keepBefore(
    connection: Connection & { clientId: string },
    documentId: string,
    version: number,
    offline: OfflineSteps,
    { lost, kept }: { lost: readonly (string | null)[]; kept: KeptForReturn | null },
  ): Promise<void> {
    await this.writeHistory()
    // Another write of the history may have landed meanwhile, on a later page: this one's is
    // found by its version. None, and the document has moved on; the frame is passed over.
    const row = this.store.history(documentId, Number.MAX_SAFE_INTEGER, 10).find((held) => held.version === version)
    if (!row) {
      if (this.load(documentId)?.version === version) throw new Error('the page was not kept')
      return
    }
    const name = beforeReturnName(connection.animal === null ? connection.name : anonymousName(connection.animal))
    const people = [...new Set([...(kept?.people ?? []), ...lost.filter((person): person is string => person !== null)])]
    this.store.transaction(() => {
      if (kept && kept.before.id !== row.seq && this.store.historyRow(documentId, kept.before.id)?.name === name) this.store.setHistoryName(documentId, kept.before.id, null)
      if (row.name === null) this.store.setHistoryName(documentId, row.seq, name)
      const now: KeptForReturn = { since: offline.since, version, before: { id: row.seq, at: row.at, name: row.name ?? name }, people }
      this.store.setMeta(keptForReturnKey(documentId, connection.clientId), JSON.stringify(now))
    })
  }

  /** In the transaction that stores a return's steps: the page kept for it needs no remembering,
   *  and the returning person and everyone whose words went have it to be told. */
  private returnApplied(connection: Connection & { clientId: string }, documentId: string, theirs: string | null, kept: KeptForReturn): void {
    this.store.deleteMeta(keptForReturnKey(documentId, connection.clientId))
    const name = connection.animal === null ? connection.name : anonymousName(connection.animal)
    const frame: ReturnedFrame = { t: 'returned', documentId, by: connection.userId, name, before: kept.before, kept: theirs }
    for (const userId of new Set([connection.userId, ...kept.people])) {
      const waiting = this.toTell(userId)
      this.store.setMeta(toTellKey(userId), JSON.stringify([...waiting, frame].slice(-MOST_TO_TELL)))
    }
  }

  /** What this person has still to be told, oldest first. */
  private toTell(userId: string): ReturnedFrame[] {
    const text = this.store.meta(toTellKey(userId))
    return text === null ? [] : (JSON.parse(text) as ReturnedFrame[])
  }

  /**
   * Tells this person, on each studio of theirs that has a page of the project open, and then no
   * longer; the returning person's own studio (`returning`) is told whatever it shows. Someone
   * who has none open is told when they next do (`onPresence`): a studio that only keeps its copy
   * of the project (ACCT-6) shows nobody anything, and one that does not know the frame yet is
   * told once it has updated.
   */
  private tellReturned(userId: string, returning?: string): void {
    const waiting = this.toTell(userId)
    if (waiting.length === 0) return
    const here = this.joined().filter(({ connection }) => connection.userId === userId && connection.protocol >= 7 && (connection.documentId !== null || connection.clientId === returning))
    if (here.length === 0) return
    this.store.deleteMeta(toTellKey(userId))
    for (const { socket, connection } of here) for (const frame of waiting) this.deliver(socket, connection, frame)
  }

  /**
   * Stores accepted steps — the steps, the new version, a checkpoint when one is due, the
   * trimmed log and the change — in one transaction, and only then updates the cache.
   * `loaded` is updated in place.
   */
  private keepSteps(
    documentId: string,
    loaded: LoadedDocument,
    doc: PMNode,
    stepTexts: readonly string[],
    clientIds: readonly string[],
    change: { userId: string; clientId: string; kind: 'steps' | 'move' | 'restore'; body: unknown },
    extra?: (seq: number) => void,
  ): number {
    const from = loaded.version
    const to = from + stepTexts.length
    let checkpointVersion = loaded.checkpointVersion
    const seq = this.store.transaction(() => {
      this.store.appendSteps(documentId, from, stepTexts.map((json, index) => ({ json, clientId: clientIds[index]! })))
      if (to - checkpointVersion >= CHECKPOINT_EVERY) {
        const checkpoint = JSON.stringify(doc.toJSON())
        // A document too large for one row keeps its older checkpoint and more steps.
        if (fitsInARow(checkpoint)) {
          this.store.setCheckpoint(documentId, checkpoint, to)
          checkpointVersion = to
        }
      }
      this.store.trimSteps(documentId, to - MAX_STEPS_BEHIND, checkpointVersion)
      const changeSeq = this.store.appendChange({ at: this.deps.nowMs(), documentId, ...change })
      this.trimChangeLog()
      extra?.(changeSeq)
      return changeSeq
    })
    loaded.version = to
    loaded.doc = doc
    loaded.checkpointVersion = checkpointVersion
    return seq
  }

  private async onMove(socket: ProjectSocket, connection: Connection & { clientId: string }, frame: MoveSectionFrame): Promise<void> {
    if (frame.ref <= this.store.clientRef(connection.clientId)) return // already dealt with
    const settle = () => this.store.setClientRef(connection.clientId, connection.userId, frame.ref, this.deps.nowMs())
    const refuse = (reason: RefusalReason) => {
      settle()
      this.refuse(socket, reason, { ref: frame.ref, documentId: frame.documentId })
    }
    if (!mayEditManuscript(connection.role)) return refuse('not-allowed')
    const loaded = this.seesPage(connection.only, frame.documentId) ? this.load(frame.documentId) : null
    if (!loaded) return refuse('gone')
    const steps = moveSteps(loaded.doc, frame.sectionId, frame.before)
    if (!steps) return refuse('gone')

    const version = loaded.version
    const move = { origin: connection.clientId, ref: frame.ref }
    if (steps.steps.length === 0) {
      settle()
      this.broadcast({ t: 'steps', documentId: frame.documentId, version, steps: [], clientIDs: [], move })
      return
    }
    const json = steps.steps.map((step): unknown => step.toJSON())
    const texts = json.map((step) => JSON.stringify(step))
    if (!texts.every(fitsInARow)) return refuse('too-large')
    this.keepSteps(
      frame.documentId,
      loaded,
      steps.doc,
      texts,
      json.map(() => SERVER_CLIENT_ID),
      // Which steps the move made, so the history can say whose they are (S-7): the steps
      // themselves carry the server's client id, as every client must apply them as another's.
      { userId: connection.userId, clientId: connection.clientId, kind: 'move', body: { sectionId: frame.sectionId, before: frame.before, version, steps: texts.length } },
      settle,
    )
    this.broadcast({ t: 'steps', documentId: frame.documentId, version, steps: json, clientIDs: json.map(() => SERVER_CLIENT_ID), move })
    await this.armHistory()
  }

  private async onAddDocument(socket: ProjectSocket, connection: Connection & { clientId: string }, frame: AddDocumentFrame): Promise<void> {
    if (frame.ref <= this.store.clientRef(connection.clientId)) return
    const settle = () => this.store.setClientRef(connection.clientId, connection.userId, frame.ref, this.deps.nowMs())
    const refuse = (reason: RefusalReason) => {
      settle()
      this.refuse(socket, reason, { ref: frame.ref, documentId: frame.documentId })
    }
    // Somebody with some pages adds none, and is told so before anything is said of the id.
    if (!mayEditManuscript(connection.role) || connection.only !== null) return refuse('not-allowed')
    if (this.store.document(frame.documentId)) return refuse('exists')
    const doc = readDoc(frame.doc)
    if (!doc) return refuse('bad-frame')
    const checkpoint = JSON.stringify(doc.toJSON())
    if (!fitsInARow(checkpoint)) return refuse('too-large')
    // G-2: at the owner's storage limit nothing new is added; typing in a document never waits
    // on this. A limit that cannot be read now does not stop the writer.
    if (await this.ownerStorageFull()) return refuse('storage-full')
    if (this.store.document(frame.documentId)) return refuse('exists')
    this.store.transaction(() => {
      this.store.insertDocument(frame.documentId, 0, checkpoint)
      this.store.appendChange({
        at: this.deps.nowMs(),
        userId: connection.userId,
        clientId: connection.clientId,
        kind: 'add-document',
        documentId: frame.documentId,
        body: { documentId: frame.documentId },
      })
      this.trimChangeLog()
      settle()
    })
    this.documents.set(frame.documentId, { version: 0, doc, checkpointVersion: 0 })
    this.sights.clear()
    this.broadcast({ t: 'document', documentId: frame.documentId, version: 0, doc: doc.toJSON() })
    await this.armHistory()
  }

  /** The owner's projects are at their storage limit (G-2); `false` when it cannot be read. */
  private async ownerStorageFull(): Promise<boolean> {
    const projectId = this.store.meta('project_id')
    if (!this.deps.storageFull || projectId === null) return false
    try {
      return await this.deps.storageFull(projectId)
    } catch {
      return false
    }
  }

  // ---- the records -------------------------------------------------------------------------

  /** The files these changes name that somebody with this choice does not see now. */
  private filesNotSeen(only: Chosen, ops: readonly RecordOp[]): string[] {
    const named = [...fileKeysIn({ ops: Object.fromEntries(ops.map((op, index) => [index, op.op === 'delete' ? {} : op.properties])) })]
    return named.filter((file) => !this.seesFile(only, file))
  }

  /** Of these files, which are not their own, those the project holds nothing of: only so may somebody who
   *  does not see them name them. The first that is there ends it: they are refused. */
  private async filesNotThere(files: readonly string[]): Promise<ReadonlySet<string>> {
    const notThere = new Set<string>()
    for (const file of files) {
      if (await this.deps.files.has(this.storedFileKey(file))) break
      notThere.add(file)
    }
    return notThere
  }

  private async onRecords(socket: ProjectSocket, connection: Connection & { clientId: string }, frame: SubmitRecordsFrame, notThere: ReadonlySet<string> | null = new Set()): Promise<void> {
    if (frame.ref <= this.store.clientRef(connection.clientId)) return // sent again after a reconnect
    const settle = () => this.store.setClientRef(connection.clientId, connection.userId, frame.ref, this.deps.nowMs())
    const refuse = (reason: RefusalReason) => {
      settle()
      this.refuse(socket, reason, { ref: frame.ref })
    }
    if (notThere === null) return refuse('too-large')
    // Without an account (S-13), nothing is written to the comments: a comment needs a name.
    const signedOut = connection.standing === 'signed-out'
    if (!frame.ops.every((op) => mayWriteCollection(connection.role, op.collection, signedOut) && !saysTwoPages(op))) return refuse('not-allowed')
    // What was deleted for good does not come back from a device that was away (C9-4).
    const gone = deletedHere(this.store)
    const ops = (gone === null ? frame.ops : changesWithoutDeleted(frame.ops, (collection, id) => this.store.record(collection, id), gone)).map((op) => answeredBy(connection, op))
    if (!fitsInARow(JSON.stringify(ops))) return refuse('too-large')

    // Work out every row first, so a frame too large for storage is refused whole. Each change
    // is checked against the record as it stands by then: a commenter changes only their own
    // comments (`mayWriteRecord`, S-6b), and a frame with one change they may not make is
    // refused whole, as every refusal here is. The comments and replies it adds are noted as
    // it goes (S-9), against the record as it stood before each change.
    const at = this.deps.nowMs()
    const notices: CommentNotice[] = []
    const next = new Map<string, { collection: string; id: string; state: RecordState | undefined; changed: boolean }>()
    const sight = connection.only === null ? null : this.sightMaking(this.sightOf(connection.only), ops)
    if (sight === 'no') return refuse('not-allowed')
    const taken: RecordOp[] = []
    for (const said of ops) {
      let op = said
      const key = JSON.stringify([op.collection, op.id])
      const current = next.has(key) ? next.get(key)!.state : this.store.record(op.collection, op.id)
      if (sight) {
        const here = mayChangeHere(sight, op, current && !current.deleted ? current.properties : undefined)
        if (here === 'no') return refuse('not-allowed')
        if (here === 'nothing') continue
        op = keepingHolds(sight, op, live(current))
      }
      taken.push(op)
      if (!mayWriteRecord(connection.role, connection.userId, op, current && !current.deleted ? current.properties : undefined, signedOut, (answer) => this.store.heldAnswer(answer))) return refuse('not-allowed')
      if (this.deps.notices) notices.push(...commentNoticesFor(op, current, connection, at))
      const state = nextRecordState(current, op)
      next.set(key, { collection: op.collection, id: op.id, state, changed: (next.get(key)?.changed ?? false) || state !== current })
    }
    // A file they were not shown is not theirs by its name: a record of theirs that named it would
    // open it to them (`seesFile`).
    const newFiles = connection.only === null ? [] : this.filesNotSeen(connection.only, taken)
    if (newFiles.length > 0) {
      const named = fileKeysIn(this.store.liveRecords())
      if (newFiles.some((file) => named.has(file) || this.isDeletedFile(file) || !(notThere.has(file) || this.store.hasOwnFile(connection.userId, file)))) return refuse('not-allowed')
    }
    const rows: { collection: string; id: string; properties: string | null }[] = []
    for (const { collection, id, state, changed } of next.values()) {
      if (!changed || !state) continue
      const properties = state.deleted ? null : JSON.stringify(state.properties)
      if (properties !== null && !fitsInARow(properties)) return refuse('too-large')
      rows.push({ collection, id, properties })
    }

    // Only the changes that changed something go out. A client that joined after a delete
    // holds no tombstone for it, so a create for that id, which changes nothing here, would
    // bring the record into being there; left out, every client stays exactly the server.
    const effective = effectiveOps(taken, (collection, id) => this.store.record(collection, id))
    const some = this.someHere()
    const changed = some.length === 0 ? [] : [...next.values()].filter((one) => one.changed).map(({ collection, id, state }): Changed => ({ collection, id, before: live(this.store.record(collection, id)), after: live(state) }))
    const titlesBefore = new Map(taken.filter((op) => op.collection === 'project').map((op) => [op.id, titleOf(this.store.record(op.collection, op.id))]))
    const seq = this.store.transaction(() => {
      if (sight) {
        // A file their change takes off stays theirs, or Undo could not put it back.
        for (const { collection, id, state } of next.values()) {
          const [was, is] = [live(this.store.record(collection, id)), live(state)].map((one) => fileKeysIn({ [collection]: { [id]: seenRecord(sight, collection, id, one) ?? {} } })) as [Set<string>, Set<string>]
          for (const file of was) if (!is.has(file)) this.store.keepOwnFile(connection.userId, file)
        }
        for (const file of newFiles) this.store.dropOwnFile(file, connection.userId)
      }
      this.keepRows(rows, connection.userId, at)
      settle()
      for (const notice of notices) this.keepNotice(notice)
      // A change time alone names its document, so the history keeps the records snapshot it
      // has (ADR 0249 point 6, `lastRecordsSeq`).
      const stamped = taken.length > 0 && taken.every(isChangeTimeOnly) ? taken[0]!.id : null
      const changeSeq = this.store.appendChange({ at, userId: connection.userId, clientId: connection.clientId, kind: 'records', documentId: stamped, body: taken })
      this.trimChangeLog()
      return changeSeq
    })
    if (taken.some(changesSight)) this.sights.clear()
    this.broadcastRecords({ t: 'records', seq, by: connection.userId, at, origin: connection.clientId, ref: frame.ref, ops: effective }, changed, some)
    await this.tellName(effective, titlesBefore)
    if (notices.length > 0) {
      const due = this.store.nextNoticeDue()
      if (due !== null) await this.alarmNoLaterThan(due)
    }
    await this.armHistory()
  }

  /** The rows one person's change makes, and, before each, whose page's day it moves (ADR 0259 point 7). */
  private keepRows(rows: readonly { collection: string; id: string; properties: string | null }[], userId: string, at: number): void {
    for (const { collection, id, properties } of rows) {
      if (collection === DOCUMENT_COLLECTION) {
        const was = live(this.store.record(collection, id))
        const [from, to] = [was && whenOf(was), properties === null ? null : whenOf(JSON.parse(properties) as Record<string, unknown>)]
        if (to === null) this.store.forgetMoves(id)
        // A page made with a day has not moved.
        else if (from && !sameWhen(from, to)) this.store.keepMove(id, userId, at, from, to)
      }
      this.store.putRecord(collection, id, properties)
    }
  }

  /** A change that set the project's own title (S-12): the list of projects is told, so the
   *  name every library shows is the project's own. A failure leaves the old name there until
   *  the next rename; the project itself holds the new one. */
  private async tellName(ops: readonly RecordOp[], before: ReadonlyMap<string, string | null>): Promise<void> {
    const projectId = this.store.meta('project_id')
    if (!this.deps.rename || projectId === null) return
    const renamed = ops.find((op) => op.collection === 'project' && op.op !== 'delete' && typeof op.properties.title === 'string')
    if (!renamed || renamed.op === 'delete') return
    const title = (renamed.properties.title as string).trim()
    if (title === '' || title === before.get(renamed.id)?.trim()) return
    try {
      await this.deps.rename(projectId, title)
    } catch {
      // See above.
    }
  }

  // ---- comment emails (S-9) -----------------------------------------------------------------

  /** Keeps a notice until its email goes: with the notices already waiting, whoever wrote them,
   *  or due `NOTICE_WAIT_MS` from now (S-15, Figma's "grouped and sent every 30 minutes"). The
   *  same comment or reply is never waiting twice. */
  private keepNotice(notice: CommentNotice): void {
    const due = this.store.nextNoticeDue() ?? notice.at + NOTICE_WAIT_MS
    const key = JSON.stringify([notice.kind, notice.commentId, notice.replyId])
    this.store.putNotice(key, due, notice.authorId, JSON.stringify(notice))
  }

  /**
   * Sends the notices due by `now` and lets them go; answers whether any was due. When who gets
   * them cannot be read (the database), they wait `HISTORY_RETRY_MS` and are tried again.
   */
  private async sendDueNotices(now: number): Promise<boolean> {
    const rows = this.store.dueNotices(now)
    if (rows.length === 0) return false
    const last = rows[rows.length - 1]!.seq
    const projectId = this.store.meta('project_id')
    const sender = this.deps.notices
    if (projectId !== null && sender) {
      const notices: CommentNotice[] = []
      for (const row of rows) {
        let parsed: unknown = null
        try {
          parsed = JSON.parse(row.body)
        } catch {
          parsed = null
        }
        const notice = readCommentNotice(parsed)
        if (notice) notices.push(notice)
      }
      try {
        await sender.send(projectId, notices, (only, notice) => this.sees(only, notice))
      } catch {
        this.store.postponeNotices(now, now + HISTORY_RETRY_MS)
        return true
      }
    }
    this.store.deleteNotices(now, last)
    return true
  }

  /** Sets the object's one alarm for `time`, unless it is already set sooner. */
  private async alarmNoLaterThan(time: number): Promise<void> {
    const current = await this.deps.alarms.get()
    if (current === null || current > time) await this.deps.alarms.set(time)
  }

  /** Sets the alarm for whichever comes first: the next notice, the history, or what is left of a
   *  deletion for good; none if nothing waits. */
  private async rearm(): Promise<void> {
    const history = this.store.meta(HISTORY_DUE)
    const deleting = this.store.meta(DELETING) === null ? null : this.deps.nowMs() + HISTORY_RETRY_MS
    const times = [this.store.nextNoticeDue(), history === null ? null : Number(history), deleting].filter((time): time is number => time !== null)
    if (times.length > 0) await this.deps.alarms.set(Math.min(...times))
  }

  // ---- presence ----------------------------------------------------------------------------

  private onPresence(socket: ProjectSocket, connection: Connection, frame: SendPresenceFrame): void {
    // Where somebody stands is one of their pages, or nowhere.
    const documentId = frame.documentId !== null && this.seesPage(connection.only, frame.documentId) ? frame.documentId : null
    socket.setAttachment(kept({ ...connection, documentId, version: frame.version, anchor: frame.anchor, head: frame.head, away: frame.away === true }))
    this.broadcastPresence()
    // A page opened: what this person has still to be told of (C9-1).
    if (connection.documentId === null && frame.documentId !== null) this.tellReturned(connection.userId)
  }

  private broadcastPresence(exceptSocketId?: string): void {
    const everyone = this.joined(exceptSocketId)
    // Someone in by the link alone shows by their animal, never by their name (S-13: "You can
    // only see other people's names when you give them individual permission", Docs).
    const people: Person[] = everyone.filter(({ connection }) => !isPast(connection.until, this.deps.nowMs())).map(({ connection }) => ({
      id: connection.clientId,
      userId: connection.userId,
      name: connection.animal === null ? connection.name : anonymousName(connection.animal),
      animal: connection.animal,
      // Never an animal's: someone shown as one has no picture (S-13, S-16).
      picture: connection.animal === null ? (connection.picture ?? null) : null,
      away: connection.away === true,
      color: connection.color ?? 0,
      documentId: connection.documentId,
      version: connection.version,
      anchor: connection.anchor,
      head: connection.head,
    }))
    // Each studio in the shape its protocol reads (`personOnProtocol`): one on 3 has no `picture`
    // or `away`, and one on 2 no `animal` either.
    const shapes = new Map<number, Person[]>()
    const shaped = (protocol: number): Person[] => {
      const shape = Math.min(protocol, 4)
      let found = shapes.get(shape)
      if (!found) shapes.set(shape, (found = people.map((person) => personOnProtocol(person, shape)) as Person[]))
      return found
    }
    for (const { socket, connection } of everyone) this.deliver(socket, connection, { t: 'presence', people: shaped(connection.protocol) })
  }

  // ---- access -------------------------------------------------------------------------------

  /**
   * The project's access changed (S-5). Each person here gets the role their membership and the
   * link now give them: none, and the socket is closed out; a different one, and they are told.
   *
   * `number` is the list's own, which the database gives and which grows (`accessTold`): a list told
   * late says who was here before the one already taken, and is passed over. `null`: from a Worker of
   * before the numbers, for the minutes of a release.
   */
  updateAccess(access: ProjectAccess, number: number | null = null): void {
    if (number !== null && this.store.meta('project_id') !== null) {
      if (number <= Number(this.store.meta(ACCESS_NUMBER) ?? -1)) return
      this.store.setMeta(ACCESS_NUMBER, String(number))
    }
    this.store.dropOwnFiles((userId) => {
      const place = readPlace(Object.hasOwn(access.members, userId) ? access.members[userId] : null)
      return place !== null && place.only !== null && !isPast(place.until, this.deps.nowMs())
    })
    let someoneLeft = false
    for (const socket of this.deps.sockets.sockets()) {
      const connection = this.connectionOf(socket)
      if (!connection) continue
      const place = connection.standing === 'signed-out' ? null : readPlace(Object.hasOwn(access.members, connection.userId) ? access.members[connection.userId] : null)
      const theirs = accessNow({ generalAccess: access.generalAccess, memberRole: place?.role ?? null, only: place?.only ?? null, until: place?.until ?? null }, this.deps.nowMs())
      // A studio that cannot stand on some pages shows the rest as gone: it is asked to update.
      const cannot = theirs !== null && theirs.only !== null && connection.protocol < SOME_PAGES_PROTOCOL
      if (theirs === null || cannot) {
        // Forgotten first, so nothing this socket still sends is taken, and nobody counts it here.
        socket.setAttachment(null)
        this.joiners.delete(connection.socketId)
        this.shut(socket, cannot ? UPDATE_REQUIRED_CLOSE_CODE : ACCESS_ENDED_CLOSE_CODE, cannot ? 'Update required' : 'Access removed')
        someoneLeft = someoneLeft || connection.clientId !== null
        continue
      }
      const { role, only, until } = theirs
      // Invited by name while here, or their own role taken away with the link still open: they
      // show by name from now on, or by an animal (S-13).
      const standing: ProjectStanding = connection.standing === 'signed-out' ? 'signed-out' : place === null || isPast(place.until, this.deps.nowMs()) ? 'link' : 'member'
      const animal = standing === 'member' ? null : (connection.animal ?? this.animalFor())
      const limited = JSON.stringify([connection.only, connection.until]) !== JSON.stringify([only, until])
      // Who was here is told again to whoever has other pages now (`hasHeard`).
      const now: Connection = { ...connection, role, only, until, standing, animal, ...(limited && { heard: undefined }) }
      // S-16: the requests waiting, to everyone here who may answer them, the role just given
      // included; the number may not have changed, and saying it again changes nothing.
      const tellRequests = () => {
        if (now.clientId !== null && now.protocol >= 4 && mayWith(now, 'share')) this.deliver(socket, now, { t: 'requests', waiting: access.requestsWaiting })
      }
      if (standing === connection.standing && role === connection.role && !limited) {
        tellRequests()
        continue
      }
      // Which pages their studio has, before what they have now takes its place.
      const had = connection.only === null ? null : this.sightOf(connection.only).pages
      socket.setAttachment(kept(now))
      if (standing !== connection.standing || limited) someoneLeft = someoneLeft || connection.clientId !== null
      if (now.clientId !== null) {
        if (limited) this.sendProject(socket, { ...now, clientId: now.clientId }, (documentId) => had === null || had.has(documentId))
        else if (role !== connection.role) this.deliver(socket, now, { t: 'role', role })
      }
      tellRequests()
    }
    if (someoneLeft) this.broadcastPresence()
  }

  // ---- the project leaving the server (S-8) -------------------------------------------------

  /**
   * The owner deleted the project: everyone here is closed out, as a removed person is
   * (`ACCESS_ENDED_CLOSE_CODE`, forgotten first so nothing they still send is taken and
   * nothing is written when they go), the history in R2 goes, and the materials' kept files
   * with it (ADR 0254: the privacy page's "Deleting it forever deletes the server's copy for
   * everyone"), and so does every row of this object's storage and its alarm. A failure throws
   * before the storage goes, and the Worker keeps the project's rows, so asking again finishes it.
   */
  async purge(): Promise<void> {
    const projectId = this.store.meta('project_id')
    for (const socket of this.deps.sockets.sockets()) {
      socket.setAttachment(null)
      this.shut(socket, ACCESS_ENDED_CLOSE_CODE, 'Project ended')
    }
    this.joiners.clear()
    this.documents.clear()
    if (projectId !== null) {
      await deleteUnder(this.deps.history, `${projectId}/`)
      await deleteUnder(this.deps.files, `${projectId}/`)
    }
    this.store.clear()
    await this.deps.alarms.clear()
  }

  // ---- leaving, and history ----------------------------------------------------------------

  async onClose(socket: ProjectSocket): Promise<void> {
    const connection = this.connectionOf(socket)
    if (!connection) return
    this.joiners.delete(connection.socketId)
    // The history is the alarm's, two minutes after the last change (`armHistory`), whoever
    // is still here.
    if (this.joined(connection.socketId).length > 0) this.broadcastPresence(connection.socketId)
  }

  async onAlarm(): Promise<void> {
    const now = this.deps.nowMs()
    // The comment emails due (S-9). An alarm with no notice due is the history's.
    const noticesWereDue = await this.sendDueNotices(now)
    const historyDue = this.store.meta(HISTORY_DUE)
    // A history whose time moved on since the alarm was set (a later change) waits for it.
    // The time moved on with later changes, held in memory (`armHistory`): it waits for that.
    const movedTo = historyDue !== null && Number(historyDue) <= now ? this.historyTimeAt() : null
    if (movedTo !== null && movedTo > now) {
      this.store.setMeta(HISTORY_DUE, String(movedTo))
    } else if (historyDue === null ? !noticesWereDue : Number(historyDue) <= now) {
      this.store.deleteMeta(HISTORY_DUE)
      try {
        await this.writeHistory()
      } catch (error) {
        // A failure throws, and the platform tries the alarm again (Cloudflare: at-least-once,
        // retried with backoff); the next accepted change arms it again if it gives up.
        logFailure('history-snapshot', error, this.store.meta('project_id'))
        this.store.setMeta(HISTORY_DUE, String(now))
        throw error
      }
    }
    try {
      await this.finishDeleting()
    } catch (error) {
      logFailure('delete-for-good', error, this.store.meta('project_id'))
    }
    await this.rearm()
  }

  // ---- trimming the change log and stale clients (the remains brief) ----------------------

  /**
   * The earliest change `seq` `writeHistory` has not yet read, for every document — 0 (trim
   * nothing) while any document has never been read even once, new ones included, so a
   * change log trim can never remove what the very next history write still needs.
   */
  private changeLogFloor(): number {
    const documentIds = this.store.documentIds()
    if (documentIds.length === 0) return 0
    let floor = Number.POSITIVE_INFINITY
    for (const documentId of documentIds) {
      const value = this.store.meta(checkedKey(documentId))
      if (value === null) return 0
      floor = Math.min(floor, Number(value))
    }
    return floor
  }

  /**
   * Trims the change log the way the step log is trimmed (the remains brief, ADR 0236 §6
   * "Stated limits"): called wherever a change is appended, inside the same transaction, the
   * way `keepSteps` trims `step` alongside appending to it. Never below `changeLogFloor()`
   * (`writeHistory` still needs those rows), and never fewer than `MAX_STEPS_BEHIND` of the
   * most recent rows — the step log's own floor, so a still-legible version (S-7 already
   * shows one without colours once its OWN steps are gone, `stepsBetween`) never loses a
   * `move`'s or a `restore`'s author here first. A kept version's colours do not depend on
   * this table surviving at all (`person_color`).
   */
  private trimChangeLog(): void {
    const seq = this.store.lastChangeSeq()
    this.store.trimChanges(Math.min(this.changeLogFloor(), seq - MAX_STEPS_BEHIND))
  }

  /**
   * When a change's version is written, by Notion's rule, which the version history record
   * follows (`reference/patterns/version-history-in-a-document.md`, step 3; ADR 0236 S-14;
   * `@katib/core`'s `historyCadence.ts`): `HISTORY_QUIET_MS` after the last change, and never
   * later than `HISTORY_EVERY_MS` after the first change since the last version, so a long
   * run of changes keeps one every ten minutes. Each change moves the time on, in memory; the alarm set
   * for an earlier time finds the history not yet due and waits again (`onAlarm`).
   */
  private async armHistory(): Promise<void> {
    const now = this.deps.nowMs()
    this.lastChangeAt = now
    // Stored once a version, at its first change: a later change only moves the time held in
    // memory, and the alarm works the true time out when it fires (`historyTimeAt`), so typing
    // writes no row a change for the history (the cost addendum of 2026-10-16).
    if (this.store.meta(HISTORY_SINCE) !== null) return
    this.store.setMeta(HISTORY_SINCE, String(now))
    await this.armHistoryAt(now + HISTORY_QUIET_MS)
  }

  /** When the history is due, from the version's first change and the last change this object
   *  saw. An object started again since (no last change in memory) was idle, so it is due. */
  private historyTimeAt(): number {
    const held = this.store.meta(HISTORY_SINCE)
    if (held === null || this.lastChangeAt === null) return Number.NEGATIVE_INFINITY
    return Math.min(Number(held) + HISTORY_EVERY_MS, this.lastChangeAt + HISTORY_QUIET_MS)
  }

  private async armHistoryAt(time: number): Promise<void> {
    this.store.setMeta(HISTORY_DUE, String(time))
    await this.alarmNoLaterThan(time)
  }

  /**
   * Writes the history: to R2, under the project's id, each document whose manuscript changed
   * since its last snapshot, and the records if they changed, checkpointing each document so
   * written; and, for each document that changed in any way since its last version (its
   * manuscript, or one of its records, `versionCollections`), a new version in the `history`
   * table, with whose changes it holds (S-7). A document's key ends in its version and the
   * records' in their sequence number, zero-padded, so a listing by prefix is in order.
   *
   * Everything is read at one moment, before the first write to R2: what arrives while the
   * snapshots are on their way has a later sequence number and belongs to the next version.
   */
  async writeHistory(): Promise<void> {
    const writing = this.writeHistoryNow()
    this.writingHistory.add(writing)
    try {
      await writing
    } finally {
      this.writingHistory.delete(writing)
    }
  }

  private async writeHistoryNow(): Promise<void> {
    const projectId = this.store.meta('project_id')
    if (projectId === null) return
    const at = this.deps.nowMs()
    // A client not heard from in a long time, longer than any real reconnect (the remains
    // brief): the same periodic housekeeping moment as the history itself.
    this.store.trimStaleClients(at - CLIENT_STALE_MS)
    const iso = new Date(at).toISOString()
    // What is read below is this version; the next change starts the next one's ten minutes.
    this.store.deleteMeta(HISTORY_SINCE)
    // Each snapshot says the schema it is in (G-1), so it is upgraded as it is read back.
    const schemaVersion = this.canvas.version
    const seq = this.store.lastChangeSeq()
    const recordsSeq = this.store.lastRecordsSeq()
    const recordsWritten = Number(this.store.meta('records_snapshot_seq') ?? '-1')
    const records = recordsSeq > recordsWritten ? this.store.liveRecords() : null

    const documentIds = this.store.documentIds()
    const lastSeqs = new Map(documentIds.map((documentId) => [documentId, this.store.lastHistory(documentId)?.seq ?? null]))
    // Each document's changes are read from its last version, or from where the last write of
    // the history found none for it, so a document nobody touches is never read back through
    // the whole change log again.
    const checkedSeqs = new Map(
      documentIds.map((documentId) => [documentId, Math.max(lastSeqs.get(documentId) ?? 0, Number(this.store.meta(checkedKey(documentId)) ?? '0'))]),
    )
    const oldest = Math.min(seq, ...checkedSeqs.values())
    const changes = this.store.changesAfter(oldest, seq)
    const plans: { documentId: string; version: number; doc: PMNode | null; editors: string[] }[] = []
    for (const documentId of documentIds) {
      const row = this.store.document(documentId)
      if (!row) continue
      const last = lastSeqs.get(documentId) ?? null
      const editors = editorsOf(
        documentId,
        changes.filter((change) => change.seq > (checkedSeqs.get(documentId) ?? 0)),
        (collection, id) => this.store.record(collection, id),
      )
      const manuscript = row.version > row.snapshot_version
      if (!manuscript && editors.length === 0 && last !== null) continue
      const loaded = manuscript ? this.load(documentId) : null
      if (manuscript && !loaded) continue
      plans.push({ documentId, version: loaded ? loaded.version : row.snapshot_version, doc: loaded ? loaded.doc : null, editors })
    }
    if (plans.length === 0 && records === null) {
      this.store.transaction(() => {
        for (const documentId of documentIds) this.store.setMeta(checkedKey(documentId), String(seq))
      })
      return
    }

    let written = 0
    for (const plan of plans) {
      if (!plan.doc) continue
      const body = JSON.stringify({ projectId, documentId: plan.documentId, version: plan.version, at: iso, schemaVersion, doc: plan.doc.toJSON() })
      await this.deps.history.put(documentSnapshotKey(projectId, plan.documentId, plan.version), body, {
        at: iso,
        version: String(plan.version),
        schemaVersion: String(schemaVersion),
      })
      written += storedBytes(body)
    }
    if (records !== null) {
      const body = JSON.stringify({ projectId, seq: recordsSeq, at: iso, schemaVersion, collections: records })
      await this.deps.history.put(recordsSnapshotKey(projectId, recordsSeq), body, { at: iso, seq: String(recordsSeq), schemaVersion: String(schemaVersion) })
      written += storedBytes(body)
    }

    this.store.transaction(() => {
      for (const plan of plans) {
        const { documentId, version, doc } = plan
        if (doc) {
          this.store.setSnapshotVersion(documentId, version)
          const now = this.store.document(documentId)
          const checkpoint = JSON.stringify(doc.toJSON())
          if (now && version > now.checkpoint_version && fitsInARow(checkpoint)) {
            this.store.setCheckpoint(documentId, checkpoint, version)
            const cached = this.documents.get(documentId)
            if (cached && cached.checkpointVersion < version) cached.checkpointVersion = version
          }
        }
        // Two writes of the history can overlap (the alarm, and Name current version or a
        // restore): the one that lands second finds its version already there.
        if ((this.store.lastHistory(documentId)?.seq ?? -1) >= seq) continue
        this.store.insertHistory({
          document_id: documentId,
          seq,
          at,
          version,
          records_seq: records !== null ? recordsSeq : recordsWritten,
          editors: JSON.stringify(plan.editors),
          name: this.takePendingName(documentId, seq),
        })
      }
      if (records !== null) this.store.setMeta('records_snapshot_seq', String(recordsSeq))
      for (const documentId of documentIds) this.store.setMeta(checkedKey(documentId), String(seq))
      this.store.setMeta(HISTORY_BYTES, String(this.historyBytes() + written))
    })
    // G-2: versions older than 30 days go, but for the named ones and each document's latest.
    // A failure leaves them for the next write.
    try {
      await this.mergeOldVersions(at)
    } catch (error) {
      logFailure('history-merge', error, projectId)
    }
    if (this.deps.touch) {
      try {
        await this.deps.touch(projectId, at, this.bytesHeld())
      } catch {
        // Only the list's "when it changed" waits for the next write; the history is kept.
      }
    }
  }

  /** What the history holds in R2 (G-2). */
  private historyBytes(): number {
    return Number(this.store.meta(HISTORY_BYTES) ?? '0') || 0
  }

  /** What materials' kept files hold in R2 (MB-3). */
  private filesBytes(): number {
    return Number(this.store.meta(FILES_BYTES) ?? '0') || 0
  }

  /**
   * What this project holds on the server, for its owner's storage (G-2; ADR 0249 point 1): only
   * what the writer made, the versions of their writing and records its history keeps in R2,
   * the named ones and the latest among them, and materials' kept files (MB-3). The object's own
   * storage is not counted: beside the writing as it stands, which the latest version holds, it
   * keeps the server's logs (the step log, the change log), and those are never the writer's to
   * pay for.
   */
  bytesHeld(): number {
    return this.historyBytes() + this.filesBytes()
  }

  /**
   * A material's kept file, sent once under the key its document names (MB-3; ADR 0244 §1,
   * ADR 0249 points 1 and 8): refused over the studio's own 25 MB (`'too-large'`) before the
   * owner's total is even asked, refused at the owner's 1 GB (`'storage-full'`) the same way a
   * new document is (`ownerStorageFull`). The same bytes sent again under a key already held is
   * kept once and counted once — a retry, never a second file, since a key is minted once on
   * the device that added it and never names other bytes. The file of a material deleted for good
   * is not taken again (`'gone'`, C9-4), nor kept when it was deleted while the file was on its way.
   * `by`: who sends it, when they have some pages; it is theirs to name (`filesNotThere`).
   */
  async putFile(key: string, bytes: ArrayBuffer, contentType: string, by?: { userId: string; only: Chosen }): Promise<'ok' | 'too-large' | 'storage-full' | 'gone'> {
    if (this.isDeletedFile(key)) return 'gone'
    if (bytes.byteLength > LIMITS_ON_USE.fileBytes) return 'too-large'
    const stored = this.storedFileKey(key)
    if (await this.deps.files.has(stored)) return 'ok'
    if (await this.ownerStorageFull()) return 'storage-full'
    await this.deps.files.put(stored, bytes, contentType)
    if (this.isDeletedFile(key)) {
      await this.deps.files.delete([stored])
      return 'gone'
    }
    this.store.setMeta(FILES_BYTES, String(this.filesBytes() + bytes.byteLength))
    if (by && !this.seesFile(by.only, key)) this.store.keepOwnFile(by.userId, key)
    const projectId = this.store.meta('project_id')
    if (this.deps.touch && projectId !== null) {
      try {
        await this.deps.touch(projectId, this.deps.nowMs(), this.bytesHeld())
      } catch {
        // The next history write's touch catches the total up; nothing here is lost.
      }
    }
    return 'ok'
  }

  /** A material's kept file, read back (MB-3): `null` when this project holds none under `key`. */
  async getFile(key: string, only: Chosen | null): Promise<{ bytes: ArrayBuffer; contentType: string } | null> {
    if (this.store.meta('project_id') === null || this.isDeletedFile(key) || !this.seesFile(only, key)) return null
    return this.deps.files.get(this.storedFileKey(key))
  }

  /** Some of it, for a player that asks for the part it plays next (C9-3); `null` as above. */
  async getFilePart(key: string, from: number, to: number, only: Chosen | null): Promise<FilePart | null> {
    if (this.store.meta('project_id') === null || this.isDeletedFile(key) || !this.seesFile(only, key)) return null
    return this.deps.files.part(this.storedFileKey(key), from, to)
  }

  /** The files each choice of pages shows, kept until the project's next change: a recording is asked
   *  for a part at a time, and reading 90 pages for each takes some 20 ms. */
  private shown: { seq: number; files: Map<string, ReadonlySet<string>> } = { seq: -1, files: new Map() }

  /** A file is there for somebody with some pages when something they see names it. */
  private seesFile(only: Chosen | null, key: string): boolean {
    if (only === null) return true
    const seq = this.store.lastChangeSeq()
    if (this.shown.seq !== seq) this.shown = { seq, files: new Map() }
    const choice = JSON.stringify(only)
    let files = this.shown.files.get(choice)
    if (!files) this.shown.files.set(choice, (files = fileKeysIn(seenRecords(this.sightOf(only), this.store.liveRecords()))))
    return files.has(key)
  }

  private isDeletedFile(key: string): boolean {
    return deletedHere(this.store)?.files.has(key) === true
  }

  /**
   * Where a material's file is kept in the one bucket: under this project's id, then the key its
   * document names. A key alone would let a member of one project read another's file by its key,
   * and a duplicated project, whose documents name the same keys, share the original's bytes;
   * under the project's id each project holds and counts its own, as the history's snapshots are
   * kept under the project's id (`documentSnapshotKey`).
   */
  private storedFileKey(key: string): string {
    const projectId = this.store.meta('project_id')
    if (projectId === null) throw new Error('a file for a project not yet made')
    return `${projectId}/${key}`
  }

  /**
   * The history merge (G-2; ADR 0240 point 4, as ADR 0249 point 1 sets it): every version of a
   * document is kept for 30 days. Past that, only the named ones stay, and the document's
   * latest, which is the document as it stands and what the next version is compared with. The
   * others are merged into the version after each, which gains their editors, and their
   * snapshots in R2 are deleted unless a version still kept, or the next one to be written,
   * reads them. Docs' merge and its exemption for named versions; Obsidian's month.
   */
  private async mergeOldVersions(at: number): Promise<void> {
    const projectId = this.store.meta('project_id')
    if (projectId === null) return
    const keys = new Set<string>()
    this.store.transaction(() => {
      for (const documentId of this.store.documentIds()) {
        const latest = this.store.lastHistory(documentId)?.seq
        const old = this.store.unnamedHistoryBefore(documentId, at - LIMITS_ON_USE.historyKeepsEveryMs)
        const merged = old.filter((row) => row.seq !== latest).reverse()
        for (const listed of merged) {
          // Read again: a version merged just before this one may have given it editors.
          const row = this.store.historyRow(documentId, listed.seq) ?? listed
          const next = this.store.nextHistory(documentId, row.seq)
          if (next) {
            const editors = [...new Set([...parseEditors(row.editors), ...parseEditors(next.editors)])]
            this.store.setHistoryEditors(documentId, next.seq, JSON.stringify(editors))
          }
          this.store.deleteHistory(documentId, row.seq)
          const current = this.store.document(documentId)
          if (current?.snapshot_version !== row.version && !this.store.historyUsesVersion(documentId, row.version)) {
            keys.add(documentSnapshotKey(projectId, documentId, row.version))
          }
          if (String(row.records_seq) !== this.store.meta('records_snapshot_seq') && !this.store.historyUsesRecords(row.records_seq)) {
            keys.add(recordsSnapshotKey(projectId, row.records_seq))
          }
        }
      }
    })
    if (keys.size === 0) return
    let freed = 0
    const list = [...keys]
    for (const key of list) {
      const text = await this.deps.history.get(key)
      if (text !== null) freed += storedBytes(text)
    }
    for (let index = 0; index < list.length; index += 1000) await this.deps.history.delete(list.slice(index, index + 1000))
    this.store.setMeta(HISTORY_BYTES, String(Math.max(0, this.historyBytes() - freed)))
  }

  /** The name a restore asked for, when the version being written holds that restore. */
  private takePendingName(documentId: string, seq: number): string | null {
    const text = this.store.meta(pendingNameKey(documentId))
    if (text === null) return null
    const pending = JSON.parse(text) as { seq: number; name: string }
    if (pending.seq > seq) return null
    this.store.deleteMeta(pendingNameKey(documentId))
    return pending.name
  }

  // ---- delete for good (C9-4) --------------------------------------------------------------

  /**
   * Deletes materials for good, for everyone (ADR 0259 point 2; `deleteForGood.ts` says how it is
   * done and in which order): out of the records, the saved versions, the change log and every
   * version of the history, and their files out of R2. The owner's alone (`delete-for-good`).
   * `finished` is false when the versions and the files are still to follow: the alarm does them.
   * Asked again, it does what is left.
   */
  async deleteMaterials(asked: readonly AskedToDelete[], person: { userId: string; name: string; role: ProjectRole }): Promise<{ finished: boolean } | 'not-allowed' | 'gone'> {
    if (!may(person.role, 'delete-for-good')) return 'not-allowed'
    const projectId = this.store.meta('project_id')
    if (projectId === null) return 'gone'
    this.upgradeStored()
    // Read before anything is written: when the history cannot be reached, nothing is deleted.
    const ofHistory = await materialsOfHistory(this.deps.history, projectId)
    const at = this.deps.nowMs()
    await this.alarmNoLaterThan(at + HISTORY_RETRY_MS)
    const some = this.someHere()
    const frames = this.store.transaction(() => {
      const ops = deleteFromStore(this.store, asked, ofHistory, { id: person.userId, name: person.name }, new Date(at).toISOString())
      return changesInRows(ops).map((some) => {
        // The log names the records and not what they hold: every studio is told below.
        const body = some.map((op) => (op.op === 'delete' ? op : { ...op, properties: {} }))
        return { seq: this.store.appendChange({ at, userId: person.userId, clientId: SERVER_CLIENT_ID, kind: 'records', documentId: null, body }), ops: some }
      })
    })
    this.sights.clear()
    for (const { seq, ops } of frames) this.broadcast({ t: 'records', seq, by: person.userId, at, origin: SERVER_CLIENT_ID, ref: 1, ops })
    if (frames.length > 0) this.sendProjectAgain(some)
    if (frames.length > 0) await this.armHistory()
    try {
      await this.finishDeleting()
      return { finished: true }
    } catch (error) {
      logFailure('delete-for-good', error, projectId)
      return { finished: false }
    }
  }

  /** What is left of a deletion for good, if any: every version of the history, and the files. */
  private async finishDeleting(): Promise<void> {
    const projectId = this.store.meta('project_id')
    for (let asked = this.store.meta(DELETING); projectId !== null && asked !== null; asked = this.store.meta(DELETING)) {
      const gone = deletedHere(this.store)!
      // A version whose write began before the deletion still carries what it read then.
      await Promise.allSettled([...this.writingHistory])
      const freed = await rewriteHistory(this.deps.history, projectId, gone)
      this.store.setMeta(HISTORY_BYTES, String(Math.max(0, this.historyBytes() - freed)))
      for (const key of gone.files) {
        const stored = this.storedFileKey(key)
        this.store.dropOwnFile(key)
        if (!(await this.deps.files.has(stored))) continue
        const bytes = (await this.deps.files.get(stored))?.bytes.byteLength ?? 0
        await this.deps.files.delete([stored])
        this.store.setMeta(FILES_BYTES, String(Math.max(0, this.filesBytes() - bytes)))
      }
      if (this.store.meta(DELETING) !== asked) continue
      this.store.deleteMeta(DELETING)
      try {
        await this.deps.touch?.(projectId, this.deps.nowMs(), this.bytesHeld())
      } catch {
        // The next history write's touch catches the total up.
      }
    }
  }

  /** After a restore brought files and versions back from the copy (`restoreRoutes.ts`): what the
   *  restored project had deleted for good goes again. */
  async deleteAgain(): Promise<void> {
    if (deletedHere(this.store) === null) return
    this.store.setMeta(DELETING, new Date(this.deps.nowMs()).toISOString())
    await this.alarmNoLaterThan(this.deps.nowMs() + HISTORY_RETRY_MS)
    await this.finishDeleting()
  }

  /** A version's records from R2, without what was deleted for good: one still to be written again
   *  shows none of it. */
  private recordsOfSnapshot(text: string): RecordsCollections {
    const { collections } = JSON.parse(text) as { collections: RecordsCollections }
    const gone = deletedHere(this.store)
    return gone === null ? collections : collectionsWithout(collections, gone)
  }

  // ---- ask, and catch up (C9-7) ------------------------------------------------------------

  /** What Catch up asks of the project: who wrote where since, whose day moved, and who was reminded today. */
  catchUp(since: number | null, userId: string, only: Chosen | null): { wrote: { documentId: string; userId: string; at: number }[]; moved: Omit<DayMove, 'name'>[]; reminded: Record<string, number>; pages: string[] | null } {
    const wrote = since === null ? [] : this.store.writtenSince(since, userId)
    const moved = since === null ? [] : this.store.movesSince(since)
    const reminded = this.store.remindedSince(this.deps.nowMs() - REMINDED_FOR_MS)
    if (only === null) return { wrote, moved, reminded, pages: null }
    const pages = this.sightOf(only).pages
    const mine = new Set(this.commentsSeen(only).map(({ comment }) => comment.id))
    return {
      wrote: wrote.filter(({ documentId }) => pages.has(documentId)),
      moved: moved.filter(({ pageId }) => pages.has(pageId)),
      reminded: Object.fromEntries(Object.entries(reminded).filter(([key]) => mine.has(key) || mine.has(key.split(' ')[0]!))),
      pages: [...pages],
    }
  }

  private commentsSeen(only: Chosen | null) {
    return this.store
      .recordsOf('comments')
      .filter(({ id, properties }) => only === null || seenRecord(this.sightOf(only), 'comments', id, properties) !== null)
      .map(({ properties }) => ({ about: properties.factId ?? properties.documentId, comment: commentFromRecord(properties) as unknown as RangeComment }))
  }

  /**
   * The questions one person is about to be reminded of, marked as reminded: `commentId`'s alone, or,
   * with `forUserId`, every one that person still owes, the earliest day first. One email about one
   * question, and the next a day later: all of them go again while one of them has not gone today.
   * Only whoever asked, or somebody who may edit, reminds, and only of what is open, not answered
   * since, and on a page both of them see. `readers`: who is in the project now, and the pages of
   * whoever has some. `was` is what `notReminded` puts back.
   */
  remind(
    about: { commentId: string } | { forUserId: string },
    by: { userId: string } & Access,
    readers: Readonly<Record<string, Chosen | null>>,
  ): { ok: true; forUserId: string; questions: AskedQuestion[]; was: Record<string, string | null> } | { ok: false; reason: 'gone' | 'not-allowed' | 'answered' | 'reminded' | 'not-a-member' } {
    // A page in the Trash keeps its comments, and nobody is reminded of one.
    const inTrash = (on: unknown) => typeof on === 'string' && live(this.store.record(DOCUMENT_COLLECTION, on)) !== undefined && !live(this.store.record(PROJECT_DOCUMENTS_COLLECTION, on))
    const comments = this.commentsSeen(by.only).filter(({ about: on }) => !inTrash(on))
    const one = 'commentId' in about
    const theirs = comments.filter(({ comment }) => (one ? comment.id === about.commentId && typeof comment.for?.id === 'string' : comment.for?.id === about.forUserId))
    if (theirs.length === 0) return { ok: false, reason: 'gone' }
    const mine = theirs.filter(({ comment }) => comment.author?.id === by.userId || may(by.role, 'edit'))
    if (mine.length === 0) return { ok: false, reason: 'not-allowed' }
    const waiting = mine.filter(({ about: on, comment }) => comment.state === 'open' && !saidBack({ comments: comments.filter((other) => other.about === on).map((other) => other.comment) } as StudioDocument, comment))
    if (waiting.length === 0) return { ok: false, reason: 'answered' }
    const forUserId = waiting[0]!.comment.for!.id!
    // Somebody whose day has passed, or who was not given the page, has nothing to answer there.
    const only = readers[forUserId]
    const seen = only === undefined ? [] : waiting.filter(({ about: on, comment }) => this.sees(only, { kind: 'comment', commentId: comment.id, page: typeof on === 'string' ? on : null }))
    if (seen.length === 0) return { ok: false, reason: 'not-a-member' }
    const now = this.deps.nowMs()
    this.store.forgetReminded(now - REMINDED_FOR_MS)
    const was = Object.fromEntries(seen.map(({ comment }) => [remindedKey(comment.id, forUserId), this.store.meta(remindedKey(comment.id, forUserId))]))
    if (Object.values(was).every((at) => at !== null)) return { ok: false, reason: 'reminded' }
    this.store.transaction(() => {
      for (const key of Object.keys(was)) this.store.setMeta(key, String(now))
    })
    const sight = only ? this.sightOf(only).pages : null
    const titled = (id: unknown): string => {
      const page = typeof id === 'string' && (sight === null || sight.has(id)) && !inTrash(id) ? this.load(id) : null
      return page ? (documentWithoutSuggestions(page.doc).firstChild?.textContent.trim() ?? '') : ''
    }
    return {
      ok: true,
      forUserId,
      was,
      questions: seen
        .map(({ comment }) => comment)
        .sort((a, b) => (isDay(a.by) ? a.by : '9').localeCompare(isDay(b.by) ? b.by : '9') || a.createdAt.localeCompare(b.createdAt))
        .map((comment) => ({
          commentId: comment.id,
          page: titled(seen.find((other) => other.comment === comment)!.about),
          holds: (comment.holds ?? []).map(titled).filter((title) => title !== ''),
          askedBy: comment.author?.name ?? '',
          quote: typeof comment.anchor?.quote === 'string' ? comment.anchor.quote : '',
          text: comment.body,
          by: isDay(comment.by) ? comment.by : null,
        })),
    }
  }

  /** The email could not be sent, so it may be asked for again. */
  notReminded(was: Readonly<Record<string, string | null>>): void {
    this.store.transaction(() => {
      for (const [key, at] of Object.entries(was))
        if (at === null) this.store.deleteMeta(key)
        else this.store.setMeta(key, at)
    })
  }

  // ---- the history, read and restored (S-7) ------------------------------------------------

  /**
   * A document's versions, newest first, `limit` at a time: those older than `before` (the
   * `next` of the page before), and on the first page every named one too. `colors` gives
   * each person in them their colour, the one their caret has, so a person keeps one colour on
   * every version, every page and the page as it is now.
   */
  listHistory(documentId: string, before: number | null, limit: number, only: Chosen | null): HistoryListing | null {
    if (!this.seesPage(only, documentId)) return null
    const rows = this.store.history(documentId, before ?? Number.MAX_SAFE_INTEGER, limit + 1)
    const page = rows.slice(0, limit)
    const named = before === null ? this.store.namedHistory(documentId) : null
    const versions = page.map(historyVersionOf)
    const namedVersions = named ? named.map(historyVersionOf) : null
    const people = new Set([...versions, ...(namedVersions ?? [])].flatMap((version) => version.editors))
    return { versions, named: namedVersions, next: rows.length > limit ? page[page.length - 1]!.seq : null, colors: this.colorsFor(people) }
  }

  /** One version whole: its manuscript and its records as they were, the version before it,
   *  and the steps between the two with whose each is, while the step log still holds them. */
  async historyVersion(documentId: string, id: number, only: Chosen | null): Promise<HistoryVersionReading | null> {
    if (!this.seesPage(only, documentId)) return null
    const projectId = this.store.meta('project_id')
    const row = projectId === null ? null : this.store.historyRow(documentId, id)
    if (projectId === null || !row) return null
    // The steps between two versions are sent from the log: first bring it up to this schema.
    this.upgradeStored()
    const previous = this.store.previousHistory(documentId, id)
    const docText = await this.deps.history.get(documentSnapshotKey(projectId, documentId, row.version))
    const recordsText = await this.deps.history.get(recordsSnapshotKey(projectId, row.records_seq))
    if (docText === null || recordsText === null) return null
    const previousText = !previous ? null : previous.version === row.version ? docText : await this.deps.history.get(documentSnapshotKey(projectId, documentId, previous.version))
    const steps = previous && previousText !== null ? this.stepsBetween(documentId, previous, row) : null
    const version = historyVersionOf(row)
    const people = new Set([...version.editors, ...(steps?.authors ?? []).filter((author): author is string => author !== null)])
    return {
      version,
      doc: this.snapshotDoc(docText),
      // As it was, by who may see what now.
      records: this.recordsFor(only, versionRecords(this.recordsOfSnapshot(recordsText), documentId)),
      previous: previous && previousText !== null ? { id: previous.seq, at: previous.at, doc: this.snapshotDoc(previousText) } : null,
      steps,
      colors: this.colorsFor(people),
    }
  }

  private recordsFor(only: Chosen | null, collections: RecordsCollections): RecordsCollections {
    return only === null ? collections : seenRecords(this.sightThen(only, collections), collections)
  }

  /** Names a version, or takes its name away (`null`). `false` when there is no such version. */
  nameVersion(documentId: string, id: number, name: string | null, only: Chosen | null): boolean {
    if (!this.seesPage(only, documentId) || !this.store.historyRow(documentId, id)) return false
    this.store.setHistoryName(documentId, id, name)
    return true
  }

  /**
   * The document as it is now, kept as a version (S-14): "Name current version" in Google
   * Docs' File menu, which names the document as it is without opening the list
   * (`version-history-in-a-document.md`, row 4). The history is written first, so the newest
   * version is the document as it stands; then it takes `name`, or keeps the name it has when
   * `name` is `null` (the studio keeps the page as it is before a restore of its own). The
   * version's id, or `null` when the document has none.
   */
  async keepCurrentVersion(documentId: string, name: string | null, only: Chosen | null): Promise<number | null> {
    if (!this.seesPage(only, documentId) || this.store.meta('project_id') === null || !this.store.document(documentId)) return null
    await this.writeHistory()
    const latest = this.store.lastHistory(documentId)
    if (!latest) return null
    if (name !== null) this.store.setHistoryName(documentId, latest.seq, name)
    return latest.seq
  }

  /**
   * Restores a version (ADR 0236 §1 point 7; the S-7 brief): the page as it is now is kept as
   * a version first, as Figma keeps "the current version up until you clicked Restore"
   * (grounding part A §7); then the document's manuscript and records are set to the
   * version's as ONE change by the person who restored it, sent to everyone like any other,
   * and that change is written as a new version with the name the person's studio gave it
   * ("Restored from [time]"). Nothing before it goes: restoring adds a version on top.
   */
  async restoreVersion(documentId: string, id: number, person: { userId: string } & Access, name: string): Promise<RestoreOutcome> {
    if (!mayEditManuscript(person.role)) return { ok: false, reason: 'not-allowed' }
    if (!this.seesPage(person.only, documentId)) return { ok: false, reason: 'gone' }
    const projectId = this.store.meta('project_id')
    const row = projectId === null ? null : this.store.historyRow(documentId, id)
    if (projectId === null || !row) return { ok: false, reason: 'gone' }
    await this.writeHistory()
    const docText = await this.deps.history.get(documentSnapshotKey(projectId, documentId, row.version))
    const recordsText = await this.deps.history.get(recordsSnapshotKey(projectId, row.records_seq))
    const target = docText === null ? null : readDoc(this.snapshotDoc(docText))
    const loaded = this.load(documentId)
    if (!target || recordsText === null || !loaded) return { ok: false, reason: 'gone' }

    // From here to the sends, nothing waits: the change is worked out on the document and the
    // records exactly as they stand, and stored before anyone is told.
    const at = this.deps.nowMs()
    const steps = replaceSteps(loaded.doc, target)
    if (!steps) return { ok: false, reason: 'gone' }
    const sectionIds: string[] = []
    target.forEach((node) => {
      if (node.type.name === 'section') sectionIds.push(String(node.attrs.id))
    })
    const [now, then] = [this.store.liveRecords(), this.recordsOfSnapshot(recordsText)]
    const sight = person.only === null ? null : this.sightThen(person.only, then)
    const [current, wanted] = [now, then].map((records) => collectionsView(sight ? seenRecords(sight, records) : records)) as [RecordsView, RecordsView]
    const changes = restoreChanges(current, wanted, documentId, sectionIds, new Date(at).toISOString(), () => this.deps.newId())
    const ops = sight ? putBackHere(sight, changes, collectionsView(now), collectionsView(then)) : changes
    const rows: { collection: string; id: string; properties: string | null }[] = []
    const states = new Map<string, RecordState | undefined>()
    for (const op of ops) {
      const key = JSON.stringify([op.collection, op.id])
      const current = states.has(key) ? states.get(key) : this.store.record(op.collection, op.id)
      states.set(key, nextRecordState(current, op))
    }
    for (const [key, state] of states) {
      if (!state) continue
      const [collection, recordId] = JSON.parse(key) as [string, string]
      const properties = state.deleted ? null : JSON.stringify(state.properties)
      if (properties !== null && !fitsInARow(properties)) return { ok: false, reason: 'too-large' }
      rows.push({ collection, id: recordId, properties })
    }
    const effective = effectiveOps(ops, (collection, recordId) => this.store.record(collection, recordId))
    const json = steps.steps.map((step): unknown => step.toJSON())
    const texts = json.map((step) => JSON.stringify(step))
    if (!texts.every(fitsInARow) || !fitsInARow(JSON.stringify(effective))) return { ok: false, reason: 'too-large' }
    if (json.length === 0 && effective.length === 0) return { ok: true, id: null }

    const version = loaded.version
    const some = this.someHere()
    const change = { userId: person.userId, clientId: SERVER_CLIENT_ID, kind: 'restore' as const, body: { from: id, version, steps: json.length, ops: effective } }
    const keep = (seq: number) => {
      this.keepRows(rows, person.userId, at)
      this.store.setMeta(pendingNameKey(documentId), JSON.stringify({ seq, name }))
    }
    const seq =
      json.length > 0
        ? this.keepSteps(documentId, loaded, steps.doc, texts, json.map(() => SERVER_CLIENT_ID), change, keep)
        : this.store.transaction(() => {
            const changeSeq = this.store.appendChange({ at, documentId, ...change })
            this.trimChangeLog()
            keep(changeSeq)
            return changeSeq
          })
    if (json.length > 0) this.broadcast({ t: 'steps', documentId, version, steps: json, clientIDs: json.map(() => SERVER_CLIENT_ID) })
    if (effective.length > 0) {
      this.sights.clear()
      this.broadcast({ t: 'records', seq, by: person.userId, at, origin: SERVER_CLIENT_ID, ref: 1, ops: effective })
      this.sendProjectAgain(some.filter(({ sight }) => sight.pages.has(documentId)))
    }
    await this.armHistory()
    try {
      await this.writeHistory()
    } catch {
      // The restore is stored; its version is written by the alarm, with its name.
    }
    const written = this.store.lastHistory(documentId)
    return { ok: true, id: written && written.seq >= seq ? written.seq : null }
  }

  /** A document snapshot's manuscript from R2, upgraded from the schema it was written in: its
   *  `schemaVersion`, or 1 for a snapshot written before G-1. */
  private snapshotDoc(text: string): unknown {
    const body = JSON.parse(text) as { schemaVersion?: unknown; doc: unknown }
    return this.canvas.upgrade(body.doc, typeof body.schemaVersion === 'number' ? body.schemaVersion : 1)
  }

  /** The steps from one version to the next, each with whose it is, or `null` when the step log
   *  no longer holds them all. A step the server made (a move, a restore) is the person's whose
   *  change made it, which the change log names. */
  private stepsBetween(documentId: string, from: HistoryRow, to: HistoryRow): HistoryVersionReading['steps'] {
    if (to.version === from.version) return { steps: [], authors: [] }
    const rows = this.store.stepsFrom(documentId, from.version).filter((row) => row.version < to.version)
    if (rows.length !== to.version - from.version || rows[0]?.version !== from.version) return null
    const changes = this.store.changesAfter(from.seq, to.seq)
    const people = new Set(changes.map((change) => change.user_id))
    const made = madeOnServer(documentId, changes)
    return {
      steps: rows.map((row) => row.step),
      authors: rows.map((row) => {
        if (row.client_id === SERVER_CLIENT_ID) return made.get(row.version) ?? null
        const userId = personOfClient(row.client_id)
        return people.has(userId) ? userId : null
      }),
    }
  }

  /** Each of these people's colour: the one their caret has (`personColors`). */
  private colorsFor(people: ReadonlySet<string>): Record<string, number> {
    const colors: Record<string, number> = {}
    if (people.size === 0) return colors
    for (const [userId, color] of this.store.personColors(people)) if (people.has(userId)) colors[userId] = color
    return colors
  }
}

/** A page of a document's versions, the people in them given as their colours; the Worker
 *  adds their names (`historyRoutes.ts`). */
export interface HistoryListing {
  versions: HistoryVersion[]
  named: HistoryVersion[] | null
  next: number | null
  colors: Record<string, number>
}

/** One version whole, the people as their colours (see `HistoryListing`). */
export type HistoryVersionReading = Omit<HistoryVersionContent, 'people'> & { colors: Record<string, number> }

/** An answer in its sender's own name carries the name their account has, whatever they sent
 *  (ADR 0259 point 3). */
function answeredBy({ userId, name }: Pick<Connection, 'userId' | 'name'>, op: RecordOp): RecordOp {
  if (op.op === 'delete' || op.collection !== 'comments' || !op.properties.verdict || name.trim() === '' || commentAuthorId(op.properties) !== userId) return op
  return { ...op, properties: { ...op.properties, author: { id: userId, name } } }
}

export type RestoreOutcome = { ok: true; id: number | null } | { ok: false; reason: 'not-allowed' | 'gone' | 'too-large' }

/** The person a client id is for: it starts with their id (`onJoin` refuses any other). */
const personOfClient = (clientId: string) => clientId.slice(0, clientId.indexOf(':'))

/** Whose each of the server's own steps in a document is, by its version: a section moved, or a
 *  version put back, as the change log holds them. */
function madeOnServer(documentId: string, changes: readonly ChangeRow[]): Map<number, string> {
  const made = new Map<number, string>()
  for (const change of changes) {
    if (change.document_id !== documentId || (change.kind !== 'move' && change.kind !== 'restore') || change.body === null) continue
    const body = JSON.parse(change.body) as { version?: unknown; steps?: unknown }
    if (typeof body.version !== 'number' || typeof body.steps !== 'number') continue
    for (let version = body.version; version < body.version + body.steps; version += 1) made.set(version, change.user_id)
  }
  return made
}

/** A version's editors, as its row keeps them (JSON). */
function parseEditors(text: string): string[] {
  try {
    const editors: unknown = JSON.parse(text)
    return Array.isArray(editors) ? editors.filter((editor): editor is string => typeof editor === 'string') : []
  } catch {
    return []
  }
}

function historyVersionOf(row: HistoryRow): HistoryVersion {
  const editors: unknown = JSON.parse(row.editors)
  return {
    id: row.seq,
    at: row.at,
    name: row.name,
    editors: Array.isArray(editors) ? editors.filter((editor): editor is string => typeof editor === 'string') : [],
  }
}

/**
 * The people whose changes, of these, touched this document: its manuscript (typing, a move, a
 * document added, a restore), its records (`isVersionRecordOf`), or the project as it was
 * shared, when the document was in it. Each once, in the order of their first such change.
 */
function editorsOf(
  documentId: string,
  changes: readonly ChangeRow[],
  stored: (collection: string, id: string) => RecordState | undefined,
): string[] {
  const editors: string[] = []
  const add = (userId: string) => {
    if (!editors.includes(userId)) editors.push(userId)
  }
  for (const change of changes) {
    switch (change.kind) {
      case 'steps':
      case 'move':
      case 'add-document':
      case 'restore':
        if (change.document_id === documentId) add(change.user_id)
        break
      case 'create': {
        const body = change.body === null ? null : (JSON.parse(change.body) as { documents?: unknown })
        if (Array.isArray(body?.documents) && body.documents.includes(documentId)) add(change.user_id)
        break
      }
      case 'records': {
        const ops = change.body === null ? [] : (JSON.parse(change.body) as RecordOp[])
        const touches = ops.some((op) => {
          // A studio that comes back from offline sends its change time before its steps (C9-1).
          if (isChangeTimeOnly(op)) return false
          const record = stored(op.collection, op.id)
          const properties = op.op === 'create' ? op.properties : record && !record.deleted ? record.properties : undefined
          return isVersionRecordOf(documentId, op.collection, op.id, properties)
        })
        if (touches) add(change.user_id)
        break
      }
    }
  }
  return editors
}

/**
 * The steps that make `doc` into `target`: one replacement of the stretch between where they
 * first and last differ, the way ProseMirror's own view reads a change (`findDiffStart`,
 * `findDiffEnd`), or the whole content when that does not give `target` exactly. No steps when
 * they are the same; `null` when neither gives `target`.
 */
export function replaceSteps(doc: PMNode, target: PMNode): { steps: readonly Step[]; doc: PMNode } | null {
  const start = doc.content.findDiffStart(target.content)
  if (start === null) return { steps: [], doc }
  const end = doc.content.findDiffEnd(target.content)
  if (end) {
    let { a: endA, b: endB } = end
    const overlap = start - Math.min(endA, endB)
    if (overlap > 0) {
      endA += overlap
      endB += overlap
    }
    try {
      const tr = new Transform(doc).replace(start, endA, target.slice(start, endB))
      if (tr.doc.eq(target)) return { steps: tr.steps, doc: tr.doc }
    } catch {
      // not a replacement that fits; the whole content below
    }
  }
  try {
    const tr = new Transform(doc).replaceWith(0, doc.content.size, target.content)
    return tr.doc.eq(target) ? { steps: tr.steps, doc: tr.doc } : null
  } catch {
    return null
  }
}

// ---------------------------------------------------------------------------
// Records
// ---------------------------------------------------------------------------

/** Record changes in lots that each fit a row and a frame. */
function changesInRows(ops: readonly RecordOp[]): RecordOp[][] {
  const lots: RecordOp[][] = []
  let size = 0
  for (const op of ops) {
    const bytes = storedBytes(JSON.stringify(op))
    if (lots.length === 0 || size + bytes > MAX_ROW_BYTES) {
      lots.push([])
      size = 0
    }
    lots.at(-1)!.push(op)
    size += bytes
  }
  return lots
}

/** The ops of a frame that change something, applied in order over the stored records as they
 *  stood before the frame (`read`). */
/** A project record's title as it stands, or `null`. */
function titleOf(state: RecordState | undefined): string | null {
  return state && !state.deleted && typeof state.properties.title === 'string' ? state.properties.title : null
}

function effectiveOps(ops: readonly RecordOp[], read: (collection: string, id: string) => RecordState | undefined): RecordOp[] {
  const states = new Map<string, RecordState | undefined>()
  const out: RecordOp[] = []
  for (const op of ops) {
    const key = JSON.stringify([op.collection, op.id])
    const current = states.has(key) ? states.get(key) : read(op.collection, op.id)
    const state = nextRecordState(current, op)
    states.set(key, state)
    if (state !== current) out.push(op)
  }
  return out
}

// ---------------------------------------------------------------------------
// Steps
// ---------------------------------------------------------------------------

/** Steps as JSON, applied to `doc` with the canvas schema: the new document, or `null` if any
 *  step does not decode or does not apply (a step can throw rather than fail; `authority.ts`
 *  in the studio found the same). */
function applySteps(doc: PMNode, json: readonly unknown[]): PMNode | null {
  try {
    let current = doc
    for (const item of json) {
      const result = Step.fromJSON(canvasSchema, item).apply(current)
      if (result.failed || !result.doc) return null
      current = result.doc
    }
    current.check()
    return current
  } catch {
    return null
  }
}

/**
 * The steps that move the section `sectionId` before the section `before` (or to the end),
 * on `doc` as it is now: insert the section at its new place, then delete it from the old
 * one. `null` when either section is not there. No steps when it is already in place.
 */
export function moveSteps(doc: PMNode, sectionId: string, before: string | null): { steps: readonly Step[]; doc: PMNode } | null {
  let from = -1
  let target = before === null ? doc.content.size : -1
  let section: PMNode | null = null
  doc.forEach((node, offset) => {
    if (node.type.name !== 'section') return
    if (node.attrs.id === sectionId) {
      from = offset
      section = node
    }
    if (before !== null && node.attrs.id === before) target = offset
  })
  if (!section || from < 0 || target < 0) return null
  const moved: PMNode = section
  const to = from + moved.nodeSize
  if (target === from || target === to) return { steps: [], doc }
  try {
    const tr = new Transform(doc)
    tr.insert(target, moved)
    tr.delete(tr.mapping.map(from, 1), tr.mapping.map(to, -1))
    tr.doc.check()
    return { steps: tr.steps, doc: tr.doc }
  } catch {
    return null
  }
}
