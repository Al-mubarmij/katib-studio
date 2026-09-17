/**
 * The co-writing engine's public surface (T1-3a; ADR 0235) — `hostCoWriting`,
 * `joinCoWriting`, and the `CoWritingSession` a React layer drives. This is the ONE file a
 * later wiring agent codes against; every other module in this folder exists to make this
 * one honest.
 *
 * THE SHAPE OF ONE SESSION. The host's own tab is the authority (ADR 0235's ruling,
 * `authority.ts`'s header) — its live `EditorView` is itself a `prosemirror-collab` client
 * of that in-page authority, exactly the way a guest's view is a client of the SAME
 * authority over the wire. One code path submits steps and applies confirmations for both:
 * `buildDispatch` below wraps whichever `dispatchTransaction` the view already had, and
 * after every transaction (local typing, or a remote step just applied) asks
 * `sendableSteps` whether there is new local work to send — to the in-page authority
 * directly if this tab IS the host, over the wire otherwise.
 *
 * WHY THE HOST DOES NOT NEED `need-doc` TO ANSWER A JOINER. The relay only ever broadcasts
 * a binary frame to every OTHER ready socket (confirmed by reading `apps/share/src/room.ts`'s
 * `onBinaryFrame`) — it never tells the recipient who sent it, and `need-doc` itself (the
 * brief's own pinned shape) carries no sender field at all. But `peer-joined` DOES name the
 * new peer, unambiguously, straight from the relay's own control channel — and a dropped
 * socket reconnecting is, from the relay's point of view, indistinguishable from a fresh
 * join (`onJoin` mints a new peer id every time). So the host answers `peer-joined`
 * proactively with a `doc` frame TARGETED at that peer, covering "on join" and "on
 * reconnect" without any ambiguity. `need-doc` itself is answered with an UNTARGETED
 * broadcast — safe, because every recipient who is already at that exact version with no
 * pending local work of its own simply ignores it (`applyDocFrame` below) — which is what
 * actually covers "on a failed apply" from an already-connected peer, the one case with no
 * corresponding `peer-joined` to target.
 */
import { EditorState, type Plugin, type Transaction } from 'prosemirror-state'
import { type EditorView } from 'prosemirror-view'
import { collab, getVersion, receiveTransaction, sendableSteps } from 'prosemirror-collab'
import { Step } from 'prosemirror-transform'
import {
  buildLiveLink,
  importSessionKey,
  newHostSecret,
  newSessionId,
  newSessionKeyBytes,
} from '@katib/core/liveSession'
import { CoWritingAuthority } from './authority'
import { COWRITING_CARETS_META, remoteCaretsPlugin, type RemoteCaretState } from './carets'
import type { CoWritingFrame, DocFrame, HelloFrame, PresenceFrame, StepsFrame } from './protocol'
import { CoWritingTransport, type CoWritingTransportEvents } from './transport'

/** A remote transaction — one that applied someone else's confirmed steps, never the
 *  writer's own typing. The canvas can read this with `tr.getMeta(COWRITING_REMOTE_META)`
 *  to tell the two apart, the same idiom `patch.ts`'s `SYNC_META` already uses for its own
 *  outside-change transactions. */
export const COWRITING_REMOTE_META = 'katib.cowritingRemote'

export interface CoWritingPerson {
  peer: string
  name: string
  colorIndex: number
  isHost: boolean
  isYou: boolean
  anchor: number | null
  head: number | null
}

export type CoWritingStatus = 'connecting' | 'live' | 'reconnecting' | 'ended'

export type CoWritingEndReason =
  | 'you-ended'
  | 'you-left'
  | 'host-ended'
  | 'host-away'
  | 'too-long'
  | 'full'
  | 'no-session'
  | 'failed'

export interface CoWritingSnapshot {
  status: CoWritingStatus
  endReason: CoWritingEndReason | null
  people: CoWritingPerson[]
}

export interface CoWritingSession {
  readonly role: 'host' | 'guest'
  readonly link: string | null
  snapshot(): CoWritingSnapshot
  subscribe(listener: () => void): () => void
  plugins(): Plugin[]
  attach(view: EditorView): void
  detach(): void
  setName(name: string): void
  end(): void
}

export interface CoWritingOptions {
  relayUrl: string
  name: string
  WebSocketImpl?: typeof WebSocket
}

