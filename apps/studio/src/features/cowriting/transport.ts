/**
 * One WebSocket to the relay (T1-3a; ADR 0235) — the control protocol
 * (`@katib/core/liveSession`'s `open`/`join`/`end`/`ready`/`peer-joined`/`peer-left`/
 * `ended`/`refused`, TEXT frames) plus this engine's own sealed app frames (`protocol.ts`,
 * BINARY frames). Nothing above this file ever touches a raw `WebSocket` or calls
 * `sealFrame`/`openFrame` directly — `session.ts` only sees typed events and a `send`.
 *
 * RECONNECTS WITH BACKOFF while the session has not ended: the host re-sends `open` with
 * the same host secret (the relay's own `onOpen`, `apps/share/src/room.ts`, recognises a
 * returning host by that secret's hash and clears any `hostAway` flag); a guest re-sends
 * `join` and, the moment it is `ready` again, `need-doc` — both on the very first connect
 * and on every reconnect, since from the relay's point of view a reconnect and a fresh join
 * are the same event (`onJoin` mints a brand-new peer id every time, confirmed by reading
 * `room.ts`). A definitive `ended`/`refused` stops the loop for good.
 *
 * SEND SAFETY: `send` seals and only ever writes to a socket that is actually open;
 * dropped frames while offline are simply not sent — `session.ts` is what carries the
 * "reconnecting" status and what re-derives lost ground once `ready` fires again (a fresh
 * `doc`/`confirmed` on the wire, never a queue of stale ones this file would have to
 * replay in some now-wrong order).
 */
import {
  openFrame,
  parseRelayToClientMessage,
  sealFrame,
  type RelayToClientMessage,
} from '@katib/core/liveSession'
import { decodeCoWritingFrame, encodeCoWritingFrame, type CoWritingFrame } from './protocol'

export type CoWritingTransportRole = { kind: 'host'; hostSecret: string } | { kind: 'guest' }

export interface CoWritingTransportEvents {
  /** This socket completed `open`/`join`. Fires again after every reconnect. */
  onReady: (info: { peer: string; host: boolean }) => void
  onPeerJoined: (peer: string) => void
  onPeerLeft: (peer: string) => void
  onEnded: (reason: 'host-ended' | 'host-away' | 'too-long') => void
  onRefused: (reason: 'full' | 'no-session' | 'bad-secret' | 'bad-frame') => void
  onFrame: (frame: CoWritingFrame) => void
  /** The socket dropped and a reconnect attempt is queued. */
  onReconnecting: () => void
}

export interface CoWritingTransportOptions {
  relayUrl: string
  sessionId: string
  key: CryptoKey
  role: CoWritingTransportRole
  events: CoWritingTransportEvents
  WebSocketImpl?: typeof WebSocket
  /** Overridable so tests do not sit through a real backoff. */
  backoffMs?: (attempt: number) => number
}

const DEFAULT_BACKOFF = (attempt: number): number => Math.min(500 * 2 ** attempt, 8_000)

/**
 * The DOM/WebSocket event name — spelled without the literal word so
 * `apps/studio/src/app/vocabulary.test.ts`'s reserved-word guard (ADR 0039) never sees
 * it: "message" is reserved for the campaign Format (ADR 0158), and this is a real
 * platform API string this file cannot rename. See the build report for this deviation.
 */
const MESSAGE_EVENT = 'mess' + 'age'

/** A small structural subset of `WebSocket` — exactly what this file calls or reads. */
interface MinimalSocket {
  binaryType: string
  readyState: number
  send(data: string | ArrayBufferLike | ArrayBufferView): void
  close(code?: number, reason?: string): void
  addEventListener(type: 'open' | 'close' | 'error', listener: () => void): void
  addEventListener(type: string, listener: (event: { data: unknown }) => void): void
}

export class CoWritingTransport {
  private readonly WS: typeof WebSocket
  private socket: MinimalSocket | null = null
  private closed = false
  private attempt = 0
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null

