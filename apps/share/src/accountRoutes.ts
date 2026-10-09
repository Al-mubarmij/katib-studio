/**
 * Accounts (S-2) — the HTTP surface: `/api/auth/*`, handed to Better Auth (`auth.ts`),
 * and `GET /api/switch`, which tells the studio whether sign-in is open
 * (`signInSwitch.ts`). Plain fetch-API types only, as in `pagesRoutes.ts`, so it runs and
 * is tested under plain Node `vitest`.
 *
 * S-4 adds one more route beside those two: `GET /api/account/export` — "Download your
 * data" in the studio's Account window. It reads the signed-in person off Better Auth's
 * own session (the same `auth.api.getSession` call `auth.ts`'s `sessionReader` makes,
 * called here directly rather than through that helper because this route also wants the
 * person's email, which `SessionReader`'s narrower shape does not carry) and their
 * memberships, sent invitations and access requests from `deps.projects` (S-2's tables,
 * `projectsStore.ts`).
 *
 * S-9 adds `GET|PUT /api/account/notifications`: the studio's Notifications window reads and
 * saves which comment emails the signed-in person gets — "All comments", "Replies and mentions"
 * (the default) or "None" — and in which language (`noticeSettings.ts`, `commentNotices.ts`).
 * "Download your data" carries the same choice.
 *
 * ACCT-1 (ADR 0248 point 4) makes the export carry every project the person owns, whole: each
 * one's manuscripts (the deleted documents' too) and records (its saved versions among them),
 * read from its object at `PROJECT_EXPORT_URL`, in the shape of the seed that makes a project
 * (`readProjectSeed`, `projectRoom.ts`) under the project's id and name. The projects go out
 * one at a time, as a stream, so an owner with many never has them all in the Worker's memory at
 * once; a project that cannot be read ends the stream, and the studio says the export failed.
 * The browser makes the `.ktb` files from it (ACCT-8), with the canvas's own reading of a
 * manuscript, which lives in the studio.
 *
 * CORS: the studio on `app.katibstudio.com` calls these with `credentials: "include"`, so
 * every answer to an allowed origin names that origin exactly (never `*`) and says
 * `Access-Control-Allow-Credentials: true`; a request from any other origin is refused
 * before Better Auth is built, as `pagesRoutes.ts` refuses one for `/api/pages`. That
 * route keeps its own CORS, without credentials, unchanged. A request with no `Origin`
 * at all (Google's redirect back to `/api/auth/callback/google` is a top-level
 * navigation, which carries none) goes through, and Better Auth's own origin check still
 * applies to it.
 *
 * PH-0 (ADR 0247 point 10; `docs/studio/reference/patterns/journeys/the-phone-wall.md`, step 2)
 * changes who spends an invitation's Open (S-18, `auth.ts`). The Open is Better Auth's
 * `GET /api/auth/magic-link/verify`, and a GET is read by more than the person: a phone behind
 * the studio's wall, and a mail scanner that fetches every link in an email before anyone
 * presses it. A GET is safe (RFC 9110 §9.2.1), so here it never reaches Better Auth: it signs
 * nobody in and spends nothing, and answers with the studio's landing, the link's own
 * `errorCallbackURL` (the project's link naming the invited address, `invitedProjectLink`) with
 * the link's `token` added, and only when that address is one of the studio's origins. The
 * studio, once past the wall, spends it with a request of its own, `POST /api/invitation/open`,
 * from its own origin only; that route asks Better Auth's own verify route, inside the Worker,
 * and passes back its session cookie and nothing else of its answer. A link already used or out
 * of date answers `400 invalid-token`, and the studio goes on to the code step for the invited
 * address, as S-18's used link did. Every email sent before PH-0 carries the same Open, so it
 * is kept the same way.
 *
 * `index.ts` calls `handleAccountRequest` first; `null` means "not one of these routes".
 */

