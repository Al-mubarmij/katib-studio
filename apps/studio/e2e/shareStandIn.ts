/**
 * The share server, stood in for with its own code (ADR 0248's checks): the Worker's routes
 * (`handleProjectRequest`, with the sharing and history routes behind it) over a D1-shaped
 * `node:sqlite` database carrying every migration, and one real `ProjectRoomCore` per project
 * over its own `node:sqlite` storage, with R2 as the server's own tests fake it
 * (`apps/share/src/testSupport`). A browser reaches it through `route` and `routeWebSocket`, as
 * `invitationOnAPhone.spec.ts` stands in for the server, so nothing here reaches
 * `share.katibstudio.com`. Two browser contexts are two devices; each context is signed in as
 * the person the test says, or signs in with a code (`424242`).
 *
 * What is the stand-in's own and not the server's: the session (Better Auth is replaced by the
 * person each context is signed in as), the account routes the studio calls (`/api/switch`, the
 * session, the code, sign-out), and the project's socket, which is joined to its object here
 * after the same checks the Worker makes (a person, a role), since a 101 cannot be answered
 * outside the Workers runtime. The project's object runs its alarms on real timers.
 *
 * Not a `.spec` file: no assertions here.
 */
import type { BrowserContext, Route, WebSocketRoute } from '@playwright/test'
import type { DatabaseSync as Database } from 'node:sqlite'
import { HOME_CREATE_KEY, type DocTakes, type StudioDocument } from '@katib/core'
import { canvasSchema, PARAGRAPH_BREAK } from '@katib/core/canvasSchema'
import { ACCESS_ENDED_CLOSE_CODE, buildProjectSeed, MIN_SHARED_PROJECT_PROTOCOL, SHARED_PROJECT_PROTOCOL, UPDATE_REQUIRED_CLOSE_CODE } from '@katib/core/sharedProject'
import { mayWith } from '@katib/core/sharedProject/reach'
import { admitToProject, handleProjectRequest, keyedProjectId, PROJECT_HEADERS, type ProjectRoomNamespace } from '../../share/src/projectRoutes'
import { handleRoomCatchUpRequest } from '../../share/src/catchUpRoutes'
import { handleRoomDeleteRequest } from '../../share/src/deletedMaterialRoutes'
import { handleRoomHistoryRequest } from '../../share/src/historyRoutes'
import { handleRoomFileRequest } from '../../share/src/materialFileRoutes'
import { D1ProjectStore, D1SharingStore, D1VisitorLimiter, releaseProjectsBeforeAccountDeletion } from '../../share/src/projectsStore'
import { handleRoomAccessRequest, ProjectRoomCore, readProjectSeed, type ProjectSocket } from '../../share/src/projectRoom'
import { ProjectRoomStore } from '../../share/src/projectRoomStore'
import { RecordingEmailSender } from '../../share/src/email'
import { CommentNoticeMailer } from '../../share/src/commentNoticeMailer'
import { NOTICE_WAIT_MS } from '../../share/src/commentNotices'
import { D1NoticeStore } from '../../share/src/projectsStore'
import { LIMITS_ON_USE } from '../../share/src/limits'
import type { SessionReader } from '../../share/src/auth'
import { FakeBucket, FakeFileBucket, sqliteProjectSql } from '../../share/src/testSupport/projectRoomFakes'
import { idsByCreateKey, newCreateKey } from '../../share/src/testSupport/projectFixtures'
import { d1OverSqlite, loadDatabaseSync, migratedSqlite } from '../../share/src/testSupport/sqliteD1'

export const SERVER = 'https://share.katibstudio.com'
/** The code every sign-in takes here. */
export const SIGN_IN_CODE = '424242'
/** A browser's options for the stand-in: a page the studio's service worker controls (a second
 *  tab, or a reload) sends its requests past `context.route` in WebKit, to the real server, so
 *  the service worker is kept out. The studio's own worker caches only its fonts. */
export const STAND_IN_BROWSER = { serviceWorkers: 'block' } as const
/** The header the stand-in names the signed-in person in, in place of Better Auth's cookie. */
const PERSON_HEADER = 'X-Stand-In-Person'
const LIVE = /\/api\/projects\/([^/?]+)\/live/
const FILE = /^\/api\/projects\/[^/]+\/materials\/files\/[^/]+$/

export interface StandInPerson {
  id: string
  name: string
  email: string
}

/** One project's object: the real core over its own storage, and its open sockets. */
interface Room {
  core: ProjectRoomCore
  store: ProjectRoomStore
  db: Database
  sockets: Set<ProjectSocket & { open: boolean }>
  alarm: { at: number | null; timer: ReturnType<typeof setTimeout> | null }
}