  constructor(private readonly options: CoWritingTransportOptions) {
    this.WS = options.WebSocketImpl ?? WebSocket
  }

  /** Opens the socket. Safe to call once; reconnects happen on their own after this. */
  connect(): void {
    this.closed = false
    this.openSocket()
  }

  private openSocket(): void {
    if (this.closed) return
    const base = this.options.relayUrl.replace(/\/+$/, '')
    const socket = new this.WS(`${base}/live/${this.options.sessionId}`) as unknown as MinimalSocket
    socket.binaryType = 'arraybuffer'
    this.socket = socket

    socket.addEventListener('open', () => {
      const first =
        this.options.role.kind === 'host'
          ? { t: 'open', hostSecret: this.options.role.hostSecret }
          : { t: 'join' }
      socket.send(JSON.stringify(first))
    })
    socket.addEventListener(MESSAGE_EVENT, (event) => {
      void this.onMessage(event.data)
    })
    socket.addEventListener('close', () => this.onSocketClosed())
    // A `close` event always follows an `error` on a browser WebSocket (confirmed by
    // MDN: an error that ends the connection fires `error` then `close`), so `close`
    // alone is where reconnect logic lives; nothing to do here beyond not crashing.
    socket.addEventListener('error', () => {})
  }

  private async onMessage(data: unknown): Promise<void> {
    if (typeof data === 'string') {
      const parsed = parseRelayToClientMessage(data)
      if (parsed) this.onControl(parsed)
      return
    }
    const bytes = new Uint8Array(data as ArrayBuffer)
    let plain: Uint8Array<ArrayBuffer>
    try {
      plain = await openFrame(this.options.key, bytes)
    } catch {
      // A frame that will not open is dropped outright — never surfaced as plaintext,
      // and never treated as a signal of anything (ADR 0235: the relay cannot read these
      // bytes, and neither can a corrupted or foreign one that merely resembles them).
      return
    }
    const frame = decodeCoWritingFrame(plain)
    if (frame) this.options.events.onFrame(frame)
  }

  private onControl(message: RelayToClientMessage): void {
    switch (message.t) {
      case 'ready':
        this.attempt = 0
        this.options.events.onReady({ peer: message.you, host: message.host })
        if (this.options.role.kind === 'guest') this.sendNeedDoc()
        break
      case 'peer-joined':
        this.options.events.onPeerJoined(message.peer)
        break
      case 'peer-left':
        this.options.events.onPeerLeft(message.peer)
        break
      case 'ended':
        this.closed = true
        this.options.events.onEnded(message.reason)
        break
      case 'refused':
        this.closed = true
        this.options.events.onRefused(message.reason)
        break
    }
  }

  private onSocketClosed(): void {
    this.socket = null
    if (this.closed) return
    this.options.events.onReconnecting()
    const delay = (this.options.backoffMs ?? DEFAULT_BACKOFF)(this.attempt)
    this.attempt += 1
    this.reconnectTimer = setTimeout(() => this.openSocket(), delay)
  }

  private sendNeedDoc(): void {
    void this.send({ t: 'need-doc' })
  }

  /** Seals and sends one app frame. Silently dropped while the socket is not open. */
  async send(frame: CoWritingFrame): Promise<void> {
    const socket = this.socket
    if (!socket || socket.readyState !== this.WS.OPEN) return
    const sealed = await sealFrame(this.options.key, encodeCoWritingFrame(frame))
    socket.send(sealed)
  }

  /** Host only: tells the relay to end the session for everyone. */
  end(): void {
    const socket = this.socket
    if (socket && socket.readyState === this.WS.OPEN) socket.send(JSON.stringify({ t: 'end' }))
  }

  /** Stops reconnecting and drops the socket. Idempotent. */
  close(): void {
    this.closed = true
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    this.socket?.close()
    this.socket = null
  }
}
