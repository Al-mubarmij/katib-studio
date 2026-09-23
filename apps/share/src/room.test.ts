import { describe, expect, it } from 'vitest'
import { LIVE_SESSION_LIMITS } from '@katib/core/liveSession'
import { SessionRoomCore, type RoomSocket, type RoomStorage, type SocketRegistry } from './room'

class FakeSocket implements RoomSocket {
  readonly sent: (string | ArrayBuffer)[] = []
  closed: { code?: number; reason?: string } | null = null
  #attachment: unknown

  /** Throws once closed, exactly as the platform's socket does. */
  send(data: string | ArrayBuffer): void {
    if (this.closed) throw new TypeError("Can't call WebSocket send() after close().")
    this.sent.push(data)
  }

  close(code?: number, reason?: string): void {
    this.closed = { code, reason }
  }

  getAttachment(): unknown {
    return this.#attachment
  }

  setAttachment(value: unknown): void {
    this.#attachment = value
  }

  /** The most recent TEXT frame this socket received, parsed. `null` if none. */
  lastMessage(): Record<string, unknown> | null {
    for (let i = this.sent.length - 1; i >= 0; i -= 1) {
      const frame = this.sent[i]
      if (typeof frame === 'string') return JSON.parse(frame) as Record<string, unknown>
    }
    return null
  }

  /** Every TEXT frame this socket received, parsed, in order. */
  allMessages(): Record<string, unknown>[] {
    return this.sent.filter((frame): frame is string => typeof frame === 'string').map((frame) => JSON.parse(frame))
  }

  /** Every BINARY frame this socket received, as byte arrays, in order. */
  binaryFrames(): Uint8Array[] {
    return this.sent.filter((frame): frame is ArrayBuffer => typeof frame !== 'string').map((frame) => new Uint8Array(frame))
  }
}

class FakeStorage implements RoomStorage {
  private readonly values = new Map<string, unknown>()
  alarmAtMs: number | null = null

  async get<T>(key: string): Promise<T | undefined> {
    return this.values.get(key) as T | undefined
  }

  async put<T>(key: string, value: T): Promise<void> {
    this.values.set(key, value)
  }

  async deleteAll(): Promise<void> {
    this.values.clear()
  }

  async setAlarm(scheduledTimeMs: number): Promise<void> {
    this.alarmAtMs = scheduledTimeMs
  }

  async deleteAlarm(): Promise<void> {
    this.alarmAtMs = null
  }
}

class FakeRegistry implements SocketRegistry {
  private readonly connected: RoomSocket[] = []

  sockets(): RoomSocket[] {
    return [...this.connected]
  }

  add(socket: RoomSocket): void {
    this.connected.push(socket)
  }

  /** A real disconnect: gone from the registry, same as `ctx.getWebSockets()` after a close. */
  remove(socket: RoomSocket): void {
    const index = this.connected.indexOf(socket)
    if (index !== -1) this.connected.splice(index, 1)
  }
}

function openMessage(hostSecret: string): string {
  return JSON.stringify({ t: 'open', hostSecret })
}

const JOIN_MESSAGE = JSON.stringify({ t: 'join' })
const END_MESSAGE = JSON.stringify({ t: 'end' })

describe('opening a session', () => {
  it('creates the session on the first open and marks that socket host', async () => {
    const storage = new FakeStorage()
    const registry = new FakeRegistry()
    const core = new SessionRoomCore(storage, registry)
    const host = new FakeSocket()
    registry.add(host)

    await core.onMessage(host, openMessage('the-secret'))

    expect(host.lastMessage()).toEqual({ t: 'ready', you: expect.any(String), host: true, people: 1 })
    expect(host.getAttachment()).toMatchObject({ host: true })
    expect(host.closed).toBeNull()
  })

  it('refuses a second open with the wrong secret and leaves the session untouched', async () => {
    const storage = new FakeStorage()
    const registry = new FakeRegistry()
    const core = new SessionRoomCore(storage, registry)
    const host = new FakeSocket()
    registry.add(host)
    await core.onMessage(host, openMessage('right-secret'))

    const impostor = new FakeSocket()
    registry.add(impostor)
    await core.onMessage(impostor, openMessage('wrong-secret'))

    expect(impostor.lastMessage()).toEqual({ t: 'refused', reason: 'bad-secret' })
    expect(impostor.closed).not.toBeNull()
    expect(impostor.getAttachment()).toBeUndefined()
  })

  it('lets the host return with the right secret and reset any away state', async () => {
    const storage = new FakeStorage()
    const registry = new FakeRegistry()
    const core = new SessionRoomCore(storage, registry)
    const host = new FakeSocket()
    registry.add(host)
    await core.onMessage(host, openMessage('the-secret'))

    registry.remove(host)
    await core.onClose(host)
    expect((await storage.get<{ hostAway: boolean }>('session'))?.hostAway).toBe(true)

    const returned = new FakeSocket()
    registry.add(returned)
    await core.onMessage(returned, openMessage('the-secret'))

    expect(returned.lastMessage()).toMatchObject({ t: 'ready', host: true })
    expect(returned.closed).toBeNull()
    expect((await storage.get<{ hostAway: boolean }>('session'))?.hostAway).toBe(false)
  })
})

