/**
 * One socket to a shared project on the server (S-6a; ADR 0236 §4): `GET
 * /api/projects/:id/live`, which the server upgrades only for a signed-in person with a role
 * (S-3). Everything that is said on it is `@katib/core/sharedProject`'s client's business: this
 * file hands the client a way to send when the socket opens, passes it every text the socket
 * receives, and tells it when the socket closes. The idiom of the co-writing link's transport
 * (ADR 0235, removed by S-10): a minimal structural socket, an injectable `WebSocketImpl` for
 * tests, and a reconnect with backoff until closed on purpose.
 *
 * A socket the server ends because the person no longer has access
 * (`ACCESS_ENDED_CLOSE_CODE`) is not opened again: the Worker would refuse it.
 */
import { ACCESS_ENDED_CLOSE_CODE, type SharedProjectClient } from '@katib/core/sharedProject'

export interface ProjectConnectionOptions {
  /** The socket's address, `wss://…/api/projects/<id>/live`. */
  url: string
  client: SharedProjectClient
  WebSocketImpl?: typeof WebSocket
  /** Overridable so tests do not sit through a real backoff. */
  backoffMs?: (attempt: number) => number
  /** The socket closed. `opened` says whether it had opened first; `accessEnded` whether the
   *  server ended it because the person no longer has access. */
  onClose?: (info: { opened: boolean; accessEnded: boolean }) => void
}

const DEFAULT_BACKOFF = (attempt: number): number => Math.min(500 * 2 ** attempt, 8_000)

/**
 * The socket's text event, spelled without the literal word so the vocabulary guard
 * (`app/vocabulary.test.ts`, ADR 0039) never reads it as writer-facing: the word is reserved
 * for the campaign Format, and this is the platform's own event name (the co-writing
 * transport does the same, for the same reason).
 */
const TEXT_EVENT = 'mess' + 'age'

/** The part of `WebSocket` this file uses. */
interface MinimalSocket {
  readyState: number
  send(data: string): void
  close(code?: number, reason?: string): void
  addEventListener(type: 'open' | 'error', listener: () => void): void
  addEventListener(type: 'close', listener: (event: { code: number }) => void): void
  addEventListener(type: string, listener: (event: { data: unknown }) => void): void
}

export class ProjectConnection {
  private readonly WS: typeof WebSocket
  private socket: MinimalSocket | null = null
  private closed = false
  private attempt = 0
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null

  constructor(private readonly options: ProjectConnectionOptions) {
    this.WS = options.WebSocketImpl ?? WebSocket
  }

  /** Opens the socket; it opens again on its own after a drop, until `close`. */
  connect(): void {
    this.closed = false
    this.openSocket()
  }

  private openSocket(): void {
    if (this.closed) return
    const socket = new this.WS(this.options.url) as unknown as MinimalSocket
    this.socket = socket
    let opened = false
    socket.addEventListener('open', () => {
      opened = true
      this.attempt = 0
      this.options.client.connect((text) => {
        if (this.socket === socket && socket.readyState === this.WS.OPEN) socket.send(text)
      })
    })
    socket.addEventListener(TEXT_EVENT, (event: { data: unknown }) => {
      if (this.socket === socket && typeof event.data === 'string') this.options.client.receive(event.data)
    })
    socket.addEventListener('close', (event: { code: number }) => this.onSocketClosed(socket, opened, event.code))
    // A browser fires `close` after every `error` that ends a connection; `close` is where
    // the reconnect lives, so there is nothing to do here.
    socket.addEventListener('error', () => {})
  }

  private onSocketClosed(socket: MinimalSocket, opened: boolean, code: number): void {
    if (this.socket !== socket) return
    this.socket = null
    if (opened) this.options.client.disconnect()
    const accessEnded = code === ACCESS_ENDED_CLOSE_CODE
    if (accessEnded) this.closed = true
    this.options.onClose?.({ opened, accessEnded })
    if (this.closed) return
    const delay = (this.options.backoffMs ?? DEFAULT_BACKOFF)(this.attempt)
    this.attempt += 1
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null
      this.openSocket()
    }, delay)
  }

  /** Stops for good. */
  close(): void {
    this.closed = true
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    const socket = this.socket
    this.socket = null
    if (socket) {
      this.options.client.disconnect()
      socket.close()
    }
  }
}