const DatabaseSync = await loadDatabaseSync()

/** What of a project somebody is let into, and until when. */
export interface StandInLimits {
  pages: { pages: string[]; folders: string[]; facts?: true; terms?: true; materials?: true } | null
  untilDay: string | null
  timeZone: string
}

export class ShareStandIn {
  readonly sqlite: Database
  readonly mail = new RecordingEmailSender()
  /** R2, one bucket for every project, as the server's `HISTORY`. */
  readonly bucket = new FakeBucket()
  /** R2, one bucket for every project, as the server's `MATERIAL_FILES` (MB-3). */
  readonly fileBucket = new FakeFileBucket()
  readonly rooms = new Map<string, Room>()
  /** Who each browser is signed in as. */
  readonly signedIn = new Map<BrowserContext, StandInPerson>()
  /** Every request, as `METHOD path`, in order. */
  readonly asked: string[] = []
  /** The addresses a sign-in code was sent to. */
  readonly codes: string[] = []
  /** Every frame a person's studio sent a project, by its kind, and when it came (COST-1's
   *  checks count the batches and the carets). */
  readonly received: { projectId: string; userId: string; kind: string; at: number }[] = []
  private readonly db: ReturnType<typeof d1OverSqlite>
  private readonly studio: string
  private ids = 0
  /** Each project's id by its sender and create key, as the Worker makes it once (ACCT-3). */
  private readonly mintedIds = idsByCreateKey(() => `shared-${(this.ids += 1)}`)
  /** The Notebook's is worked out from its one key, as every studio works it out too (ADR 0262). */
  private readonly projectIds = (userId: string, createKey: string) => (createKey === HOME_CREATE_KEY ? keyedProjectId : this.mintedIds)(userId, createKey)
  private closed = false
  /** Browsers the server cannot be reached from: their requests fail as a network does, and
   *  their sockets are closed and refused (`cut`). */
  private readonly unreachable = new Set<BrowserContext>()
  private readonly versions = new Map<BrowserContext, number>()
  /** How long a studio's `POST /api/projects` waits before the server answers it (`holdCreates`). */
  private createDelayMs = 0
  /** How long a material's file sent by a studio waits before the server takes it (`holdFiles`). */
  private fileDelayMs = 0
  /** Each browser's open sockets, for `cut`. */
  private readonly socketsOf = new Map<BrowserContext, Set<ProjectSocket & { open: boolean }>>()
  /** How far the projects' objects' clock runs ahead of the real one (`sendCommentEmails`, `timePasses`). */
  private aheadMs = 0

  constructor(baseURL: string | undefined) {
    if (!DatabaseSync) throw new Error('node:sqlite is needed for the share server stand-in')
    this.studio = new URL(baseURL!).origin
    this.sqlite = migratedSqlite(DatabaseSync)
    this.db = d1OverSqlite(this.sqlite)
  }

  /** The account for `name`, made the first time it is asked for. */
  person(name: string, email = `${name}@example.com`, createdAt = Date.now()): StandInPerson {
    const found = this.sqlite.prepare('SELECT id, name, email FROM "user" WHERE email = ?').get(email) as StandInPerson | undefined
    if (found) return found
    // The id travels in a request header, which holds no Arabic letter.
    const id = `user-${encodeURIComponent(name)}`
    const at = new Date(createdAt).toISOString()
    this.sqlite
      .prepare('INSERT INTO "user" (id, name, email, emailVerified, image, createdAt, updatedAt) VALUES (?, ?, ?, 1, NULL, ?, ?)')
      .run(id, name, email, at, at)
    return { id, name, email }
  }

  /** `person`'s account holds the profile picture at `address`, as after a Google sign-in (S-16). */
  setPicture(person: StandInPerson, address: string): void {
    this.sqlite.prepare('UPDATE "user" SET image = ? WHERE id = ?').run(address, person.id)
  }

  /** The browser is signed in as `person`, as after a code. */
  signIn(context: BrowserContext, person: StandInPerson): void {
    this.signedIn.set(context, person)
  }

  /** The browser's requests to the server, and its project sockets, answered here. */
  async attach(context: BrowserContext): Promise<void> {
    await context.route(`${SERVER}/**`, (route) => this.answer(context, route))
    await context.routeWebSocket(LIVE, (socket) => this.join(context, socket))
  }