export interface GuestSeed {
  doc: unknown
}

/** Rejected by `joinCoWriting` when the relay refuses, or the host never answers in time. */
export class CoWritingJoinError extends Error {
  constructor(readonly reason: CoWritingEndReason, message: string) {
    super(message)
    this.name = 'CoWritingJoinError'
  }
}

const JOIN_TIMEOUT_MS = 15_000
const PRESENCE_THROTTLE_MS = 100
const COLOR_COUNT = 8

/** No coordination between participants — each one derives its own from its peer id, which
 *  is assigned by the relay and unique within the session. Good enough for an engine unit;
 *  a later pass may want the host to allocate these instead. */
function colorIndexFor(peer: string): number {
  let hash = 0
  for (let i = 0; i < peer.length; i += 1) hash = (hash * 31 + peer.charCodeAt(i)) >>> 0
  return hash % COLOR_COUNT
}

function randomClientID(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0]! & 0x7fffffff
}

interface PersonRecord {
  name: string
  colorIndex: number
  isHost: boolean
  anchor: number | null
  head: number | null
}

interface SelectionEnds {
  anchor: number
  head: number
}

function selectionEndsOf(view: EditorView): SelectionEnds {
  const { selection } = view.state
  return { anchor: selection.anchor, head: selection.head }
}

type DispatchFn = (tr: Transaction) => void

interface SessionInit {
  role: 'host' | 'guest'
  relayUrl: string
  sessionId: string
  key: CryptoKey
  name: string
  link: string | null
  WebSocketImpl?: typeof WebSocket
  hostSecret?: string
}

class CoWritingSessionImpl implements CoWritingSession {
  readonly role: 'host' | 'guest'
  readonly link: string | null

  private readonly transport: CoWritingTransport
  private readonly clientID = randomClientID()
  private readonly people = new Map<string, PersonRecord>()
  private readonly listeners = new Set<() => void>()
  private readonly awaitingDoc: string[] = []

  private myPeerId: string | null = null
  private name: string
  private colorIndex = 0
  private status: CoWritingStatus = 'connecting'
  private endReason: CoWritingEndReason | null = null
  private endingByChoice = false

  private epoch = 0
  private joinVersion = 0
  private authority: CoWritingAuthority | null = null

  private view: EditorView | null = null
  private originalDispatch: DispatchFn | null = null
  private cachedPlugins: Plugin[] | null = null
  private caretTable = new Map<string, RemoteCaretState>()
  private mySelection: SelectionEnds | null = null

  private lastPresenceSentAt = 0
  private presenceFlushTimer: ReturnType<typeof setTimeout> | null = null

  private cachedSnapshot: CoWritingSnapshot | null = null

  private readyWaiters: Array<() => void> = []
  private resolveSeed: ((seed: GuestSeed) => void) | null = null
  private rejectJoin: ((error: CoWritingJoinError) => void) | null = null
  private joinTimeoutTimer: ReturnType<typeof setTimeout> | null = null

  constructor(init: SessionInit) {
    this.role = init.role
    this.link = init.link
    this.name = init.name
    this.colorIndex = 0

    const events: CoWritingTransportEvents = {
      onReady: (info) => this.onReady(info),
      onPeerJoined: (peer) => this.onPeerJoined(peer),
      onPeerLeft: (peer) => this.onPeerLeft(peer),
      onEnded: (reason) => this.onEnded(reason),
      onRefused: (reason) => this.onRefused(reason),
      onFrame: (frame) => this.onFrame(frame),
      onReconnecting: () => this.onReconnecting(),
    }
    this.transport = new CoWritingTransport({
      relayUrl: init.relayUrl,
      sessionId: init.sessionId,
      key: init.key,
      role: init.role === 'host' ? { kind: 'host', hostSecret: init.hostSecret! } : { kind: 'guest' },
      events,
      WebSocketImpl: init.WebSocketImpl,
    })
    this.transport.connect()
  }

  // ---- waiting for the network's first answer --------------------------------------

  waitUntilReady(): Promise<void> {
    return new Promise((resolve) => this.readyWaiters.push(resolve))
  }

  waitForSeed(): Promise<GuestSeed> {
    return new Promise((resolve, reject) => {
      this.resolveSeed = resolve
      this.rejectJoin = reject
      this.joinTimeoutTimer = setTimeout(() => {
        this.rejectJoin?.(
          new CoWritingJoinError('failed', 'The host never answered. Try the link again.'),
        )
        this.resolveSeed = null
        this.rejectJoin = null
      }, JOIN_TIMEOUT_MS)
    })
  }

