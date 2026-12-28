/**
 * The Worker on `share.katibstudio.com`: the project server of ADR 0236 (accounts, shared
 * projects, sharing, members, version history, comment emails) and the reader's link of
 * ADR 0235 (L-1, `/api/pages/*`, `/p/*`). This file is routing, the origin check, and the
 * thin adapter onto each core: it constructs the real D1/R2/crypto bindings
 * (`pagesStore.ts`, `pagesRandom.ts`, `projectsStore.ts`, `projectRoomStore.ts`) and hands
 * them to cores that know nothing about Cloudflare. So the untested part (real
 * `WebSocketPair`/`DurableObjectState`/`D1Database`/`R2Bucket` glue, which plain `vitest`
 * cannot exercise) stays obviously small and confined to this one file. L-1's own wire
 * contract, `@katib/core/handoffPage`, is imported only by `pagesRoutes.ts` and
 * `pagesCore.ts`.
 *
 * The co-writing link's relay (T1-1, `/live/:sessionId` and its `SessionRoom` Durable
 * Object) was removed by S-10 (ADR 0236 §3); `wrangler.jsonc`'s migration "v3" deletes its
 * class and whatever its objects held.
 *
 * Accounts (S-2, ADR 0236) are the first piece of the project server: `/api/auth/*` (Better Auth, `auth.ts`),
 * `/api/switch` (`signInSwitch.ts`) and, since S-4, `GET /api/account/export` ("Download
 * your data" in the studio's Account window), all routed by `accountRoutes.ts`. This file
 * builds Better Auth per request over `env.DB`, the email binding and the secrets, as it
 * builds `PagesCore`; with no `BETTER_AUTH_SECRET` those routes answer 503 and nothing
 * else changes.
 *
 * Shared projects (S-3, ADR 0236) come next: `POST /api/projects` and
 * `GET /api/projects/:id/live`, routed by `projectRoutes.ts`, and one Durable Object per
 * shared project, `ProjectRoom`, whose logic is `ProjectRoomCore` (`projectRoom.ts`) over its
 * own SQLite storage (`projectRoomStore.ts`), with history snapshots in the `HISTORY` bucket.
 * The adapter below is a thin translation onto it.
 *
 * Sharing (S-5, ADR 0236) is every other `/api/projects` route (`sharingRoutes.ts`, reached
 * through `projectRoutes.ts`): a person's projects, the people with access, inviting, roles,
 * removal, the link's access and requests for access, with their emails, and each change of
 * access passed on to the project's object (`/access` below).
 *
 * Members (S-8, ADR 0236) are more of the same routes (`sharingRoutes.ts`): an ownership transfer
 * and its answer, leaving and deleting; the last asks the project's object to `/purge` itself
 * (below), and deleting an account does the same for the projects its person owned alone.
 *
 * Version history (S-7, ADR 0236) is `/api/projects/:id/documents/:documentId/versions…`
 * (`historyRoutes.ts`, reached the same way): the object answers its `/history` calls from the
 * `history` table of its own storage and the snapshots in the `HISTORY` bucket.
 *
 * A material's kept file (MB-3, ADR 0244 §1, ADR 0249 points 1 and 8) is
 * `/api/projects/:id/materials/files/:key` (`materialFileRoutes.ts`, reached the same way): the
 * object answers its `/files` calls from the `MATERIAL_FILES` bucket, at most 25 MB a file,
 * counted with the rest of what the owner's projects hold.
 *
 * Comment emails (S-9, ADR 0236) are sent by each project's object, which keeps a notice for
 * every comment and reply and emails them a few minutes later (`commentNotices.ts`), reading the
 * project's people and their choices from `env.DB`; `GET|PUT /api/account/notifications`
 * (`accountRoutes.ts`) is the studio's Notifications window.
 *
 * Told when it fails (G-3, ADR 0240 §2): `GET /health?key=<HEALTH_KEY>` checks D1, one
 * `ProjectRoom` and both buckets (`healthRoutes.ts`) for the monitor (`apps/monitor`); a bare
 * `/health` checks nothing, as before. A failure the server swallows is one line in Workers
 * Logs (`failureLog.ts`).
 *
 * A restore that has been tried (G-4, ADR 0240 §3): every history snapshot and material's file
 * is written to a copy bucket too, whose deleted keys go 30 days later (`backupCopy.ts`), and
 * `POST /admin/projects/:id/restore`, behind `ADMIN_KEY`, takes one project's object back to an
 * earlier time (`restoreRoutes.ts`), as the runbook says (`reference/runbook-restore-2026-10-16.md`).
 *
 * A version on the wire (G-1, ADR 0240 §1): a studio says its protocol in its address; one too
 * old or too new for this server gets a socket closed at once with 4426 or 4503
 * (`closedSocket` below, `projectRoutes.ts`). The project's object keeps the schema version its
 * documents are stored in, and upgrades them as it reads them (`projectRoom.ts`).
 */

