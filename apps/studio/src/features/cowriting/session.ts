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
/** Five, not an arbitrary round number: the relay caps a session at five people (ADR 0235
 *  §2), and T1-4's carets/swatch CSS maps `data-color-index` onto exactly five existing
 *  highlight tokens (`carets.ts`, `cowriting.css`) — every index this ever produces must
 *  land on a real colour. */
const COLOR_COUNT = 5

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
  /** Peers `peer-left` removed; a late `hello` from one of these is ignored (see `applyHello`). */
  private readonly departed = new Set<string>()
  /** The writer's table of colours, peer id to index. The writer fills it; guests copy it. */
  private colorTable = new Map<string, number>()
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
  /** The last selection actually sent, with the version it was true of. */
  private lastPresenceSent: { version: number; anchor: number | null; head: number | null } | null = null
  /** One held presence frame per person, waiting for this side to reach its version. */
  private readonly pendingPresence = new Map<string, PresenceFrame>()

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
    if (this.role === 'host') {
      // The writer is always the first colour; a returning writer keeps the table it had.
      for (const [peer, index] of [...this.colorTable]) if (index === 0 && peer !== info.peer) this.colorTable.delete(peer)
      this.colorTable.set(info.peer, 0)
      this.colorIndex = 0
    }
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
    if (this.role === 'host') this.allocateColor(peer)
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
    this.departed.add(peer)
    this.pendingPresence.delete(peer)
    if (this.role === 'host') {
      this.colorTable.delete(peer)
      void this.sendHello()
    }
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
      ...(this.role === 'host' ? { colors: Object.fromEntries(this.colorTable) } : {}),
    }
    await this.transport.send(frame)
  }

  /** Writer only: the lowest colour nobody here holds. With five colours and five people at most, one is always free. */
  private allocateColor(peer: string): void {
    if (this.colorTable.has(peer)) return
    const taken = new Set(this.colorTable.values())
    let index = 0
    while (taken.has(index) && index < COLOR_COUNT - 1) index += 1
    this.colorTable.set(peer, index)
    const existing = this.people.get(peer)
    if (existing) this.people.set(peer, { ...existing, colorIndex: index })
  }

  /** Guests: copy the writer's table onto everyone already known, this side included. */
  private adoptColors(colors: Readonly<Record<string, number>>): void {
    this.colorTable = new Map(Object.entries(colors))
    if (this.myPeerId) {
      const mine = this.colorTable.get(this.myPeerId)
      if (mine !== undefined) this.colorIndex = mine
    }
    for (const [peer, person] of [...this.people]) {
      const index = this.colorTable.get(peer)
      if (index === undefined || index === person.colorIndex) continue
      this.people.set(peer, { ...person, colorIndex: index })
      const caret = this.caretTable.get(peer)
      if (caret) this.setCaretMeta({ kind: 'set', peer, state: { ...caret, colorIndex: index } })
    }
    this.invalidateSnapshot()
  }

  private applyHello(frame: HelloFrame): void {
    if (frame.isHost && frame.colors && this.role === 'guest') this.adoptColors(frame.colors)
    // `hello` is a sealed app frame — sent, then encrypted, then relayed, then opened,
    // each its own real async step — while `peer-left` is a plain control message the
    // relay delivers and this class applies the instant it arrives. A peer that joins
    // and leaves quickly can have its OWN `hello` finish that whole round trip only
    // AFTER its `peer-left` was already processed and `this.people` already forgot it
    // (`hostAndGuestTogether.test.tsx` hit this for real, not in theory). Only
    // `peer-joined`/`peer-left` may create or remove an entry; `hello` may enrich one
    // that is still there and never resurrect one that is not.
    // But a NEWCOMER is never sent `peer-joined` for the people already there (the relay
    // tells the others about the newcomer, never the reverse), so for a newcomer a `hello`
    // is the first and only word of who was here before it. The rule is therefore: a
    // `hello` may introduce a peer this side has never seen, and may never bring back one
    // that `peer-left` removed. A walk through the real relay found a guest's list of
    // people holding only the guest.
    if (!this.people.has(frame.peer) && this.departed.has(frame.peer)) return
    const existing = this.people.get(frame.peer)
    this.people.set(frame.peer, {
      name: frame.name,
      colorIndex: this.colorTable.get(frame.peer) ?? frame.colorIndex,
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
    this.pendingPresence.set(frame.peer, frame)
    this.resolvePresence(frame.peer)
  }

  /**
   * Shows a held presence frame once this side stands at the version it belongs to.
   * Ahead of us: keep holding (called again after every transaction). Behind us: drop it;
   * its sender re-sends whenever its own confirmed version moves, so a newer frame always
   * follows. At our version: its positions are true of the confirmed page, so carry them
   * across this side's OWN unconfirmed typing and show them.
   */
  private resolvePresence(peer: string): void {
    const frame = this.pendingPresence.get(peer)
    if (!frame) return
    if (!this.people.has(peer)) {
      this.pendingPresence.delete(peer)
      return
    }
    const view = this.view
    let anchor = frame.anchor
    let head = frame.head
    if (anchor !== null && head !== null) {
      if (!view) return
      const mine = getVersion(view.state)
      if (frame.version > mine) return
      this.pendingPresence.delete(peer)
      if (frame.version < mine) return
      const unconfirmed = sendableSteps(view.state)
      if (unconfirmed) {
        for (const step of unconfirmed.steps) {
          const map = step.getMap()
          anchor = map.map(anchor)
          head = map.map(head)
        }
      }
      const size = view.state.doc.content.size
      anchor = Math.max(0, Math.min(anchor, size))
      head = Math.max(0, Math.min(head, size))
    } else {
      this.pendingPresence.delete(peer)
    }

    const existing = this.people.get(peer)
    const colorIndex = existing?.colorIndex ?? colorIndexFor(peer)
    this.people.set(peer, {
      name: existing?.name ?? '',
      colorIndex,
      isHost: existing?.isHost ?? false,
      anchor,
      head,
    })
    this.invalidateSnapshot()
    if (anchor !== null && head !== null) {
      const name = this.people.get(peer)?.name ?? ''
      this.setCaretMeta({ kind: 'set', peer, state: { name, colorIndex, anchor, head } })
    } else {
      this.setCaretMeta({ kind: 'remove', peer })
    }
    this.emitChange()
  }

  private resolveHeldPresence(): void {
    for (const peer of [...this.pendingPresence.keys()]) this.resolvePresence(peer)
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
    const moved = !this.mySelection || this.mySelection.anchor !== ends.anchor || this.mySelection.head !== ends.head
    if (moved) {
      this.mySelection = ends
      this.invalidateSnapshot()
      this.emitChange()
    }
    this.flushPresence(view)
  }

  /**
   * Sends this side's selection, but only while it has no unconfirmed typing: a position
   * is only true of a page the others can reach, and they reach the CONFIRMED one. While
   * typing is in flight nothing is sent; the confirmation's own transaction comes back
   * through here and sends the settled selection with its version.
   */
  private flushPresence(view: EditorView): void {
    const ends = this.mySelection
    if (!ends) return
    if (sendableSteps(view.state)) return
    const version = getVersion(view.state)
    const last = this.lastPresenceSent
    if (last && last.version === version && last.anchor === ends.anchor && last.head === ends.head) return

    const now = Date.now()
    const elapsed = now - this.lastPresenceSentAt
    if (elapsed >= PRESENCE_THROTTLE_MS) {
      this.lastPresenceSentAt = now
      this.lastPresenceSent = { version, anchor: ends.anchor, head: ends.head }
      void this.sendPresence(ends, version)
      return
    }
    if (this.presenceFlushTimer !== null) return
    this.presenceFlushTimer = setTimeout(() => {
      this.presenceFlushTimer = null
      const current = this.view
      if (current) this.flushPresence(current)
    }, PRESENCE_THROTTLE_MS - elapsed)
  }

  private async sendPresence(ends: SelectionEnds, version: number): Promise<void> {
    if (!this.myPeerId) return
    await this.transport.send({ t: 'presence', peer: this.myPeerId, version, anchor: ends.anchor, head: ends.head })
  }

  // ---- local edits: the host's own typing is a client of its own authority ---------

  private buildDispatch(original: DispatchFn): DispatchFn {
    return (tr: Transaction) => {
      original(tr)
      const view = this.view
      if (!view) return
      this.maybeBroadcastPresence(view)
      this.resolveHeldPresence()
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