  private readonly outOf = new Map<BrowserContext, string[]>()
  private wentOut(context: BrowserContext, words: string): void {
    this.outOf.set(context, [...(this.outOf.get(context) ?? []), words])
  }
  /** Every word this server ever sent this browser, by the project's socket and in its answers. */
  everythingSent(context: BrowserContext): string {
    return (this.outOf.get(context) ?? []).join('\n')
  }

  /** The server can no longer be reached from this browser, as a network gone: every socket of
   *  its drops, and every request fails until `restore`. */
  cut(context: BrowserContext): void {
    this.unreachable.add(context)
    for (const socket of this.socketsOf.get(context) ?? []) socket.close(1006, '')
  }

  /** This browser runs a studio that speaks an earlier protocol, or this one again (`null`): its project
   *  sockets are answered as the Worker answers one (C9-2). */
  older(context: BrowserContext, protocol: number | null): void {
    if (protocol === null) this.versions.delete(context)
    else this.versions.set(context, protocol)
  }

  /** The network is back for this browser. */
  restore(context: BrowserContext): void {
    this.unreachable.delete(context)
  }

  private readonly farBy = new Map<BrowserContext, number>()
  /** What the server says on this browser's project socket arrives `ms` late from now on, in its
   *  order, as from a server that is far away and not on this computer. */
  far(context: BrowserContext, ms: number): void {
    this.farBy.set(context, ms)
  }

  /** Every project a studio sends from now on is answered `ms` late, as over a slow network; a
   *  browser cut off (`cut`) or a tab closed meanwhile never hears the answer, though the server
   *  made the project. */
  holdCreates(ms: number): void {
    this.createDelayMs = ms
  }

  /** Every material's file a studio sends from now on reaches the server `ms` late, as a large
   *  file over a slow network: a browser cut off (`cut`) or a tab closed meanwhile never
   *  delivers it. */
  holdFiles(ms: number): void {
    this.fileDelayMs = ms
  }

  /** `owner` adds `person`, who has an account, to the project at `role`, with no email, or with
   *  the invitation's email when `notify` (it lands in `mail`); with `limits`, to some pages, or
   *  until a day (C9-12). */
  async share(projectId: string, owner: StandInPerson, person: StandInPerson, role: 'editor' | 'commenter' | 'viewer', notify = false, limits?: StandInLimits): Promise<void> {
    const headers = new Headers({ Origin: this.studio, 'Content-Type': 'application/json' })
    const body = JSON.stringify({ emails: [person.email], ...(limits ? { limited: { role, ...limits } } : { role }), notify, note: '', lang: 'en' })
    const response = await this.worker(new URL(`${SERVER}/api/projects/${projectId}/people?protocol=${SHARED_PROJECT_PROTOCOL}`), 'POST', headers, owner, body)
    if (response?.status !== 200) throw new Error(`${person.email} was not added: ${response?.status}`)
  }

  /** `owner` changes a member's role, through the Worker's own route, as the Share window does. */
  async setRole(projectId: string, owner: StandInPerson, person: StandInPerson, role: 'editor' | 'commenter' | 'viewer'): Promise<void> {
    const headers = new Headers({ Origin: this.studio, 'Content-Type': 'application/json' })
    const response = await this.worker(new URL(`${SERVER}/api/projects/${projectId}/people/${person.id}?protocol=${SHARED_PROJECT_PROTOCOL}`), 'PUT', headers, owner, JSON.stringify({ role }))
    if (!response?.ok) throw new Error(`the role was not changed: ${response?.status}`)
  }

  /** `owner` changes which pages somebody has, or until when, as the Share window does (C9-12). */
  async setLimits(projectId: string, owner: StandInPerson, person: StandInPerson, limits: StandInLimits): Promise<void> {
    const headers = new Headers({ Origin: this.studio, 'Content-Type': 'application/json' })
    const response = await this.worker(new URL(`${SERVER}/api/projects/${projectId}/people/${encodeURIComponent(person.id)}?protocol=${SHARED_PROJECT_PROTOCOL}`), 'PUT', headers, owner, JSON.stringify({ limits }))
    if (!response?.ok) throw new Error(`the pages were not changed: ${response?.status}`)
  }

  /** `owner` sets the project's general access, through the Worker's own route: "Anyone with the
   *  link" at `access`, or `off` for Restricted (S-13). */
  async setLinkAccess(projectId: string, owner: StandInPerson, access: 'editor' | 'commenter' | 'viewer' | 'off'): Promise<void> {
    const headers = new Headers({ Origin: this.studio, 'Content-Type': 'application/json' })
    const response = await this.worker(new URL(`${SERVER}/api/projects/${projectId}/general-access?protocol=${SHARED_PROJECT_PROTOCOL}`), 'PUT', headers, owner, JSON.stringify({ access }))
    if (response?.status !== 200) throw new Error(`the link was not set: ${response?.status}`)
  }

