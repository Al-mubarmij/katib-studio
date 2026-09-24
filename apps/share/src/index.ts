/**
 * The relay Worker for BOTH links ADR 0235 describes: the live co-writing link
 * (T1-1, `/live/:sessionId`) and the reader's link (L-1, `/api/pages/*`, `/p/*`).
 * This file stays what it always was for T1 — routing, the origin check, and the
 * thin adapter onto `SessionRoomCore` — and gains the same shape for L-1: it
 * constructs the real D1/R2/crypto bindings (`pagesStore.ts`, `pagesRandom.ts`)
 * and hands them to `PagesCore`/`handlePagesRequest`, which know nothing about
 * Cloudflare, the same split `room.ts` already keeps. So the untested part (real
 * `WebSocketPair`/`DurableObjectState`/`D1Database`/`R2Bucket` glue, which plain
 * `vitest` cannot exercise) stays obviously small and confined to this one file.
 *
 * `env.SESSION` is typed here as `SessionNamespace`, a small structural interface
 * with just the two calls this file makes (`idFromName`, `get(id).fetch`) —
 * narrower than the ambient `DurableObjectNamespace` from @cloudflare/workers-types,
 * on purpose: a real `DurableObjectNamespace` satisfies it for free (structural
 * typing), and `index.test.ts` can hand it a plain fake with no Cloudflare types
 * involved at all.
 *
 * The one thing this file borrows from `@katib/core/liveSession` is
 * `base64UrlToBytes`, to check a path segment has the shape `newSessionId()`
 * produces — see `room.ts`'s header for why that subpath import is safe (it pulls
 * in only that one small module, never the rest of core). L-1's own wire contract,
 * `@katib/core/handoffPage`, is a SEPARATE subpath, imported only by `pagesRoutes.ts`
 * and `pagesCore.ts` — the two links stay two mechanisms, never one shared module.
 *
 * Accounts (S-2, ADR 0236) are a third mechanism beside the two links, the first piece of
 * the project server this Worker grows into: `/api/auth/*` (Better Auth, `auth.ts`),
 * `/api/switch` (`signInSwitch.ts`) and, since S-4, `GET /api/account/export` ("Download
 * your data" in the studio's Account window), all routed by `accountRoutes.ts`. This file
 * builds Better Auth per request over `env.DB`, the email binding and the secrets, as it
 * builds `PagesCore`; with no `BETTER_AUTH_SECRET` those routes answer 503 and nothing
 * else changes.
 *
 * Shared projects (S-3, ADR 0236) are the fourth: `POST /api/projects` and
 * `GET /api/projects/:id/live`, routed by `projectRoutes.ts`, and one Durable Object per
 * shared project, `ProjectRoom`, whose logic is `ProjectRoomCore` (`projectRoom.ts`) over its
 * own SQLite storage (`projectRoomStore.ts`), with history snapshots in the `HISTORY` bucket.
 * The adapter below is the same thin translation `SessionRoom` is.
 *
 * Sharing (S-5, ADR 0236) is every other `/api/projects` route (`sharingRoutes.ts`, reached
 * through `projectRoutes.ts`): a person's projects, the people with access, inviting, roles,
 * removal, the link's access and requests for access, with their emails, and each change of
 * access passed on to the project's object (`/access` below).
 *
 * Members (S-8, ADR 0236) are more of the same routes (`sharingRoutes.ts`): an ownership transfer
 * and its answer, leaving, stopping sharing and deleting; the last two ask the project's object
 * to `/purge` itself (below), and deleting an account does the same for the projects its person
 * owned alone.
 *
 * Version history (S-7, ADR 0236) is `/api/projects/:id/documents/:documentId/versions…`
 * (`historyRoutes.ts`, reached the same way): the object answers its `/history` calls from the
 * `history` table of its own storage and the snapshots in the `HISTORY` bucket.
 *
 * Comment emails (S-9, ADR 0236) are sent by each project's object, which keeps a notice for
 * every comment and reply and emails them a few minutes later (`commentNotices.ts`), reading the
 * project's people and their choices from `env.DB`; `GET|PUT /api/account/notifications`
 * (`accountRoutes.ts`) is the studio's Notifications window.
 */