import { PagesCore } from './pagesCore'
import { D1PageStore, R2ObjectStore } from './pagesStore'
import { CryptoRandomSource } from './pagesRandom'
import { handlePagesRequest } from './pagesRoutes'
import { STRICT_TRANSPORT_SECURITY } from './pageSecurityHeaders'
import { buildHandoffResponse } from './pageRewrite'
import { handleAccountRequest, INVITATION_OPEN_PATH } from './accountRoutes'
import { buildAuth, invitationLinks, sessionReader, type Auth } from './auth'
import { CloudflareEmailSender, RecordingEmailSender, type EmailSender, type SendEmailBinding } from './email'
import { D1NoticeStore, D1ProjectStore, D1SharingStore, D1VisitorLimiter } from './projectsStore'
import { CommentNoticeMailer } from './commentNoticeMailer'
import { readSignInSwitch, type SignInSwitch } from './signInSwitch'
import { handleRoomDeleteRequest } from './deletedMaterialRoutes'
import { handleRoomCatchUpRequest } from './catchUpRoutes'
import { handleRoomHistoryRequest } from './historyRoutes'
import { handleRoomFileRequest } from './materialFileRoutes'
import { bindingHealthChecks, handleHealthRequest } from './healthRoutes'
import { handleProjectRequest, keyedProjectId, PROJECT_HEADERS, type ProjectRoomNamespace } from './projectRoutes'
import { purgeRoom, purgeTrashedProjects } from './sharingRoutes'
import { ProjectRoomCore, readProjectAccess, readProjectSeed, type HistoryBucket, type MaterialFileBucket, type ProjectPerson, type ProjectSocket } from './projectRoom'
import { ProjectRoomStore, type ProjectSql } from './projectRoomStore'
import { isId, isPictureAddress, isProjectRole, isProjectStanding } from '@katib/core/sharedProject'
import { hourOf, LIMITS_ON_USE } from './limits'
import { D1CopyDeletions, filesWithCopy, historyWithCopy, purgeDueCopies } from './backupCopy'
import { bringBackProject, handleRestoreRequest, handleRoomRestoreRequest } from './restoreRoutes'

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
  'Strict-Transport-Security': STRICT_TRANSPORT_SECURITY,
  // Deny-all: this Worker serves plain text or upgrades a WebSocket, nothing else,
  // so nothing here should ever load a script, a style, or a subresource.
  'Content-Security-Policy': "default-src 'none'",
} as const

function textResponse(body: string, status = 200): Response {
  return new Response(`${body}\n`, { status, headers: PLAIN_TEXT_HEADERS })
}

/** The studio's own origin, and nothing else (ADR 0254): a developer's localhost rides on
 *  `wrangler dev --var` (package.json's `dev`), never on a default a deploy could fall back to. */
const DEFAULT_ALLOWED_ORIGINS = ['https://app.katibstudio.com']

