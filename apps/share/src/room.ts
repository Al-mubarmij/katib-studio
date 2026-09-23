/**
 * One live co-writing session's whole logic (T1-1) — a plain class, no Cloudflare
 * type anywhere in it. `src/index.ts` is the only file that knows this runs inside
 * a Durable Object; everything here talks to three small interfaces instead, so it
 * can be constructed over a real Durable Object OR a fake in a test with the exact
 * same behaviour either way.
 *
 * The hard constraint this shape exists for: Cloudflare's WebSocket Hibernation
 * API can throw this object away and build a fresh one at any point between
 * messages — "in-memory state is reset" (developers.cloudflare.com, read
 * first-hand 2026-09-17). So nothing that matters is ever an instance field here.
 * Who is host, each socket's peer id, and how many people are in the session all
 * come from `RoomSocket.getAttachment()` and the live `RoomStorage` record, read
 * fresh on every call — never cached. `room.test.ts`'s last test proves this
 * directly: it throws the `SessionRoomCore` object away mid-session and builds a
 * new one over the same fake sockets and storage, which is exactly what
 * hibernation does.
 *
 * The wire contract itself (`LIVE_SESSION_LIMITS`, the message types, the
 * parsers) has one home — `@katib/core/liveSession` — and this file is a real
 * `dependencies` consumer of it, the same way `apps/studio` will be later. That
 * subpath export is exactly what it is for: it pulls in this one small module,
 * never the rest of core (bullet 5 of this unit's brief; nothing else in this
 * file imports from `@katib/core`).
 */

import { LIVE_SESSION_LIMITS, parseClientToRelayMessage, type RelayToClientMessage } from '@katib/core/liveSession'

/**
 * One connected socket, from this class's point of view. `send` and `close` may throw once
 * the socket has closed — the platform's do ("Can't call WebSocket send() after close()") —
 * so this class never calls them on a list of sockets except through `deliver` and `shut`.
 */
export interface RoomSocket {
  send(data: string | ArrayBuffer): void
  close(code?: number, reason?: string): void
  /** Whatever `setAttachment` last stored for this socket, or `undefined`. */
  getAttachment(): unknown
  /** Must survive this object being thrown away and rebuilt (ADR: see file header). */
  setAttachment(value: unknown): void
}

/** The session's durable record — everything that must outlive a hibernation cycle. */
export interface RoomStorage {
  get<T>(key: string): Promise<T | undefined>
  put<T>(key: string, value: T): Promise<void>
  deleteAll(): Promise<void>
  setAlarm(scheduledTimeMs: number): Promise<void>
  deleteAlarm(): Promise<void>
}

/** Who is connected right now — always asked fresh, never held onto. */
export interface SocketRegistry {
  sockets(): RoomSocket[]
}

/** What `setAttachment` stores for a socket once it is `open`/`join`-ed successfully. */
interface PeerAttachment {
  peerId: string
  host: boolean
}

function isPeerAttachment(value: unknown): value is PeerAttachment {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as PeerAttachment).peerId === 'string' &&
    typeof (value as PeerAttachment).host === 'boolean'
  )
}

/** The one thing storage remembers about the session itself (never the raw secret). */
interface StoredSession {
  createdAt: number
  /** SHA-256 of the host secret, as plain bytes — never the secret, never a string re-derivable to it. */
  hostSecretHash: number[]
  hostAway: boolean
}

const SESSION_STORAGE_KEY = 'session'

async function hashSecret(secret: string): Promise<number[]> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret))
  return Array.from(new Uint8Array(digest))
}

/** Constant-time so a wrong guess never takes measurably longer to refuse than a right one. */
function hashesMatch(a: readonly number[], b: readonly number[]): boolean {
  if (a.length !== b.length) return false
  let difference = 0
  for (let i = 0; i < a.length; i += 1) difference |= a[i]! ^ b[i]!
  return difference === 0
}

function newPeerId(): string {
  return crypto.randomUUID()
}

export class SessionRoomCore {
  constructor(
    private readonly storage: RoomStorage,
    private readonly registry: SocketRegistry,
  ) {}

  /** Every socket the registry currently knows about — connecting or ready. */
  private allSockets(): RoomSocket[] {
    return this.registry.sockets()
  }