describe('joining a session', () => {
  it('refuses a guest before any host has opened the session', async () => {
    const storage = new FakeStorage()
    const registry = new FakeRegistry()
    const core = new SessionRoomCore(storage, registry)
    const guest = new FakeSocket()
    registry.add(guest)

    await core.onMessage(guest, JOIN_MESSAGE)

    expect(guest.lastMessage()).toEqual({ t: 'refused', reason: 'no-session' })
    expect(guest.closed).not.toBeNull()
  })

  it('lets a guest join once a host has opened, and tells the others', async () => {
    const storage = new FakeStorage()
    const registry = new FakeRegistry()
    const core = new SessionRoomCore(storage, registry)
    const host = new FakeSocket()
    registry.add(host)
    await core.onMessage(host, openMessage('the-secret'))

    const guest = new FakeSocket()
    registry.add(guest)
    await core.onMessage(guest, JOIN_MESSAGE)

    expect(guest.lastMessage()).toEqual({ t: 'ready', you: expect.any(String), host: false, people: 2 })
    const guestId = (guest.lastMessage() as { you: string }).you
    expect(host.lastMessage()).toEqual({ t: 'peer-joined', peer: guestId })
    // The joining socket itself never hears its own arrival announced.
    expect(guest.allMessages()).not.toContainEqual({ t: 'peer-joined', peer: guestId })
  })

  it('refuses a sixth ready socket as full, at the cap', async () => {
    const storage = new FakeStorage()
    const registry = new FakeRegistry()
    const core = new SessionRoomCore(storage, registry)
    const host = new FakeSocket()
    registry.add(host)
    await core.onMessage(host, openMessage('the-secret'))

    for (let i = 0; i < LIVE_SESSION_LIMITS.maxPeople - 1; i += 1) {
      const guest = new FakeSocket()
      registry.add(guest)
      await core.onMessage(guest, JOIN_MESSAGE)
      expect(guest.closed).toBeNull()
    }

    const oneTooMany = new FakeSocket()
    registry.add(oneTooMany)
    await core.onMessage(oneTooMany, JOIN_MESSAGE)

    expect(oneTooMany.lastMessage()).toEqual({ t: 'refused', reason: 'full' })
    expect(oneTooMany.closed).not.toBeNull()
  })
})

describe('the first message', () => {
  it('refuses anything but open or join as the first message, and closes the socket', async () => {
    const storage = new FakeStorage()
    const registry = new FakeRegistry()
    const core = new SessionRoomCore(storage, registry)

    for (const text of ['not json', JSON.stringify({ t: 'end' }), JSON.stringify({ t: 'ready' }), '']) {
      const socket = new FakeSocket()
      registry.add(socket)
      await core.onMessage(socket, text)
      expect(socket.lastMessage()).toEqual({ t: 'refused', reason: 'bad-frame' })
      expect(socket.closed).not.toBeNull()
    }
  })
})

describe('binary frames', () => {
  it('forwards a frame to every other ready socket, and never back to its sender', async () => {
    const storage = new FakeStorage()
    const registry = new FakeRegistry()
    const core = new SessionRoomCore(storage, registry)
    const host = new FakeSocket()
    registry.add(host)
    await core.onMessage(host, openMessage('the-secret'))
    const guestA = new FakeSocket()
    registry.add(guestA)
    await core.onMessage(guestA, JOIN_MESSAGE)
    const guestB = new FakeSocket()
    registry.add(guestB)
    await core.onMessage(guestB, JOIN_MESSAGE)

    const frame = new Uint8Array([1, 2, 3]).buffer
    await core.onMessage(guestA, frame)

    expect(host.binaryFrames()).toEqual([new Uint8Array([1, 2, 3])])
    expect(guestB.binaryFrames()).toEqual([new Uint8Array([1, 2, 3])])
    expect(guestA.binaryFrames()).toEqual([])
  })

  it('drops a binary frame from a socket that never completed open or join', async () => {
    const storage = new FakeStorage()
    const registry = new FakeRegistry()
    const core = new SessionRoomCore(storage, registry)
    const host = new FakeSocket()
    registry.add(host)
    await core.onMessage(host, openMessage('the-secret'))

    const stranger = new FakeSocket()
    registry.add(stranger)
    await core.onMessage(stranger, new Uint8Array([9]).buffer)

    expect(host.binaryFrames()).toEqual([])
    expect(stranger.closed).toBeNull()
  })

  it('closes the sender with 1009 for a frame over the size limit, without forwarding it', async () => {
    const storage = new FakeStorage()
    const registry = new FakeRegistry()
    const core = new SessionRoomCore(storage, registry)
    const host = new FakeSocket()
    registry.add(host)
    await core.onMessage(host, openMessage('the-secret'))
    const guest = new FakeSocket()
    registry.add(guest)
    await core.onMessage(guest, JOIN_MESSAGE)

    const oversized = new ArrayBuffer(LIVE_SESSION_LIMITS.maxFrameBytes + 1)
    await core.onMessage(guest, oversized)

    expect(guest.closed).toMatchObject({ code: 1009 })
    expect(host.binaryFrames()).toEqual([])
  })
})