function allowedOrigins(env: Env): string[] {
  const configured = env.ALLOWED_ORIGINS?.split(',').map((origin) => origin.trim()).filter((origin) => origin !== '')
  return configured && configured.length > 0 ? configured : DEFAULT_ALLOWED_ORIGINS
}

export interface Env {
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
  /** MB-3: where a material's kept file goes (ADR 0249 points 1 and 8). */
  MATERIAL_FILES: R2Bucket
  /** G-3: the deep `/health`'s key, a secret the monitor holds too. Unset: no deep check. */
  HEALTH_KEY?: string
  /** G-4: the copies of `HISTORY` and `MATERIAL_FILES`, in another of R2's locations. Absent until
   *  the owner makes the buckets and the bindings are added back (A30): the copy is then off. */
  HISTORY_COPY?: R2Bucket
  MATERIAL_FILES_COPY?: R2Bucket
  /** G-4: the restore route's key, a secret only the owner holds. Unset: no restore route. */
  ADMIN_KEY?: string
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

export default {
  async fetch(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
    const url = new URL(request.url)

    // G-3: `/health?key=` runs the checks when the key is right, and is the Worker's own 404
    // when it is not. A bare `/health` still answers the line below and checks nothing.
    if (url.pathname === '/health' && url.searchParams.has('key')) {
      const health = await handleHealthRequest(request, url, {
        secret: env.HEALTH_KEY,
        checks: bindingHealthChecks({ db: env.DB, rooms: env.PROJECT, history: env.HISTORY, pages: env.PAGES }, () => Date.now()),
        nowMs: () => Date.now(),
      })
      return health ?? textResponse('Not found.', 404)
    }

    // G-4: the owner's restore of one project, and the Worker's own 404 without the right key.
    if (url.pathname.startsWith('/admin/')) {
      const restore = await handleRestoreRequest(request, url, { secret: env.ADMIN_KEY, rooms: env.PROJECT, nowMs: () => Date.now() })
      return restore ?? textResponse('Not found.', 404)
    }

    if (url.pathname === '/' || url.pathname === '/health') {
      return textResponse('Katib Studio\'s server: shared projects, sign-in, and pages a writer sends someone to read and comment on.')
    }

    if (
      url.pathname.startsWith('/api/auth') ||
      url.pathname === '/api/switch' ||
      url.pathname === '/api/account/export' ||
      url.pathname === '/api/account/notifications' ||
      // PH-0: the studio spends an invitation's Open here (`accountRoutes.ts`).
      url.pathname === INVITATION_OPEN_PATH
    ) {
      const signInSwitch = readSignInSwitch(env)
      const response = await handleAccountRequest(request, url, {
        allowedOrigins: allowedOrigins(env),
        signInSwitch,
        buildAuth: () => buildAuthFor(env, signInSwitch, ctx),
        googleOffered: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
        projects: new D1ProjectStore(env.DB),
        rooms: env.PROJECT,
        notifications: new D1NoticeStore(env.DB),
        nowMs: () => Date.now(),
      })
      if (response) return response
    }

    if (url.pathname === '/api/projects' || url.pathname.startsWith('/api/projects/')) {
      const signInSwitch = readSignInSwitch(env)
      const auth = buildAuthFor(env, signInSwitch, ctx)
      const response = await handleProjectRequest(request, url, {
        allowedOrigins: allowedOrigins(env),
        sessions: auth ? sessionReader(auth) : null,
        projects: new D1ProjectStore(env.DB),
        rooms: env.PROJECT,
        projectIdFor: keyedProjectId,
        nowMs: () => Date.now(),
        closedSocket,
        visitors: new D1VisitorLimiter(env.DB),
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
          // S-18: each invitation's Open signs its invitee in (`auth.ts`).
          invitationLinks: auth ? invitationLinks(auth, signInSwitch) : null,
          visitors: new D1VisitorLimiter(env.DB),
          catchUp: new D1NoticeStore(env.DB),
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

  /** The daily purge (L-1): expired pages' R2 objects, long-ended rows, old rate-limit buckets;
   *  since S-12b, shared projects 30 days in their owner's Trash; since G-2, the limits' hourly
   *  counts older than two days; since G-4, the copies of what was deleted 30 days ago. Each part
   *  runs whatever the others did. */
  async scheduled(_controller: ScheduledController, env: Env): Promise<void> {
    const parts = await Promise.allSettled([
      buildPagesCore(env).runScheduledPurge(),
      purgeTrashedProjects({ store: new D1SharingStore(env.DB), rooms: env.PROJECT }, Date.now()),
      // G-2: the hourly counts of the limits on use, kept two days (`limits.ts`).
      new D1SharingStore(env.DB).trimCountsBefore(hourOf(Date.now()) - LIMITS_ON_USE.countsKeptHours),
      // G-4: the copy of a key deleted 30 days ago (`backupCopy.ts`).
      purgeDueCopies({
        deletions: new D1CopyDeletions(env.DB),
        copies: {
          ...(env.HISTORY_COPY ? { history: wrapHistory(env.HISTORY_COPY) } : {}),
          ...(env.MATERIAL_FILES_COPY ? { files: wrapMaterialFiles(env.MATERIAL_FILES_COPY) } : {}),
        },
        nowMs: () => Date.now(),
      }),
    ])
    for (const part of parts) if (part.status === 'rejected') console.error('[scheduled purge]', part.reason)
  },
}

/**
 * A socket opened and closed at once with `code` (G-1; ADR 0240 §1): how the Worker tells a
 * studio it cannot serve why, in a close code the studio reads (4426, 4503), where a refused
 * handshake would reach the page only as 1006. Cloudflare's Workers WebSockets API: accept the
 * server end, close it, and answer 101 with the client end.
 */
function closedSocket(code: number, reason: string): Response {
  const pair = new WebSocketPair()
  const client = pair[0]
  const server = pair[1]
  server.accept()
  server.close(code, reason)
  return new Response(null, { status: 101, webSocket: client })
}

// ---------------------------------------------------------------------------
// The project server's Durable Object — one instance per shared project (S-3). A thin
// adapter: it holds no project logic of its own, only the translation from Cloudflare's
// storage, hibernation and R2 APIs onto `ProjectRoomCore`.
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

/** MB-3: a material's kept file, in its own bucket — raw bytes, its own content type, never a
 *  JSON envelope. */
function wrapMaterialFiles(bucket: R2Bucket): MaterialFileBucket {
  return {
    async has(key) {
      return (await bucket.head(key)) !== null
    },
    async put(key, bytes, contentType) {
      await bucket.put(key, bytes, { httpMetadata: { contentType } })
    },
    async get(key) {
      const object = await bucket.get(key)
      if (!object) return null
      return { bytes: await object.arrayBuffer(), contentType: object.httpMetadata?.contentType ?? 'application/octet-stream' }
    },
    async part(key, from, to) {
      // R2 refuses a range that begins past the end, so the size is asked first.
      const head = await bucket.head(key)
      if (!head) return null
      const contentType = head.httpMetadata?.contentType ?? 'application/octet-stream'
      if (from >= head.size) return { bytes: new ArrayBuffer(0), contentType, size: head.size }
      const object = await bucket.get(key, { range: { offset: from, length: Math.min(to, head.size - 1) - from + 1 } })
      return object && { bytes: await object.arrayBuffer(), contentType, size: head.size }
    },
    // `wrapHistory`'s own list and delete: a page is at most 1,000 keys, one delete up to 1,000.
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
  const standing = headers.get(PROJECT_HEADERS.standing)
  const protocol = Number(headers.get(PROJECT_HEADERS.protocol))
  const encodedPicture = headers.get(PROJECT_HEADERS.picture)
  const requests = Number(headers.get(PROJECT_HEADERS.requests) ?? '0')
  if (!isId(userId) || !isProjectRole(role) || encodedName === null || !isProjectStanding(standing) || !Number.isSafeInteger(protocol)) return null
  if (!Number.isSafeInteger(requests) || requests < 0) return null
  try {
    const picture = encodedPicture === null ? null : decodeURIComponent(encodedPicture)
    return { userId, name: decodeURIComponent(encodedName), role, standing, protocol, picture: isPictureAddress(picture) ? picture : null, requestsWaiting: requests }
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
    // Safe across hibernation: this whole object is rebuilt on the way back, and the core
    // keeps nothing that storage and the attachments do not also hold.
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
      // G-4: each written to its copy too (`backupCopy.ts`).
      history: historyWithCopy(wrapHistory(env.HISTORY), env.HISTORY_COPY ? wrapHistory(env.HISTORY_COPY) : null, new D1CopyDeletions(env.DB), () => Date.now()),
      files: filesWithCopy(wrapMaterialFiles(env.MATERIAL_FILES), env.MATERIAL_FILES_COPY ? wrapMaterialFiles(env.MATERIAL_FILES_COPY) : null, new D1CopyDeletions(env.DB), () => Date.now()),
      nowMs: () => Date.now(),
      newId: () => crypto.randomUUID(),
      touch: async (projectId, at, bytes) => {
        const store = new D1SharingStore(env.DB)
        await store.touch(projectId, at)
        // G-2: what the project holds, for its owner's 1 GB (`limits.ts`).
        await store.setBytes(projectId, bytes)
      },
      storageFull: async (projectId) => (await new D1SharingStore(env.DB).bytesOfOwnerOf(projectId)) >= LIMITS_ON_USE.storageBytes,
      rename: (projectId, name) => new D1SharingStore(env.DB).rename(projectId, name),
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
    // G-3: the deep `/health`'s round trip (`healthRoutes.ts`), answered after a query on this
    // object's own storage, so a broken class or storage fails the check. Only the object
    // named `service-check` is asked; its tables stay empty.
    if (request.method === 'GET' && url.pathname === '/health') {
      this.ctx.storage.sql.exec('SELECT 1').toArray()
      return textResponse('ok', 200)
    }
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
    // G-4: the owner's restore (`restoreRoutes.ts`): set for the next session, the restart, and
    // then, in the restored object, what the copy brings back.
    const restore = await handleRoomRestoreRequest(request, {
      storage: this.ctx.storage,
      abort: (reason) => this.ctx.abort(reason),
      bringBack: () =>
        bringBackProject(this.core, {
          history: { first: wrapHistory(this.env.HISTORY), copy: this.env.HISTORY_COPY ? wrapHistory(this.env.HISTORY_COPY) : null },
          files: { first: wrapMaterialFiles(this.env.MATERIAL_FILES), copy: this.env.MATERIAL_FILES_COPY ? wrapMaterialFiles(this.env.MATERIAL_FILES_COPY) : null },
          deletions: new D1CopyDeletions(this.env.DB),
          nowMs: () => Date.now(),
        }),
    })
    if (restore) return restore
    const history = await handleRoomHistoryRequest(this.core, request)
    if (history) return history
    const catchUp = await handleRoomCatchUpRequest(this.core, request)
    if (catchUp) return catchUp
    const file = await handleRoomFileRequest(this.core, request)
    if (file) return file
    const deleted = await handleRoomDeleteRequest(this.core, request)
    if (deleted) return deleted
    // ACCT-1: the project whole, for its owner's account export (`accountRoutes.ts`).
    if (request.method === 'GET' && url.pathname === '/export') {
      const content = this.core.exportContent()
      if (!content) return textResponse('No project here.', 404)
      return new Response(JSON.stringify(content), { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } })
    }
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
    // Cloudflare's docs do not say whether a `close` event also follows an `error` on the
    // same socket, so an error is treated as a close; `onClose` is harmless twice.
    await this.core.onClose(wrapProjectSocket(ws))
  }

  async alarm(): Promise<void> {
    await this.core.onAlarm()
  }
}
