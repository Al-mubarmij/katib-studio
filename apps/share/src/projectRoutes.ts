/**
 * Shared projects (S-3; ADR 0236 §4) — the HTTP surface of the project server:
 *
 *  - `POST /api/projects`: a signed-in person shares a project. The body is the whole project
 *    (`readProjectSeed`: a name, every document's manuscript, every record); the Worker checks
 *    it, writes the `shared_project` row with the person as its owner (S-2's tables) and, since
 *    S-12b, the project's type as its own record names it (`typeOfSeed`), then fills the
 *    project's own Durable Object from it. Answers `201 { id }`. S-5 calls it. Since ACCT-3, every
 *    seed carries the create key the studio minted for it (`createKey`), and the project's id
 *    is made from it and its sender (`keyedProjectId`): sent again, after its answer was lost,
 *    the answer is the project already made, never a second (Stripe's idempotency key). A seed
 *    without one is from a studio older than this server serves, answered 426 as G-1 answers
 *    one, so it asks for the new app and sends the project again once it has it.
 *  - `GET /api/projects/:id/live`: the WebSocket a studio holds while the project is open.
 *    For a signed-in person (Better Auth's session, S-2) with a role on the project (`roleOn`,
 *    S-2's tables), or, since S-13, for someone without an account when the project's link is
 *    open to anyone: they come in at the link's role, with an id for the visit made from the
 *    token their studio sends (`?visitor=`, `signedOutUserId`), counted per address
 *    (`VISITOR_OPENS`). No role, no socket. The Worker hands the person's id, name, role and
 *    standing (`member`, `link`, `signed-out`: how they came in) and the protocol their studio
 *    speaks to the object in headers it sets itself, having removed any the request carried
 *    (`admitToProject`, which the studio's real-browser checks run as the Worker does).
 *
 * The same checks, in the same order, as `/api/auth` already makes: a WebSocket
 * upgrade is not subject to CORS, so the origin check is this file's own; `POST` answers an
 * allowed origin with credentialed CORS (`accountRoutes.ts`'s helpers) and refuses any other.
 * Plain fetch-API types only, so it runs under plain Node `vitest`; `index.ts` passes in the
 * real bindings. `null` means "not one of these routes".
 *
 * Every other `/api/projects` route is version history (S-7, `historyRoutes.ts`), a material's
 * kept file (MB-3, `materialFileRoutes.ts`), Catch up (C9-7, `catchUpRoutes.ts`) or sharing (S-5, `sharingRoutes.ts`), reached from here.
 *
 * G-1 (ADR 0240 §1, D-1): both routes read the protocol the studio says (`?protocol=`, 1 when
 * it says none). A socket for a studio too old or too new for this server is opened and closed
 * at once, with 4426 or 4503, before the session is read: a refused handshake reaches a page
 * only as 1006, which it cannot tell from a dropped network (MDN, `CloseEvent.code`). `POST`
 * answers 426 or 503 (`protocolRefusal.ts`). The project's object never sees such a studio.
 */

import {
  isId,
  isPictureAddress,
  isVisitorToken,
  protocolAnswer,
  SERVER_BEHIND_CLOSE_CODE,
  signedOutUserId,
  ACCESS_ENDED_CLOSE_CODE,
  UPDATE_REQUIRED_CLOSE_CODE,
  SOME_PAGES_PROTOCOL,
  type ProjectStanding,
} from '@katib/core/sharedProject'
import { accessNow, isPast, mayWith, type Access } from '@katib/core/sharedProject/reach'
import { API_SECURITY_HEADERS, credentialedCorsHeaders, jsonResponse, preflightResponse } from './accountRoutes'
import type { SessionReader } from './auth'
import { handleCatchUpRequest } from './catchUpRoutes'
import { handleDeletedMaterialRequest } from './deletedMaterialRoutes'
import { handleHistoryRequest } from './historyRoutes'
import { handleMaterialFileRequest } from './materialFileRoutes'
import { ACCESS_HEADER, accessHeader, accessOn, type ProjectAccessReader } from './projectRoles'
import { readProjectSeed, type ProjectSeed } from './projectRoom'
import { protocolRefusal } from './protocolRefusal'
import { shownName, type ProjectCreator } from './projectsStore'
import { handleSharingRequest, limitAnswer, tellRoom, type SharingRouteDeps } from './sharingRoutes'
import { ipHashFor, LIMITS_ON_USE, utf8Bytes, type VisitorLimiter } from './limits'