import { base64UrlToBytes } from '@katib/core/liveSession'
import { SessionRoomCore, type RoomSocket, type RoomStorage, type SocketRegistry } from './room'
import { PagesCore } from './pagesCore'
import { D1PageStore, R2ObjectStore } from './pagesStore'
import { CryptoRandomSource } from './pagesRandom'
import { handlePagesRequest } from './pagesRoutes'
import { buildHandoffResponse } from './pageRewrite'
import { handleAccountRequest } from './accountRoutes'
import { buildAuth, sessionReader, type Auth } from './auth'
import { CloudflareEmailSender, RecordingEmailSender, type EmailSender, type SendEmailBinding } from './email'
import { D1NoticeStore, D1ProjectStore, D1SharingStore } from './projectsStore'
import { CommentNoticeMailer } from './commentNoticeMailer'
import { readSignInSwitch, type SignInSwitch } from './signInSwitch'
import { handleRoomHistoryRequest } from './historyRoutes'
import { handleProjectRequest, PROJECT_HEADERS, type ProjectRoomNamespace } from './projectRoutes'
import { purgeRoom } from './sharingRoutes'
import { ProjectRoomCore, readProjectAccess, readProjectSeed, type HistoryBucket, type ProjectPerson, type ProjectSocket } from './projectRoom'
import { ProjectRoomStore, type ProjectSql } from './projectRoomStore'
import { isId, isProjectRole } from '@katib/core/sharedProject'

/** The public site's privacy page — named in the banner every served page carries. */
const DEFAULT_PRIVACY_URL = 'https://katibstudio.com/en/privacy'

/** The server's own address for Better Auth, when `BETTER_AUTH_URL` is not set. */
const DEFAULT_AUTH_URL = 'https://share.katibstudio.com'

/** The sign-in code's sender, when `EMAIL_FROM` is not set. */
const DEFAULT_EMAIL_FROM = 'no-reply@katibstudio.com'

/** The studio, for a shared project's link (`?project=<id>`), when `STUDIO_URL` is not set. */
const DEFAULT_STUDIO_URL = 'https://app.katibstudio.com'

const PLAIN_TEXT_HEADERS = {
  'Content-Type': 'text/plain; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex',
  'Cache-Control': 'no-store',
  // Deny-all: this Worker serves plain text or upgrades a WebSocket, nothing else,
  // so nothing here should ever load a script, a style, or a subresource.
  'Content-Security-Policy': "default-src 'none'",
} as const

function textResponse(body: string, status = 200): Response {
  return new Response(`${body}\n`, { status, headers: PLAIN_TEXT_HEADERS })
}

/**
 * A session id's shape, exactly as `@katib/core/liveSession`'s `newSessionId()`
 * produces it: 128 random bits, base64url, no padding. Uses core's own decoder
 * rather than a second, hand-written length/alphabet check — one fact, one home.
 */
function isValidSessionId(sessionId: string): boolean {
  return base64UrlToBytes(sessionId)?.length === 16
}

const DEFAULT_ALLOWED_ORIGINS = [
  'https://app.katibstudio.com',
  'http://localhost:5175',
  'http://localhost:5176',
  'http://localhost:4173',
]

function allowedOrigins(env: Env): string[] {
  const configured = env.ALLOWED_ORIGINS?.split(',').map((origin) => origin.trim()).filter((origin) => origin !== '')
  return configured && configured.length > 0 ? configured : DEFAULT_ALLOWED_ORIGINS
}

/** The one shape this file needs from the real `DurableObjectNamespace` binding. */
export interface SessionNamespace {
  idFromName(name: string): unknown
  get(id: unknown): { fetch(request: Request): Promise<Response> }
}