  /** `person`, who can see the project, asks its owner for edit access, through the Worker's own
   *  route (S-12), as "Request edit access" sends it. */
  async requestAccess(projectId: string, person: StandInPerson, note = ''): Promise<void> {
    const headers = new Headers({ Origin: this.studio, 'Content-Type': 'application/json' })
    const body = JSON.stringify(note === '' ? { lang: 'en' } : { lang: 'en', note })
    const response = await this.worker(new URL(`${SERVER}/api/projects/${projectId}/requests?protocol=${SHARED_PROJECT_PROTOCOL}`), 'POST', headers, person, body)
    if (!response?.ok) throw new Error(`the request was not sent: ${response?.status}`)
  }

  /** `owner` asks `person`, a member, to become the project's owner, through the Worker's own
   *  route (S-8), as the role pop-up's Transfer ownership sends it. */
  async offerOwnership(projectId: string, owner: StandInPerson, person: StandInPerson): Promise<void> {
    const headers = new Headers({ Origin: this.studio, 'Content-Type': 'application/json' })
    const body = JSON.stringify({ userId: person.id, lang: 'en' })
    const response = await this.worker(new URL(`${SERVER}/api/projects/${projectId}/transfer?protocol=${SHARED_PROJECT_PROTOCOL}`), 'POST', headers, owner, body)
    if (!response?.ok) throw new Error(`the transfer was not offered: ${response?.status}`)
  }

  /**
   * The comment emails the project's object is keeping, sent now (S-9): its clock is moved on by
   * the wait a notice keeps (`NOTICE_WAIT_MS`) and its alarm runs, as the server's would when it
   * came due. The emails land in `mail`, written by the server's own mailer.
   */
  async sendCommentEmails(projectId: string): Promise<void> {
    const room = this.rooms.get(projectId)
    if (!room) return
    this.aheadMs += NOTICE_WAIT_MS
    await room.core.onAlarm()
  }

  /** `ms` go by at the server: every object's clock moves on, and its alarm runs. */
  async timePasses(ms: number): Promise<void> {
    this.aheadMs += ms
    for (const room of this.rooms.values()) await room.core.onAlarm()
  }

  /** Every object's timers stopped and its sockets closed. */
  close(): void {
    this.closed = true
    for (const room of this.rooms.values()) {
      if (room.alarm.timer) clearTimeout(room.alarm.timer)
      for (const socket of room.sockets) socket.open = false
    }
  }

  /** The people with a role on `projectId`, from the list's own table. */
  members(projectId: string): { userId: string; role: string }[] {
    return this.sqlite.prepare('SELECT user_id AS userId, role FROM project_member WHERE project_id = ? ORDER BY user_id').all(projectId) as { userId: string; role: string }[]
  }

  /** A document's words as the project's object holds them now; `null` when it holds none. */
  textOf(projectId: string, documentId: string): string | null {
    return this.rooms.get(projectId)?.core.currentDocument(documentId)?.doc.textContent ?? null
  }

  /** The sections each answer in the project covers, in the order they are covered. */
  covered(projectId: string): string[][] {
    const rows = this.room(projectId).db.prepare('SELECT * FROM record').all() as Record<string, unknown>[]
    return rows.flatMap((row) => {
      const kept = Object.values(row).find((value) => typeof value === 'string' && value.includes('"covers"'))
      if (typeof kept !== 'string') return []
      return [(JSON.parse(kept) as { verdict: { covers: { id: string }[] } }).verdict.covers.map(({ id }) => id)]
    })
  }