/** The one shape this file needs from the `PROJECT` Durable Object namespace. */
export interface ProjectRoomNamespace {
  idFromName(name: string): unknown
  get(id: unknown): { fetch(request: Request): Promise<Response> }
}

/** The headers the Worker sets on a request it passes to a project's object. */
export const PROJECT_HEADERS = {
  projectId: 'X-Katib-Project-Id',
  userId: 'X-Katib-User-Id',
  /** URI-encoded: a header carries Latin-1 only, and a name may be Arabic. */
  userName: 'X-Katib-User-Name',
  /** How the person came in (S-13): `member`, `link` or `signed-out` (`ProjectStanding`). */
  standing: 'X-Katib-Standing',
  /** The protocol the person's studio speaks (G-1), the shape the object sends them each frame in. */
  protocol: 'X-Katib-Protocol',
  /** URI-encoded: the person's profile picture (S-16), absent for none and for an animal. */
  picture: 'X-Katib-User-Picture',
  /** How many requests for access wait (S-16), for someone who may answer them. */
  requests: 'X-Katib-Requests',
} as const

/** Where the Worker asks a project's object to fill itself (never reachable from outside:
 *  a Durable Object is reached only through its binding). */
export const PROJECT_CREATE_URL = 'https://project-room.internal/create'

export interface ProjectRouteDeps {
  allowedOrigins: string[]
  /** Reads the signed-in person; `null` when sign-in is not configured (no `BETTER_AUTH_SECRET`). */
  sessions: SessionReader | null
  projects: ProjectAccessReader & ProjectCreator
  rooms: ProjectRoomNamespace
  /** The id of the project `userId` makes with `createKey`: `keyedProjectId` on the Worker. */
  projectIdFor: (userId: string, createKey: string) => Promise<string>
  nowMs: () => number
  /**
   * A WebSocket opened and closed at once with `code` (G-1): the Worker's `WebSocketPair`
   * (`index.ts`). A 101 cannot be built outside the Workers runtime, so the tests pass their own.
   */
  closedSocket: (code: number, reason: string) => Response
  /** S-5: the sharing routes; absent in the tests that exercise only S-3's two. */
  sharing?: SharingRouteDeps
  /** S-13: counts the opens of people without an account; absent, nobody without one comes in. */
  visitors?: VisitorLimiter
}

const LIVE_PATH = /^\/api\/projects\/([^/]+)\/live$/
const PROJECTS_PATH = '/api/projects'

const PLAIN_TEXT_HEADERS = { 'Content-Type': 'text/plain; charset=utf-8', ...API_SECURITY_HEADERS } as const

function textResponse(body: string, status: number): Response {
  return new Response(`${body}\n`, { status, headers: PLAIN_TEXT_HEADERS })
}

export async function handleProjectRequest(request: Request, url: URL, deps: ProjectRouteDeps): Promise<Response | null> {
  if (url.pathname !== PROJECTS_PATH && !url.pathname.startsWith(`${PROJECTS_PATH}/`)) return null
  const live = LIVE_PATH.exec(url.pathname)
  if (live) return openLive(request, url, decodeURIComponent(live[1]!), deps)
  if (url.pathname === PROJECTS_PATH && request.method !== 'GET') return createProject(request, url, deps)
  const history = deps.sharing ? await handleHistoryRequest(request, url, deps.sharing) : null
  if (history) return history
  const file = deps.sharing ? await handleMaterialFileRequest(request, url, deps.sharing) : null
  if (file) return file
  const deleted = deps.sharing ? await handleDeletedMaterialRequest(request, url, deps.sharing) : null
  if (deleted) return deleted
  const catchUp = deps.sharing ? await handleCatchUpRequest(request, url, deps.sharing) : null
  if (catchUp) return catchUp
  const shared = deps.sharing ? await handleSharingRequest(request, url, deps.sharing) : null
  return shared ?? textResponse('Not found.', 404)
}