export interface Env {
  SESSION: SessionNamespace
  ALLOWED_ORIGINS?: string
  /** Where served pages live, e.g. `https://share.katibstudio.com`. Set in `wrangler.jsonc`. */
  PUBLIC_ORIGIN?: string
  /** L-1's own bindings — the reader's link. */
  DB: D1Database
  PAGES: R2Bucket
  ASSETS: Fetcher
  PRIVACY_URL?: string
  /** Accounts (S-2). `SIGN_IN` is `"allow-list"` (the default) or `"open"`; see `signInSwitch.ts`. */
  SIGN_IN?: string
  /** Comma-separated email addresses that may sign in while `SIGN_IN` is `"allow-list"`. */
  SIGN_IN_ALLOW?: string
  /** A secret, set at deploy (`wrangler secret put`), never in a file. */
  BETTER_AUTH_SECRET?: string
  BETTER_AUTH_URL?: string
  /** Both secrets, or neither: Google is offered only when both are set. */
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
  /** Cloudflare Email Service's `send_email` binding. Absent: codes are logged, never sent. */
  EMAIL?: SendEmailBinding
  EMAIL_FROM?: string
  /** The studio's address, for a shared project's link in the sharing emails (S-5). */
  STUDIO_URL?: string
  /** Shared projects (S-3): one Durable Object per project, and the bucket its history goes to. */
  PROJECT: ProjectRoomNamespace
  HISTORY: R2Bucket
}

function buildPagesCore(env: Env): PagesCore {
  return new PagesCore(
    new D1PageStore(env.DB),
    new R2ObjectStore(env.PAGES),
    { nowMs: () => Date.now() },
    new CryptoRandomSource(),
  )
}

function emailSenderFor(env: Env): EmailSender {
  if (env.EMAIL) return new CloudflareEmailSender(env.EMAIL)
  // Local development with no binding: the code shows in the Worker's own log instead.
  return new RecordingEmailSender((email) => console.log(`[email not sent: no EMAIL binding] to ${email.to}: ${email.text}`))
}

/** `null` without `BETTER_AUTH_SECRET`: Better Auth never runs on its development default. */
function buildAuthFor(env: Env, signInSwitch: SignInSwitch, ctx: ExecutionContext | undefined): Auth | null {
  if (!env.BETTER_AUTH_SECRET) return null
  return buildAuth({
    database: env.DB,
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL ?? DEFAULT_AUTH_URL,
    trustedOrigins: allowedOrigins(env),
    signInSwitch,
    emailSender: emailSenderFor(env),
    emailFrom: env.EMAIL_FROM ?? DEFAULT_EMAIL_FROM,
    google: env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET }
      : null,
    projects: new D1ProjectStore(env.DB),
    // S-8: a project its person owns alone leaves the server with the account.
    purgeProject: (projectId) => purgeRoom(env.PROJECT, projectId),
    runInBackground: ctx ? (promise) => ctx.waitUntil(promise) : undefined,
  })
}

async function handleLiveUpgrade(request: Request, env: Env, sessionId: string): Promise<Response> {
  if (request.headers.get('Upgrade') !== 'websocket') {
    return textResponse('This address only accepts a connection that is starting a live session.', 426)
  }
  if (!isValidSessionId(sessionId)) {
    return textResponse('This session address is not valid.', 400)
  }
  // A WebSocket upgrade is not subject to CORS (confirmed first-hand,
  // developers.cloudflare.com, 2026-09-17) — this check is the only thing standing
  // between an unlisted site and this session.
  const origin = request.headers.get('Origin')
  if (!origin || !allowedOrigins(env).includes(origin)) {
    return textResponse('This site is not allowed to open a live session here.', 403)
  }

  const id = env.SESSION.idFromName(sessionId)
  return env.SESSION.get(id).fetch(request)
}