  /** The names of one page's versions, oldest first. */
  versionsOf(projectId: string, documentId: string): string[] {
    const { collections } = this.room(projectId).core.exportContent()!
    return Object.values(collections.versions ?? {})
      .filter((version) => version.docId === documentId)
      .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)))
      .map(({ label }) => String(label))
  }

  /** Every record the project's object holds of these kinds, as it stands now (C9-2). */
  recordsOf<Kept>(projectId: string, collection: string): Kept[] {
    return Object.values(this.room(projectId).core.exportContent()?.collections[collection] ?? {}) as unknown as Kept[]
  }

  /** Whether anything the server keeps of the project says `words`: any row of its database, any
   *  version or file in its buckets (C9-4). */
  holds(projectId: string, words: string): boolean {
    const { db } = this.room(projectId)
    const tables = db.prepare(`SELECT name FROM sqlite_master WHERE type = 'table'`).all() as { name: string }[]
    if (tables.some(({ name }) => JSON.stringify(db.prepare(`SELECT * FROM "${name}"`).all()).includes(words))) return true
    const ofProject = ([key]: [string, unknown]) => key.startsWith(`${projectId}/`)
    return (
      [...this.bucket.objects].filter(ofProject).some(([, { body }]) => body.includes(words)) ||
      [...this.fileBucket.objects].filter(ofProject).some(([, { bytes }]) => new TextDecoder().decode(bytes).includes(words))
    )
  }

  /** The projects `person` owns on the server, by name. */
  ownedBy(person: StandInPerson): { id: string; name: string }[] {
    return this.sqlite.prepare('SELECT id, name FROM shared_project WHERE owner_user_id = ? ORDER BY created_at').all(person.id) as { id: string; name: string }[]
  }

  private sessions(): SessionReader {
    return {
      personFor: (request) => {
        const id = request.headers.get(PERSON_HEADER)
        // The account's picture with it, as Better Auth's session carries `image` (S-16).
        const row = id ? (this.sqlite.prepare('SELECT id, name, email, image FROM "user" WHERE id = ?').get(id) as (StandInPerson & { image: string | null }) | undefined) : undefined
        return Promise.resolve(row ?? null)
      },
    }
  }

  private namespace(): ProjectRoomNamespace {
    return {
      idFromName: (name) => name,
      get: (id) => ({ fetch: (request) => this.roomFetch(String(id), request) }),
    }
  }

  private room(projectId: string): Room {
    const existing = this.rooms.get(projectId)
    if (existing) return existing
    const { sql, db } = sqliteProjectSql(DatabaseSync!)
    const store = new ProjectRoomStore(sql)
    const sockets = new Set<ProjectSocket & { open: boolean }>()
    const alarm: Room['alarm'] = { at: null, timer: null }
    const sharing = new D1SharingStore(this.db)
    const core: ProjectRoomCore = new ProjectRoomCore({
      store,
      sockets: { sockets: () => [...sockets].filter((socket) => socket.open) },
      alarms: {
        get: () => Promise.resolve(alarm.at),
        set: (scheduledTimeMs) => {
          if (alarm.timer) clearTimeout(alarm.timer)
          alarm.at = scheduledTimeMs
          alarm.timer = setTimeout(() => {
            alarm.at = null
            alarm.timer = null
            if (!this.closed) void core.onAlarm()
          }, Math.max(0, scheduledTimeMs - Date.now()))
          return Promise.resolve()
        },
        clear: () => {
          if (alarm.timer) clearTimeout(alarm.timer)
          alarm.at = null
          alarm.timer = null
          return Promise.resolve()
        },
      },
      history: this.bucket,
      files: this.fileBucket,
      nowMs: () => Date.now() + this.aheadMs,
      newId: () => `socket-${(this.ids += 1)}`,
      touch: async (id, at, bytes) => {
        await sharing.touch(id, at)
        await sharing.setBytes(id, bytes)
      },
      storageFull: async (id) => (await sharing.bytesOfOwnerOf(id)) >= LIMITS_ON_USE.storageBytes,
      rename: (id, name) => sharing.rename(id, name),
      // The comment emails, as `apps/share/src/index.ts` sends them (S-9), into `mail`.
      notices: new CommentNoticeMailer({ directory: new D1NoticeStore(this.db), emailSender: this.mail, emailFrom: 'no-reply@katibstudio.com', studioUrl: this.studio }),
    })
    const room: Room = { core, store, db, sockets, alarm }
    this.rooms.set(projectId, room)
    return room
  }

  /** The project's object, as `ProjectRoom.fetch` in `apps/share/src/index.ts` answers the Worker. */
  private async roomFetch(projectId: string, request: Request): Promise<Response> {
    const url = new URL(request.url)
    if (request.method === 'POST' && url.pathname === '/purge') {
      const room = this.room(projectId)
      await room.core.purge()
      if (room.alarm.timer) clearTimeout(room.alarm.timer)
      this.rooms.delete(projectId)
      return new Response('purged', { status: 200 })
    }
    const room = this.room(projectId)
    const history = await handleRoomHistoryRequest(room.core, request)
    if (history) return history
    const catchUp = await handleRoomCatchUpRequest(room.core, request)
    if (catchUp) return catchUp
    const file = await handleRoomFileRequest(room.core, request)
    if (file) return file
    const deleted = await handleRoomDeleteRequest(room.core, request)
    if (deleted) return deleted
    if (request.method === 'POST' && url.pathname === '/create') {
      const ownerId = request.headers.get(PROJECT_HEADERS.userId)!
      const reading = readProjectSeed(await request.json())
      if (!reading.ok) return new Response('Not a project.', { status: 400 })
      const outcome = await room.core.create(projectId, ownerId, reading.seed)
      return new Response(outcome, { status: outcome === 'created' ? 201 : 409 })
    }
    const told = await handleRoomAccessRequest(room.core, request)
    if (told) return told
    return new Response('Not found.', { status: 404 })
  }

  private async answer(context: BrowserContext, route: Route): Promise<void> {
    const request = route.request()
    const url = new URL(request.url())
    const method = request.method()
    this.asked.push(`${method} ${url.pathname}`)
    if (this.unreachable.has(context)) return route.abort('internetdisconnected')
    const origin = request.headers()['origin'] ?? this.studio
    const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true', Vary: 'Origin' }
    const json = (value: unknown, status = 200) =>
      route.fulfill({ status, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(value) })
    const person = this.signedIn.get(context) ?? null
    const body = request.postData() ?? ''

    if (url.pathname === '/api/switch') return json({ signIn: 'open', google: false })
    if (url.pathname.startsWith('/api/auth/') || url.pathname.startsWith('/api/account/')) {
      if (method === 'OPTIONS') {
        return route.fulfill({ status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } })
      }
      if (url.pathname === '/api/auth/get-session') return json(person ? { user: person, session: { userId: person.id } } : null)
      if (url.pathname === '/api/auth/email-otp/send-verification-otp') {
        this.codes.push(String((JSON.parse(body) as { email?: string }).email))
        return json({ success: true })
      }
      if (url.pathname === '/api/auth/sign-in/email-otp') {
        const { email, otp } = JSON.parse(body) as { email: string; otp: string }
        if (otp !== SIGN_IN_CODE) return json({ code: 'INVALID_OTP' }, 400)
        const signed = this.person(email.split('@')[0]!, email)
        this.signIn(context, signed)
        return json({ user: signed, token: 'stand-in' })
      }
      if (url.pathname === '/api/auth/sign-out') {
        this.signedIn.delete(context)
        return json({ success: true })
      }
      if (url.pathname === '/api/account/notifications') return json({ comments: 'all' })
      // The account's export, as `accountRoutes.ts` answers it (ACCT-1): the account's rows,
      // then every project the person owns, whole, as its object holds it.
      if (url.pathname === '/api/account/export') {
        if (!person) return json({ error: 'signed-out' }, 401)
        const data = await new D1ProjectStore(this.db).exportFor(person.id)
        const projects = data.memberships
          .filter((membership) => membership.role === 'owner')
          .map((membership) => ({ id: membership.projectId, name: membership.projectName, content: this.room(membership.projectId).core.exportContent() }))
        return json({ account: person, ...data, projects })
      }
      // Deleting the account, as Better Auth's `deleteUser` runs it (`auth.ts`, S-12): every
      // project the person owns goes with its data, then the person, signed out everywhere.
      if (url.pathname === '/api/auth/delete-user') {
        if (!person) return json({ error: 'signed-out' }, 401)
        await releaseProjectsBeforeAccountDeletion(new D1ProjectStore(this.db), person.id, async (projectId) => {
          return (await this.roomFetch(projectId, new Request(`${SERVER}/purge`, { method: 'POST' }))).ok
        })
        this.sqlite.prepare('DELETE FROM "user" WHERE id = ?').run(person.id)
        for (const [signedContext, signed] of this.signedIn) if (signed.id === person.id) this.signedIn.delete(signedContext)
        return json({ success: true })
      }
      return json({ error: 'not-found' }, 404)
    }

    if (method === 'POST' && url.pathname === '/api/projects' && this.createDelayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.createDelayMs))
      // The project reached the server, but its answer never reaches the studio: the network
      // went, or the tab was closed, while the server made it (ACCT-3's create key).
      const cutOff = this.unreachable.has(context)
      if (cutOff || request.frame().page().isClosed()) {
        await this.worker(url, method, new Headers(request.headers()), person, request.postDataBuffer() ?? undefined)
        if (cutOff) return route.abort('internetdisconnected').catch(() => {})
        return
      }
    }
    if (method === 'PUT' && FILE.test(url.pathname) && this.fileDelayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.fileDelayMs))
      // The network went, or the tab was closed, before the whole file arrived: nothing reaches
      // the server, and the page (if it is still there) hears a failed request.
      if (this.unreachable.has(context)) return route.abort('internetdisconnected').catch(() => {})
      if (request.frame().page().isClosed()) return
    }
    const read = method === 'GET' || method === 'HEAD' || method === 'OPTIONS'
    // Binary-safe (MB-3's own bytes): `postData()` decodes as text and mangles anything that
    // is not valid UTF-8 (a PNG's own magic byte, 0x89, came back as the replacement
    // character); `postDataBuffer()` is the same bytes the browser sent, untouched.
    const response = await this.worker(url, method, new Headers(request.headers()), person, read ? undefined : (request.postDataBuffer() ?? undefined))
    if (!response) return json({ error: 'not-found' }, 404)
    const answerHeaders: Record<string, string> = {}
    response.headers.forEach((value, name) => {
      answerHeaders[name] = value
    })
    const answered = Buffer.from(await response.arrayBuffer())
    this.wentOut(context, answered.toString())
    return route.fulfill({ status: response.status, headers: answerHeaders, body: answered })
  }

  /** A project put on the server by `person` through the Worker's own `POST /api/projects`, as
   *  a studio sends it, with a create key of its own; its id. */
  async createProject(person: StandInPerson, seed: unknown): Promise<string> {
    const headers = new Headers({ Origin: this.studio, 'Content-Type': 'application/json' })
    const sent = JSON.stringify({ ...(seed as object), createKey: newCreateKey() })
    const response = await this.worker(new URL(`${SERVER}/api/projects?protocol=${SHARED_PROJECT_PROTOCOL}`), 'POST', headers, person, sent)
    const body = (await response!.json()) as { id?: string }
    if (response!.status !== 201 || !body.id) throw new Error(`the project was not created: ${response!.status}`)
    return body.id
  }

  /** The Worker's own routes, as `index.ts` reaches them, for `person`. `body` is a `Buffer` for
   *  anything forwarded from a real request (binary-safe), or a string for a call this stand-in
   *  makes itself (`createProject`, always JSON). */
  private worker(url: URL, method: string, headers: Headers, person: StandInPerson | null, body: string | Uint8Array | undefined): Promise<Response | null> {
    headers.delete(PERSON_HEADER)
    if (person) headers.set(PERSON_HEADER, person.id)
    // `Uint8Array`'s own buffer is typed `ArrayBufferLike` (it may be a `SharedArrayBuffer`),
    // narrower than `BodyInit` asks; copying into a fresh one (never a `SharedArrayBuffer`
    // here) satisfies it without a cast.
    const forwarded = new Request(url, { method, headers, body: typeof body === 'string' ? body : body ? new Uint8Array(body) : undefined })
    const sharing = {
      allowedOrigins: [this.studio],
      sessions: this.sessions(),
      store: new D1SharingStore(this.db),
      rooms: this.namespace(),
      emailSender: this.mail,
      emailFrom: 'no-reply@katibstudio.com',
      studioUrl: this.studio,
      newId: () => `invitation-${(this.ids += 1)}`,
      nowMs: () => Date.now(),
      visitors: new D1VisitorLimiter(this.db),
      catchUp: new D1NoticeStore(this.db),
    }
    return handleProjectRequest(forwarded, url, {
      allowedOrigins: [this.studio],
      sessions: this.sessions(),
      projects: new D1ProjectStore(this.db),
      rooms: this.namespace(),
      projectIdFor: this.projectIds,
      nowMs: () => Date.now(),
      closedSocket: () => new Response(null, { status: 500 }),
      visitors: new D1VisitorLimiter(this.db),
      sharing,
    })
  }

  /** The project's socket, joined to its object after the Worker's own checks, its own
   *  `admitToProject`: a person with a role, or a visitor at an open link (S-13). */
  private async join(context: BrowserContext, socket: WebSocketRoute): Promise<void> {
    const projectId = decodeURIComponent(LIVE.exec(socket.url())![1]!)
    if (this.unreachable.has(context)) {
      await socket.close({ code: 1011, reason: 'unreachable' })
      return
    }
    const signedIn = this.signedIn.get(context)
    const headers = new Headers()
    if (signedIn) headers.set(PERSON_HEADER, signedIn.id)
    const url = new URL(socket.url().replace(/^ws/, 'http'))
    const version = this.versions.get(context)
    if (version !== undefined && version < MIN_SHARED_PROJECT_PROTOCOL) {
      await socket.close({ code: UPDATE_REQUIRED_CLOSE_CODE, reason: 'Update required' })
      return
    }
    const admitted = await admitToProject(new Request(url, { headers }), url, projectId, {
      sessions: this.sessions(),
      projects: new D1ProjectStore(this.db),
      visitors: new D1VisitorLimiter(this.db),
      nowMs: () => Date.now(),
    })
    if (!admitted.ok) {
      // Somebody who has it no more is told so (C9-12); any other refused handshake a page hears as
      // 1006, to which a close is the nearest.
      await socket.close({ code: admitted.status === 403 ? ACCESS_ENDED_CLOSE_CODE : 1011, reason: 'refused' })
      return
    }
    // The requests waiting, for someone who may answer them, as the Worker's own route counts
    // them into the object's headers (`handleProjectRequest`, S-16).
    const answers = admitted.person.protocol >= 4 && mayWith(admitted.person, 'share')
    const requestsWaiting = answers ? (await new D1SharingStore(this.db).pendingRequests(projectId, Date.now())).length : 0
    const person = { ...admitted.person, requestsWaiting }
    const room = this.room(projectId)
    let attachment: unknown
    const end: ProjectSocket & { open: boolean } = {
      open: true,
      send: (data) => {
        if (!end.open) return
        this.wentOut(context, data)
        const late = this.farBy.get(context) ?? 0
        if (late === 0) socket.send(data)
        else setTimeout(() => end.open && socket.send(data), late)
      },
      close: (code, reason) => {
        if (!end.open) return
        end.open = false
        ofContext.delete(end)
        room.sockets.delete(end)
        void room.core.onClose(end)
        // 1006 cannot be sent; a dropped network closes with no code at all.
        void socket.close(code === 1006 ? {} : { code, reason })
      },
      getAttachment: () => (attachment === undefined ? undefined : structuredClone(attachment)),
      setAttachment: (value) => {
        attachment = structuredClone(value)
      },
    }
    room.sockets.add(end)
    const ofContext = this.socketsOf.get(context) ?? new Set()
    ofContext.add(end)
    this.socketsOf.set(context, ofContext)
    socket.onMessage((message) => {
      const text = typeof message === 'string' ? message : message.toString('utf8')
      let kind = 'unread'
      try {
        kind = String((JSON.parse(text) as { t?: unknown }).t)
      } catch {
        // not a frame this list can name
      }
      this.received.push({ projectId, userId: person.userId, kind, at: Date.now() })
      if (end.open) void room.core.onMessage(end, text)
    })
    socket.onClose(() => {
      ofContext.delete(end)
      if (!end.open && !room.sockets.has(end)) return
      end.open = false
      room.sockets.delete(end)
      void room.core.onClose(end)
    })
    room.core.accept(end, person)
  }
}