async function openLive(request: Request, url: URL, projectId: string, deps: ProjectRouteDeps): Promise<Response> {
  if (request.headers.get('Upgrade') !== 'websocket') {
    return textResponse('This address only accepts a connection that is opening a shared project.', 426)
  }
  // A WebSocket upgrade is not subject to CORS: this check is the only thing standing between
  // an unlisted site and a signed-in person's project.
  const origin = request.headers.get('Origin')
  if (!origin || !deps.allowedOrigins.includes(origin)) {
    return textResponse('This site is not allowed to open a shared project here.', 403)
  }
  // G-1: a studio this server cannot serve hears why in a close code it reads (see the file head).
  const protocol = protocolAnswer(url.searchParams.get('protocol'))
  if (protocol === 'bad') return textResponse('This address names a protocol no studio speaks.', 400)
  if (protocol === 'update-required') return deps.closedSocket(UPDATE_REQUIRED_CLOSE_CODE, 'Update required')
  if (protocol === 'server-behind') return deps.closedSocket(SERVER_BEHIND_CLOSE_CODE, 'Server not updated yet')
  const admitted = await admitToProject(request, url, projectId, deps)
  // C9-12: whoever had it and has no more hears so in the code that closes it for good, as somebody
  // whose access ends while they are in it does. A refused handshake reads as a lost connection, and a
  // studio that was offline when their day passed would keep its copy and try for ever. The code makes a
  // studio let go of its copy, so only one that keeps the words not sent first is given it (13), and only
  // for a project that is there: with its row missing, nobody's access ended.
  if (!admitted.ok) return admitted.ended ? deps.closedSocket(ACCESS_ENDED_CLOSE_CODE, 'Access ended') : textResponse(admitted.text, admitted.status)

  const { person } = admitted
  // C9-12: a studio from before it would show a project of four pages as thirty-two, most of them gone.
  if (person.only !== null && person.protocol < SOME_PAGES_PROTOCOL) return deps.closedSocket(UPDATE_REQUIRED_CLOSE_CODE, 'Update required')
  const headers = new Headers(request.headers)
  for (const name of [...Object.values(PROJECT_HEADERS), ACCESS_HEADER]) headers.delete(name)
  headers.set(PROJECT_HEADERS.projectId, projectId)
  headers.set(PROJECT_HEADERS.userId, person.userId)
  headers.set(PROJECT_HEADERS.userName, encodeURIComponent(person.name))
  for (const [name, value] of Object.entries(accessHeader(person))) headers.set(name, value)
  headers.set(PROJECT_HEADERS.standing, person.standing)
  headers.set(PROJECT_HEADERS.protocol, String(person.protocol))
  if (person.picture !== null) headers.set(PROJECT_HEADERS.picture, encodeURIComponent(person.picture))
  // S-16: the dot on Share, from the requests waiting now, for someone who may answer them.
  if (person.protocol >= 4 && mayWith(person, 'share') && deps.sharing) {
    headers.set(PROJECT_HEADERS.requests, String((await deps.sharing.store.pendingRequests(projectId, deps.nowMs())).length))
  }
  const room = deps.rooms.get(deps.rooms.idFromName(projectId))
  const opened = await room.fetch(new Request(request.url, { method: 'GET', headers }))
  // Access that changed between the reading above and the object letting them in was told to an object
  // that did not have them yet: read once more, and told again.
  if (deps.sharing && person.standing === 'member') {
    const now = await accessOn(deps.projects, projectId, person.userId, deps.nowMs())
    if (JSON.stringify(now && [now.role, now.only, now.until]) !== JSON.stringify([person.role, person.only, person.until])) await tellRoom(deps.sharing, projectId)
  }
  return opened
}

/** Who a socket opening a project is, as the Worker lets them in (S-3, S-13). */
export interface AdmittedPerson extends Access {
  userId: string
  /** Their own name: the address for an account not yet named; `''` without an account. */
  name: string
  standing: ProjectStanding
  /** The protocol their studio speaks (G-1). */
  protocol: number
  /** Their profile picture (S-16): someone invited by name, whose account holds one; `null` for
   *  anyone else, who shows by an initial or an animal. */
  picture: string | null
}