  private settleJoin(): void {
    if (this.joinTimeoutTimer !== null) {
      clearTimeout(this.joinTimeoutTimer)
      this.joinTimeoutTimer = null
    }
    this.resolveSeed = null
    this.rejectJoin = null
  }

  // ---- transport events --------------------------------------------------------------

  private onReady(info: { peer: string; host: boolean }): void {
    this.myPeerId = info.peer
    if (this.status !== 'ended') this.status = 'live'
    this.invalidateSnapshot()
    void this.sendHello()
    const waiters = this.readyWaiters.splice(0)
    for (const resolve of waiters) resolve()
    this.emitChange()
  }

  private onPeerJoined(peer: string): void {
    if (!this.people.has(peer)) {
      this.people.set(peer, { name: '', colorIndex: colorIndexFor(peer), isHost: false, anchor: null, head: null })
    }
    this.invalidateSnapshot()
    if (this.role === 'host' && this.authority) {
      this.awaitingDoc.push(peer)
      void this.transport.send(this.authority.docFrame(peer))
    }
    // The newcomer cannot see any `hello` sent before it connected — the relay does not
    // replay history — so everyone re-announces themselves on a fresh join.
    void this.sendHello()
    this.emitChange()
  }

  private onPeerLeft(peer: string): void {
    this.people.delete(peer)
    const index = this.awaitingDoc.indexOf(peer)
    if (index >= 0) this.awaitingDoc.splice(index, 1)
    this.invalidateSnapshot()
    this.setCaretMeta({ kind: 'remove', peer })
    this.emitChange()
  }

  private onReconnecting(): void {
    if (this.status === 'ended') return
    this.status = 'reconnecting'
    this.invalidateSnapshot()
    this.emitChange()
  }

  private onEnded(reason: 'host-ended' | 'host-away' | 'too-long'): void {
    const mapped: CoWritingEndReason =
      this.role === 'host' && this.endingByChoice && reason === 'host-ended' ? 'you-ended' : reason
    this.finish(mapped)
  }

  private onRefused(reason: 'full' | 'no-session' | 'bad-secret' | 'bad-frame'): void {
    const mapped: CoWritingEndReason = reason === 'bad-secret' || reason === 'bad-frame' ? 'failed' : reason
    this.rejectJoin?.(new CoWritingJoinError(mapped, refusalMessage(mapped)))
    this.settleJoin()
    const resolvers = this.readyWaiters.splice(0)
    for (const resolve of resolvers) resolve()
    this.finish(mapped)
  }

  private finish(reason: CoWritingEndReason): void {
    if (this.status === 'ended') return
    this.status = 'ended'
    this.endReason = reason
    this.invalidateSnapshot()
    this.detach()
    this.emitChange()
  }

  private onFrame(frame: CoWritingFrame): void {
    switch (frame.t) {
      case 'hello':
        this.applyHello(frame)
        break
      case 'need-doc':
        if (this.role === 'host') this.handleNeedDoc()
        break
      case 'doc':
        this.applyDocFrame(frame)
        break
      case 'steps':
        if (this.role === 'host') this.handleIncomingSteps(frame)
        break
      case 'confirmed':
        this.applyConfirmedToView(frame)
        break
      case 'presence':
        this.applyPresence(frame)
        break
    }
  }

  // ---- identity ------------------------------------------------------------------------

  private async sendHello(): Promise<void> {
    if (!this.myPeerId) return
    const frame: HelloFrame = {
      t: 'hello',
      peer: this.myPeerId,
      name: this.name,
      colorIndex: this.colorIndex,
      isHost: this.role === 'host',
    }
    await this.transport.send(frame)
  }

