/**
 * The studio's side of a shared project (S-3; ADR 0236 §4): one object a studio holds per
 * open shared project. It keeps its copy of the records and of each document's manuscript
 * and step count, applies its own changes at once and sends them, keeps what the server has
 * not yet confirmed, applies what it confirms, and tells its owner through events what
 * changed. No DOM and no network of its own: S-6 hands it a function that sends one message
 * and passes it every message the socket receives, so this file runs the same in a test.
 *
 * THE MANUSCRIPT is `prosemirror-collab` as its README and the ProseMirror website's collab
 * demo use it (grounding part C §1): each document is an `EditorState` with the `collab`
 * plugin; a local transaction goes in through `dispatch`, its steps go out through
 * `sendableSteps`, and the server's confirmed steps come back through `receiveTransaction`,
 * which recognises this client's own steps by its client id and rebases what is still
 * unconfirmed over everyone else's. Steps for a document go out once per version: until the
 * version moves (the server confirmed them, or someone else's steps arrived first and the
 * server passed over ours), sending them again would only be passed over too.
 *
 * S-6 can host an `EditorView` on these states directly: build the view with
 * `documentState(id)`, route its `dispatchTransaction` to `dispatch(id, tr)`, and on a
 * `document` event call `view.updateState(documentState(id))`. The plugins a view needs
 * (history, keymaps, the canvas's own) are passed in as `plugins`, and the client adds its
 * own `collab` plugin to each state it builds; `reconfigure` rebuilds a document's state with
 * them when a view mounts on it after the document arrived (S-6a).
 *
 * STEPS A REBASE DROPS are counted (`receiveTransaction` drops, silently, a step of ours that
 * no longer applies — grounding part C §2), so S-6 can keep work done offline as a version
 * and say that some of it did not apply (ADR 0236 §4, "Offline"). The `document` event hands
 * over the document as it stood with this client's unconfirmed work, before the merge.
 *
 * STEPS MADE WITH THE CONNECTION DOWN are marked (C9-1, ADR 0259 point 1): those still waiting
 * when the server answers a new connection were written on the version the document stands at then,
 * and they go to the server saying so (`offline`), however many times they are rebased, sent again
 * or taken back from the device's copy before they arrive. The server keeps the page first if they
 * would take out words somebody else wrote since, and says so (`returned`).
 *
 * EVERYTHING ELSE is records (`records.ts`): a change shows at once, is numbered (`ref`) and
 * sent, and stays on screen over anyone else's change to the same property until the server
 * confirms it. A SECTION MOVE is sent as an intent and not applied here: the server performs
 * it and its steps arrive like anyone's; what someone is typing in that section goes with it
 * (`receiveMove.ts`). A NEW DOCUMENT is sent whole and appears when the
 * server sends it back.
 *
 * RECONNECTING: `connect` sends each document's version; the server answers with every record,
 * each document this client is too far behind on (or does not hold), the steps it missed on
 * the others, and the number of the last change of this client's it had accepted. Everything
 * numbered after that is sent again, in order; nothing is applied twice, because the server
 * remembers that number too.
 *
 * TYPING GOES IN BATCHES (COST-1; ADR 0249 points 2 and 3): a document's steps wait, and go
 * out at most every `sendEvery.alone` while nobody else is in the project and every
 * `sendEvery.together` while someone is, as Hocuspocus and y-partykit store at most every 10
 * seconds and Liveblocks sends at most every second; the server keeps each batch as one row.
 * Someone arriving, a reconnect and `sendNow` send what waits at once. The caret goes out only
 * while someone else is here: it exists for the others. Unconfirmed steps are the same whether
 * they wait or are on their way, so the device's copy holds them either way. A change is LATE
 * when it is still not confirmed one window after it was due to go (`late`): a batch waiting
 * for its turn is expected, and only a late change is "Syncing" (Linear's word, which shows
 * "when sending changes take longer than expected").
 *
 * THE DEVICE'S COPY (S-12; ADR 0236 §4, "Each device's copy"): `snapshot` is everything this
 * client holds, as plain data a device can keep, and `restore` puts it back into a fresh client,
 * so a project opens from the device and what was made while the connection was down is sent
 * when it is back: the confirmed records and every change not yet confirmed, and each
 * document's confirmed text, its version and the steps not yet confirmed, which `restore`
 * applies again so the `collab` plugin holds them as this client's own. A client restored under
 * another client id (a copy with nothing left to send) takes the content and not the changes:
 * the server knows a client's changes by its id.
 */

import { type Node as PMNode, type Schema } from 'prosemirror-model'
import { EditorState, type Plugin, type Transaction } from 'prosemirror-state'
import { collab, getVersion, receiveTransaction, sendableSteps } from 'prosemirror-collab'
import { Step, Transform } from 'prosemirror-transform'
import { CANVAS_VERSIONING, canvasSchema, type CanvasVersioning } from '../canvasSchema'
import {
  decodeServerFrame,
  SHARED_PROJECT_LIMITS,
  type AddDocumentFrame,
  type ClientFrame,
  type ConfirmedRecordsFrame,
  type ConfirmedStepsFrame,
  type DocumentFrame,
  type MoveSectionFrame,
  type OfflineSteps,
  type Person,
  type ProjectFrame,
  type RefusalReason,
  type RefusedFrame,
  type ReturnedFrame,
  type ServerFrame,
  type SubmitRecordsFrame,
} from './frames'
import { PieceJoiner, readWireText, toWireTexts } from './pieces'
import { holdsAMove, receiveMove } from './receiveMove'
import { ClientRecords, newRecordId, type RecordOp, type RecordProperties, type RecordsSnapshot } from './records'
import type { ProjectRole } from './roles'

export type SharedProjectStatus = 'offline' | 'joining' | 'live'

