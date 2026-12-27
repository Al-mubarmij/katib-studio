/**
 * One socket to a shared project (S-6a) and how it reads the server's close codes (G-1; ADR 0240
 * §1, D-1): a studio too old for the server (4426) stops reconnecting and asks for the new app
 * at once and every minute until the page reloads; a studio newer than the server (4503) tries
 * again in a minute; access ended (4403) stops, as before; any other close reconnects on the
 * short backoff. The socket is a fake that a test opens and closes with a code, over a real
 * `SharedProjectClient`, on fake timers.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ACCESS_ENDED_CLOSE_CODE,
  SERVER_BEHIND_CLOSE_CODE,
  SHARED_PROJECT_PROTOCOL,
  SharedProjectClient,
  UPDATE_REQUIRED_CLOSE_CODE,
} from '@katib/core/sharedProject'
import { ProjectConnection, SERVER_BEHIND_RETRY_MS, UPDATE_CHECK_EVERY_MS } from './projectConnection'

type Listener = (event: { code?: number; data?: unknown }) => void

/** Every socket the connection opened, oldest first. */
let sockets: FakeSocket[] = []

class FakeSocket {
  static readonly CONNECTING = 0
  static readonly OPEN = 1
  static readonly CLOSING = 2
  static readonly CLOSED = 3
  readyState = FakeSocket.CONNECTING
  readonly sent: string[] = []
  private readonly listeners = new Map<string, Listener[]>()

  constructor(readonly url: string) {
    sockets.push(this)
  }

  addEventListener(type: string, listener: Listener): void {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener])
  }

  send(text: string): void {
    this.sent.push(text)
  }

  close(): void {
    this.readyState = FakeSocket.CLOSED
  }

  /** The server lets it in. */
  open(): void {
    this.readyState = FakeSocket.OPEN
    for (const listener of this.listeners.get('open') ?? []) listener({})
  }

  /** The server says something. */
  say(data: string): void {
    for (const listener of this.listeners.get('message') ?? []) listener({ data })
  }

  /** The server closes it with `code`. */
  closeWith(code: number): void {
    this.readyState = FakeSocket.CLOSED
    for (const listener of this.listeners.get('close') ?? []) listener({ code })
  }
}

const ADDRESS = `wss://share.test/api/projects/p1/live?protocol=${SHARED_PROJECT_PROTOCOL}`

function connection() {
  const checkForUpdate = vi.fn()
  const onClose = vi.fn()
  const client = new SharedProjectClient({ clientId: 'u1:a' })
  const opened = new ProjectConnection({
    url: ADDRESS,
    client,
    WebSocketImpl: FakeSocket as unknown as typeof WebSocket,
    backoffMs: () => 500,
    checkForUpdate,
    onClose,
  })
  opened.connect()
  return { opened, client, checkForUpdate, onClose }
}

beforeEach(() => {
  vi.useFakeTimers()
  sockets = []
})

afterEach(() => {
  vi.clearAllTimers()
  vi.useRealTimers()
})

describe('ProjectConnection — the server says this studio is too old (4426)', () => {
  it('stops reconnecting, says so, and asks for the new app at once and every minute after', () => {
    const { client, checkForUpdate, onClose } = connection()
    expect(sockets.map((socket) => socket.url)).toEqual([ADDRESS])
    // The Worker opens the socket and closes it at once.
    sockets[0]!.open()
    expect(client.status()).toBe('joining')
    sockets[0]!.closeWith(UPDATE_REQUIRED_CLOSE_CODE)
    expect(client.status()).toBe('offline')
    expect(onClose).toHaveBeenCalledWith({ opened: true, accessEnded: false, updateRequired: true })
    expect(checkForUpdate).toHaveBeenCalledTimes(1)

    vi.advanceTimersByTime(UPDATE_CHECK_EVERY_MS - 1)
    expect(checkForUpdate).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(1)
    expect(checkForUpdate).toHaveBeenCalledTimes(2)
    vi.advanceTimersByTime(UPDATE_CHECK_EVERY_MS)
    expect(checkForUpdate).toHaveBeenCalledTimes(3)
    // It never opened again.
    expect(sockets).toHaveLength(1)
  })

  it('keeps asking once the project is closed, until the page reloads', () => {
    const { opened, checkForUpdate } = connection()
    sockets[0]!.open()
    sockets[0]!.closeWith(UPDATE_REQUIRED_CLOSE_CODE)
    opened.close()
    vi.advanceTimersByTime(UPDATE_CHECK_EVERY_MS)
    expect(checkForUpdate).toHaveBeenCalledTimes(2)
    expect(sockets).toHaveLength(1)
  })
})

describe('ProjectConnection — the server is behind this studio (4503)', () => {
  it('tries again in a minute, not on the short backoff, and on the short one after a plain drop', () => {
    const { checkForUpdate, onClose } = connection()
    sockets[0]!.open()
    sockets[0]!.closeWith(SERVER_BEHIND_CLOSE_CODE)
    expect(onClose).toHaveBeenCalledWith({ opened: true, accessEnded: false, updateRequired: false })
    vi.advanceTimersByTime(SERVER_BEHIND_RETRY_MS - 1)
    expect(sockets).toHaveLength(1)
    vi.advanceTimersByTime(1)
    expect(sockets).toHaveLength(2)
    // The server was not updated yet: again a minute.
    sockets[1]!.open()
    sockets[1]!.closeWith(SERVER_BEHIND_CLOSE_CODE)
    vi.advanceTimersByTime(SERVER_BEHIND_RETRY_MS)
    expect(sockets).toHaveLength(3)
    // Now it is: the socket joins, and a later drop reconnects on the short backoff.
    sockets[2]!.open()
    sockets[2]!.closeWith(1006)
    vi.advanceTimersByTime(500)
    expect(sockets).toHaveLength(4)
    expect(checkForUpdate).not.toHaveBeenCalled()
  })
})

describe('ProjectConnection — access ended (4403), as before', () => {
  it('stops reconnecting and asks for no update', () => {
    const { checkForUpdate, onClose } = connection()
    sockets[0]!.open()
    sockets[0]!.closeWith(ACCESS_ENDED_CLOSE_CODE)
    expect(onClose).toHaveBeenCalledWith({ opened: true, accessEnded: true, updateRequired: false })
    vi.advanceTimersByTime(10 * SERVER_BEHIND_RETRY_MS)
    expect(sockets).toHaveLength(1)
    expect(checkForUpdate).not.toHaveBeenCalled()
  })
})

it('has the page hear where the caret was put before what the server says can redraw it', () => {
  const { opened, client } = connection()
  const order: string[] = []
  const heard = () => order.push('caret')
  document.addEventListener('selectionchange', heard)
  vi.spyOn(client, 'receive').mockImplementation(() => void order.push('server'))
  sockets.at(-1)!.open()
  sockets.at(-1)!.say('{}')
  expect(order).toEqual(['caret', 'server'])
  document.removeEventListener('selectionchange', heard)
  opened.close()
})