  private applyHello(frame: HelloFrame): void {
    // `hello` is a sealed app frame — sent, then encrypted, then relayed, then opened,
    // each its own real async step — while `peer-left` is a plain control message the
    // relay delivers and this class applies the instant it arrives. A peer that joins
    // and leaves quickly can have its OWN `hello` finish that whole round trip only
    // AFTER its `peer-left` was already processed and `this.people` already forgot it
    // (`hostAndGuestTogether.test.tsx` hit this for real, not in theory). Only
    // `peer-joined`/`peer-left` may create or remove an entry; `hello` may enrich one
    // that is still there and never resurrect one that is not.
    if (!this.people.has(frame.peer)) return
    const existing = this.people.get(frame.peer)
    this.people.set(frame.peer, {
      name: frame.name,
      colorIndex: frame.colorIndex,
      isHost: frame.isHost,
      anchor: existing?.anchor ?? null,
      head: existing?.head ?? null,
    })
    this.invalidateSnapshot()
    this.emitChange()
  }

  setName(name: string): void {
    this.name = name
    void this.sendHello()
  }

  // ---- the document: join / doc / steps / confirmed --------------------------------

  private handleNeedDoc(): void {
    if (!this.authority) return
    const target = this.awaitingDoc.shift()
    void this.transport.send(this.authority.docFrame(target))
  }

  private applyDocFrame(frame: DocFrame): void {
    if (frame.to && frame.to !== this.myPeerId) return
    this.epoch = frame.epoch
    this.joinVersion = frame.version

    if (!this.view) {
      // Not attached yet: this is the initial seed the join promise is waiting for.
      this.resolveSeed?.({ doc: frame.doc })
      this.settleJoin()
      return
    }
    if (getVersion(this.view.state) === frame.version && !sendableSteps(this.view.state)) return
    this.resyncFromDoc(frame)
  }

  /** Host: authority absorbs a guest's steps and, on success, both the confirmed frame
   *  and the resulting document travel the same two paths local typing does. */
  private handleIncomingSteps(frame: StepsFrame): void {
    if (!this.authority) return
    const confirmed = this.authority.receive(frame)
    if (confirmed) {
      this.applyConfirmedToOwnAuthorityView(confirmed.steps, confirmed.clientIDs, confirmed.version, confirmed.epoch)
      void this.transport.send(confirmed)
      return
    }
    // Refused. The common case is an ordinary race, self-healing on its own: this
    // frame's version is BEHIND the authority's current one because another peer's
    // steps landed first. That peer's `confirmed` frame is already on the wire (or
    // about to be) — the sender will apply it, `receiveTransaction` will rebase the
    // sender's own still-pending edit against it automatically, and the sender's own
    // `buildDispatch` resubmits the rebased steps at the new version with nothing
    // further needed here. Pushing a full document at it in THAT case would overwrite
    // the very rebase it is about to complete — verified directly: an earlier version
    // of this method did exactly that, and it made a second concurrent writer's words
    // disappear outright. A resync is sent only when the frame could not possibly
    // self-heal that way: the wrong epoch, or a version the authority has never
    // reached — which should never happen through ordinary use, but this fails closed
    // rather than assume it can't.
    if (frame.epoch === this.authority.epoch && frame.version < this.authority.currentVersion()) return
    void this.transport.send(this.authority.docFrame())
  }

  private applyConfirmedToView(frame: {
    epoch: number
    version: number
    steps: readonly unknown[]
    clientIDs: readonly number[]
  }): void {
    this.applyConfirmedToOwnAuthorityView(frame.steps, frame.clientIDs, frame.version, frame.epoch)
  }

  private applyConfirmedToOwnAuthorityView(
    stepsJSON: readonly unknown[],
    clientIDs: readonly number[],
    version: number,
    epoch: number,
  ): void {
    const view = this.view
    if (!view || epoch !== this.epoch) return
    if (getVersion(view.state) !== version) {
      void this.requestFreshDoc()
      return
    }
    let steps: Step[]
    try {
      steps = stepsJSON.map((json) => Step.fromJSON(view.state.schema, json))
    } catch {
      void this.requestFreshDoc()
      return
    }
    let tr: Transaction
    try {
      tr = receiveTransaction(view.state, steps, [...clientIDs])
    } catch {
      void this.requestFreshDoc()
      return
    }
    view.dispatch(tr.setMeta(COWRITING_REMOTE_META, true))
  }

  private async requestFreshDoc(): Promise<void> {
    await this.transport.send({ t: 'need-doc' })
  }