export type SharedProjectEvent =
  | { readonly type: 'status'; readonly status: SharedProjectStatus }
  /** The server answered a join: the role, every record and every document may have changed. */
  | { readonly type: 'project' }
  /**
   * A document changed by someone else's steps (`transaction`, the transaction that applied
   * them to this client's state), or was replaced whole (`transaction: null`). `dropped` is
   * how many of this client's unconfirmed steps did not survive; `before` the document as it
   * stood with them, when there were any.
   */
  | {
      readonly type: 'document'
      readonly documentId: string
      readonly transaction: Transaction | null
      readonly dropped: number
      readonly before: PMNode | null
    }
  /** The server made a move this client asked for (its steps, if any, came as a `document` event). */
  | { readonly type: 'moved'; readonly ref: number; readonly documentId: string }
  /**
   * Pages this client had that the join's answer has not: they were taken from this person, or are
   * gone (C9-12). `unsent`: what of them, and of anything else this person may no longer change, had
   * not reached the server, as this client held it; the server is not sent it.
   */
  | { readonly type: 'pages-gone'; readonly documentIds: readonly string[]; readonly unsent: ClientSnapshot | null }
  /** A document the server no longer holds; this client's copy is gone with it. */
  | { readonly type: 'document-removed'; readonly documentId: string; readonly dropped: number; readonly before: PMNode | null }
  /**
   * Records shown differently now, by collection and id. `remote` is false only for this
   * client's own change as it was made, which the studio already shows (S-6a).
   */
  | { readonly type: 'records'; readonly changed: readonly { readonly collection: string; readonly id: string }[]; readonly remote: boolean }
  /**
   * How many of this client's changes the server has not yet confirmed (steps and change
   * frames), whenever that number changes: the studio's "Saving…" and "Saved" (S-6a).
   */
  | { readonly type: 'unconfirmed'; readonly count: number }
  /** A change of this client's became late, or none is late any more (`late()`). */
  | { readonly type: 'late'; readonly late: boolean }
  | { readonly type: 'presence'; readonly people: readonly Person[] }
  /** This person's role changed while they were here (`role()` now answers the new one). */
  | { readonly type: 'role'; readonly role: ProjectRole }
  /** How many requests for access wait (S-16), told to someone who may answer them. */
  | { readonly type: 'requests'; readonly waiting: number }
  /** Somebody's return from offline took out somebody else's words, and the page was kept as it
   *  stood before it (C9-1): told to both. */
  | { readonly type: 'returned'; readonly returned: ReturnedFrame }
  /** The server refused a change of this client's (`ref`) or its steps for a document. */
  | { readonly type: 'refused'; readonly reason: RefusalReason; readonly ref: number | null; readonly documentId: string | null }

export type SharedProjectListener = (event: SharedProjectEvent) => void

export interface SharedProjectClientOptions {
  /** This studio's id for the whole life of the client, across reconnects (`newClientId`). */
  readonly clientId: string
  /** Extra plugins each document's state is built with; the client adds its own `collab`. */
  readonly plugins?: (documentId: string) => readonly Plugin[]
  /** The manuscript schema; the canvas's by default. */
  readonly schema?: Schema
  /** The schema's version and the upgrade to it (G-1), for the device's copy; the canvas's by
   *  default, a test schema's own in a test. */
  readonly versioning?: CanvasVersioning
  /** One message's ceiling; the shared project limit by default. */
  readonly maxWireFrameBytes?: number
  /** How long typing waits before it goes, alone and with someone else here (ADR 0249 point
   *  2); at once by default, `SEND_TYPING_EVERY` in the studio. */
  readonly sendEvery?: { readonly alone: number; readonly together: number }
}

/**
 * How often the studio sends its typing (ADR 0249 point 2): at most every 10 seconds while
 * nobody else is in the project (Hocuspocus's and y-partykit's `maxDebounce`, "10000 (= 10s)"),
 * and every second while someone is (Liveblocks' throttle ceiling, 1,000 ms).
 */
export const SEND_TYPING_EVERY = { alone: 10_000, together: 1_000 } as const

/** A client id: the signed-in person's id, a colon, and a random part. The server refuses a
 *  client id that does not start with the person's own id. */
export const newClientId = newRecordId

/** One document as a device keeps it: the text the server confirmed, at its version, and this
 *  client's steps over it that the server has not confirmed yet. */
export interface SnapshotDocument {
  readonly documentId: string
  readonly version: number
  /** The confirmed document, as `Node.toJSON()` gives it. */
  readonly doc: unknown
  /** This client's unconfirmed steps, in order, as `Step.toJSON()` gives them. */
  readonly steps: readonly unknown[]
  /** Which of them were made with the connection down (`offline`); none in a copy with none. */
  readonly offline?: OfflineSteps
}

/** Everything a client holds, as a device keeps it (see the file head). */
export interface ClientSnapshot {
  /**
   * The canvas schema its documents, steps and new documents were written in (G-1; ADR 0240
   * §1), `CANVAS_SCHEMA_VERSION` when it was written. A copy written before G-1 has none, and is
   * version 1. `restore` upgrades what it holds from it.
   */
  readonly schemaVersion?: number
  readonly clientId: string
  readonly lastRef: number
  readonly lastSeq: number
  readonly role: ProjectRole | null
  /** What this person has of the project, where it is less than all of it (`limits`). */
  readonly limits?: HeldLimits
  /** Each person's colour in the project, as the server last said (`colorOf`); a copy written
   *  before protocol 4 has none. */
  readonly colors?: Readonly<Record<string, number>>
  /** The records as the server confirmed them. */
  readonly records: RecordsSnapshot
  /** Every change frame not yet confirmed or refused, in the order it was made. */
  readonly outbox: readonly OutboxFrame[]
  readonly documents: readonly SnapshotDocument[]
}

/** Some of the pages, and until when by this device's clock: the server says its own time with the
 *  moment, so a clock that is wrong here ends nothing early or late (C9-12). */
export interface HeldLimits {
  readonly somePages: boolean
  readonly until: number | null
}

/** Whether a snapshot holds anything not yet sent: record changes, moves, new documents or steps. */
export function snapshotHasUnsent(snapshot: ClientSnapshot): boolean {
  return snapshot.outbox.length > 0 || snapshot.documents.some((document) => document.steps.length > 0)
}