import { logFailure } from './failureLog'
import { INVITATION_TOKEN_SHAPE, invitationLanding } from './invitationLanding'
import { readNoticeSetting } from './noticeSettings'
import { API_SECURITY_HEADERS } from './pageSecurityHeaders'
import type { ProjectRoomNamespace } from './projectRoutes'
import type { AccountExportMembership, AccountExportReader, NoticeChoiceStore } from './projectsStore'
import { switchPayload, type SignInSwitch } from './signInSwitch'

/** What `/api/auth/*` proxies need from a built Better Auth — its raw handler — plus what
 *  `/api/account/export` needs from it: the same server-side session read `sessionReader`
 *  (`auth.ts`) makes, widened to the fields the export also carries out (the email). Any
 *  real `Auth` (`buildAuth` in `auth.ts`) satisfies this structurally; it is written here,
 *  narrowly, rather than importing `Auth` itself, so this file states exactly what IT uses. */
export interface AuthHandler {
  handler(request: Request): Promise<Response>
  api: {
    getSession(options: { headers: Headers }): Promise<{ user: { id: string; name: string; email: string } } | null>
  }
}

export interface AccountRouteDeps {
  /** Origins allowed to call these routes with credentials — the same list as `/api/pages`. */
  allowedOrigins: string[]
  signInSwitch: SignInSwitch
  /** Builds Better Auth for this request; `null` when `BETTER_AUTH_SECRET` is not set. */
  buildAuth: () => AuthHandler | null
  /** Whether Google is offered — both its secrets set (`auth.ts`); reported on `/api/switch`. */
  googleOffered: boolean
  /** S-4: `/api/account/export`'s own read of a person's shared-project rows. */
  projects: AccountExportReader
  /** ACCT-1: each project's object, from which the export reads the projects the person owns;
   *  without it, the export carries the rows only (the tests that never reach an object). */
  rooms?: ProjectRoomNamespace
  /** S-9: the person's choice of comment emails; without it, `/api/account/notifications` is not served. */
  notifications?: NoticeChoiceStore
  /** S-9: when a choice is saved. */
  nowMs?: () => number
}

const AUTH_PATH = /^\/api\/auth(\/|$)/
const SWITCH_PATH = '/api/switch'
const EXPORT_PATH = '/api/account/export'
const NOTIFICATIONS_PATH = '/api/account/notifications'

/** ACCT-1: where the Worker asks a project's object for the project whole (see the head). */
export const PROJECT_EXPORT_URL = 'https://project-room.internal/export'

/** PH-0: where the studio spends an invitation's Open, with a request of its own (see the head). */
export const INVITATION_OPEN_PATH = '/api/invitation/open'

/** The magic-link plugin's own route (`auth.ts`), the invitation's Open: answered here, never
 *  handed to Better Auth over HTTP (see the head). */
const MAGIC_LINK_VERIFY_PATH = '/api/auth/magic-link/verify'

/** The token in the studio's `{ token }`, or `null`. */
async function tokenOf(request: Request): Promise<string | null> {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return null
  }
  const token = body && typeof body === 'object' ? (body as Record<string, unknown>).token : null
  return typeof token === 'string' && INVITATION_TOKEN_SHAPE.test(token) ? token : null
}

/**
 * `POST /api/invitation/open` (PH-0): the Open spent through Better Auth's own verify route,
 * called inside the Worker with the token alone, so Better Auth answers a success as JSON and
 * sets the session cookie (the installed plugin's own code: no `callbackURL`, no redirect), and a
 * token used already or out of date with a redirect. Only the cookie comes back to the studio:
 * Better Auth's answer also holds the session's token, which no script needs.
 */