describe('ending a session', () => {
  it('lets the host end the session for everyone', async () => {
    const storage = new FakeStorage()
    const registry = new FakeRegistry()
    const core = new SessionRoomCore(storage, registry)
    const host = new FakeSocket()
    registry.add(host)
    await core.onMessage(host, openMessage('the-secret'))
    const guest = new FakeSocket()
    registry.add(guest)
    await core.onMessage(guest, JOIN_MESSAGE)

    await core.onMessage(host, END_MESSAGE)

    expect(host.lastMessage()).toEqual({ t: 'ended', reason: 'host-ended' })
    expect(guest.lastMessage()).toEqual({ t: 'ended', reason: 'host-ended' })
    expect(host.closed).not.toBeNull()
    expect(guest.closed).not.toBeNull()
    expect(await storage.get('session')).toBeUndefined()
  })

  it('tells everyone the session ended even when a closed socket still sits in the list', async () => {
    const storage = new FakeStorage()
    const registry = new FakeRegistry()
    const core = new SessionRoomCore(storage, registry)
    const host = new FakeSocket()
    registry.add(host)
    await core.onMessage(host, openMessage('the-secret'))
    // A socket the room closed itself — its first frame was not open or join — stays in the
    // platform's list until the close completes, and send() on it throws.
    const stranger = new FakeSocket()
    registry.add(stranger)
    await core.onMessage(stranger, JSON.stringify({ t: 'end' }))
    expect(stranger.closed).not.toBeNull()
    const guest = new FakeSocket()
    registry.add(guest)
    await core.onMessage(guest, JOIN_MESSAGE)

    await core.onMessage(host, END_MESSAGE)

    expect(guest.lastMessage()).toEqual({ t: 'ended', reason: 'host-ended' })
    expect(guest.closed).toMatchObject({ code: 1000 })
    expect(host.closed).toMatchObject({ code: 1000 })
    expect(await storage.get('session')).toBeUndefined()
  })

  it('refuses end from a guest and leaves the session running', async () => {
    const storage = new FakeStorage()
    const registry = new FakeRegistry()
    const core = new SessionRoomCore(storage, registry)
    const host = new FakeSocket()
    registry.add(host)
    await core.onMessage(host, openMessage('the-secret'))
    const guest = new FakeSocket()
    registry.add(guest)
    await core.onMessage(guest, JOIN_MESSAGE)

    await core.onMessage(guest, END_MESSAGE)

    expect(guest.lastMessage()).toEqual({ t: 'refused', reason: 'bad-frame' })
    expect(await storage.get('session')).toBeDefined()
  })
})

describe('the alarm', () => {
  it('ends the session as host-away when the grace period passes with no host present', async () => {
    const storage = new FakeStorage()
    const registry = new FakeRegistry()
    const core = new SessionRoomCore(storage, registry)
    const host = new FakeSocket()
    registry.add(host)
    await core.onMessage(host, openMessage('the-secret'))
    const guest = new FakeSocket()
    registry.add(guest)
    await core.onMessage(guest, JOIN_MESSAGE)

    registry.remove(host)
    await core.onClose(host)
    expect(storage.alarmAtMs).not.toBeNull()

    await core.onAlarm()

    expect(guest.lastMessage()).toEqual({ t: 'ended', reason: 'host-away' })
    expect(await storage.get('session')).toBeUndefined()
    expect(storage.alarmAtMs).toBeNull()
  })

  it('does not end the session if the host is back by the time the alarm fires', async () => {
    const storage = new FakeStorage()
    const registry = new FakeRegistry()
    const core = new SessionRoomCore(storage, registry)
    const host = new FakeSocket()
    registry.add(host)
    await core.onMessage(host, openMessage('the-secret'))

    registry.remove(host)
    await core.onClose(host)
    const returned = new FakeSocket()
    registry.add(returned)
    await core.onMessage(returned, openMessage('the-secret'))

    await core.onAlarm()

    expect(await storage.get('session')).toBeDefined()
    expect(returned.closed).toBeNull()
  })

  it('ends the session as too-long once its age passes the session limit', async () => {
    const storage = new FakeStorage()
    const registry = new FakeRegistry()
    const core = new SessionRoomCore(storage, registry)
    const host = new FakeSocket()
    registry.add(host)
    await core.onMessage(host, openMessage('the-secret'))

    const session = await storage.get<{ createdAt: number; hostSecretHash: number[]; hostAway: boolean }>('session')
    await storage.put('session', { ...session!, createdAt: Date.now() - LIVE_SESSION_LIMITS.maxSessionMs - 1 })

    await core.onAlarm()

    expect(host.lastMessage()).toEqual({ t: 'ended', reason: 'too-long' })
    expect(await storage.get('session')).toBeUndefined()
  })

  it('does nothing when the session has already ended', async () => {
    const storage = new FakeStorage()
    const registry = new FakeRegistry()
    const core = new SessionRoomCore(storage, registry)
    await expect(core.onAlarm()).resolves.toBeUndefined()
  })
})