export interface PendingMove {
  readonly ref: number
  readonly documentId: string
  readonly sectionId: string
  readonly before: string | null
}

export type OutboxFrame = SubmitRecordsFrame | MoveSectionFrame | AddDocumentFrame

/** A selection's two ends in a document, as `EditorState.selection` gives them. */
export interface PresenceSelection {
  readonly anchor: number
  readonly head: number
}

interface PresencePlace {
  readonly documentId: string | null
  readonly selection: PresenceSelection | null
}

export class SharedProjectClient {
  readonly clientId: string
  private readonly schema: Schema
  private readonly versioning: CanvasVersioning
  private readonly extraPlugins: (documentId: string) => readonly Plugin[]
  private readonly maxWireFrameBytes: number
  private readonly records: ClientRecords
  private readonly states = new Map<string, EditorState>()
  private readonly dropped = new Map<string, number>()
  /** The version each document's steps were last sent at: they go out once per version. */
  private readonly sentAt = new Map<string, number>()
  private readonly listeners = new Set<SharedProjectListener>()
  /** Each document's steps made with the connection down and not yet on the server (see the head). */
  private readonly offline = new Map<string, OfflineSteps>()
  /** A connection has opened and the server has not answered its join yet. */
  private returning = false
  /** Every change frame not yet confirmed or refused, in the order it was made. */
  private outbox: OutboxFrame[] = []
  private readonly moves = new Map<number, PendingMove>()
  /** Documents this client asked to add, by id, to the ref of the frame that asked. */
  private readonly adds = new Map<string, number>()
  private lastRef = 0
  private lastSeq = 0
  private currentRole: ProjectRole | null = null
  private currentLimits: HeldLimits | null = null
  private currentStatus: SharedProjectStatus = 'offline'
  private currentPeople: readonly Person[] = []
  /** Each person's colour in the project by their id: the join's answer's, and everyone's here since. */
  private colors: Record<string, number> = {}
  private send: ((text: string) => void) | null = null
  private joiner = new PieceJoiner()
  private place: PresencePlace = { documentId: null, selection: null }
  /** The project is not in front of this person (S-16): sent with where they are. */
  private away = false
  private lastPresenceSent: string | null = null
  private lastUnconfirmed = 0
  private readonly collabPlugins = new Map<string, Plugin>()
  private readonly sendEvery: { readonly alone: number; readonly together: number }
  /** Each document's typing waiting for its batch to be due. */
  private readonly stepTimers = new Map<string, ReturnType<typeof setTimeout>>()
  /** Documents whose batch is due and goes as soon as nothing of theirs is on its way. */
  private readonly stepsDue = new Set<string>()
  /** When each document's oldest step not yet confirmed was due to go (`late`). */
  private readonly stepsDueAt = new Map<string, number>()
  /** When each change frame not yet confirmed went, by its ref (`late`). */
  private readonly framesSentAt = new Map<number, number>()
  private lateTimer: ReturnType<typeof setTimeout> | null = null
  private wasLate = false
  /** The version each document had on the server at the last join: its catch-up steps follow
   *  the project frame (`caughtUp`). */
  private readonly joinedAt = new Map<string, number>()

  constructor(options: SharedProjectClientOptions) {
    this.clientId = options.clientId
    this.schema = options.schema ?? canvasSchema
    this.versioning = options.versioning ?? CANVAS_VERSIONING
    this.extraPlugins = options.plugins ?? (() => [])
    this.maxWireFrameBytes = options.maxWireFrameBytes ?? SHARED_PROJECT_LIMITS.maxWireFrameBytes
    this.sendEvery = options.sendEvery ?? { alone: 0, together: 0 }
    this.records = new ClientRecords(options.clientId)
  }

  // ---- the connection ----------------------------------------------------------------

  status(): SharedProjectStatus {
    return this.currentStatus
  }

  /**
   * Live, and every document holds all the server had when this client last joined: the whole
   * documents it sent, and the steps that follow the project frame for one this client held at
   * an older version (ACCT-6: a device's copy is kept only once it holds the project as it is).
   */
  caughtUp(): boolean {
    if (this.currentStatus !== 'live') return false
    for (const [documentId, version] of this.joinedAt) {
      const state = this.states.get(documentId)
      if (state && getVersion(state) < version) return false
    }
    return true
  }

  /** This person's role on the project, once the server has said; `null` before. */
  role(): ProjectRole | null {
    return this.currentRole
  }

  /** What this person has of the project, or `null` for all of it with no end. */
  limits(): HeldLimits | null {
    return this.currentLimits
  }

  /** The socket is open: join (or join again), naming each document held and its version. */
  connect(send: (text: string) => void): void {
    this.send = send
    this.joiner = new PieceJoiner()
    this.sentAt.clear()
    this.clearBatches()
    this.lastPresenceSent = null
    this.returning = true
    this.setStatus('joining')
    this.sendJoin([])
  }

  /** The socket closed. Local changes go on and wait for the next `connect`. */
  disconnect(): void {
    this.send = null
    this.currentPeople = []
    this.clearBatches()
    this.setStatus('offline')
  }

  /** Sends every document's waiting typing now: the studio leaves the project, or needs it on
   *  the server before it goes on (ADR 0249 point 2). */
  sendNow(): void {
    for (const documentId of this.states.keys()) {
      this.stepsDue.add(documentId)
      this.flushSteps(documentId)
    }
    this.watchLate()
  }

  /**
   * Is a change of this client's late: still not confirmed one window after it was due to go,
   * the window being its batch's own (`sendEvery.alone`, or `.together` with someone here)? A
   * batch waiting for its turn, or on its way within its window, is expected, not late. Only a
   * change the connection holds can be late: offline is its own state.
   */
  late(now: number = Date.now()): boolean {
    const at = this.lateAt()
    return at !== null && at <= now
  }

  /** One message the socket received. */
  receive(text: string): void {
    let read: ReturnType<typeof readWireText<ServerFrame>>
    try {
      read = readWireText<ServerFrame>(text, this.joiner, decodeServerFrame)
    } catch {
      read = null
    }
    if (!read || 'pending' in read) return
    this.handle(read.frame)
  }