async function openInvitation(request: Request, url: URL, auth: AuthHandler, cors: Record<string, string>): Promise<Response> {
  const token = await tokenOf(request)
  if (token === null) return jsonResponse({ error: 'bad-request' }, 400, cors)
  const verify = new URL(MAGIC_LINK_VERIFY_PATH, url.origin)
  verify.searchParams.set('token', token)
  // The person's own headers go with it (their address for the rate limit, any cookie), not the
  // body's.
  const headers = new Headers(request.headers)
  headers.delete('Content-Type')
  headers.delete('Content-Length')
  const answer = await auth.handler(new Request(verify, { method: 'GET', headers }))
  if (answer.status === 429) return jsonResponse({ error: 'too-many-requests' }, 429, cors)
  if (answer.status !== 200) return jsonResponse({ error: 'invalid-token' }, 400, cors)
  const response = jsonResponse({ signedIn: true }, 200, cors)
  for (const cookie of answer.headers.getSetCookie()) response.headers.append('Set-Cookie', cookie)
  return response
}

/** The set lives in `pageSecurityHeaders.ts` (ADR 0254); the routes that took it from here still may. */
export { API_SECURITY_HEADERS }

export function jsonResponse(body: unknown, status: number, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...API_SECURITY_HEADERS, ...extraHeaders },
  })
}

/**
 * The export's answer when it carries projects (ACCT-1): `body` with a `projects` list, each
 * project the person owns read from its object in turn and written out before the next is read.
 */