describe('hibernation — state lives in attachments and storage, never in the object', () => {
  it('rebuilds correctly after the core object is thrown away and a new one takes its place', async () => {
    const storage = new FakeStorage()
    const registry = new FakeRegistry()
    let core = new SessionRoomCore(storage, registry)

    const host = new FakeSocket()
    registry.add(host)
    await core.onMessage(host, openMessage('the-secret'))
    const guestA = new FakeSocket()
    registry.add(guestA)
    await core.onMessage(guestA, JOIN_MESSAGE)

    // Hibernation: the object is gone. A fresh one is built over the SAME sockets
    // and the SAME storage — nothing here is allowed to have lived in `core`.
    core = new SessionRoomCore(storage, registry)

    const guestB = new FakeSocket()
    registry.add(guestB)
    await core.onMessage(guestB, JOIN_MESSAGE)
    expect(guestB.lastMessage()).toMatchObject({ t: 'ready', host: false, people: 3 })

    const frame = new Uint8Array([7]).buffer
    await core.onMessage(guestA, frame)
    expect(host.binaryFrames()).toEqual([new Uint8Array([7])])
    expect(guestB.binaryFrames()).toEqual([new Uint8Array([7])])

    registry.remove(host)
    await core.onClose(host)
    expect((await storage.get<{ hostAway: boolean }>('session'))?.hostAway).toBe(true)

    core = new SessionRoomCore(storage, registry)
    await core.onAlarm()
    expect(guestA.lastMessage()).toEqual({ t: 'ended', reason: 'host-away' })
  })
})

/**
 * The Durable Object adapter wraps each platform socket in a NEW object on every call, and
 * after hibernation no older object exists at all. So the core may never tell "the sender"
 * from "the others" by object identity. These fakes behave the way the adapter does; the
 * first smoke run against `wrangler dev` found a guest hearing its own `peer-joined`.
 */
describe('sockets that arrive as fresh wrappers every time, as they do on the platform', () => {
  function wrap(inner: FakeSocket): RoomSocket {
    return {
      send: (data) => inner.send(data),
      close: (code, reason) => inner.close(code, reason),
      getAttachment: () => inner.getAttachment(),
      setAttachment: (value) => inner.setAttachment(value),
    }
  }

  class FreshWrapperRegistry implements SocketRegistry {
    readonly inner: FakeSocket[] = []
    sockets(): RoomSocket[] {
      return this.inner.map(wrap)
    }
  }

  it('never sends a peer its own peer-joined, nor its own binary frame', async () => {
    const storage = new FakeStorage()
    const registry = new FreshWrapperRegistry()
    const core = new SessionRoomCore(storage, registry)

    const host = new FakeSocket()
    const guestA = new FakeSocket()
    const guestB = new FakeSocket()
    registry.inner.push(host)
    await core.onMessage(wrap(host), openMessage('a'.repeat(43)))
    registry.inner.push(guestA)
    await core.onMessage(wrap(guestA), JOIN_MESSAGE)
    registry.inner.push(guestB)
    await core.onMessage(wrap(guestB), JOIN_MESSAGE)

    expect(guestB.allMessages().map((m) => m.t)).toEqual(['ready'])
    expect(guestA.allMessages().map((m) => m.t)).toEqual(['ready', 'peer-joined'])
    expect(host.allMessages().map((m) => m.t)).toEqual(['ready', 'peer-joined', 'peer-joined'])

    const frame = new Uint8Array([1, 2, 3, 4]).buffer
    await core.onMessage(wrap(guestA), frame)
    expect(guestA.binaryFrames()).toHaveLength(0)
    expect(host.binaryFrames()).toHaveLength(1)
    expect(guestB.binaryFrames()).toHaveLength(1)
  })
})