export default {
  async fetch(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname === '/' || url.pathname === '/health') {
      return textResponse('This relay carries a live co-writing session, and a link a writer can send someone to read and comment. It cannot read either one.')
    }

    const liveMatch = /^\/live\/([^/]+)$/.exec(url.pathname)
    if (liveMatch) return handleLiveUpgrade(request, env, liveMatch[1]!)

    if (
      url.pathname.startsWith('/api/auth') ||
      url.pathname === '/api/switch' ||
      url.pathname === '/api/account/export' ||
      url.pathname === '/api/account/notifications'
    ) {
      const signInSwitch = readSignInSwitch(env)
      const response = await handleAccountRequest(request, url, {
        allowedOrigins: allowedOrigins(env),
        signInSwitch,
        buildAuth: () => buildAuthFor(env, signInSwitch, ctx),
        googleOffered: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
        projects: new D1ProjectStore(env.DB),
        notifications: new D1NoticeStore(env.DB),
        nowMs: () => Date.now(),
      })
      if (response) return response
    }

    if (url.pathname === '/api/projects' || url.pathname.startsWith('/api/projects/')) {
      const auth = buildAuthFor(env, readSignInSwitch(env), ctx)
      const response = await handleProjectRequest(request, url, {
        allowedOrigins: allowedOrigins(env),
        sessions: auth ? sessionReader(auth) : null,
        projects: new D1ProjectStore(env.DB),
        rooms: env.PROJECT,
        newProjectId: () => crypto.randomUUID(),
        nowMs: () => Date.now(),
        sharing: {
          allowedOrigins: allowedOrigins(env),
          sessions: auth ? sessionReader(auth) : null,
          store: new D1SharingStore(env.DB),
          rooms: env.PROJECT,
          emailSender: emailSenderFor(env),
          emailFrom: env.EMAIL_FROM ?? DEFAULT_EMAIL_FROM,
          studioUrl: env.STUDIO_URL ?? DEFAULT_STUDIO_URL,
          newId: () => crypto.randomUUID(),
          nowMs: () => Date.now(),
        },
      })
      if (response) return response
    }

    if (url.pathname.startsWith('/api/pages') || url.pathname.startsWith('/p/')) {
      const response = await handlePagesRequest(request, url, {
        core: buildPagesCore(env),
        publicOrigin: env.PUBLIC_ORIGIN,
        allowedOrigins: allowedOrigins(env),
        privacyUrl: env.PRIVACY_URL ?? DEFAULT_PRIVACY_URL,
        renderPage: buildHandoffResponse,
      })
      if (response) return response
    }

    if (url.pathname.startsWith('/assets/')) return env.ASSETS.fetch(request)

    return textResponse('Not found.', 404)
  },

  /** The daily purge (L-1): expired pages' R2 objects, long-ended rows, old rate-limit buckets. */
  async scheduled(_controller: ScheduledController, env: Env): Promise<void> {
    await buildPagesCore(env).runScheduledPurge()
  },
}

// ---------------------------------------------------------------------------
// The Durable Object — one instance per session. Everything below is the thin
// adapter the file header describes: it holds no session logic of its own, only
// the translation from Cloudflare's hibernation API onto `SessionRoomCore`.
// ---------------------------------------------------------------------------

/** Adapts a native `WebSocket` to the plain `RoomSocket` interface `room.ts` expects. */
function wrapSocket(ws: WebSocket): RoomSocket {
  return {
    send: (data) => ws.send(data),
    close: (code, reason) => ws.close(code, reason),
    getAttachment: () => ws.deserializeAttachment(),
    // `serializeAttachment`'s own 16,384-byte ceiling (developers.cloudflare.com,
    // read first-hand 2026-09-17) is far above the small `{ peerId, host }` record
    // this Worker ever stores there, so it is never checked here.
    setAttachment: (value) => ws.serializeAttachment(value),
  }
}

/** Adapts `ctx.storage` to `RoomStorage` — the same calls, nothing added. */
function wrapStorage(storage: DurableObjectStorage): RoomStorage {
  return {
    get: (key) => storage.get(key),
    put: (key, value) => storage.put(key, value),
    deleteAll: () => storage.deleteAll(),
    setAlarm: (scheduledTimeMs) => storage.setAlarm(scheduledTimeMs),
    deleteAlarm: () => storage.deleteAlarm(),
  }
}

/** Reads the live socket list fresh every call — never cached (see `room.ts`'s header). */
function wrapRegistry(ctx: DurableObjectState): SocketRegistry {
  return { sockets: () => ctx.getWebSockets().map(wrapSocket) }
}

