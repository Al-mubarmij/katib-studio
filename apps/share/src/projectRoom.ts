/**
 * One shared project's whole server logic (S-3; ADR 0236 §4 and §6) — a plain class, no
 * Cloudflare type anywhere in it, the same shape as `room.ts`. `src/index.ts` is the only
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
 *  - Durable Objects with WebSocket hibernation, as `room.ts` already runs them: this object
 *    can be thrown away between any two messages, so every fact that matters is in storage
 *    or in a socket's attachment. The one thing held in memory is each open document as a
 *    ProseMirror node, a cache rebuilt from storage whenever it is missing.
 *
 * Every change is checked against the sender's role (`@katib/core/sharedProject`'s
 * `mayEditManuscript`, `mayWriteCollection`, `mayWriteRecord`): a viewer changes nothing, a
 * commenter only their own comments, an editor and the owner everything inside the project. The role comes from the
 * Worker, which read it from the database before it opened the socket (`projectRoutes.ts`).
 *
 * When the project's access changes (S-5: someone is removed, a role is changed, the link's
 * access is changed), the Worker sends this object the whole of it (`updateAccess`): a person
 * who no longer has a role is closed out (`ACCESS_ENDED_CLOSE_CODE`), and a person whose role
 * changed is told (`{ t: 'role' }`) and checked against the new one from then on.
 *
 * Every accepted change is written to storage, and to the change log with who made it and
 * when, BEFORE its confirmation goes out: the write is one transaction, and the sends come
 * after it (the platform also holds outgoing messages until the writes before them are
 * durable). History snapshots go to R2 every so often, from an alarm, and when the last
 * person leaves (`writeHistory`).
 */

import type { Node as PMNode } from 'prosemirror-model'
import { Step, Transform } from 'prosemirror-transform'
import { canvasSchema } from '@katib/core/canvasSchema'
import {
  ACCESS_ENDED_CLOSE_CODE,
  decodeClientFrame,
  effectiveRole,
  isGeneralAccess,
  isId,
  isProjectRole,
  mayEditManuscript,
  mayWriteCollection,
  mayWriteRecord,
  nextRecordState,
  parseCollections,
  PieceJoiner,
  PiecesTooLargeError,
  readWireText,
  SERVER_CLIENT_ID,
  toWireTexts,
  type AddDocumentFrame,
  type ClientFrame,
  type GeneralAccess,
  type JoinFrame,
  type MoveSectionFrame,
  type Person,
  type ProjectDocument,
  type ProjectRole,
  type RecordOp,
  type RecordState,
  type RecordsCollections,
  type RefusalReason,
  type SendPresenceFrame,
  type ServerFrame,
  type SubmitRecordsFrame,
  type SubmitStepsFrame,
} from '@katib/core/sharedProject'
import { CHECKPOINT_EVERY, fitsInARow, MAX_STEPS_BEHIND, type ProjectRoomStore } from './projectRoomStore'

/** How long after a change the history snapshot is written, if nobody leaves first. */
export const HISTORY_EVERY_MS = 10 * 60 * 1000

/** How soon a failed history write is tried again. */
export const HISTORY_RETRY_MS = 60 * 1000

// ---------------------------------------------------------------------------
// The seams
// ---------------------------------------------------------------------------

/** One connected socket (the same contract as `room.ts`'s `RoomSocket`). */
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

/** The object's one alarm (`ctx.storage.getAlarm`/`setAlarm`). */
export interface ProjectAlarms {
  get(): Promise<number | null>
  set(scheduledTimeMs: number): Promise<void>
}

/** Where history snapshots go: the `HISTORY` R2 bucket. */
export interface HistoryBucket {
  put(key: string, body: string, customMetadata: Record<string, string>): Promise<void>
}

export interface ProjectRoomDeps {
  store: ProjectRoomStore
  sockets: ProjectSocketRegistry
  alarms: ProjectAlarms
  history: HistoryBucket
  nowMs: () => number
  /** A fresh random id, for telling sockets apart. */
  newId: () => string
  /** Tells the list of projects when this one last changed (S-5: "when each changed" in a
   *  person's library); called after history is written. Absent in tests that do not ask. */
  touch?: (projectId: string, at: number) => Promise<void>
}

