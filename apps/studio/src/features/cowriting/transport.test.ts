import { afterEach, describe, expect, it, vi } from 'vitest'
import { importSessionKey } from '@katib/core/liveSession'
import { CoWritingTransport, type CoWritingTransportEvents } from './transport'
import { InMemoryRelay } from './testing/inMemoryRelay'
import { decodeCoWritingFrame, encodeCoWritingFrame } from './protocol'

function events(overrides: Partial<CoWritingTransportEvents> = {}): CoWritingTransportEvents {
  return {
    onReady: () => {},
    onPeerJoined: () => {},
    onPeerLeft: () => {},
    onEnded: () => {},
    onRefused: () => {},
    onFrame: () => {},
    onReconnecting: () => {},
    ...overrides,
  }
}

async function tick(): Promise<void> {
  // Lets every already-queued microtask run (the fake relay's own `queueMicrotask`), AND
  // a few real macrotasks: Node's WebCrypto `subtle.encrypt`/`decrypt` — what
  // `sealFrame`/`openFrame` await — resolve on the libuv thread pool, a genuine
  // macrotask, not a plain microtask; a pure `Promise.resolve()` chain never reaches it.
  for (let i = 0; i < 5; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 0))
    for (let j = 0; j < 5; j += 1) await Promise.resolve()
  }
}

const openTransports: CoWritingTransport[] = []
afterEach(() => {
  for (const t of openTransports.splice(0)) t.close()
})

async function key(): Promise<CryptoKey> {
  return importSessionKey(crypto.getRandomValues(new Uint8Array(32)))
}