  subscribe(listener: SharedProjectListener): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  // ---- documents ----------------------------------------------------------------------

  documentIds(): string[] {
    return [...this.states.keys()]
  }

  documentState(documentId: string): EditorState | undefined {
    return this.states.get(documentId)
  }

  /** The version this client's copy of a document has reached with the server. */
  version(documentId: string): number | undefined {
    const state = this.states.get(documentId)
    return state ? getVersion(state) : undefined
  }

  /** Steps of this client's the server has not confirmed yet. */
  unconfirmedSteps(documentId: string): number {
    const state = this.states.get(documentId)
    return state ? (sendableSteps(state)?.steps.length ?? 0) : 0
  }

  /** This client's steps made with the connection down that the server does not have yet (C9-1). */
  offlineSteps(documentId: string): OfflineSteps | null {
    return this.offline.get(documentId) ?? null
  }

  /** The studio kept its page as it stood before those steps met someone else's, as this version. */
  keptOffline(documentId: string, versionId: string): void {
    const marked = this.offline.get(documentId)
    if (marked) this.offline.set(documentId, { ...marked, kept: versionId })
  }

  /** How many of this client's steps a rebase or a reset has dropped, since it was made. */
  droppedSteps(documentId: string): number {
    return this.dropped.get(documentId) ?? 0
  }

  /** A local transaction, made from `documentState(documentId)`. Applied at once and sent. */
  dispatch(documentId: string, tr: Transaction): EditorState {
    const state = this.states.get(documentId)
    if (!state) throw new Error(`No such document in this shared project: ${documentId}`)
    const next = state.apply(tr)
    this.states.set(documentId, next)
    this.queueSteps(documentId)
    this.flushPresence()
    this.reportUnconfirmed()
    return next
  }

  /**
   * Rebuilds a document's state with the plugins `plugins` gives for it now, keeping its own
   * `collab` plugin and what it holds: a canvas mounting on the document (S-6a) brings its
   * history, keymaps and the rest, and takes them away again when it goes.
   */
  reconfigure(documentId: string): EditorState | undefined {
    const state = this.states.get(documentId)
    const collabPlugin = this.collabPlugins.get(documentId)
    if (!state || !collabPlugin) return state
    const next = state.reconfigure({ plugins: [...this.extraPlugins(documentId), collabPlugin] })
    this.states.set(documentId, next)
    return next
  }

  /** How many of this client's changes the server has not yet confirmed. */
  unconfirmed(): number {
    let count = this.outbox.length
    for (const state of this.states.values()) count += sendableSteps(state)?.steps.length ?? 0
    return count
  }

  /** Ask the server to move a section before another one, or to the end. Nothing changes
   *  here until the server's steps arrive. Returns the frame's ref. */
  moveSection(documentId: string, sectionId: string, before: string | null): number {
    const ref = this.nextRef()
    const frame: MoveSectionFrame = { t: 'move', ref, documentId, sectionId, before }
    this.moves.set(ref, { ref, documentId, sectionId, before })
    this.queue(frame)
    return ref
  }

  pendingMoves(): readonly PendingMove[] {
    return [...this.moves.values()]
  }

  /** Ask the server to add a document. It appears here when the server sends it back.
   *  Returns the frame's ref. */
  addDocument(documentId: string, doc: PMNode): number {
    const ref = this.nextRef()
    this.adds.set(documentId, ref)
    this.queue({ t: 'add-document', ref, documentId, doc: doc.toJSON() })
    return ref
  }

  // ---- records -----------------------------------------------------------------------

  /** A record as it shows now: confirmed, with this client's own pending changes over it. */
  record(collection: string, id: string): RecordProperties | undefined {
    return this.records.view(collection, id)
  }

  recordIds(collection: string): string[] {
    return this.records.viewIds(collection)
  }

  /** Record changes, shown at once and sent as one frame, which the server accepts or
   *  refuses whole. Returns the frame's ref. */
  changeRecords(ops: readonly RecordOp[]): number {
    if (ops.length === 0) throw new Error('changeRecords needs at least one change')
    const ref = this.nextRef()
    for (const op of ops) this.records.applyLocal(op, ref)
    this.queue({ t: 'records', ref, ops: [...ops] })
    this.emit({ type: 'records', changed: ops.map(({ collection, id }) => ({ collection, id })), remote: false })
    return ref
  }

  // ---- the device's copy (S-12) ------------------------------------------------------

  /**
   * Everything this client holds, as plain data (see the file head). `null` when a document's
   * steps could not be taken back to its confirmed text, which `collab` itself does on every
   * rebase and so never happens with a state this client built; the device then keeps the copy
   * it had.
   */
  snapshot(): ClientSnapshot | null {
    const documents: SnapshotDocument[] = []
    for (const [documentId, state] of this.states) {
      const unconfirmed = this.unconfirmedOf(documentId, state)
      let confirmed = state.doc
      if (unconfirmed.length > 0) {
        const back = new Transform(state.doc)
        for (let index = unconfirmed.length - 1; index >= 0; index -= 1) {
          if (back.maybeStep(unconfirmed[index]!.inverted).failed) return null
        }
        confirmed = back.doc
      }
      const offline = this.offline.get(documentId)
      documents.push({
        ...(offline ? { offline } : {}),
        documentId,
        version: getVersion(state),
        doc: confirmed.toJSON(),
        steps: unconfirmed.map((rebaseable) => rebaseable.step.toJSON()),
      })
    }
    return {
      schemaVersion: this.versioning.version,
      clientId: this.clientId,
      lastRef: this.lastRef,
      lastSeq: this.lastSeq,
      role: this.currentRole,
      ...(this.currentLimits && { limits: this.currentLimits }),
      colors: { ...this.colors },
      records: this.records.store.snapshot(),
      outbox: JSON.parse(JSON.stringify(this.outbox)) as OutboxFrame[],
      documents,
    }
  }