  /** Sockets that completed `open`/`join` — the only ones a binary frame ever reaches. */
  private readySockets(): RoomSocket[] {
    return this.allSockets().filter((socket) => isPeerAttachment(socket.getAttachment()))
  }

  private attachmentOf(socket: RoomSocket): PeerAttachment | undefined {
    const value = socket.getAttachment()
    return isPeerAttachment(value) ? value : undefined
  }

  private send(socket: RoomSocket, message: RelayToClientMessage): void {
    this.deliver(socket, JSON.stringify(message))
  }

  /**
   * Sends to one socket and tolerates one that has already closed. A socket the room closed a
   * moment ago (a refused sixth, a bad first frame) or whose peer left before the platform ran
   * `webSocketClose` still sits in the registry's list, and the platform's `send()` throws on it.
   * One throw inside a loop left everyone after it untold: the live smoke of 2026-09-23 saw
   * "ended" reach nobody after the refused socket. Every fan-out here goes through this.
   */
  private deliver(socket: RoomSocket, data: string | ArrayBuffer): void {
    try {
      socket.send(data)
    } catch {
      // already closed; there is nobody to tell
    }
  }

  /** Closes one socket and tolerates one that has already closed (see `deliver`). */
  private shut(socket: RoomSocket, code: number, reason: string): void {
    try {
      socket.close(code, reason)
    } catch {
      // already closed
    }
  }

  /**
   * Everyone ready except one peer. The peer is named by its id, never by object identity:
   * the Durable Object adapter hands this class a fresh wrapper around each socket on every
   * call, and after hibernation there is no older object to compare with at all, so
   * `socket !== exclude` is always true there and the sender would hear itself. A local
   * `wrangler dev` smoke run caught exactly that; the fakes, with their stable objects, could not.
   */
  private othersThan(peerId: string): RoomSocket[] {
    return this.readySockets().filter((socket) => this.attachmentOf(socket)?.peerId !== peerId)
  }

  private broadcast(message: RelayToClientMessage, exceptPeerId: string): void {
    const text = JSON.stringify(message)
    for (const socket of this.othersThan(exceptPeerId)) this.deliver(socket, text)
  }

  /** A frame arrived — text (a control message) or binary (an already-sealed writing frame). */
  async onMessage(socket: RoomSocket, message: string | ArrayBuffer): Promise<void> {
    if (typeof message !== 'string') {
      this.onBinaryFrame(socket, message)
      return
    }

    const attachment = this.attachmentOf(socket)
    if (!attachment) {
      await this.onFirstMessage(socket, message)
      return
    }

    const parsed = parseClientToRelayMessage(message)
    if (parsed?.t === 'end') {
      await this.onEnd(socket, attachment)
      return
    }
    // A ready socket sending anything else as text is not a message this protocol
    // defines for that state (open/join only ever matter as the FIRST message) —
    // fails closed rather than silently accepted or silently ignored.
    this.send(socket, { t: 'refused', reason: 'bad-frame' })
    socket.close(1002, 'Unexpected message')
  }

  private async onFirstMessage(socket: RoomSocket, text: string): Promise<void> {
    const parsed = parseClientToRelayMessage(text)
    if (!parsed || parsed.t === 'end') {
      this.send(socket, { t: 'refused', reason: 'bad-frame' })
      socket.close(1002, 'Expected an open or join message first')
      return
    }
    if (parsed.t === 'open') await this.onOpen(socket, parsed.hostSecret)
    else await this.onJoin(socket)
  }

  private async onOpen(socket: RoomSocket, hostSecret: string): Promise<void> {
    const existing = await this.storage.get<StoredSession>(SESSION_STORAGE_KEY)
    const hash = await hashSecret(hostSecret)

    if (!existing) {
      const session: StoredSession = { createdAt: Date.now(), hostSecretHash: hash, hostAway: false }
      await this.storage.put(SESSION_STORAGE_KEY, session)
      const peerId = newPeerId()
      socket.setAttachment({ peerId, host: true } satisfies PeerAttachment)
      await this.storage.setAlarm(session.createdAt + LIVE_SESSION_LIMITS.maxSessionMs)
      this.send(socket, { t: 'ready', you: peerId, host: true, people: this.readySockets().length })
      return
    }

    if (!hashesMatch(hash, existing.hostSecretHash)) {
      this.send(socket, { t: 'refused', reason: 'bad-secret' })
      socket.close(1002, 'Wrong host secret')
      return
    }

    // A returning host. Mark this socket host, clear any away flag, and replace a
    // pending host-away alarm with the too-long alarm's own remaining time.
    const peerId = newPeerId()
    socket.setAttachment({ peerId, host: true } satisfies PeerAttachment)
    if (existing.hostAway) await this.storage.put(SESSION_STORAGE_KEY, { ...existing, hostAway: false })
    await this.storage.setAlarm(existing.createdAt + LIVE_SESSION_LIMITS.maxSessionMs)
    this.send(socket, { t: 'ready', you: peerId, host: true, people: this.readySockets().length })
  }