  private resyncFromDoc(frame: DocFrame): void {
    const view = this.view
    if (!view) return
    const previousMine = this.cachedPlugins ?? []
    const kept = view.state.plugins.filter((plugin) => !previousMine.includes(plugin))
    const doc = view.state.schema.nodeFromJSON(frame.doc)
    this.cachedPlugins = [
      collab({ version: frame.version, clientID: this.clientID }),
      remoteCaretsPlugin(() => this.caretTable),
    ]
    const next = EditorState.create({ doc, plugins: [...kept, ...this.cachedPlugins] })
    view.updateState(next)
  }

  // ---- presence --------------------------------------------------------------------

  private applyPresence(frame: PresenceFrame): void {
    // Same race `applyHello` guards against, same fix: a peer's own presence frame
    // can finish its real async seal/relay/open round trip after `peer-left` already
    // removed it, and must not bring it back.
    if (!this.people.has(frame.peer)) return
    const existing = this.people.get(frame.peer)
    const colorIndex = existing?.colorIndex ?? colorIndexFor(frame.peer)
    this.people.set(frame.peer, {
      name: existing?.name ?? '',
      colorIndex,
      isHost: existing?.isHost ?? false,
      anchor: frame.anchor,
      head: frame.head,
    })
    this.invalidateSnapshot()
    if (frame.anchor !== null && frame.head !== null) {
      const name = this.people.get(frame.peer)?.name ?? ''
      this.setCaretMeta({ kind: 'set', peer: frame.peer, state: { name, colorIndex, anchor: frame.anchor, head: frame.head } })
    } else {
      this.setCaretMeta({ kind: 'remove', peer: frame.peer })
    }
    this.emitChange()
  }

  private setCaretMeta(update: { kind: 'set'; peer: string; state: RemoteCaretState } | { kind: 'remove'; peer: string }): void {
    if (update.kind === 'set') this.caretTable.set(update.peer, update.state)
    else this.caretTable.delete(update.peer)
    const view = this.view
    if (!view) return
    view.dispatch(view.state.tr.setMeta(COWRITING_CARETS_META, update))
  }

  private maybeBroadcastPresence(view: EditorView): void {
    const ends = selectionEndsOf(view)
    const changed = !this.mySelection || this.mySelection.anchor !== ends.anchor || this.mySelection.head !== ends.head
    if (!changed) return
    this.mySelection = ends
    this.invalidateSnapshot()
    this.emitChange()

    const now = Date.now()
    const elapsed = now - this.lastPresenceSentAt
    if (elapsed >= PRESENCE_THROTTLE_MS) {
      this.lastPresenceSentAt = now
      void this.sendPresence(ends)
      return
    }
    if (this.presenceFlushTimer !== null) return
    this.presenceFlushTimer = setTimeout(() => {
      this.presenceFlushTimer = null
      this.lastPresenceSentAt = Date.now()
      if (this.mySelection) void this.sendPresence(this.mySelection)
    }, PRESENCE_THROTTLE_MS - elapsed)
  }

  private async sendPresence(ends: SelectionEnds): Promise<void> {
    if (!this.myPeerId) return
    await this.transport.send({ t: 'presence', peer: this.myPeerId, anchor: ends.anchor, head: ends.head })
  }

  // ---- local edits: the host's own typing is a client of its own authority ---------

  private buildDispatch(original: DispatchFn): DispatchFn {
    return (tr: Transaction) => {
      original(tr)
      const view = this.view
      if (!view) return
      this.maybeBroadcastPresence(view)
      if (!tr.docChanged) return
      const sendable = sendableSteps(view.state)
      if (!sendable) return
      this.submitLocalSteps(sendable.version, sendable.steps, sendable.clientID)
    }
  }

  private submitLocalSteps(version: number, steps: readonly Step[], clientID: number | string): void {
    const frame: StepsFrame = {
      t: 'steps',
      epoch: this.epoch,
      version,
      clientID: Number(clientID),
      steps: steps.map((step): unknown => step.toJSON()),
    }
    if (this.role === 'host') {
      if (!this.authority) return
      const confirmed = this.authority.receive(frame)
      if (confirmed) {
        this.applyConfirmedToOwnAuthorityView(confirmed.steps, confirmed.clientIDs, confirmed.version, confirmed.epoch)
        void this.transport.send(confirmed)
      }
      return
    }
    void this.transport.send(frame)
  }

  // ---- the public surface ------------------------------------------------------------