export class SessionRoom implements DurableObject {
  private readonly ctx: DurableObjectState
  private readonly core: SessionRoomCore

  constructor(ctx: DurableObjectState, _env: Env) {
    this.ctx = ctx
    // Constructing `core` here is safe across hibernation: this whole object,
    // `core` included, is rebuilt from scratch on the way back, and `core` itself
    // holds no state of its own — only these two pass-through adapters.
    this.core = new SessionRoomCore(wrapStorage(ctx.storage), wrapRegistry(ctx))
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get('Upgrade') !== 'websocket') {
      return textResponse('This address only accepts a connection that is starting a live session.', 426)
    }
    const pair = new WebSocketPair()
    const client = pair[0]
    const server = pair[1]
    this.ctx.acceptWebSocket(server)
    return new Response(null, { status: 101, webSocket: client })
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    await this.core.onMessage(wrapSocket(ws), message)
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    await this.core.onClose(wrapSocket(ws))
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    // Cloudflare's own docs (read first-hand 2026-09-17) do not state whether a
    // `close` event also follows an `error` on the same socket, so this treats an
    // error as a close outright rather than risk never cleaning the socket up.
    // `onClose` reads the attachment fresh and is a no-op for a socket that was
    // already cleaned up, so calling it twice for one disconnect is harmless.
    await this.core.onClose(wrapSocket(ws))
  }

  async alarm(): Promise<void> {
    await this.core.onAlarm()
  }
}

// ---------------------------------------------------------------------------
// The project server's Durable Object — one instance per shared project (S-3). The same
// thin adapter as `SessionRoom` above: it holds no project logic of its own, only the
// translation from Cloudflare's storage, hibernation and R2 APIs onto `ProjectRoomCore`.
// ---------------------------------------------------------------------------

/** Adapts a native `WebSocket` to `ProjectSocket`. The attachment (the person, their client id,
 *  colour and place) is a few hundred bytes, far under `serializeAttachment`'s 16,384. */
function wrapProjectSocket(ws: WebSocket): ProjectSocket {
  return {
    send: (data) => ws.send(data),
    close: (code, reason) => ws.close(code, reason),
    getAttachment: () => ws.deserializeAttachment(),
    setAttachment: (value) => ws.serializeAttachment(value),
  }
}

/** `ctx.storage.sql` and `transactionSync`, the SQLite-backed object's own calls. */
function wrapProjectSql(storage: DurableObjectStorage): ProjectSql {
  return {
    exec: <T>(query: string, ...bindings: (string | number | null)[]) => storage.sql.exec(query, ...bindings).toArray() as unknown as T[],
    transaction: (fn) => storage.transactionSync(fn),
  }
}

function wrapHistory(bucket: R2Bucket): HistoryBucket {
  return {
    async put(key, body, customMetadata) {
      await bucket.put(key, body, { httpMetadata: { contentType: 'application/json' }, customMetadata })
    },
    async get(key) {
      const object = await bucket.get(key)
      return object ? object.text() : null
    },
    // R2's own list and delete: a page is at most 1,000 keys, and one delete takes up to 1,000.
    async list(prefix, cursor) {
      const page = await bucket.list({ prefix, ...(cursor === null ? {} : { cursor }) })
      return { keys: page.objects.map((object) => object.key), cursor: page.truncated ? page.cursor : null }
    },
    async delete(keys) {
      await bucket.delete([...keys])
    },
  }
}

/** The person the Worker put in the headers (`projectRoutes.ts`), or `null` for anything else. */
function personFromHeaders(headers: Headers): ProjectPerson | null {
  const userId = headers.get(PROJECT_HEADERS.userId)
  const role = headers.get(PROJECT_HEADERS.role)
  const encodedName = headers.get(PROJECT_HEADERS.userName)
  if (!isId(userId) || !isProjectRole(role) || encodedName === null) return null
  try {
    return { userId, name: decodeURIComponent(encodedName), role }
  } catch {
    return null
  }
}

export class ProjectRoom implements DurableObject {
  private readonly ctx: DurableObjectState
  private readonly env: Env
  private core: ProjectRoomCore