  private async onJoin(socket: RoomSocket): Promise<void> {
    const existing = await this.storage.get<StoredSession>(SESSION_STORAGE_KEY)
    if (!existing) {
      this.send(socket, { t: 'refused', reason: 'no-session' })
      socket.close(1002, 'No session to join yet')
      return
    }
    if (this.readySockets().length >= LIVE_SESSION_LIMITS.maxPeople) {
      this.send(socket, { t: 'refused', reason: 'full' })
      socket.close(1002, 'This session is full')
      return
    }

    const peerId = newPeerId()
    socket.setAttachment({ peerId, host: false } satisfies PeerAttachment)
    this.send(socket, { t: 'ready', you: peerId, host: false, people: this.readySockets().length })
    this.broadcast({ t: 'peer-joined', peer: peerId }, peerId)
  }

  private async onEnd(socket: RoomSocket, attachment: PeerAttachment): Promise<void> {
    if (!attachment.host) {
      this.send(socket, { t: 'refused', reason: 'bad-frame' })
      socket.close(1002, 'Only the host can end the session')
      return
    }
    await this.endSession('host-ended')
  }

  /** A binary frame is opaque here — the relay forwards it and never looks inside it. */
  private onBinaryFrame(socket: RoomSocket, data: ArrayBuffer): void {
    const attachment = this.attachmentOf(socket)
    if (!attachment) return // dropped: this socket never completed open/join

    if (data.byteLength > LIVE_SESSION_LIMITS.maxFrameBytes) {
      socket.close(1009, 'This frame is larger than this session allows')
      return
    }
    for (const other of this.othersThan(attachment.peerId)) this.deliver(other, data)
  }

  /** A socket disconnected (or errored — `src/index.ts` maps both onto this). */
  async onClose(socket: RoomSocket): Promise<void> {
    const attachment = this.attachmentOf(socket)
    if (!attachment) return

    this.broadcast({ t: 'peer-left', peer: attachment.peerId }, attachment.peerId)
    if (attachment.host) {
      const existing = await this.storage.get<StoredSession>(SESSION_STORAGE_KEY)
      if (existing) await this.storage.put(SESSION_STORAGE_KEY, { ...existing, hostAway: true })
      await this.storage.setAlarm(Date.now() + LIVE_SESSION_LIMITS.hostGraceMs)
    }
  }

  async onAlarm(): Promise<void> {
    const existing = await this.storage.get<StoredSession>(SESSION_STORAGE_KEY)
    if (!existing) return // already ended by the time this alarm fired

    const hostPresent = this.readySockets().some((socket) => this.attachmentOf(socket)?.host === true)
    if (existing.hostAway && !hostPresent) {
      await this.endSession('host-away')
      return
    }
    if (Date.now() - existing.createdAt >= LIVE_SESSION_LIMITS.maxSessionMs) {
      await this.endSession('too-long')
      return
    }
    // The alarm fired for a reason that no longer holds (the host returned right
    // as its grace period ended, or a scheduling race) — re-arm for the one
    // deadline still ahead: the session's own age limit.
    await this.storage.setAlarm(existing.createdAt + LIVE_SESSION_LIMITS.maxSessionMs)
  }

  private async endSession(reason: 'host-ended' | 'host-away' | 'too-long'): Promise<void> {
    const text = JSON.stringify({ t: 'ended', reason } satisfies RelayToClientMessage)
    for (const socket of this.allSockets()) {
      this.deliver(socket, text)
      this.shut(socket, 1000, 'Session ended')
    }
    await this.storage.deleteAll()
    await this.storage.deleteAlarm()
  }
}