  /**
   * A device's copy, put back into this fresh client before it connects (see the file head).
   * Under this client's own id the changes not yet confirmed come back too, and go out on the
   * next `connect`; under another id only the content does. A document whose text this schema
   * cannot read is left out, and the server sends it whole when this client joins.
   *
   * Each document, each step not yet confirmed and each new document still to be sent is
   * upgraded from the copy's `schemaVersion` (1 when it has none) before it is read (G-1). A
   * copy written by a newer studio than this one throws before anything is taken, so the
   * project comes whole from the server and the copy is left as it was.
   */
  restore(snapshot: ClientSnapshot): void {
    if (this.states.size > 0 || this.outbox.length > 0) throw new Error('restore needs a fresh client')
    const from = snapshot.schemaVersion ?? 1
    if (from > this.versioning.version) throw new Error(`This copy was written at canvas schema ${from}, newer than this studio's`)
    const upgrade = (json: unknown): unknown => this.versioning.upgrade(json, from)
    const own = snapshot.clientId === this.clientId
    this.currentRole = snapshot.role
    this.currentLimits = snapshot.limits ?? null
    this.colors = { ...snapshot.colors }
    this.lastSeq = snapshot.lastSeq
    this.records.restore(snapshot.records)
    if (own) {
      this.lastRef = snapshot.lastRef
      for (const frame of snapshot.outbox) {
        if (frame.t === 'records') for (const op of frame.ops) this.records.applyLocal(op, frame.ref)
        else if (frame.t === 'move') this.moves.set(frame.ref, { ref: frame.ref, documentId: frame.documentId, sectionId: frame.sectionId, before: frame.before })
        else this.adds.set(frame.documentId, frame.ref)
        this.outbox.push(frame.t === 'add-document' ? { ...frame, doc: upgrade(frame.doc) } : frame)
      }
    }
    for (const entry of snapshot.documents) {
      let state: EditorState
      try {
        const doc = this.schema.nodeFromJSON(upgrade(entry.doc))
        doc.check()
        state = this.buildState(entry.documentId, doc, entry.version)
      } catch {
        continue
      }
      if (own && entry.steps.length > 0) {
        // The steps as far as they apply: a copy whose steps no longer apply keeps its content,
        // and those that did not are counted as dropped, never the document with them.
        const tr = state.tr
        let applied = 0
        for (const json of entry.steps) {
          let failed: string | null
          try {
            // A step whose positions are outside the document throws rather than fails.
            failed = tr.maybeStep(Step.fromJSON(this.schema, upgrade(json))).failed
          } catch {
            failed = 'unreadable'
          }
          if (failed !== null) break
          applied += 1
        }
        state = state.apply(tr)
        this.addDropped(entry.documentId, entry.steps.length - applied)
        if (entry.offline && applied > 0) this.offline.set(entry.documentId, entry.offline)
      }
      this.states.set(entry.documentId, state)
    }
    this.lastUnconfirmed = this.unconfirmed()
  }

  /** The `collab` plugin's own record of this client's unconfirmed steps: each step and its
   *  inverse (`prosemirror-collab`'s `Rebaseable`, the plugin's state since 1.0). */
  private unconfirmedOf(documentId: string, state: EditorState): readonly { step: Step; inverted: Step }[] {
    const held = this.collabPlugins.get(documentId)?.getState(state) as { unconfirmed?: readonly { step: Step; inverted: Step }[] } | undefined
    return held?.unconfirmed ?? []
  }

  // ---- presence ----------------------------------------------------------------------

  /**
   * Where this person is: a document (or `null`) and the selection in it. Sent when it
   * changes, and only while the document has no unconfirmed steps, since a position is true
   * only of the confirmed page the others hold; the confirmation that follows sends it.
   * Throttling is the caller's (the studio's co-writing sends about ten a second).
   */
  setPresence(documentId: string | null, selection: PresenceSelection | null): void {
    this.place = { documentId, selection: documentId === null ? null : selection }
    this.flushPresence()
  }

  /** Whether the project is in front of this person now (S-16: a hidden tab is away). Sent at
   *  once, with where they are, while someone else is here. */
  setAway(away: boolean): void {
    if (away === this.away) return
    this.away = away
    this.flushPresence()
  }

  /** Everyone here, this client included, as the server last said. */
  people(): readonly Person[] {
    return this.currentPeople
  }

  /** A person's colour in the project, here or not (`person_color`), or `null` before the
   *  server has said it. */
  colorOf(userId: string): number | null {
    return this.colors[userId] ?? null
  }

  // ---- sending -----------------------------------------------------------------------

  private nextRef(): number {
    this.lastRef += 1
    return this.lastRef
  }

  private sendFrame(frame: ClientFrame): void {
    const send = this.send
    if (!send) return
    for (const text of toWireTexts(frame, this.maxWireFrameBytes)) send(text)
  }

  private queue(frame: OutboxFrame): void {
    this.outbox.push(frame)
    if (this.currentStatus === 'live') {
      this.framesSentAt.set(frame.ref, Date.now())
      this.sendFrame(frame)
    }
    this.reportUnconfirmed()
  }

  /** `refetch`: documents to leave out of the list, so the server sends them whole. */
  private sendJoin(refetch: readonly string[]): void {
    const documents = [...this.states]
      .filter(([documentId]) => !refetch.includes(documentId))
      .map(([documentId, state]) => ({ documentId, version: getVersion(state) }))
    this.sendFrame({ t: 'join', clientId: this.clientId, documents })
  }

  /** Something here no longer lines up with the server: join again, and have these
   *  documents sent whole. */
  private resync(refetch: readonly string[]): void {
    if (!this.send) return
    this.sentAt.clear()
    this.setStatus('joining')
    this.sendJoin(refetch)
  }

  /** Is anyone else in the project: another person, or this person on another device? */
  private together(): boolean {
    return this.currentPeople.some((person) => person.id !== this.clientId)
  }

  /** How long a batch waits now: alone, or with someone else here. */
  private batchWindow(): number {
    return this.together() ? this.sendEvery.together : this.sendEvery.alone
  }