  constructor(ctx: DurableObjectState, env: Env) {
    this.ctx = ctx
    this.env = env
    // Safe across hibernation, as `SessionRoom`'s is: this whole object is rebuilt on the way
    // back, and the core keeps nothing that storage and the attachments do not also hold.
    this.core = this.buildCore()
  }

  /** The core over this object's storage; built again after a purge deletes that storage. */
  private buildCore(): ProjectRoomCore {
    const { ctx, env } = this
    return new ProjectRoomCore({
      store: new ProjectRoomStore(wrapProjectSql(ctx.storage)),
      sockets: { sockets: () => ctx.getWebSockets().map(wrapProjectSocket) },
      alarms: {
        get: () => ctx.storage.getAlarm(),
        set: (scheduledTimeMs) => ctx.storage.setAlarm(scheduledTimeMs),
        clear: () => ctx.storage.deleteAlarm(),
      },
      history: wrapHistory(env.HISTORY),
      nowMs: () => Date.now(),
      newId: () => crypto.randomUUID(),
      touch: (projectId, at) => new D1SharingStore(env.DB).touch(projectId, at),
      notices: new CommentNoticeMailer({
        directory: new D1NoticeStore(env.DB),
        emailSender: emailSenderFor(env),
        emailFrom: env.EMAIL_FROM ?? DEFAULT_EMAIL_FROM,
        studioUrl: env.STUDIO_URL ?? DEFAULT_STUDIO_URL,
      }),
    })
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url)
    // S-8: the project leaves the server. The core closes everyone out and empties its tables
    // and its history; then the storage itself goes (`deleteAll`, which on a SQLite-backed
    // object removes the whole database; the alarm was deleted first), and a fresh core is
    // built over the empty storage for anything that still arrives.
    if (request.method === 'POST' && url.pathname === '/purge') {
      try {
        await this.core.purge()
        await this.ctx.storage.deleteAll()
      } catch {
        return textResponse('The project could not be deleted.', 500)
      }
      this.core = this.buildCore()
      return textResponse('purged', 200)
    }
    const history = await handleRoomHistoryRequest(this.core, request)
    if (history) return history
    if (request.method === 'POST' && url.pathname === '/create') {
      const projectId = request.headers.get(PROJECT_HEADERS.projectId)
      const userId = request.headers.get(PROJECT_HEADERS.userId)
      if (!isId(projectId) || !isId(userId)) return textResponse('Missing the project or its owner.', 400)
      let body: unknown
      try {
        body = await request.json()
      } catch {
        return textResponse('Not a project.', 400)
      }
      const reading = readProjectSeed(body)
      if (!reading.ok) return textResponse('Not a project.', 400)
      const outcome = await this.core.create(projectId, userId, reading.seed)
      return textResponse(outcome, outcome === 'created' ? 201 : 409)
    }
    if (request.method === 'POST' && url.pathname === '/access') {
      let body: unknown
      try {
        body = await request.json()
      } catch {
        return textResponse('Not an access list.', 400)
      }
      const access = readProjectAccess(body)
      if (!access) return textResponse('Not an access list.', 400)
      this.core.updateAccess(access)
      return textResponse('updated', 200)
    }
    if (request.headers.get('Upgrade') !== 'websocket') {
      return textResponse('This address only accepts a connection that is opening a shared project.', 426)
    }
    const person = personFromHeaders(request.headers)
    if (!person) return textResponse('Missing the signed-in person.', 400)
    const pair = new WebSocketPair()
    const client = pair[0]
    const server = pair[1]
    this.ctx.acceptWebSocket(server)
    this.core.accept(wrapProjectSocket(server), person)
    return new Response(null, { status: 101, webSocket: client })
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    await this.core.onMessage(wrapProjectSocket(ws), message)
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    await this.core.onClose(wrapProjectSocket(ws))
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    // As `SessionRoom`: an error is treated as a close; `onClose` is harmless twice.
    await this.core.onClose(wrapProjectSocket(ws))
  }

  async alarm(): Promise<void> {
    await this.core.onAlarm()
  }
}