export type Admission = { ok: true; person: AdmittedPerson } | { ok: false; status: number; text: string; ended?: boolean }

/**
 * Who may open this project's socket, and as whom: the Worker's whole check after the origin and
 * the protocol (`openLive`), run the same way by the studio's real-browser checks.
 *
 * A signed-in person comes in at their role, by name if they were invited by name (`member`) and
 * by the link alone otherwise (`link`): Google Docs shows everyone it did not invite by name as
 * an anonymous animal, signed in or not (`a-link-visitor-without-an-account.md`). Someone signed
 * out comes in only when the project's link is open to anyone, at the link's role, with a
 * visitor's token (`?visitor=`) and a studio that shows them as an animal (protocol 3), once the
 * opens from their address are within `VISITOR_OPENS`. Anyone else is told to sign in.
 */
export async function admitToProject(
  request: Request,
  url: URL,
  projectId: string,
  deps: Pick<ProjectRouteDeps, 'sessions' | 'projects' | 'visitors' | 'nowMs'>,
): Promise<Admission> {
  if (!isId(projectId)) return { ok: false, status: 400, text: 'This project address is not valid.' }
  if (!deps.sessions) return { ok: false, status: 503, text: 'Sign-in is not configured on this server.' }
  const spoken = url.searchParams.get('protocol')
  const protocol = spoken !== null && protocolAnswer(spoken) === 'serve' ? Number(spoken) : 1
  const person = await deps.sessions.personFor(request)
  if (person) {
    const row = await deps.projects.accessFor(projectId, person.id)
    const access = row && accessNow(row, deps.nowMs())
    if (!row || !access) return { ok: false, status: 403, text: 'You do not have access to this project.', ended: row !== null && protocol >= SOME_PAGES_PROTOCOL }
    // Their own name: the address, for an account not yet named (S-18: an invitation's Open asks
    // no name, as Google's visitor is never asked one), as every other list shows it.
    const name = shownName(person.name, person.email)
    const standing: ProjectStanding = row.memberRole === null || isPast(row.until, deps.nowMs()) ? 'link' : 'member'
    const picture = standing === 'member' && isPictureAddress(person.image) ? person.image : null
    return { ok: true, person: { userId: person.id, name, ...access, standing, protocol, picture } }
  }
  const signIn = { ok: false as const, status: 401, text: 'Sign in to open this project.' }
  const token = url.searchParams.get('visitor')
  if (!deps.visitors || !isVisitorToken(token) || protocol < 3) return signIn
  const userId = await signedOutUserId(token)
  const row = await deps.projects.accessFor(projectId, userId)
  if (!row || row.generalAccess === 'off') return signIn
  if (!(await deps.visitors.consume(`${await ipHashFor(request)}|/api/projects/live`, deps.nowMs()))) {
    return { ok: false, status: 429, text: 'Too many requests. Please try again later.' }
  }
  return { ok: true, person: { userId, name: '', role: row.generalAccess, only: null, until: null, standing: 'signed-out', protocol, picture: null } }
}

/**
 * The project's type, as the project's own record names it (`metadata.projectTypeId`, the
 * studio's `PROJECT_TYPE_KEY`), for each person's list (S-12b, `a-shared-item-in-the-file-list.md`
 * row 5); `null` when it names none, or not as an id.
 */
export function typeOfSeed(seed: ProjectSeed): string | null {
  for (const record of Object.values(seed.collections.project ?? {})) {
    const metadata = record.metadata
    if (typeof metadata !== 'object' || metadata === null || Array.isArray(metadata)) continue
    const type = (metadata as Record<string, unknown>).projectTypeId
    if (typeof type === 'string' && isId(type.trim())) return type.trim()
  }
  return null
}

/**
 * The id of a project made with a create key (ACCT-3): the first 16 bytes of SHA-256 over the
 * sender's id and the key, written as a UUID (version 8, RFC 9562's own for an id made this
 * way). Another person's key, or another key, makes another id.
 */