  plugins(): Plugin[] {
    if (!this.cachedPlugins) {
      this.cachedPlugins = [
        collab({ version: this.role === 'host' ? 0 : this.joinVersion, clientID: this.clientID }),
        remoteCaretsPlugin(() => this.caretTable),
      ]
    }
    return this.cachedPlugins
  }

  attach(view: EditorView): void {
    const existing = view.props.dispatchTransaction
    const original: DispatchFn = existing ?? ((tr) => view.updateState(view.state.apply(tr)))
    this.originalDispatch = original
    this.view = view

    if (this.role === 'host') {
      this.authority = new CoWritingAuthority(view.state.doc, this.epoch)
      const next = view.state.reconfigure({ plugins: [...view.state.plugins, ...this.plugins()] })
      view.updateState(next)
    }
    view.setProps({ dispatchTransaction: this.buildDispatch(original) })
    void this.sendHello()
  }

  detach(): void {
    const view = this.view
    if (view) {
      const mine = this.cachedPlugins ?? []
      const kept = view.state.plugins.filter((plugin) => !mine.includes(plugin))
      view.updateState(view.state.reconfigure({ plugins: kept }))
      if (this.originalDispatch) view.setProps({ dispatchTransaction: this.originalDispatch })
    }
    this.view = null
    this.originalDispatch = null
  }

  snapshot(): CoWritingSnapshot {
    if (this.cachedSnapshot) return this.cachedSnapshot
    const people: CoWritingPerson[] = []
    if (this.myPeerId) {
      people.push({
        peer: this.myPeerId,
        name: this.name,
        colorIndex: this.colorIndex,
        isHost: this.role === 'host',
        isYou: true,
        anchor: this.mySelection?.anchor ?? null,
        head: this.mySelection?.head ?? null,
      })
    }
    for (const [peer, record] of this.people) {
      if (peer === this.myPeerId) continue
      people.push({
        peer,
        name: record.name,
        colorIndex: record.colorIndex,
        isHost: record.isHost,
        isYou: false,
        anchor: record.anchor,
        head: record.head,
      })
    }
    this.cachedSnapshot = { status: this.status, endReason: this.endReason, people }
    return this.cachedSnapshot
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  private invalidateSnapshot(): void {
    this.cachedSnapshot = null
  }

  private emitChange(): void {
    for (const listener of this.listeners) listener()
  }

  end(): void {
    if (this.status === 'ended') return
    if (this.role === 'host') {
      this.endingByChoice = true
      this.transport.end()
      this.transport.close()
      this.finish('you-ended')
      return
    }
    this.transport.close()
    this.finish('you-left')
  }
}

function refusalMessage(reason: CoWritingEndReason): string {
  switch (reason) {
    case 'full':
      return 'This link is already holding as many people as it can.'
    case 'no-session':
      return 'This link has ended.'
    default:
      return 'This link could not be opened.'
  }
}

export async function hostCoWriting(
  options: CoWritingOptions & { appOrigin: string },
): Promise<CoWritingSession> {
  const sessionId = newSessionId()
  const hostSecret = newHostSecret()
  const keyBytes = newSessionKeyBytes()
  const key = await importSessionKey(keyBytes)
  const link = buildLiveLink(options.appOrigin, sessionId, keyBytes)
  const session = new CoWritingSessionImpl({
    role: 'host',
    relayUrl: options.relayUrl,
    sessionId,
    key,
    name: options.name,
    link,
    hostSecret,
    WebSocketImpl: options.WebSocketImpl,
  })
  await session.waitUntilReady()
  return session
}

export async function joinCoWriting(
  options: CoWritingOptions & { sessionId: string; keyBytes: Uint8Array },
): Promise<{ session: CoWritingSession; seed: GuestSeed }> {
  // `Uint8Array` (no ArrayBuffer type parameter) is the pinned shape of `keyBytes` here;
  // `importSessionKey` wants the narrower `Uint8Array<ArrayBuffer>` `@katib/core/liveSession`
  // itself always produces (`newSessionKeyBytes`/`parseLiveLink`) — the only real callers.
  const key = await importSessionKey(options.keyBytes as Uint8Array<ArrayBuffer>)
  const session = new CoWritingSessionImpl({
    role: 'guest',
    relayUrl: options.relayUrl,
    sessionId: options.sessionId,
    key,
    name: options.name,
    link: null,
    WebSocketImpl: options.WebSocketImpl,
  })
  const seed = await session.waitForSeed()
  return { session, seed }
}