describe('CoWritingTransport — control protocol over the in-memory relay', () => {
  it('a host opens and gets ready(host: true)', async () => {
    const relay = new InMemoryRelay()
    const k = await key()
    const ready = vi.fn()
    const transport = new CoWritingTransport({
      relayUrl: 'wss://relay.test',
      sessionId: 's1',
      key: k,
      role: { kind: 'host', hostSecret: 'secret-1' },
      events: events({ onReady: ready }),
      WebSocketImpl: relay.webSocketImpl(),
    })
    openTransports.push(transport)
    transport.connect()
    await tick()
    expect(ready).toHaveBeenCalledTimes(1)
    expect(ready.mock.calls[0]?.[0]).toMatchObject({ host: true })
  })

  it('a guest joins after the host, and the host sees peer-joined', async () => {
    const relay = new InMemoryRelay()
    const k = await key()
    const hostReady = vi.fn()
    const peerJoined = vi.fn()
    const host = new CoWritingTransport({
      relayUrl: 'wss://relay.test',
      sessionId: 's2',
      key: k,
      role: { kind: 'host', hostSecret: 'secret-2' },
      events: events({ onReady: hostReady, onPeerJoined: peerJoined }),
      WebSocketImpl: relay.webSocketImpl(),
    })
    openTransports.push(host)
    host.connect()
    await tick()

    const guestReady = vi.fn()
    const guest = new CoWritingTransport({
      relayUrl: 'wss://relay.test',
      sessionId: 's2',
      key: k,
      role: { kind: 'guest' },
      events: events({ onReady: guestReady }),
      WebSocketImpl: relay.webSocketImpl(),
    })
    openTransports.push(guest)
    guest.connect()
    await tick()

    expect(guestReady).toHaveBeenCalledTimes(1)
    expect(guestReady.mock.calls[0]?.[0]).toMatchObject({ host: false })
    expect(peerJoined).toHaveBeenCalledTimes(1)
  })

  it('a guest joining before any host is refused as no-session', async () => {
    const relay = new InMemoryRelay()
    const k = await key()
    const refused = vi.fn()
    const guest = new CoWritingTransport({
      relayUrl: 'wss://relay.test',
      sessionId: 's3',
      key: k,
      role: { kind: 'guest' },
      events: events({ onRefused: refused }),
      WebSocketImpl: relay.webSocketImpl(),
    })
    openTransports.push(guest)
    guest.connect()
    await tick()
    expect(refused).toHaveBeenCalledWith('no-session')
  })

  it('a sixth participant is refused as full', async () => {
    const relay = new InMemoryRelay()
    const k = await key()
    const impl = relay.webSocketImpl()
    const host = new CoWritingTransport({
      relayUrl: 'wss://relay.test',
      sessionId: 's4',
      key: k,
      role: { kind: 'host', hostSecret: 'secret-4' },
      events: events(),
      WebSocketImpl: impl,
    })
    openTransports.push(host)
    host.connect()
    await tick()

    for (let i = 0; i < 4; i += 1) {
      const guest = new CoWritingTransport({
        relayUrl: 'wss://relay.test',
        sessionId: 's4',
        key: k,
        role: { kind: 'guest' },
        events: events(),
        WebSocketImpl: impl,
      })
      openTransports.push(guest)
      guest.connect()
      await tick()
    }

    const refused = vi.fn()
    const sixth = new CoWritingTransport({
      relayUrl: 'wss://relay.test',
      sessionId: 's4',
      key: k,
      role: { kind: 'guest' },
      events: events({ onRefused: refused }),
      WebSocketImpl: impl,
    })
    openTransports.push(sixth)
    sixth.connect()
    await tick()
    expect(refused).toHaveBeenCalledWith('full')
  })

  it('the host ending the session ends every guest with the same reason', async () => {
    const relay = new InMemoryRelay()
    const k = await key()
    const impl = relay.webSocketImpl()
    const host = new CoWritingTransport({
      relayUrl: 'wss://relay.test',
      sessionId: 's5',
      key: k,
      role: { kind: 'host', hostSecret: 'secret-5' },
      events: events(),
      WebSocketImpl: impl,
    })
    openTransports.push(host)
    host.connect()
    await tick()

    const ended = vi.fn()
    const guest = new CoWritingTransport({
      relayUrl: 'wss://relay.test',
      sessionId: 's5',
      key: k,
      role: { kind: 'guest' },
      events: events({ onEnded: ended }),
      WebSocketImpl: impl,
    })
    openTransports.push(guest)
    guest.connect()
    await tick()

    host.end()
    await tick()
    expect(ended).toHaveBeenCalledWith('host-ended')
  })

  it('a peer leaving is announced to the others', async () => {
    const relay = new InMemoryRelay()
    const k = await key()
    const impl = relay.webSocketImpl()
    const peerLeft = vi.fn()
    const host = new CoWritingTransport({
      relayUrl: 'wss://relay.test',
      sessionId: 's6',
      key: k,
      role: { kind: 'host', hostSecret: 'secret-6' },
      events: events({ onPeerLeft: peerLeft }),
      WebSocketImpl: impl,
    })
    openTransports.push(host)
    host.connect()
    await tick()

    const guest = new CoWritingTransport({
      relayUrl: 'wss://relay.test',
      sessionId: 's6',
      key: k,
      role: { kind: 'guest' },
      events: events(),
      WebSocketImpl: impl,
    })
    guest.connect()
    await tick()
    guest.close()
    await tick()
    expect(peerLeft).toHaveBeenCalledTimes(1)
  })

  it('a bound frame round-trips, sealed on the wire and readable at the other end', async () => {
    const relay = new InMemoryRelay()
    const k = await key()
    const impl = relay.webSocketImpl()
    const received = vi.fn()
    const host = new CoWritingTransport({
      relayUrl: 'wss://relay.test',
      sessionId: 's7',
      key: k,
      role: { kind: 'host', hostSecret: 'secret-7' },
      events: events({ onFrame: received }),
      WebSocketImpl: impl,
    })
    openTransports.push(host)
    host.connect()
    await tick()

    const guest = new CoWritingTransport({
      relayUrl: 'wss://relay.test',
      sessionId: 's7',
      key: k,
      role: { kind: 'guest' },
      events: events(),
      WebSocketImpl: impl,
    })
    openTransports.push(guest)
    guest.connect()
    await tick()

    await guest.send({ t: 'presence', peer: 'x', version: 0, anchor: 1, head: 2 })
    await tick()
    expect(received).toHaveBeenCalledWith({ t: 'presence', peer: 'x', version: 0, anchor: 1, head: 2 })
  })

  it('a reconnected guest re-sends join then need-doc', async () => {
    const relay = new InMemoryRelay()
    const k = await key()
    const impl = relay.webSocketImpl()
    const needDoc = vi.fn()
    const host = new CoWritingTransport({
      relayUrl: 'wss://relay.test',
      sessionId: 's8',
      key: k,
      role: { kind: 'host', hostSecret: 'secret-8' },
      events: events({
        onFrame: (frame) => {
          if (frame.t === 'need-doc') needDoc()
        },
      }),
      WebSocketImpl: impl,
    })
    openTransports.push(host)
    host.connect()
    await tick()

    const reconnecting = vi.fn()
    const readyEvents: { peer: string; host: boolean }[] = []
    const guest = new CoWritingTransport({
      relayUrl: 'wss://relay.test',
      sessionId: 's8',
      key: k,
      role: { kind: 'guest' },
      events: events({
        onReconnecting: reconnecting,
        onReady: (info) => readyEvents.push(info),
      }),
      WebSocketImpl: impl,
      backoffMs: () => 0,
    })
    openTransports.push(guest)
    guest.connect()
    await tick()
    expect(needDoc).toHaveBeenCalledTimes(1)
    expect(readyEvents).toHaveLength(1)

    // Simulate a dropped socket: force-close it the way a real network hiccup would.
    // `close()` on the transport would stop reconnecting; here only the socket dies.
    guest.close()
    await tick()
    guest.connect()
    await tick()
    expect(needDoc).toHaveBeenCalledTimes(2)
  })

  it('a dropped host reconnects with the same secret and is re-admitted as host', async () => {
    const relay = new InMemoryRelay()
    const k = await key()
    const impl = relay.webSocketImpl()
    const readyEvents: { peer: string; host: boolean }[] = []
    const host = new CoWritingTransport({
      relayUrl: 'wss://relay.test',
      sessionId: 's9',
      key: k,
      role: { kind: 'host', hostSecret: 'secret-9' },
      events: events({ onReady: (info) => readyEvents.push(info) }),
      WebSocketImpl: impl,
      backoffMs: () => 0,
    })
    openTransports.push(host)
    host.connect()
    await tick()
    expect(readyEvents).toHaveLength(1)

    host.close()
    await tick()
    host.connect()
    await tick()
    expect(readyEvents).toHaveLength(2)
    expect(readyEvents[1]?.host).toBe(true)
  })
})