export async function keyedProjectId(userId: string, createKey: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${userId}\n${createKey}`)))
  const bytes = digest.slice(0, 16)
  bytes[6] = (bytes[6]! & 0x0f) | 0x80
  bytes[8] = (bytes[8]! & 0x3f) | 0x80
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

async function createProject(request: Request, url: URL, deps: ProjectRouteDeps): Promise<Response> {
  const origin = request.headers.get('Origin')
  const cors = credentialedCorsHeaders(origin, deps.allowedOrigins)
  if (origin && !cors) return new Response(null, { status: 403, headers: API_SECURITY_HEADERS })
  const corsHeaders = cors ?? {}
  if (request.method === 'OPTIONS') {
    return cors ? preflightResponse(cors) : new Response(null, { status: 403, headers: API_SECURITY_HEADERS })
  }
  if (request.method !== 'POST') return jsonResponse({ error: 'method-not-allowed' }, 405, corsHeaders)
  // G-1: the seed is written in the studio's schema, so a studio this server cannot serve is
  // refused before anything is read.
  const refused = protocolRefusal(url, corsHeaders)
  if (refused) return refused
  if (!deps.sessions) return jsonResponse({ error: 'sign-in-not-configured' }, 503, corsHeaders)
  const person = await deps.sessions.personFor(request)
  if (!person) return jsonResponse({ error: 'signed-out' }, 401, corsHeaders)

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return jsonResponse({ error: 'bad-project' }, 400, corsHeaders)
  }
  const reading = readProjectSeed(body)
  if (!reading.ok) return jsonResponse({ error: reading.reason === 'too-large' ? 'too-large' : 'bad-project' }, reading.reason === 'too-large' ? 413 : 400, corsHeaders)
  // ACCT-3 (ADR 0248 point 4): every project is made with the create key its studio minted for
  // it, and has the id that key and its sender make, so the same project sent again (its answer
  // lost to a dropped connection or a tab closed while it was made) is the one already made,
  // never a second. A studio that sends none is older than this server serves.
  if (reading.createKey === null) return jsonResponse({ error: 'update-required' }, 426, corsHeaders)
  const id = await deps.projectIdFor(person.id, reading.createKey)
  const made = await deps.projects.accessFor(id, person.id)
  if (made) return made.memberRole === 'owner' ? jsonResponse({ id }, 201, corsHeaders) : jsonResponse({ error: 'bad-project' }, 400, corsHeaders)
  // G-2 (`limits.ts`): the projects a person owns hold up to 1 GB. A project arriving is
  // counted at what it sends until its object measures it, and the files its materials keep,
  // which the studio sends next (`fileBytes`), must fit beside it: a project with no room for
  // its files stays whole in the studio rather than arriving without them (ADR 0248 point 4).
  // There is no hourly cap here: a project counts toward sharing when someone else is first
  // added to it (ADR 0248 point 9).
  const bytes = utf8Bytes(JSON.stringify(body))
  if ((await deps.projects.bytesOwnedBy(person.id)) + bytes + reading.fileBytes > LIMITS_ON_USE.storageBytes) return limitAnswer('storage-full', corsHeaders)

  const at = deps.nowMs()
  // ACCT-1: a project in the browser's Trash arrives in its owner's Trash, with the time it
  // went there (never later than now); its 30 days count from its arrival (`trashedBefore`).
  const trashedAt = reading.seed.trashedAt === null ? null : Math.min(reading.seed.trashedAt, at)
  await deps.projects.createProject({ id, name: reading.seed.name, ownerUserId: person.id, at, type: typeOfSeed(reading.seed), bytes, trashedAt })
  const room = deps.rooms.get(deps.rooms.idFromName(id))
  let filled: Response
  try {
    filled = await room.fetch(
      new Request(PROJECT_CREATE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          [PROJECT_HEADERS.projectId]: id,
          [PROJECT_HEADERS.userId]: person.id,
        },
        body: JSON.stringify(body),
      }),
    )
  } catch {
    filled = new Response(null, { status: 500 })
  }
  if (filled.status !== 201) {
    // The row without its content would be a project nobody can open: take it back.
    await deps.projects.deleteProject(id)
    return jsonResponse({ error: 'not-stored' }, 500, corsHeaders)
  }
  return jsonResponse({ id }, 201, corsHeaders)
}