/** What a project's words are, for `projectSeed`. */
export interface SeedWords {
  project: string
  document: string
  heading: string
  body: string
}

/**
 * A one-document project as a studio sends it to `POST /api/projects` (`buildProjectSeed` in
 * core): its records by core's own `projectRecords`, its manuscript by the canvas schema.
 * A blank line in the body is a new paragraph, as the studio keeps it: left inside one, the browser
 * reads it back as two spaces, and the first letter typed there replaces the rest of the line.
 * `more` is what else the document holds: its materials and their links; `takes`, its sections' takes;
 * `facts`, what the project's own record says beside its type.
 */
export function projectSeed(words: SeedWords, ids = { project: 'project-seeded', document: 'doc-seeded' }, more: Partial<StudioDocument> = {}, takes?: DocTakes, facts: Record<string, unknown> = {}): unknown {
  const now = '2026-09-26T09:00:00.000Z'
  const document = {
    id: ids.document,
    projectId: ids.project,
    title: words.document,
    formatId: 'format.long-video',
    status: 'draft' as const,
    sections: [{ id: 's1', title: words.heading, body: words.body }],
    notes: '',
    materials: [],
    createdAt: now,
    updatedAt: now,
    ...more,
  }
  const project = { id: ids.project, title: words.project, createdAt: now, updatedAt: now, documentIds: [document.id], sharedMaterials: [], metadata: { projectTypeId: 'project.long-video', ...facts } }
  const s = canvasSchema
  const manuscript = s.node('doc', null, [
    s.node('title', null, [s.text(words.document)]),
    s.node('section', { id: 's1' }, [s.node('heading', null, [s.text(words.heading)]), ...words.body.split(PARAGRAPH_BREAK).map((paragraph) => s.node('paragraph', null, [s.text(paragraph)]))]),
  ])
  return buildProjectSeed({ project, documents: [document], takes: takes ? { [document.id]: takes } : {}, cuts: {}, savedLines: [] }, () => manuscript.toJSON())
}