  /** The moment the oldest change not yet confirmed becomes late; `null` when none can be.
   *  What has been confirmed since it was noted is let go here. */
  private lateAt(): number | null {
    if (this.currentStatus !== 'live') return null
    let oldest: number | null = null
    for (const [documentId, due] of [...this.stepsDueAt]) {
      if (this.unconfirmedSteps(documentId) === 0) this.stepsDueAt.delete(documentId)
      else oldest = oldest === null ? due : Math.min(oldest, due)
    }
    const waiting = new Set(this.outbox.map((frame) => frame.ref))
    for (const [ref, sent] of [...this.framesSentAt]) {
      if (!waiting.has(ref)) this.framesSentAt.delete(ref)
      else oldest = oldest === null ? sent : Math.min(oldest, sent)
    }
    return oldest === null ? null : oldest + this.batchWindow()
  }

  /** Says when a change becomes late, or none is any more, and waits for the next one to. */
  private watchLate(): void {
    if (this.lateTimer !== null) clearTimeout(this.lateTimer)
    this.lateTimer = null
    const at = this.lateAt()
    const now = Date.now()
    const late = at !== null && at <= now
    if (late !== this.wasLate) {
      this.wasLate = late
      this.emit({ type: 'late', late })
    }
    if (at !== null && at > now) {
      this.lateTimer = setTimeout(() => {
        this.lateTimer = null
        this.watchLate()
      }, at - now)
    }
  }

  /**
   * A document's typing waits for its batch (see the file head): it goes when the batch is
   * due, which is `sendEvery` after the first step that waits, or at once when the batch was
   * already due while an earlier one was on its way.
   */
  private queueSteps(documentId: string): void {
    if (this.currentStatus !== 'live') return
    const every = this.batchWindow()
    if (every <= 0 || this.stepsDue.has(documentId)) {
      this.flushSteps(documentId)
      return
    }
    if (this.stepTimers.has(documentId)) return
    const state = this.states.get(documentId)
    const sendable = state ? sendableSteps(state) : null
    // Nothing waits, or what waits is on its way: its confirmation queues what follows.
    if (!sendable || this.sentAt.get(documentId) === sendable.version) return
    this.stepsDueAt.set(documentId, Date.now() + every)
    this.stepTimers.set(
      documentId,
      setTimeout(() => {
        this.stepTimers.delete(documentId)
        this.stepsDue.add(documentId)
        this.flushSteps(documentId)
        this.watchLate()
      }, every),
    )
  }

  /** Forgets every batch's timing: the connection opened or closed, and what waits is sent,
   *  and falls due, afresh. */
  private clearBatches(): void {
    for (const timer of this.stepTimers.values()) clearTimeout(timer)
    this.stepTimers.clear()
    this.stepsDue.clear()
    this.stepsDueAt.clear()
    this.framesSentAt.clear()
    if (this.lateTimer !== null) clearTimeout(this.lateTimer)
    this.lateTimer = null
    this.wasLate = false
  }

  private flushSteps(documentId: string): void {
    if (this.currentStatus !== 'live') return
    const state = this.states.get(documentId)
    if (!state) return
    const sendable = sendableSteps(state)
    if (!sendable) {
      this.stepsDue.delete(documentId)
      return
    }
    if (this.sentAt.get(documentId) === sendable.version) return
    const timer = this.stepTimers.get(documentId)
    if (timer !== undefined) clearTimeout(timer)
    this.stepTimers.delete(documentId)
    this.stepsDue.delete(documentId)
    this.sentAt.set(documentId, sendable.version)
    // Sent now: due now, or earlier if it was due before (a batch passed over goes again).
    const now = Date.now()
    this.stepsDueAt.set(documentId, Math.min(this.stepsDueAt.get(documentId) ?? now, now))
    const offline = this.offline.get(documentId)
    this.sendFrame({
      t: 'steps',
      documentId,
      version: sendable.version,
      steps: sendable.steps.map((step): unknown => step.toJSON()),
      ...(offline ? { offline } : {}),
    })
  }

  private flushPresence(): void {
    // The caret exists for the others (ADR 0249 point 3).
    if (this.currentStatus !== 'live' || !this.together()) return
    const { documentId, selection } = this.place
    const away = this.away
    let frame: ClientFrame = { t: 'presence', documentId, version: null, anchor: null, head: null, away }
    if (documentId !== null && selection !== null) {
      const state = this.states.get(documentId)
      if (!state || sendableSteps(state)) return
      frame = { t: 'presence', documentId, version: getVersion(state), anchor: selection.anchor, head: selection.head, away }
    }
    const text = JSON.stringify(frame)
    if (text === this.lastPresenceSent) return
    this.lastPresenceSent = text
    this.sendFrame(frame)
  }

  // ---- receiving ---------------------------------------------------------------------

  private handle(frame: ServerFrame): void {
    this.handleFrame(frame)
    this.reportUnconfirmed()
  }

  private handleFrame(frame: ServerFrame): void {
    switch (frame.t) {
      case 'project':
        this.onProject(frame)
        return
      case 'steps':
        this.onSteps(frame)
        return
      case 'document':
        this.onDocument(frame)
        return
      case 'records':
        this.onRecords(frame)
        return
      case 'presence': {
        const alone = !this.together()
        this.currentPeople = frame.people
        for (const person of frame.people) this.colors[person.userId] = person.color
        this.emit({ type: 'presence', people: frame.people })
        if (alone && this.together()) {
          // Someone arrived: what waits goes now, and so does where this person is.
          this.lastPresenceSent = null
          this.sendNow()
          this.flushPresence()
        }
        return
      }
      case 'role':
        this.currentRole = frame.role
        this.emit({ type: 'role', role: frame.role })
        return
      case 'requests':
        this.emit({ type: 'requests', waiting: frame.waiting })
        return
      case 'returned':
        this.emit({ type: 'returned', returned: frame })
        return
      case 'refused':
        this.onRefused(frame)
        return
      case 'piece':
        return // joined in `receive`; a piece never reaches here
    }
  }