/** Who may be in the project now: every member's role, and what the link gives (S-5). */
export interface ProjectAccess {
  generalAccess: GeneralAccess
  members: Record<string, ProjectRole>
}

/** The body the Worker sends when access changes, checked strictly. */
export function readProjectAccess(value: unknown): ProjectAccess | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  const body = value as Record<string, unknown>
  const keys = Object.keys(body)
  if (keys.length !== 2 || !keys.includes('generalAccess') || !keys.includes('members')) return null
  if (!isGeneralAccess(body.generalAccess)) return null
  const members = body.members
  if (typeof members !== 'object' || members === null || Array.isArray(members)) return null
  for (const [userId, role] of Object.entries(members)) if (!isId(userId) || !isProjectRole(role)) return null
  return { generalAccess: body.generalAccess, members: members as Record<string, ProjectRole> }
}

/** The signed-in person on a socket, as the Worker established them. */
export interface ProjectPerson {
  userId: string
  name: string
  role: ProjectRole
}

/** What a socket's attachment holds; it survives hibernation (16 KiB at most, far above this). */
interface Connection extends ProjectPerson {
  socketId: string
  clientId: string | null
  color: number | null
  documentId: string | null
  version: number | null
  anchor: number | null
  head: number | null
}

function isConnection(value: unknown): value is Connection {
  if (typeof value !== 'object' || value === null) return false
  const connection = value as Connection
  return (
    typeof connection.socketId === 'string' &&
    typeof connection.userId === 'string' &&
    typeof connection.name === 'string' &&
    isProjectRole(connection.role) &&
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
}

export type SeedReading = { ok: true; seed: ProjectSeed } | { ok: false; reason: 'bad-frame' | 'too-large' }

const MAX_NAME_LENGTH = 500

/**
 * The body of `POST /api/projects`, checked whole before anything is stored: a name, every
 * document's manuscript (each one a valid document of the canvas schema) and every record
 * (only in the project's own collections). The Worker reads it before it writes the project's
 * row; the object reads it again before it stores anything.
 */
export function readProjectSeed(value: unknown): SeedReading {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return { ok: false, reason: 'bad-frame' }
  const body = value as Record<string, unknown>
  const keys = Object.keys(body)
  if (keys.length !== 3 || !['name', 'documents', 'collections'].every((key) => keys.includes(key))) return { ok: false, reason: 'bad-frame' }
  if (typeof body.name !== 'string' || body.name.trim() === '' || body.name.length > MAX_NAME_LENGTH) return { ok: false, reason: 'bad-frame' }
  if (!Array.isArray(body.documents)) return { ok: false, reason: 'bad-frame' }
  const collections = parseCollections(body.collections)
  if (!collections) return { ok: false, reason: 'bad-frame' }
  for (const [name, records] of Object.entries(collections)) {
    if (!mayWriteCollection('owner', name)) return { ok: false, reason: 'bad-frame' }
    for (const properties of Object.values(records)) if (!fitsInARow(JSON.stringify(properties))) return { ok: false, reason: 'too-large' }
  }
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
  return { ok: true, seed: { name: body.name, documents, collections } }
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

const pad = (value: number) => String(value).padStart(12, '0')

export class ProjectRoomCore {
  /** Each open document, rebuilt from storage whenever it is missing (see the header). */
  private readonly documents = new Map<string, LoadedDocument>()
  private readonly joiners = new Map<string, PieceJoiner>()

  constructor(private readonly deps: ProjectRoomDeps) {}

  private get store(): ProjectRoomStore {
    return this.deps.store
  }

  // ---- creating the project ------------------------------------------------------------

  /** Fills a new project from what its owner sent. `exists` when this object already holds one. */
  async create(projectId: string, ownerUserId: string, seed: ProjectSeed): Promise<'created' | 'exists'> {
    if (this.store.meta('project_id') !== null) return 'exists'
    const at = this.deps.nowMs()
    this.store.transaction(() => {
      this.store.setMeta('project_id', projectId)
      this.store.setMeta('created_at', String(at))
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
    await this.deps.alarms.set(at)
    return 'created'
  }

  // ---- sockets ---------------------------------------------------------------------------

  /** A socket the Worker has just let in, for this signed-in person. */
  accept(socket: ProjectSocket, person: ProjectPerson): void {
    const connection: Connection = {
      userId: person.userId,
      name: person.name,
      role: person.role,
      socketId: this.deps.newId(),
      clientId: null,
      color: null,
      documentId: null,
      version: null,
      anchor: null,
      head: null,
    }
    socket.setAttachment(connection)
  }

  private connectionOf(socket: ProjectSocket): Connection | null {
    const value = socket.getAttachment()
    return isConnection(value) ? value : null
  }

  /** Sockets that have joined, each with its connection. */
  private joined(exceptSocketId?: string): { socket: ProjectSocket; connection: Connection }[] {
    const out: { socket: ProjectSocket; connection: Connection }[] = []
    for (const socket of this.deps.sockets.sockets()) {
      const connection = this.connectionOf(socket)
      if (!connection || connection.clientId === null || connection.socketId === exceptSocketId) continue
      out.push({ socket, connection })
    }
    return out
  }

  /** Sends to one socket and tolerates one that has already closed (`room.ts`'s `deliver`). */
  private deliver(socket: ProjectSocket, frame: ServerFrame): void {
    try {
      for (const text of toWireTexts(frame)) socket.send(text)
    } catch {
      // already closed; there is nobody to tell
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
    for (const { socket } of this.joined()) this.deliver(socket, frame)
  }

  private refuse(socket: ProjectSocket, reason: RefusalReason, details: { ref?: number; documentId?: string } = {}): void {
    this.deliver(socket, { t: 'refused', reason, ...details })
  }

  // ---- messages ----------------------------------------------------------------------------

  async onMessage(socket: ProjectSocket, message: string | ArrayBuffer): Promise<void> {
    const connection = this.connectionOf(socket)
    if (!connection) {
      this.shut(socket, 1011, 'Unknown connection')
      return
    }
    if (typeof message !== 'string') {
      this.refuse(socket, 'bad-frame')
      return
    }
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
      case 'records':
        await this.onRecords(socket, joined, frame)
        return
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
    const documents: ProjectDocument[] = []
    const catchUp: { documentId: string; from: number }[] = []
    for (const documentId of this.store.documentIds()) {
      const row = this.store.document(documentId)
      if (!row) continue
      const version = held.get(documentId)
      if (version !== undefined && this.canCatchUp(documentId, version, row.version)) {
        documents.push({ documentId, version: row.version, doc: null })
        if (version < row.version) catchUp.push({ documentId, from: version })
        continue
      }
      const loaded = this.load(documentId)
      if (loaded) documents.push({ documentId, version: loaded.version, doc: loaded.doc.toJSON() })
    }

    const color = connection.color ?? this.freeColor(connection.socketId)
    const updated: Connection = { ...connection, clientId: frame.clientId, color }
    socket.setAttachment(updated)
    this.deliver(socket, {
      t: 'project',
      role: connection.role,
      ref: this.store.clientRef(frame.clientId),
      seq: this.store.lastChangeSeq(),
      collections: this.store.liveRecords(),
      documents,
    })
    for (const { documentId, from } of catchUp) {
      const rows = this.store.stepsFrom(documentId, from)
      this.deliver(socket, {
        t: 'steps',
        documentId,
        version: from,
        steps: rows.map((row) => JSON.parse(row.step) as unknown),
        clientIDs: rows.map((row) => row.client_id),
      })
    }
    this.broadcastPresence()
  }

  /** Can a client at `version` be sent the steps it is missing, rather than the whole document? */
  private canCatchUp(documentId: string, version: number, current: number): boolean {
    if (version > current || current - version > MAX_STEPS_BEHIND) return false
    if (version === current) return true
    const oldest = this.store.oldestStep(documentId)
    return oldest !== null && oldest <= version
  }

  private freeColor(socketId: string): number {
    const used = new Set(this.joined(socketId).map(({ connection }) => connection.color))
    let color = 0
    while (used.has(color)) color += 1
    return color
  }

  // ---- the text ----------------------------------------------------------------------------

  /** A document from the cache, or rebuilt from its checkpoint and the steps since. */
  private load(documentId: string): LoadedDocument | null {
    const cached = this.documents.get(documentId)
    if (cached) return cached
    const row = this.store.document(documentId)
    if (!row) return null
    let doc = canvasSchema.nodeFromJSON(JSON.parse(row.checkpoint))
    if (row.version > row.checkpoint_version) {
      for (const stepRow of this.store.stepsFrom(documentId, row.checkpoint_version)) {
        if (stepRow.version >= row.version) break
        const result = Step.fromJSON(canvasSchema, JSON.parse(stepRow.step)).apply(doc)
        if (!result.doc) throw new Error(`Stored step ${stepRow.version} of ${documentId} does not apply: ${result.failed}`)
        doc = result.doc
      }
    }
    const loaded = { version: row.version, doc, checkpointVersion: row.checkpoint_version }
    this.documents.set(documentId, loaded)
    return loaded
  }

  /** A document as this object holds it now (S-7's history reads it; so do the tests). */
  currentDocument(documentId: string): { version: number; doc: PMNode } | null {
    const loaded = this.load(documentId)
    return loaded ? { version: loaded.version, doc: loaded.doc } : null
  }

  /** Refuses a client's steps and sends it the document whole, so it starts again from there. */
  private refuseSteps(socket: ProjectSocket, reason: RefusalReason, documentId: string): void {
    this.refuse(socket, reason, { documentId })
    const loaded = this.load(documentId)
    if (loaded) this.deliver(socket, { t: 'document', documentId, version: loaded.version, doc: loaded.doc.toJSON() })
  }

  private async onSteps(socket: ProjectSocket, connection: Connection & { clientId: string }, frame: SubmitStepsFrame): Promise<void> {
    if (!mayEditManuscript(connection.role)) {
      this.refuseSteps(socket, 'not-allowed', frame.documentId)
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
      this.refuseSteps(socket, 'bad-frame', frame.documentId)
      return
    }
    const applied = applySteps(loaded.doc, frame.steps)
    if (!applied) {
      this.refuseSteps(socket, 'bad-frame', frame.documentId)
      return
    }
    const texts = frame.steps.map((step) => JSON.stringify(step))
    if (!texts.every(fitsInARow) || !fitsInARow(JSON.stringify(frame.steps))) {
      this.refuseSteps(socket, 'too-large', frame.documentId)
      return
    }
    const version = loaded.version
    const clientIDs = frame.steps.map(() => connection.clientId)
    this.keepSteps(frame.documentId, loaded, applied, texts, clientIDs, {
      userId: connection.userId,
      clientId: connection.clientId,
      kind: 'steps',
      body: frame.steps,
    })
    this.broadcast({ t: 'steps', documentId: frame.documentId, version, steps: frame.steps, clientIDs })
    await this.armHistory()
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
    change: { userId: string; clientId: string; kind: 'steps' | 'move'; body: unknown },
    extra?: () => void,
  ): void {
    const from = loaded.version
    const to = from + stepTexts.length
    let checkpointVersion = loaded.checkpointVersion
    this.store.transaction(() => {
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
      this.store.appendChange({ at: this.deps.nowMs(), documentId, ...change })
      extra?.()
    })
    loaded.version = to
    loaded.doc = doc
    loaded.checkpointVersion = checkpointVersion
  }

  private async onMove(socket: ProjectSocket, connection: Connection & { clientId: string }, frame: MoveSectionFrame): Promise<void> {
    if (frame.ref <= this.store.clientRef(connection.clientId)) return // already dealt with
    const settle = () => this.store.setClientRef(connection.clientId, connection.userId, frame.ref)
    const refuse = (reason: RefusalReason) => {
      settle()
      this.refuse(socket, reason, { ref: frame.ref, documentId: frame.documentId })
    }
    if (!mayEditManuscript(connection.role)) return refuse('not-allowed')
    const loaded = this.load(frame.documentId)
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
      { userId: connection.userId, clientId: connection.clientId, kind: 'move', body: { sectionId: frame.sectionId, before: frame.before } },
      settle,
    )
    this.broadcast({ t: 'steps', documentId: frame.documentId, version, steps: json, clientIDs: json.map(() => SERVER_CLIENT_ID), move })
    await this.armHistory()
  }

  private async onAddDocument(socket: ProjectSocket, connection: Connection & { clientId: string }, frame: AddDocumentFrame): Promise<void> {
    if (frame.ref <= this.store.clientRef(connection.clientId)) return
    const settle = () => this.store.setClientRef(connection.clientId, connection.userId, frame.ref)
    const refuse = (reason: RefusalReason) => {
      settle()
      this.refuse(socket, reason, { ref: frame.ref, documentId: frame.documentId })
    }
    if (!mayEditManuscript(connection.role)) return refuse('not-allowed')
    if (this.store.document(frame.documentId)) return refuse('exists')
    const doc = readDoc(frame.doc)
    if (!doc) return refuse('bad-frame')
    const checkpoint = JSON.stringify(doc.toJSON())
    if (!fitsInARow(checkpoint)) return refuse('too-large')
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
      settle()
    })
    this.documents.set(frame.documentId, { version: 0, doc, checkpointVersion: 0 })
    this.broadcast({ t: 'document', documentId: frame.documentId, version: 0, doc: doc.toJSON() })
    await this.armHistory()
  }

  // ---- the records -------------------------------------------------------------------------

  private async onRecords(socket: ProjectSocket, connection: Connection & { clientId: string }, frame: SubmitRecordsFrame): Promise<void> {
    if (frame.ref <= this.store.clientRef(connection.clientId)) return // sent again after a reconnect
    const settle = () => this.store.setClientRef(connection.clientId, connection.userId, frame.ref)
    const refuse = (reason: RefusalReason) => {
      settle()
      this.refuse(socket, reason, { ref: frame.ref })
    }
    if (!frame.ops.every((op) => mayWriteCollection(connection.role, op.collection))) return refuse('not-allowed')
    if (!fitsInARow(JSON.stringify(frame.ops))) return refuse('too-large')

    // Work out every row first, so a frame too large for storage is refused whole. Each change
    // is checked against the record as it stands by then: a commenter changes only their own
    // comments (`mayWriteRecord`, S-6b), and a frame with one change they may not make is
    // refused whole, as every refusal here is.
    const next = new Map<string, { collection: string; id: string; state: RecordState | undefined; changed: boolean }>()
    for (const op of frame.ops) {
      const key = JSON.stringify([op.collection, op.id])
      const current = next.has(key) ? next.get(key)!.state : this.store.record(op.collection, op.id)
      if (!mayWriteRecord(connection.role, connection.userId, op, current && !current.deleted ? current.properties : undefined)) return refuse('not-allowed')
      const state = nextRecordState(current, op)
      next.set(key, { collection: op.collection, id: op.id, state, changed: (next.get(key)?.changed ?? false) || state !== current })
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
    const effective = effectiveOps(frame.ops, (collection, id) => this.store.record(collection, id))
    const at = this.deps.nowMs()
    const seq = this.store.transaction(() => {
      for (const row of rows) this.store.putRecord(row.collection, row.id, row.properties)
      settle()
      return this.store.appendChange({ at, userId: connection.userId, clientId: connection.clientId, kind: 'records', documentId: null, body: frame.ops })
    })
    this.broadcast({ t: 'records', seq, by: connection.userId, at, origin: connection.clientId, ref: frame.ref, ops: effective })
    await this.armHistory()
  }

  // ---- presence ----------------------------------------------------------------------------

  private onPresence(socket: ProjectSocket, connection: Connection, frame: SendPresenceFrame): void {
    socket.setAttachment({ ...connection, documentId: frame.documentId, version: frame.version, anchor: frame.anchor, head: frame.head })
    this.broadcastPresence()
  }

  private broadcastPresence(exceptSocketId?: string): void {
    const everyone = this.joined(exceptSocketId)
    const people: Person[] = everyone.map(({ connection }) => ({
      id: connection.clientId!,
      userId: connection.userId,
      name: connection.name,
      color: connection.color ?? 0,
      documentId: connection.documentId,
      version: connection.version,
      anchor: connection.anchor,
      head: connection.head,
    }))
    for (const { socket } of everyone) this.deliver(socket, { t: 'presence', people })
  }

  // ---- access -------------------------------------------------------------------------------

  /**
   * The project's access changed (S-5). Each person here gets the role their membership and the
   * link now give them: none, and the socket is closed out; a different one, and they are told.
   */
  updateAccess(access: ProjectAccess): void {
    let someoneLeft = false
    for (const socket of this.deps.sockets.sockets()) {
      const connection = this.connectionOf(socket)
      if (!connection) continue
      const role = effectiveRole(access.members[connection.userId] ?? null, access.generalAccess)
      if (role === null) {
        // Forgotten first, so nothing this socket still sends is taken, and nobody counts it here.
        socket.setAttachment(null)
        this.joiners.delete(connection.socketId)
        this.shut(socket, ACCESS_ENDED_CLOSE_CODE, 'Access removed')
        someoneLeft = someoneLeft || connection.clientId !== null
        continue
      }
      if (role === connection.role) continue
      socket.setAttachment({ ...connection, role })
      if (connection.clientId !== null) this.deliver(socket, { t: 'role', role })
    }
    if (someoneLeft) this.broadcastPresence()
  }

  // ---- leaving, and history ----------------------------------------------------------------

  async onClose(socket: ProjectSocket): Promise<void> {
    const connection = this.connectionOf(socket)
    if (!connection) return
    this.joiners.delete(connection.socketId)
    if (this.joined(connection.socketId).length > 0) {
      this.broadcastPresence(connection.socketId)
      return
    }
    // The last person left: write the history now rather than wait for the alarm.
    try {
      await this.writeHistory()
    } catch {
      await this.deps.alarms.set(this.deps.nowMs() + HISTORY_RETRY_MS)
    }
  }

  async onAlarm(): Promise<void> {
    // A failure throws, and the platform tries the alarm again (Cloudflare: at-least-once,
    // retried with backoff); the next accepted change arms it again if it gives up.
    await this.writeHistory()
  }

  private async armHistory(): Promise<void> {
    if ((await this.deps.alarms.get()) === null) await this.deps.alarms.set(this.deps.nowMs() + HISTORY_EVERY_MS)
  }

  /**
   * Writes to R2, under the project's id, each document changed since its last snapshot and
   * the records if they changed, and checkpoints each document so written. A document's key
   * ends in its version and the records' in their sequence number, zero-padded, so a listing
   * by prefix is in order (S-7 builds the list and restore on this).
   */
  async writeHistory(): Promise<void> {
    const projectId = this.store.meta('project_id')
    if (projectId === null) return
    const at = this.deps.nowMs()
    const iso = new Date(at).toISOString()
    let changed = false
    for (const documentId of this.store.documentIds()) {
      const row = this.store.document(documentId)
      if (!row || row.version <= row.snapshot_version) continue
      const loaded = this.load(documentId)
      if (!loaded) continue
      const { version, doc } = loaded
      const body = JSON.stringify({ projectId, documentId, version, at: iso, doc: doc.toJSON() })
      await this.deps.history.put(`${projectId}/documents/${encodeURIComponent(documentId)}/${pad(version)}.json`, body, {
        at: iso,
        version: String(version),
      })
      changed = true
      const checkpoint = JSON.stringify(doc.toJSON())
      this.store.transaction(() => {
        this.store.setSnapshotVersion(documentId, version)
        const now = this.store.document(documentId)
        if (now && version > now.checkpoint_version && fitsInARow(checkpoint)) {
          this.store.setCheckpoint(documentId, checkpoint, version)
          const cached = this.documents.get(documentId)
          if (cached && cached.checkpointVersion < version) cached.checkpointVersion = version
        }
      })
    }
    const seq = this.store.lastRecordsSeq()
    const written = Number(this.store.meta('records_snapshot_seq') ?? '-1')
    if (seq > written) {
      const body = JSON.stringify({ projectId, seq, at: iso, collections: this.store.liveRecords() })
      await this.deps.history.put(`${projectId}/records/${pad(seq)}.json`, body, { at: iso, seq: String(seq) })
      this.store.setMeta('records_snapshot_seq', String(seq))
      changed = true
    }
    if (changed && this.deps.touch) {
      try {
        await this.deps.touch(projectId, at)
      } catch {
        // Only the list's "when it changed" waits for the next write; the history is kept.
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Records
// ---------------------------------------------------------------------------

/** The ops of a frame that change something, applied in order over the stored records as they
 *  stood before the frame (`read`). */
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