describe('the relay only ever forwards opaque bytes', () => {
  it('the payload on the wire never contains plaintext JSON of a co-writing frame', async () => {
    const relay = new InMemoryRelay()
    const k = await key()
    const impl = relay.webSocketImpl()
    const seenBinaryPayloads: ArrayBuffer[] = []

    class Spying extends (impl as unknown as { new (url: string): WebSocket }) {
      send(data: string | ArrayBufferLike | ArrayBufferView): void {
        if (typeof data !== 'string') {
          const bytes = data instanceof ArrayBuffer ? data : (data as ArrayBufferView).buffer
          seenBinaryPayloads.push(bytes as ArrayBuffer)
        }
        super.send(data)
      }
    }

    const host = new CoWritingTransport({
      relayUrl: 'wss://relay.test',
      sessionId: 's10',
      key: k,
      role: { kind: 'host', hostSecret: 'secret-10' },
      events: events(),
      WebSocketImpl: Spying as unknown as typeof WebSocket,
    })
    openTransports.push(host)
    host.connect()
    await tick()
    await host.send({ t: 'presence', peer: 'p', version: 0, anchor: 1, head: 1 })
    await tick()

    expect(seenBinaryPayloads.length).toBeGreaterThan(0)
    const plaintext = encodeCoWritingFrame({ t: 'presence', peer: 'p', version: 0, anchor: 1, head: 1 })
    for (const payload of seenBinaryPayloads) {
      const bytes = new Uint8Array(payload)
      // Not the plaintext bytes verbatim, and not decodable as JSON without the key.
      expect(bytes).not.toEqual(plaintext)
      expect(decodeCoWritingFrame(bytes)).toBeNull()
    }
  })
})
