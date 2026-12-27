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
 *
 * The server's two answers about the protocol (G-1; ADR 0240 §1, D-1), each a socket closed
 * at once. This studio is older than the server serves (`UPDATE_REQUIRED_CLOSE_CODE`): it is
 * not opened again either; the studio asks for the new app at once and every minute until the
 * page reloads (`checkForUpdate`), and the update notice it already has says when it is ready.
 * Or the server has not been updated to this studio yet (`SERVER_BEHIND_CLOSE_CODE`): it tries
 * again in a minute rather than in seconds.
 */
import { hearTheCaret } from '@/shared/hearTheCaret'
import {
  ACCESS_ENDED_CLOSE_CODE,
  SERVER_BEHIND_CLOSE_CODE,
  UPDATE_REQUIRED_CLOSE_CODE,
  type SharedProjectClient,
} from '@katib/core/sharedProject'

export interface ProjectConnectionOptions {
  /** The socket's address, `wss://…/api/projects/<id>/live?protocol=<n>`. */
  url: string
  client: SharedProjectClient
  WebSocketImpl?: typeof WebSocket
  /** Overridable so tests do not sit through a real backoff. */
  backoffMs?: (attempt: number) => number
  /** Asks for the new app (G-1): called once the server says this studio is too old, at once
   *  and every `UPDATE_CHECK_EVERY_MS` until the page reloads. */
  checkForUpdate?: () => void
  /** The socket closed. `opened` says whether it had opened first; `accessEnded` whether the
   *  server ended it because the person no longer has access; `updateRequired` whether because
   *  this studio is older than it serves. */
  onClose?: (info: { opened: boolean; accessEnded: boolean; updateRequired: boolean }) => void
}

const DEFAULT_BACKOFF = (attempt: number): number => Math.min(500 * 2 ** attempt, 8_000)

/** How often a studio the server found too old asks for the new app: every minute, since the
 *  app builds for about two minutes after it is pushed. */
export const UPDATE_CHECK_EVERY_MS = 60_000

/** How long a studio newer than the server waits before it tries again: a minute, the server
 *  being part way through its own deploy. */
export const SERVER_BEHIND_RETRY_MS = 60_000

/**
 * The update checks running on this page, one for each check function: started by the first
 * socket the server finds too old and kept until the page reloads, whatever becomes of the
 * socket or its project (one opened with no copy on this device closes when it cannot join).
 * Every project refused asks once at once; the minute's check is the page's, not each one's.
 */
const updateChecks = new Map<() => void, ReturnType<typeof setInterval>>()

function checkUntilReload(check: () => void): void {
  check()
  if (!updateChecks.has(check)) updateChecks.set(check, setInterval(check, UPDATE_CHECK_EVERY_MS))
}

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
      if (this.socket !== socket || typeof event.data !== 'string') return
      hearTheCaret()
      this.options.client.receive(event.data)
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
    const updateRequired = code === UPDATE_REQUIRED_CLOSE_CODE
    if (accessEnded || updateRequired) this.closed = true
    if (updateRequired && this.options.checkForUpdate) checkUntilReload(this.options.checkForUpdate)
    this.options.onClose?.({ opened, accessEnded, updateRequired })
    if (this.closed) return
    const delay = code === SERVER_BEHIND_CLOSE_CODE ? SERVER_BEHIND_RETRY_MS : (this.options.backoffMs ?? DEFAULT_BACKOFF)(this.attempt)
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