  /** What waits now was made while nothing could be sent. Steps already marked keep the version
   *  they were first written on, through every rebase and every connection since. */
  private markOffline(): void {
    if (!this.returning) return
    this.returning = false
    for (const [documentId, state] of this.states) {
      const steps = this.unconfirmedSteps(documentId)
      const marked = this.offline.get(documentId)
      if (steps > 0) this.offline.set(documentId, { since: marked?.since ?? getVersion(state), steps, kept: marked?.kept ?? null })
    }
  }

  private onProject(frame: ProjectFrame): void {
    this.markOffline()
    const there = new Set(frame.documents.map(({ documentId }) => documentId))
    const gone = [...this.states.keys()].filter((documentId) => !there.has(documentId))
    const had = this.unconfirmed() > 0 ? this.snapshot() : null
    this.currentRole = frame.role
    this.currentLimits = frame.limits ? { somePages: frame.limits.somePages, until: frame.limits.until === null ? null : Date.now() + frame.limits.until - frame.limits.now } : null
    this.lastSeq = frame.seq
    this.colors = { ...frame.colors }

    // Records: the server's whole set, with everything of mine it had accepted settled.
    this.records.restore({ collections: frame.collections })
    this.records.confirmThrough(frame.ref)
    this.settleThrough(frame.ref)

    // Documents: whole ones replace this client's copy; the rest catch up by steps.
    const listed = new Set<string>()
    const current: string[] = []
    this.joinedAt.clear()
    for (const entry of frame.documents) {
      listed.add(entry.documentId)
      this.joinedAt.set(entry.documentId, entry.version)
      if (entry.doc !== null) {
        this.replaceDocument(entry.documentId, entry.version, entry.doc)
        this.adds.delete(entry.documentId)
        continue
      }
      const state = this.states.get(entry.documentId)
      if (!state) {
        this.resync([entry.documentId])
        return
      }
      if (getVersion(state) === entry.version) current.push(entry.documentId)
    }
    for (const documentId of [...this.states.keys()]) {
      if (listed.has(documentId)) continue
      const state = this.states.get(documentId)!
      const unconfirmed = sendableSteps(state)?.steps.length ?? 0
      this.states.delete(documentId)
      this.offline.delete(documentId)
      this.addDropped(documentId, unconfirmed)
      this.emit({ type: 'document-removed', documentId, dropped: unconfirmed, before: unconfirmed > 0 ? state.doc : null })
    }

    const unsent = this.letGo(there, new Set(gone), had)

    this.setStatus('live')
    this.emit({ type: 'project' })
    if (gone.length > 0 || unsent) this.emit({ type: 'pages-gone', documentIds: gone, unsent })
    this.emit({ type: 'records', changed: [], remote: true })
    const now = Date.now()
    for (const pending of this.outbox) {
      this.framesSentAt.set(pending.ref, now)
      this.sendFrame(pending)
    }
    for (const documentId of current) this.flushSteps(documentId)
    this.flushPresence()
  }

  /** What waits to be sent about a page that is no longer here is not sent, nor what somebody with
   *  some pages would change beside them: the server would refuse it. Of a change of several records the
   *  rest is sent, unless it takes away what was made on that page: moved there, it would be nowhere.
   *  Answers what is not sent, out of `had`. */
  private letGo(there: ReadonlySet<string>, gone: ReadonlySet<string>, had: ClientSnapshot | null): ClientSnapshot | null {
    const over = (page: string) => gone.has(page) || (this.currentLimits?.somePages === true && !there.has(page))
    const pageOf = (id: string) => (id.includes(':') ? id.slice(0, id.indexOf(':')) : id)
    const outbox: OutboxFrame[] = []
    this.outbox = this.outbox.flatMap((frame): OutboxFrame[] => {
      if (frame.t !== 'records') {
        if (!over(frame.documentId)) return [frame]
        outbox.push(frame)
        if (frame.t === 'move') this.moves.delete(frame.ref)
        else this.adds.delete(frame.documentId)
        return []
      }
      const isOver = ({ id }: RecordOp) => over(pageOf(id))
      if (!frame.ops.some(isOver)) return [frame]
      const isMove = frame.ops.some((op) => isOver(op) && op.op === 'create') && frame.ops.some((op) => !isOver(op) && op.op === 'delete')
      const kept = isMove ? [] : frame.ops.filter((op) => !isOver(op))
      const ops = frame.ops.filter((op) => !kept.includes(op))
      outbox.push({ ...frame, ops })
      this.records.discard(frame.ref, ops)
      return kept.length > 0 ? [{ ...frame, ops: kept }] : []
    })
    const documents = (had?.documents ?? []).filter(({ documentId, steps }) => gone.has(documentId) && steps.length > 0)
    return had && (outbox.length > 0 || documents.length > 0) ? { ...had, outbox, documents } : null
  }

  /** Everything numbered up to `ref` has been dealt with by the server. */
  private settleThrough(ref: number): void {
    this.outbox = this.outbox.filter((frame) => frame.ref > ref)
    for (const moveRef of [...this.moves.keys()]) if (moveRef <= ref) this.moves.delete(moveRef)
    for (const [documentId, addRef] of [...this.adds]) if (addRef <= ref) this.adds.delete(documentId)
  }

