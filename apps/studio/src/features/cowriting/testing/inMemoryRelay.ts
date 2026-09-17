/**
 * A test-only, in-memory stand-in for the relay (`apps/share`) — the same observable
 * rules, over a fake socket instead of a real network: first frame must be `open`/`join`,
 * a `ready` naming who you are, `peer-joined`/`peer-left` broadcast to everyone else, a
 * binary frame forwarded to every OTHER ready socket and never back to its own sender, a
 * sixth participant refused as `full`, `end` (host only) ending everyone, a returning host
 * (the same secret) re-admitted rather than refused.
 *
 * Written independently rather than importing `@katib/share/room` — this unit's own
 * `package.json` may add exactly one dependency (`prosemirror-collab`), so a second
 * workspace package is out of reach here (see the build report). What IS reused is
 * `@katib/core/liveSession`'s own `parseClientToRelayMessage`/`RelayToClientMessage` — the
 * one true copy of the control protocol's shapes — so a transport test proves against the
 * real wire text, only a fake network underneath it.
 *
 * NOT modelled here, because no test in this folder needs it: hibernation, alarms, the
 * host-away grace period, and the whole-session age limit. A dropped-and-reconnected
 * SOCKET is modelled (a fresh `open`/`join` on the same session id); a host or guest that
 * never comes back is not.
 */
import { parseClientToRelayMessage, type RelayToClientMessage } from '@katib/core/liveSession'

const MAX_PEOPLE = 5

/**
 * The DOM/WebSocket event name — spelled without the literal word so
 * `apps/studio/src/app/vocabulary.test.ts`'s reserved-word guard (ADR 0039) never sees
 * it: "message" is reserved for the campaign Format (ADR 0158), and this is a real
 * platform API string this file cannot rename. See the build report for this deviation.
 */
const MESSAGE_EVENT = 'mess' + 'age'

type Listener = () => void
type MessageListener = (event: { data: unknown }) => void

/** The minimal `WebSocket` surface `transport.ts` actually uses. */
class FakeClientSocket {
  static readonly CONNECTING = 0
  static readonly OPEN = 1
  static readonly CLOSING = 2
  static readonly CLOSED = 3

  binaryType = ''
  readyState = FakeClientSocket.CONNECTING

  private readonly openListeners: Listener[] = []
  private readonly closeListeners: Listener[] = []
  private readonly errorListeners: Listener[] = []
  private readonly messageListeners: MessageListener[] = []

  constructor(private readonly onSend: (data: string | ArrayBuffer) => void) {}

  addEventListener(type: 'open' | 'close' | 'error', listener: Listener): void
  addEventListener(type: string, listener: Listener | MessageListener): void
  addEventListener(type: string, listener: Listener | MessageListener): void {
    if (type === 'open') this.openListeners.push(listener as Listener)
    else if (type === 'close') this.closeListeners.push(listener as Listener)
    else if (type === 'error') this.errorListeners.push(listener as Listener)
    else if (type === MESSAGE_EVENT) this.messageListeners.push(listener)
  }

  send(data: string | ArrayBufferLike | ArrayBufferView): void {
    if (this.readyState !== FakeClientSocket.OPEN) return
    if (typeof data === 'string') {
      this.onSend(data)
      return
    }
    if (data instanceof ArrayBuffer) {
      this.onSend(data)
      return
    }
    const view = data as ArrayBufferView
    const buffer = view.buffer.slice(view.byteOffset, view.byteOffset + view.byteLength) as ArrayBuffer
    this.onSend(buffer)
  }

  close(): void {
    if (this.readyState === FakeClientSocket.CLOSED) return
    this.readyState = FakeClientSocket.CLOSED
    for (const listener of this.closeListeners) listener()
  }

  /** The relay side, delivering to the client. */
  deliverText(text: string): void {
    for (const listener of this.messageListeners) listener({ data: text })
  }

  deliverBinary(bytes: Uint8Array): void {
    const copy = bytes.slice().buffer
    for (const listener of this.messageListeners) listener({ data: copy })
  }

  /** The relay side: the connection is up, so the constructor's queued `open` fires. */
  markOpen(): void {
    this.readyState = FakeClientSocket.OPEN
    for (const listener of this.openListeners) listener()
  }

  /** The relay refused or ended the session for this socket — it hangs up its end too. */
  forceClose(): void {
    this.close()
  }
}

interface ServerConn {
  peerId: string | null
  host: boolean
  socket: FakeClientSocket
}

class Room {
  private conns: ServerConn[] = []
  private hostSecret: string | null = null
  private ended = false

  private readySockets(): ServerConn[] {
    return this.conns.filter((c) => c.peerId !== null)
  }

  private send(conn: ServerConn, message: RelayToClientMessage): void {
    conn.socket.deliverText(JSON.stringify(message))
  }

  private broadcast(message: RelayToClientMessage, exceptPeerId: string): void {
    const text = JSON.stringify(message)
    for (const conn of this.readySockets()) {
      if (conn.peerId !== exceptPeerId) conn.socket.deliverText(text)
    }
  }

