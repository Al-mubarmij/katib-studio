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
 * `history` answers the version history routes (S-7) from the same object.
 *
 * Not a `.test` file: no assertions live here.
 */
import type { DatabaseSync as DatabaseSyncInstance } from 'node:sqlite'
import { may, SHARED_PROJECT_PROTOCOL, type ProjectRole } from '@katib/core/sharedProject'
import { accessNow, readPlace } from '@katib/core/sharedProject/reach'
import { ProjectRoomCore, readProjectSeed, type ProjectAccess, type ProjectPerson } from '../../../../../share/src/projectRoom'
import { ProjectRoomStore } from '../../../../../share/src/projectRoomStore'
import { FakeAlarms, FakeBucket, FakeFileBucket, FakeSocket, sqliteProjectSql } from '../../../../../share/src/testSupport/projectRoomFakes'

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
  /** Who the project lets in, once a test has changed it (`updateAccess`); until then, everyone
   *  a studio is handed as. */
  private access: ProjectAccess | null = null
  /** People whose frames wait on their way to the server, the connection open: a slow network. */
  private readonly held = new Set<string>()
  private pumpScheduled = false
  private pumping = false
  private count = 0

  /** The project's id on the server, as `create` was given it. */
  projectId = ''

  /** Every frame each person's studio sent, by its kind, in order (COST-1's checks count the
   *  batches and the carets). A frame sent in pieces is one `piece` a piece. */
  readonly received: { userId: string; kind: string }[] = []
  /** Where each person's studio last said their caret is. */
  readonly carets = new Map<string, number | null>()

  private constructor(sql: ReturnType<typeof sqliteProjectSql>['sql']) {
    this.store = new ProjectRoomStore(sql)
    this.core = new ProjectRoomCore({
      store: this.store,
      sockets: { sockets: () => this.lines.map((line) => line.server).filter((socket) => socket.open) },
      alarms: new FakeAlarms(),
      history: new FakeBucket(),
      files: new FakeFileBucket(),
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
    server.projectId = projectId
    return server
  }

  /**
   * A shared document's version history (S-7): the routes of `apps/share/src/historyRoutes.ts`,
   * answered from this server's object for a studio signed in as `me`, each person named from
   * `people` as the Worker names them from the database, and the Worker's role check (anyone
   * with a role reads; an editor or the owner names and restores). The Worker's own route code
   * is tested in `apps/share`; it imports the Worker's database types, which this app does not
   * build with. `null` for a request that is not one of those routes.
   */
  async history(request: Request, me: string, people: Readonly<Record<string, { name: string; role: ProjectRole }>>): Promise<Response | null> {
    const url = new URL(request.url)
    const found = /^\/api\/projects\/([^/]+)\/documents\/([^/]+)\/versions(?:\/(\d+|current))?(?:\/(name|restore))?$/.exec(url.pathname)
    if (!found) return null
    const answer = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
    const role = people[me]?.role ?? null
    if (decodeURIComponent(found[1]!) !== this.projectId || !role) return answer({ error: 'no-access' }, 403)
    const documentId = decodeURIComponent(found[2]!)
    // `current` (S-14's Name current version): the page as it is now, kept as a version first.
    const current = found[3] === 'current'
    const id = found[3] === undefined || current ? null : Number(found[3])
    const named = (colors: Record<string, number>) =>
      Object.entries(colors)
        .map(([userId, color]) => ({ userId, name: people[userId]?.name ?? '', color }))
        .sort((a, b) => a.color - b.color)
    if (current) {
      if (request.method !== 'PUT' || found[4] !== 'name' || !may(role, 'edit')) return answer({ error: 'not-allowed' }, 403)
      const body = (await request.json()) as { name?: string }
      const kept = await this.core.keepCurrentVersion(documentId, body.name?.trim() || null, null)
      return kept === null ? answer({ error: 'not-found' }, 404) : answer({ ok: true, id: kept })
    }
    if (request.method === 'GET' && id === null) {
      const before = url.searchParams.get('before')
      const { colors, ...page } = this.core.listHistory(documentId, before === null ? null : Number(before), 50, null)!
      return answer({ ...page, people: named(colors) })
    }
    if (request.method === 'GET' && id !== null) {
      const reading = await this.core.historyVersion(documentId, id, null)
      if (!reading) return answer({ error: 'not-found' }, 404)
      const { colors, ...content } = reading
      return answer({ ...content, people: named(colors) })
    }
    if (id === null || !may(role, 'edit')) return answer({ error: 'not-allowed' }, 403)
    const body = (await request.json()) as { name?: string }
    if (found[4] === 'name') return this.core.nameVersion(documentId, id, body.name?.trim() || null, null) ? answer({ ok: true }) : answer({ error: 'not-found' }, 404)
    const outcome = await this.core.restoreVersion(documentId, id, { userId: me, role, only: null, until: null }, body.name ?? '')
    return outcome.ok ? answer({ ok: true, id: outcome.id }) : answer({ error: outcome.reason }, 403)
  }

  /** The `WebSocket` class a studio signed in as this person uses: someone invited by name on
   *  this studio's protocol, unless the test says how they came in (S-13). */
  socketsFor(given: Pick<ProjectPerson, 'userId' | 'name' | 'role'> & Partial<ProjectPerson>): typeof WebSocket {
    const person: ProjectPerson = { standing: 'member', protocol: SHARED_PROJECT_PROTOCOL, picture: null, requestsWaiting: 0, only: null, until: null, ...given }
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

  /** Is this person let in now, as the Worker asks the database? */
  private lets(userId: string): boolean {
    if (this.access === null) return true
    const place = readPlace(this.access.members[userId])
    return accessNow({ generalAccess: this.access.generalAccess, memberRole: place?.role ?? null, only: place?.only ?? null, until: place?.until ?? null }, Date.now()) !== null
  }

  private connect(person: ProjectPerson, studio: StudioSocketLike): void {
    // The network is down, or the Worker answers 403 to someone the project no longer lets in
    // (`projectRoutes.ts`, by the database's answer): the socket never opens.
    if (this.away.has(person.userId) || !this.lets(person.userId)) {
      setTimeout(() => {
        studio.readyState = 3
        studio.fire('close', { code: 1006 })
      }, 0)
      return
    }
    const server = new FakeSocket()
    const line: Line = { person, studio, server, toServer: [] }
    server.onSend = () => this.schedule()
    // The server closes this socket itself (S-8: a person removed, the project off the
    // server): the studio hears the close with its code on the next turn, as a browser does.
    server.onClose = (code) => {
      if (!this.lines.includes(line)) return
      this.lines = this.lines.filter((candidate) => candidate !== line)
      void this.core.onClose(server)
      setTimeout(() => {
        studio.readyState = 3
        studio.fire('close', { code })
      }, 0)
    }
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
    let kind = 'unread'
    try {
      const frame = JSON.parse(text) as { t?: unknown; head?: number | null }
      kind = String(frame.t)
      if (kind === 'presence') this.carets.set(line.person.userId, frame.head ?? null)
    } catch {
      // not a frame this list can name
    }
    this.received.push({ userId: line.person.userId, kind })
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
        while (line.toServer.length > 0 && line.server.open && !this.held.has(line.person.userId)) {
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

  /**
   * The project's access changes (S-5, S-8), as the Worker changes it: the database first, so a
   * connection of someone it no longer names is refused from now on, then the object is told
   * (`tellRoom`), which closes theirs out.
   */
  updateAccess(access: ProjectAccess): void {
    this.access = access
    this.core.updateAccess(access)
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

  /** This person's network slows to a stop: what their studio sends waits on its way, the
   *  connection still open, until `releaseFrames`. */
  holdFrames(userId: string): void {
    this.held.add(userId)
  }

  /** What waited on its way from this person arrives, and what follows goes as before. */
  releaseFrames(userId: string): void {
    this.held.delete(userId)
    this.schedule()
  }
}