  private onSteps(frame: ConfirmedStepsFrame): void {
    const mine = frame.move && frame.move.origin === this.clientId ? frame.move.ref : null
    if (mine !== null) {
      this.moves.delete(mine)
      this.settleThrough(mine)
    }
    const state = this.states.get(frame.documentId)
    if (!state) {
      if (frame.steps.length > 0) this.resync([frame.documentId])
      return
    }
    const version = getVersion(state)
    // This client's batch on its way at this version: passed over if none of the steps are its.
    const onItsWay = this.sentAt.get(frame.documentId) === version && sendableSteps(state) !== null
    const end = frame.version + frame.steps.length
    if (frame.version > version) {
      this.resync([frame.documentId]) // a gap: steps this client never received
      return
    }
    if (end <= version) {
      // Already applied (or a move that changed nothing): only the move's answer is news.
      if (mine !== null) this.emit({ type: 'moved', ref: mine, documentId: frame.documentId })
      return
    }
    const skip = version - frame.version
    let steps: Step[]
    try {
      steps = frame.steps.slice(skip).map((json) => Step.fromJSON(this.schema, json))
    } catch {
      this.resync([frame.documentId])
      return
    }
    const clientIDs = frame.clientIDs.slice(skip)

    // `receiveTransaction` treats the leading steps with this client's id as its own
    // unconfirmed ones and rebases the rest; what it cannot reapply it drops.
    const unconfirmedBefore = sendableSteps(state)?.steps.length ?? 0
    let ours = 0
    while (ours < clientIDs.length && clientIDs[ours] === this.clientId) ours += 1
    let tr: Transaction
    try {
      const collabPlugin = this.collabPlugins.get(frame.documentId)
      tr = collabPlugin && holdsAMove(steps) ? receiveMove(state, collabPlugin, steps, ours) : receiveTransaction(state, steps, clientIDs, { mapSelectionBackward: true })
    } catch {
      this.resync([frame.documentId])
      return
    }
    const next = state.apply(tr)
    const unconfirmedAfter = sendableSteps(next)?.steps.length ?? 0
    const dropped = Math.max(0, unconfirmedBefore - ours - unconfirmedAfter)
    this.states.set(frame.documentId, next)
    this.addDropped(frame.documentId, dropped)
    // The marked steps are the oldest: those confirmed leave the front, and never more are left
    // than still wait.
    const marked = this.offline.get(frame.documentId)
    if (marked) {
      const steps = Math.min(marked.steps - ours, unconfirmedAfter)
      if (steps > 0) this.offline.set(frame.documentId, { ...marked, steps })
      else this.offline.delete(frame.documentId)
    }
    const foreign = clientIDs.length > ours
    if (foreign || dropped > 0) {
      const before = foreign && unconfirmedBefore - ours > 0 ? state.doc : null
      this.emit({ type: 'document', documentId: frame.documentId, transaction: tr, dropped, before })
    }
    if (mine !== null) this.emit({ type: 'moved', ref: mine, documentId: frame.documentId })
    // Confirmed, the batch's due time goes with it; what was typed since falls due afresh.
    if (ours > 0) this.stepsDueAt.delete(frame.documentId)
    if (onItsWay && ours === 0) this.stepsDue.add(frame.documentId)
    this.queueSteps(frame.documentId)
    this.flushPresence()
  }

  private onDocument(frame: DocumentFrame): void {
    const addRef = this.adds.get(frame.documentId)
    if (addRef !== undefined) {
      this.adds.delete(frame.documentId)
      this.outbox = this.outbox.filter((pending) => pending.ref !== addRef)
    }
    this.replaceDocument(frame.documentId, frame.version, frame.doc)
    this.flushPresence()
  }

  private replaceDocument(documentId: string, version: number, json: unknown): void {
    let doc: PMNode
    try {
      doc = this.schema.nodeFromJSON(json)
      doc.check()
    } catch {
      return // not a document this schema holds: keep what is here rather than break it
    }
    const previous = this.states.get(documentId)
    const unconfirmed = previous ? (sendableSteps(previous)?.steps.length ?? 0) : 0
    this.states.set(documentId, this.buildState(documentId, doc, version))
    this.sentAt.delete(documentId)
    this.stepsDueAt.delete(documentId)
    this.offline.delete(documentId)
    this.addDropped(documentId, unconfirmed)
    this.emit({
      type: 'document',
      documentId,
      transaction: null,
      dropped: unconfirmed,
      before: previous && unconfirmed > 0 ? previous.doc : null,
    })
  }

  private buildState(documentId: string, doc: PMNode, version: number): EditorState {
    const collabPlugin = collab({ version, clientID: this.clientId })
    this.collabPlugins.set(documentId, collabPlugin)
    return EditorState.create({
      schema: this.schema,
      doc,
      plugins: [...this.extraPlugins(documentId), collabPlugin],
    })
  }

  private onRecords(frame: ConfirmedRecordsFrame): void {
    if (frame.seq <= this.lastSeq) return // already in the snapshot this client holds
    this.lastSeq = frame.seq
    for (const op of frame.ops) this.records.applyConfirmed(op, frame.origin, frame.ref)
    if (frame.origin === this.clientId) {
      // The server has dealt with everything of mine up to this ref, including a change it
      // left out of `ops` because it changed nothing there.
      this.records.confirmThrough(frame.ref)
      this.settleThrough(frame.ref)
    }
    this.emit({ type: 'records', changed: frame.ops.map(({ collection, id }) => ({ collection, id })), remote: frame.origin !== this.clientId })
  }

  private onRefused(frame: RefusedFrame): void {
    const ref = frame.ref ?? null
    if (ref !== null) {
      const refused = this.outbox.find((pending) => pending.ref === ref)
      this.records.discard(ref)
      this.moves.delete(ref)
      if (refused?.t === 'add-document') this.adds.delete(refused.documentId)
      this.settleThrough(ref)
      if (refused?.t === 'records') {
        // What was shown is taken back: news to the studio, like anyone else's change.
        this.emit({ type: 'records', changed: refused.ops.map(({ collection, id }) => ({ collection, id })), remote: true })
      }
    }
    this.emit({ type: 'refused', reason: frame.reason, ref, documentId: frame.documentId ?? null })
  }

  // ---- events ------------------------------------------------------------------------

  private addDropped(documentId: string, count: number): void {
    if (count > 0) this.dropped.set(documentId, (this.dropped.get(documentId) ?? 0) + count)
  }

  private reportUnconfirmed(): void {
    const count = this.unconfirmed()
    if (count !== this.lastUnconfirmed) {
      this.lastUnconfirmed = count
      this.emit({ type: 'unconfirmed', count })
    }
    this.watchLate()
  }

  private setStatus(status: SharedProjectStatus): void {
    if (this.currentStatus === status) return
    this.currentStatus = status
    this.emit({ type: 'status', status })
  }

  private emit(event: SharedProjectEvent): void {
    for (const listener of [...this.listeners]) listener(event)
  }
}