function exportStream(body: Record<string, unknown>, owned: readonly AccountExportMembership[], rooms: ProjectRoomNamespace, headers: Record<string, string>): Response {
  const encoder = new TextEncoder()
  const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>()
  const writer = writable.getWriter()
  const write = (text: string) => writer.write(encoder.encode(text))
  void (async () => {
    let projectId: string | null = null
    try {
      await write(`${JSON.stringify(body).slice(0, -1)},"projects":[`)
      for (const [index, project] of owned.entries()) {
        projectId = project.projectId
        const answer = await rooms.get(rooms.idFromName(project.projectId)).fetch(new Request(PROJECT_EXPORT_URL))
        if (!answer.ok) throw new Error(`the project's object answered ${answer.status}`)
        await write(`${index === 0 ? '' : ','}{"id":${JSON.stringify(project.projectId)},"name":${JSON.stringify(project.projectName)},"content":${await answer.text()}}`)
      }
      await write(']}')
      await writer.close()
    } catch (error) {
      logFailure('account-export', error, projectId)
      await writer.abort(error).catch(() => undefined)
    }
  })()
  return new Response(readable, { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8', ...API_SECURITY_HEADERS, ...headers } })
}

/** `null` for a missing or unlisted origin: no CORS headers are ever sent to one. Shared with
 *  `projectRoutes.ts`, whose `POST /api/projects` the studio calls the same way. */
export function credentialedCorsHeaders(origin: string | null, allowedOrigins: string[]): Record<string, string> | null {
  if (!origin || !allowedOrigins.includes(origin)) return null
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Credentials': 'true',
    Vary: 'Origin',
  }
}

export function preflightResponse(cors: Record<string, string>): Response {
  return new Response(null, {
    status: 204,
    headers: {
      ...cors,
      // PUT and DELETE since S-5: a role changed, a person removed (`sharingRoutes.ts`).
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '600',
      ...API_SECURITY_HEADERS,
    },
  })
}

/** Better Auth's own answer, with the CORS headers added; its body, status and cookies untouched. */
function withHeaders(response: Response, headers: Record<string, string>): Response {
  const copy = new Response(response.body, response)
  for (const [name, value] of Object.entries(headers)) copy.headers.set(name, value)
  return copy
}

export async function handleAccountRequest(request: Request, url: URL, deps: AccountRouteDeps): Promise<Response | null> {
  const isAuth = AUTH_PATH.test(url.pathname)
  const isSwitch = url.pathname === SWITCH_PATH
  const isExport = url.pathname === EXPORT_PATH
  const isNotifications = url.pathname === NOTIFICATIONS_PATH && deps.notifications !== undefined
  const isOpen = url.pathname === INVITATION_OPEN_PATH
  if (!isAuth && !isSwitch && !isExport && !isNotifications && !isOpen) return null

  const origin = request.headers.get('Origin')
  const cors = credentialedCorsHeaders(origin, deps.allowedOrigins)
  if (origin && !cors) return new Response(null, { status: 403, headers: API_SECURITY_HEADERS })
  const corsHeaders = cors ?? {}

  if (request.method === 'OPTIONS') {
    return cors ? preflightResponse(cors) : new Response(null, { status: 403, headers: API_SECURITY_HEADERS })
  }

  if (isSwitch) {
    if (request.method !== 'GET') return jsonResponse({ error: 'method-not-allowed' }, 405, corsHeaders)
    return jsonResponse(switchPayload(deps.signInSwitch, deps.googleOffered), 200, corsHeaders)
  }

  // PH-0: the Open, read by whoever reads it, spends nothing; the studio spends it (see the head).
  if (url.pathname === MAGIC_LINK_VERIFY_PATH) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return jsonResponse({ error: 'method-not-allowed' }, 405, corsHeaders)
    const landing = invitationLanding(url, deps.allowedOrigins)
    if (landing === null) return jsonResponse({ error: 'bad-request' }, 400, corsHeaders)
    return new Response(null, { status: 302, headers: { Location: landing, ...API_SECURITY_HEADERS, ...corsHeaders } })
  }

  if (isOpen) {
    if (request.method !== 'POST') return jsonResponse({ error: 'method-not-allowed' }, 405, corsHeaders)
    // Only the studio's own request: a request with no origin at all is refused as one from
    // another origin is, above.
    if (!cors) return new Response(null, { status: 403, headers: API_SECURITY_HEADERS })
    const auth = deps.buildAuth()
    if (!auth) return jsonResponse({ error: 'sign-in-not-configured' }, 503, cors)
    return openInvitation(request, url, auth, cors)
  }

  if (isExport) {
    if (request.method !== 'GET') return jsonResponse({ error: 'method-not-allowed' }, 405, corsHeaders)
    const auth = deps.buildAuth()
    if (!auth) return jsonResponse({ error: 'sign-in-not-configured' }, 503, corsHeaders)
    const session = await auth.api.getSession({ headers: request.headers })
    if (!session) return jsonResponse({ error: 'signed-out' }, 401, corsHeaders)
    const data = await deps.projects.exportFor(session.user.id)
    const notifications = deps.notifications ? await deps.notifications.noticeSetting(session.user.id) : null
    const body = {
      account: { id: session.user.id, name: session.user.name, email: session.user.email },
      ...data,
      ...(notifications ? { notifications: { comments: notifications.choice, lang: notifications.lang } } : {}),
    }
    if (!deps.rooms) return jsonResponse(body, 200, corsHeaders)
    return exportStream(body, data.memberships.filter((membership) => membership.role === 'owner'), deps.rooms, corsHeaders)
  }

  if (isNotifications) {
    const store = deps.notifications!
    if (request.method !== 'GET' && request.method !== 'PUT') return jsonResponse({ error: 'method-not-allowed' }, 405, corsHeaders)
    const auth = deps.buildAuth()
    if (!auth) return jsonResponse({ error: 'sign-in-not-configured' }, 503, corsHeaders)
    const session = await auth.api.getSession({ headers: request.headers })
    if (!session) return jsonResponse({ error: 'signed-out' }, 401, corsHeaders)
    if (request.method === 'PUT') {
      let body: unknown
      try {
        body = await request.json()
      } catch {
        body = null
      }
      const setting = readNoticeSetting(body)
      if (!setting) return jsonResponse({ error: 'bad-request' }, 400, corsHeaders)
      await store.setNoticeSetting(session.user.id, setting, (deps.nowMs ?? Date.now)())
    }
    const setting = await store.noticeSetting(session.user.id)
    return jsonResponse({ comments: setting.choice, lang: setting.lang }, 200, corsHeaders)
  }

  const auth = deps.buildAuth()
  if (!auth) return jsonResponse({ error: 'sign-in-not-configured' }, 503, corsHeaders)
  return withHeaders(await auth.handler(request), corsHeaders)
}