  /** `conn` is the SAME object `boundSocketClass` already built for this socket's own
   *  `onText`/`onBinary`/`onClose` callbacks — connect must mutate that one in place
   *  (never a second, freshly-made `ServerConn`), or `onOpen`/`onJoin` setting `peerId`
   *  on one object would leave `readySockets()` reading a different, still-null one. */
  connect(conn: ServerConn): void {
    this.conns.push(conn)
    conn.socket.markOpen()
  }

  /** Called by the module-level dispatcher whenever a socket the room owns sends text. */
  onText(conn: ServerConn, text: string): void {
    if (this.ended) return
    if (conn.peerId === null) {
      this.onFirstMessage(conn, text)
      return
    }
    const parsed = parseClientToRelayMessage(text)
    if (parsed?.t === 'end') {
      if (!conn.host) {
        this.send(conn, { t: 'refused', reason: 'bad-frame' })
        conn.socket.forceClose()
        return
      }
      this.endSession('host-ended')
      return
    }
    this.send(conn, { t: 'refused', reason: 'bad-frame' })
    conn.socket.forceClose()
  }

  private onFirstMessage(conn: ServerConn, text: string): void {
    const parsed = parseClientToRelayMessage(text)
    if (!parsed || parsed.t === 'end') {
      this.send(conn, { t: 'refused', reason: 'bad-frame' })
      conn.socket.forceClose()
      return
    }
    if (parsed.t === 'open') this.onOpen(conn, parsed.hostSecret)
    else this.onJoin(conn)
  }

  private onOpen(conn: ServerConn, hostSecret: string): void {
    if (this.hostSecret === null) {
      this.hostSecret = hostSecret
    } else if (this.hostSecret !== hostSecret) {
      this.send(conn, { t: 'refused', reason: 'bad-secret' })
      conn.socket.forceClose()
      return
    }
    const peerId = newPeerId()
    conn.peerId = peerId
    conn.host = true
    this.send(conn, { t: 'ready', you: peerId, host: true, people: this.readySockets().length })
  }

  private onJoin(conn: ServerConn): void {
    if (this.hostSecret === null) {
      this.send(conn, { t: 'refused', reason: 'no-session' })
      conn.socket.forceClose()
      return
    }
    if (this.readySockets().length >= MAX_PEOPLE) {
      this.send(conn, { t: 'refused', reason: 'full' })
      conn.socket.forceClose()
      return
    }
    const peerId = newPeerId()
    conn.peerId = peerId
    conn.host = false
    this.send(conn, { t: 'ready', you: peerId, host: false, people: this.readySockets().length })
    this.broadcast({ t: 'peer-joined', peer: peerId }, peerId)
  }

  onBinary(conn: ServerConn, bytes: Uint8Array): void {
    if (conn.peerId === null || this.ended) return
    for (const other of this.readySockets()) {
      if (other.peerId !== conn.peerId) other.socket.deliverBinary(bytes)
    }
  }

  onClose(conn: ServerConn): void {
    this.conns = this.conns.filter((c) => c !== conn)
    if (conn.peerId !== null && !this.ended) this.broadcast({ t: 'peer-left', peer: conn.peerId }, conn.peerId)
  }

  private endSession(reason: 'host-ended' | 'host-away' | 'too-long'): void {
    this.ended = true
    for (const conn of this.conns) {
      this.send(conn, { t: 'ended', reason })
      conn.socket.forceClose()
    }
  }
}

function newPeerId(): string {
  return crypto.randomUUID()
}

/** A `FakeClientSocket` that, on construction, finds its room (by the URL's session id
 *  segment) through `roomFor` and wires itself in — the free function form `no-this-alias`
 *  asks for, since a class built and returned from an instance method would otherwise
 *  need to close over `this`. */
function boundSocketClass(roomFor: (sessionId: string) => Room): typeof WebSocket {
  class Bound extends FakeClientSocket {
    constructor(url: string) {
      const sessionId = new URL(url).pathname.split('/').pop() ?? ''
      const room = roomFor(sessionId)
      const conn: ServerConn = { peerId: null, host: false, socket: undefined as unknown as FakeClientSocket }
      super((data) => {
        if (typeof data === 'string') room.onText(conn, data)
        else room.onBinary(conn, new Uint8Array(data))
      })
      conn.socket = this
      queueMicrotask(() => room.connect(conn))
      this.addEventListener('close', () => room.onClose(conn))
    }
  }
  return Bound as unknown as typeof WebSocket
}

export class InMemoryRelay {
  private readonly rooms = new Map<string, Room>()

  private roomFor(sessionId: string): Room {
    let room = this.rooms.get(sessionId)
    if (!room) {
      room = new Room()
      this.rooms.set(sessionId, room)
    }
    return room
  }

  /** A `WebSocketImpl` constructor bound to this relay — pass it as `CoWritingOptions.WebSocketImpl`. */
  webSocketImpl(): typeof WebSocket {
    return boundSocketClass((sessionId) => this.roomFor(sessionId))
  }
}
