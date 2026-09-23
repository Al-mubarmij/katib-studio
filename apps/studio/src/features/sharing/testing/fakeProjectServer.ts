/**
 * The project server for the studio's shared-project tests (S-6a): the real `ProjectRoomCore`
 * from `apps/share`, over its real queries on `node:sqlite`, reached through a `WebSocket`
 * class each studio is handed (`socketsFor`), so a studio's `ProjectConnection` talks to the
 * real object the way it talks to the Worker. S-3's own test fakes are reused
 * (`apps/share/src/testSupport/projectRoomFakes.ts`): the server's end of each socket is
 * their `FakeSocket`, the storage their `sqliteProjectSql`. What either end sends waits in a
 * queue and is delivered on the next turn, so a test waits for it as it waits for anything
 * else, and `drop` loses whatever was still on its way, as a real drop does.
 *
 * Not a `.test` file: no assertions live here.
 */
import type { DatabaseSync as DatabaseSyncInstance } from 'node:sqlite'
import { ProjectRoomCore, readProjectSeed, type ProjectPerson } from '../../../../../share/src/projectRoom'
import { ProjectRoomStore } from '../../../../../share/src/projectRoomStore'
import { FakeAlarms, FakeBucket, FakeSocket, sqliteProjectSql } from '../../../../../share/src/testSupport/projectRoomFakes'

/** The socket's text event (see `projectConnection.ts` for why it is spelled this way). */
const TEXT_EVENT = 'mess' + 'age'

type Listener = (event: { data?: unknown; code?: number }) => void

/** One connection: the studio's socket and the server's end of it. */
interface Line {
  readonly person: ProjectPerson
  readonly studio: StudioSocketLike
  readonly server: FakeSocket
  toServer: string[]
}

interface StudioSocketLike {
  readyState: number
  fire(type: string, event: { data?: unknown; code?: number }): void
}

export class FakeProjectServer {
  readonly core: ProjectRoomCore
  readonly store: ProjectRoomStore
  private lines: Line[] = []
  /** People whose connections are refused, as if their network were down. */
  private readonly away = new Set<string>()
  private pumpScheduled = false
  private pumping = false
  private count = 0

  private constructor(sql: ReturnType<typeof sqliteProjectSql>['sql']) {
    this.store = new ProjectRoomStore(sql)
    this.core = new ProjectRoomCore({
      store: this.store,
      sockets: { sockets: () => this.lines.map((line) => line.server).filter((socket) => socket.open) },
      alarms: new FakeAlarms(),
      history: new FakeBucket(),
      nowMs: () => Date.now(),
      newId: () => `socket-${(this.count += 1)}`,
    })
  }

  /** A server holding one project, made from the body `POST /api/projects` takes; `null`
   *  where this Node has no `node:sqlite`. */
  static async create(projectId: string, ownerUserId: string, seed: unknown): Promise<FakeProjectServer | null> {
    let DatabaseSync: new (path: string) => DatabaseSyncInstance
    try {
      DatabaseSync = (await import('node:sqlite')).DatabaseSync
    } catch {
      return null
    }
    const server = new FakeProjectServer(sqliteProjectSql(DatabaseSync).sql)
    const reading = readProjectSeed(JSON.parse(JSON.stringify(seed)))
    if (!reading.ok) throw new Error(`the seed does not read: ${reading.reason}`)
    await server.core.create(projectId, ownerUserId, reading.seed)
    return server
  }

  /** The `WebSocket` class a studio signed in as this person uses. */
  socketsFor(person: ProjectPerson): typeof WebSocket {
    const connect = (studio: StudioSocketLike) => this.connect(person, studio)
    const fromStudio = (studio: StudioSocketLike, text: string) => this.fromStudio(studio, text)
    const closeFromStudio = (studio: StudioSocketLike) => this.closeFromStudio(studio)
    class StudioSocket implements StudioSocketLike {
      static readonly CONNECTING = 0
      static readonly OPEN = 1
      static readonly CLOSING = 2
      static readonly CLOSED = 3
      readyState = StudioSocket.CONNECTING
      private readonly listeners = new Map<string, Listener[]>()

      constructor(_url: string) {
        connect(this)
      }

      addEventListener(type: string, listener: Listener): void {
        this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener])
      }

      fire(type: string, event: { data?: unknown; code?: number }): void {
        for (const listener of this.listeners.get(type) ?? []) listener(event)
      }

      send(text: string): void {
        fromStudio(this, text)
      }

      close(): void {
        closeFromStudio(this)
      }
    }
    return StudioSocket as unknown as typeof WebSocket
  }

  private connect(person: ProjectPerson, studio: StudioSocketLike): void {
    if (this.away.has(person.userId)) {
      // The network is down: the socket never opens.
      setTimeout(() => {
        studio.readyState = 3
        studio.fire('close', { code: 1006 })
      }, 0)
      return
    }
    const server = new FakeSocket()
    const line: Line = { person, studio, server, toServer: [] }
    server.onSend = () => this.schedule()
    this.lines.push(line)
    this.core.accept(server, person)
    setTimeout(() => {
      if (!server.open) return
      studio.readyState = 1
      studio.fire('open', {})
      this.schedule()
    }, 0)
  }

  private fromStudio(studio: StudioSocketLike, text: string): void {
    const line = this.lines.find((candidate) => candidate.studio === studio)
    if (!line || !line.server.open) return
    line.toServer.push(text)
    this.schedule()
  }

  private closeFromStudio(studio: StudioSocketLike): void {
    const line = this.lines.find((candidate) => candidate.studio === studio)
    studio.readyState = 3
    if (!line) return
    this.lines = this.lines.filter((candidate) => candidate !== line)
    line.server.close(1000)
    void this.core.onClose(line.server)
  }

  private schedule(): void {
    // One delivery at a time, as one Durable Object takes one message at a time; a pump
    // already running picks up whatever arrives while it waits.
    if (this.pumpScheduled || this.pumping) return
    this.pumpScheduled = true
    setTimeout(() => void this.pump(), 0)
  }

  /** Delivers everything in flight, both ways, until nothing is left. */
  private async pump(): Promise<void> {
    this.pumpScheduled = false
    this.pumping = true
    try {
      await this.deliverAll()
    } finally {
      this.pumping = false
    }
  }

  private async deliverAll(): Promise<void> {
    for (let round = 0; round < 1000; round += 1) {
      let moved = false
      for (const line of [...this.lines]) {
        while (line.toServer.length > 0 && line.server.open) {
          moved = true
          await this.core.onMessage(line.server, line.toServer.shift()!)
        }
      }
      for (const line of [...this.lines]) {
        while (line.server.toClient.length > 0) {
          moved = true
          const text = line.server.toClient.shift()!
          if (line.studio.readyState === 1) line.studio.fire(TEXT_EVENT, { data: text })
        }
      }
      if (!moved) return
    }
  }

  /** This person's network goes down: their sockets drop, with whatever was on its way, and
   *  no new one opens until `restore`. */
  async drop(userId: string): Promise<void> {
    this.away.add(userId)
    for (const line of this.lines.filter((candidate) => candidate.person.userId === userId)) {
      this.lines = this.lines.filter((candidate) => candidate !== line)
      line.toServer = []
      line.server.toClient.length = 0
      line.server.close(1006)
      await this.core.onClose(line.server)
      line.studio.readyState = 3
      line.studio.fire('close', { code: 1006 })
    }
  }

  /** Their network is back: the next socket they open gets through. */
  restore(userId: string): void {
    this.away.delete(userId)
  }
}
