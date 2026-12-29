/**
 * Sharing (S-5; ADR 0236 §1 points 2, 3, 9 and 10) — the routes the studio's Share dialog, its
 * library and its "You need access" screen call, beside S-3's two in `projectRoutes.ts`. Each
 * one reads the signed-in person (Better Auth's session, S-2) and checks their role on the
 * project (`roleOn`, membership and the link together) against the roles' table (`may`,
 * `mayManageMember`, `@katib/core/sharedProject`) before it does anything:
 *
 *  - `GET  /api/projects`: the person's projects, with their role, the owner's name and when
 *    each last changed (the library's shared projects and "Shared with me").
 *  - `GET  /api/projects/:id`: the person's role on one project, or `403 no-access` (the
 *    project's link, opened by someone without a role). Since S-13 it also answers someone
 *    without an account, with the link's role, when the link is open to anyone.
 *  - `GET  /api/projects/:id/people`: the people with access, the owner first, the pending
 *    invitations, the link's access and the caller's own role. Anyone with a role reads it.
 *  - `POST /api/projects/:id/people`: invite one or more addresses at a role, with a note, and
 *    notify them or not. An address with an account becomes a member at once; any other gets a
 *    pending invitation that becomes a membership the first time someone signs in with it
 *    (`auth.ts`). The owner and every editor may.
 *  - `PUT|DELETE /api/projects/:id/people/:userId`: change a member's role, or remove them;
 *    never the owner (`mayManageMember`).
 *  - `PUT|DELETE /api/projects/:id/pending/:invitationId`: the same for a pending invitation.
 *  - `PUT  /api/projects/:id/general-access`: Restricted (`off`) or anyone with the link at a role.
 *  - `POST /api/projects/:id/requests`: someone with no role asks for access, or a viewer or a
 *    commenter asks to edit (S-6b); the owner and every editor get an email, with the note
 *    the person added, if any (S-12, `access-ended.md` row 3), which the request keeps for the
 *    Share dialog to show (S-16, `a-waiting-access-request.md` row 11).
 *  - `GET  /api/projects/:id/requests`, `POST .../requests/:userId/approve|decline`: the
 *    requests waiting, each with its note, and their answers; an approval is a share at the
 *    chosen role, with the share's own email unless Notify was unticked (S-16, row 12). A denial
 *    sends nothing: Docs' denial email publishes no words (the record's Differences).
 *  - The project's object is told how many requests wait whenever the number changes (S-16,
 *    `tellRoom`), for the dot on Share of everyone in it who may answer them.
 *
 * The invitation's Open (S-18; `docs/studio/reference/patterns/journeys/invited-by-email.md`):
 * the email that `invite` and `approve` send carries, as its Open, a link that signs its one
 * invitee in and opens the project (`invitationLinks`, `auth.ts`: Better Auth's magic link,
 * single use, 30 days). Since PH-0 every Open lands on the project's link naming the invited
 * address (`invitedProjectLink`) carrying the link, and spends nothing until the studio, past its
 * phone wall, spends it with a request of its own (`accountRoutes.ts`). A link that can no
 * longer sign anyone in (used already, out of date) is refused there, and the studio sends the
 * invited address a code and opens the code step for it, never the address field. Without a
 * minter, or when none can be made, the email carries the project's link as before.
 *
 * Members (S-8; ADR 0236 §1 point 9, Google Docs' own acts, part A §2 and §8):
 *
 *  - `POST|DELETE /api/projects/:id/transfer`: the owner asks a member to become the owner,
 *    with an email to that person, or takes the request back. One transfer waits at a time
 *    (S-16): another is refused (`409 transfer-waiting`) until that one is answered or taken
 *    back. `GET .../people` says who it waits for.
 *  - `POST /api/projects/:id/transfer/accept|decline`: the person it waits for answers it.
 *    Accepting makes them the owner and the owner an editor, in the project's row and in both
 *    memberships together (`acceptTransfer`, one batch).
 *  - `POST /api/projects/:id/leave`: any member but the owner leaves, with no email.
 *
 * The owner's Trash (S-12; `docs/studio/reference/patterns/deleting-a-shared-item.md`, Google
 * Drive's own shape):
 *
 *  - `POST /api/projects/:id/trash`: the owner alone moves it to their Trash. Nothing else
 *    changes: everyone else keeps their access, and the project stays open to them, until it
 *    is deleted forever. The owner's list names it with `trashedAt`.
 *  - `POST /api/projects/:id/restore`: the owner alone puts it back, shared as it was.
 *  - `DELETE /api/projects/:id`: Delete forever, the owner alone, and only from the Trash
 *    (`409 not-in-trash` otherwise). It takes the project off the server: everyone but the
 *    owner is removed and nobody is let back in (`endSharing`), the project's object closes
 *    every socket and deletes its storage and its history in R2 (`/purge`), and then the
 *    project's rows go. If the object cannot be reached the rows stay, with only the owner in
 *    them, and the owner can ask again.
 *  - No email tells anyone they lost access (ADR 0236 §1 point 10, S-18): a member removed and
 *    the members of a project deleted forever get none, as Google Docs, Figma, Notion and
 *    Dropbox send none (`access-ended.md`, the journeys pass's journey 7). They meet "You need
 *    access" the next time they open it, and an open project closes with it.
 *  - S-12b: a project left in the Trash is deleted forever 30 days after its owner moved it
 *    there (`purgeTrashedProjects`, run by the daily purge in `index.ts`), as Drive and Notion
 *    keep a trashed item 30 days (`deleting-a-shared-item.md` step 5). The same deletion as
 *    Delete forever's, with no email: no one did it, and ADR 0236 §1 point 10 sends no email
 *    that tells someone they lost a project.
 *
 * Removing a member, changing a role, approving a request or changing the link's access also
 * tells the project's object (`ProjectRoom`, `updateAccess`), which closes out a person who no
 * longer has a role and tells a person whose role changed: the limit S-3 named, closed here.
 *
 * The same CORS as every other `/api/*` route the studio calls with credentials
 * (`accountRoutes.ts`'s helpers). Plain fetch-API types only, so it runs under plain Node
 * `vitest`; `index.ts` passes in the real bindings. `null`: not one of these routes.
 */

import {
  isGeneralAccess,
  isGrantableRole,
  may,
  mayManageMember,
  type GrantableRole,
  type ProjectAbility,
} from '@katib/core/sharedProject'
import { endOfDay, isPast, mayWith, readChosen, type Access, type Chosen } from '@katib/core/sharedProject/reach'
import { API_SECURITY_HEADERS, credentialedCorsHeaders, jsonResponse, preflightResponse } from './accountRoutes'
import type { InvitationLinks, SessionReader, SignedInPerson } from './auth'
import type { EmailSender, OutgoingEmail } from './email'
import { logFailure, logRejections } from './failureLog'
import type { CatchUpStore } from './catchUpRoutes'
import { accessNumberHeader, accessOn } from './projectRoles'
import { NO_LIMITS, shownName, type Limits, type SharingStore } from './projectsStore'
import { buildAccessRequestEmail, buildInvitationEmail, buildOwnershipEmail } from './sharingEmails'
import { hourOf, ipHashFor, LIMITS_ON_USE, type LimitRefusal, type VisitorLimiter } from './limits'
import { parseEmailLang, type EmailLang } from './signInCodeEmail'

/** The one call this file makes on a project's object: `ProjectRoomNamespace` in `projectRoutes.ts`. */
export interface SharingRooms {
  idFromName(name: string): unknown
  get(id: unknown): { fetch(request: Request): Promise<Response> }
}

/** Where the Worker tells a project's object its access changed (only reachable through the binding). */
export const PROJECT_ACCESS_URL = 'https://project-room.internal/access'

/** Where the Worker asks a project's object to close everyone out and delete all it holds (S-8). */
export const PROJECT_PURGE_URL = 'https://project-room.internal/purge'

/** The most addresses one Send invites; a sharer with more sends again. */
export const MAX_ADDRESSES_PER_SEND = 50

/** The longest note that goes with an invitation. */
export const MAX_NOTE_LENGTH = 2000

export interface SharingRouteDeps {
  allowedOrigins: string[]
  sessions: SessionReader | null
  store: SharingStore
  rooms: SharingRooms
  emailSender: EmailSender
  emailFrom: string
  /** The studio's own address, for a project's link: `https://app.katibstudio.com`. */
  studioUrl: string
  newId: () => string
  nowMs: () => number
  /** S-18: mints each invitation's Open (`auth.ts`); absent, the email carries the project's link. */
  invitationLinks?: InvitationLinks | null
  /** S-13: counts what people without an account ask (`VISITOR_OPENS`); absent, they are told to sign in. */
  visitors?: VisitorLimiter
  /** C9-7: Catch up's own store (`catchUpRoutes.ts`); absent, its routes answer 404. */
  catchUp?: CatchUpStore
}

/** A project's link: the studio, holding the project's id (`?project=`, read at start). */
export function projectLink(studioUrl: string, projectId: string): string {
  return `${studioUrl.replace(/\/+$/, '')}/?project=${encodeURIComponent(projectId)}`
}

/** A project's link naming the address an invitation went to (S-18): `&invited=`, read once at
 *  start by the studio (`useProjectLink.ts`), which sends that address a code and opens the code
 *  step for it when the Open could not sign in. Only an invitation's Open lands here, carrying
 *  its link since PH-0 (`invitationLanding`, `accountRoutes.ts`). */
export function invitedProjectLink(studioUrl: string, projectId: string, email: string): string {
  return `${projectLink(studioUrl, projectId)}&invited=${encodeURIComponent(email)}`
}

/** The invitation email's Open for one address (S-18; see the file head). */
async function invitationOpen(deps: SharingRouteDeps, projectId: string, email: string): Promise<string> {
  const link = projectLink(deps.studioUrl, projectId)
  if (!deps.invitationLinks) return link
  const minted = await deps.invitationLinks.mint({ email, callbackURL: link, errorCallbackURL: invitedProjectLink(deps.studioUrl, projectId, email) })
  return minted ?? link
}

const PROJECTS = '/api/projects'
const ONE = /^\/api\/projects\/([^/]+)$/
const TRANSFER = /^\/api\/projects\/([^/]+)\/transfer$/
const TRANSFER_ANSWER = /^\/api\/projects\/([^/]+)\/transfer\/(accept|decline)$/
const LEAVE = /^\/api\/projects\/([^/]+)\/leave$/
const TRASH = /^\/api\/projects\/([^/]+)\/trash$/
const RESTORE = /^\/api\/projects\/([^/]+)\/restore$/
const PEOPLE = /^\/api\/projects\/([^/]+)\/people$/
const PERSON = /^\/api\/projects\/([^/]+)\/people\/([^/]+)$/
const PENDING = /^\/api\/projects\/([^/]+)\/pending\/([^/]+)$/
const GENERAL_ACCESS = /^\/api\/projects\/([^/]+)\/general-access$/
const REQUESTS = /^\/api\/projects\/([^/]+)\/requests$/
const ANSWER = /^\/api\/projects\/([^/]+)\/requests\/([^/]+)\/(approve|decline)$/

/** A plain email address, lower-cased the way Better Auth stores one. `null`: not an address. */
export function readAddress(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const address = value.trim().toLowerCase()
  return address.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) ? address : null
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json()
    return isPlainObject(body) ? body : null
  } catch {
    return null
  }
}

function langOf(body: Record<string, unknown> | null): EmailLang {
  return parseEmailLang(typeof body?.lang === 'string' ? body.lang : null)
}

type Handler = (ctx: RouteContext) => Promise<Response>

interface RouteContext {
  request: Request
  deps: SharingRouteDeps
  person: SignedInPerson
  cors: Record<string, string>
  params: string[]
}

export async function handleSharingRequest(request: Request, url: URL, deps: SharingRouteDeps): Promise<Response | null> {
  const route = match(request.method, url.pathname)
  if (!route) return null

  const origin = request.headers.get('Origin')
  const cors = credentialedCorsHeaders(origin, deps.allowedOrigins)
  if (origin && !cors) return new Response(null, { status: 403, headers: API_SECURITY_HEADERS })
  const corsHeaders = cors ?? {}
  if (request.method === 'OPTIONS') {
    return cors ? preflightResponse(cors) : new Response(null, { status: 403, headers: API_SECURITY_HEADERS })
  }
  if (!route.handler) return jsonResponse({ error: 'method-not-allowed' }, 405, corsHeaders)
  if (!deps.sessions) return jsonResponse({ error: 'sign-in-not-configured' }, 503, corsHeaders)
  const person = await deps.sessions.personFor(request)
  if (!person) {
    // S-13: a project's link names its project and its role to someone without an account when
    // the link is open to anyone ("Anyone who has the link can use your file, without signing
    // in", Docs); they then open it at that role (`admitToProject`). Anything else: sign in.
    if (route.handler === accessOf && route.params[0] !== undefined) return linkAccessSignedOut(request, decodeURIComponent(route.params[0]), deps, corsHeaders)
    return jsonResponse({ error: 'signed-out' }, 401, corsHeaders)
  }
  let params: string[]
  try {
    params = route.params.map((param) => decodeURIComponent(param))
  } catch {
    return jsonResponse({ error: 'not-found' }, 404, corsHeaders)
  }
  return route.handler({ request, deps, person, cors: corsHeaders, params })
}

/** The route for this method and path: its handler (`null` for a method it does not take),
 *  or `null` for a path that is not one of these. */
function match(method: string, path: string): { handler: Handler | null; params: string[] } | null {
  const pick = (handlers: Record<string, Handler>, params: string[]) => ({ handler: handlers[method] ?? null, params })
  if (path === PROJECTS) return method === 'GET' ? { handler: listProjects, params: [] } : null
  let found: RegExpExecArray | null
  if ((found = ONE.exec(path))) return pick({ GET: accessOf, DELETE: deleteForEveryone }, [found[1]!])
  if ((found = TRANSFER.exec(path))) return pick({ POST: offerOwnership, DELETE: cancelOwnership }, [found[1]!])
  if ((found = TRANSFER_ANSWER.exec(path))) return pick({ POST: found[2] === 'accept' ? acceptOwnership : declineOwnership }, [found[1]!])
  if ((found = LEAVE.exec(path))) return pick({ POST: leave }, [found[1]!])
  if ((found = TRASH.exec(path))) return pick({ POST: moveToTrash }, [found[1]!])
  if ((found = RESTORE.exec(path))) return pick({ POST: restoreFromTrash }, [found[1]!])
  if ((found = PEOPLE.exec(path))) return pick({ GET: peopleOf, POST: invite }, [found[1]!])
  if ((found = PERSON.exec(path))) return pick({ PUT: changeRole, DELETE: removeMember }, [found[1]!, found[2]!])
  if ((found = PENDING.exec(path))) return pick({ PUT: changePending, DELETE: removePending }, [found[1]!, found[2]!])
  if ((found = GENERAL_ACCESS.exec(path))) return pick({ PUT: setGeneralAccess }, [found[1]!])
  if ((found = REQUESTS.exec(path))) return pick({ GET: listRequests, POST: requestAccess }, [found[1]!])
  if ((found = ANSWER.exec(path))) return pick({ POST: found[3] === 'approve' ? approve : decline }, [found[1]!, found[2]!])
  return null
}

// ---------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------

async function listProjects({ deps, person, cors }: RouteContext): Promise<Response> {
  // With the list, how much room the person's own projects take and how much they may (ACCT-7;
  // ADR 0248 point 9): two finished numbers, Google Drive's `usage` and `limit`, on the answer
  // the studio already asks for at sign-in and each time it comes back into view. The sum is
  // one indexed read of the ledger each project keeps as it changes (`setBytes`); the studio
  // shows it and never refuses from it.
  const [projects, usage] = await Promise.all([deps.store.projectsFor(person.id, deps.nowMs()), deps.store.bytesOwnedBy(person.id)])
  return jsonResponse({ projects, storage: { usage, limit: LIMITS_ON_USE.storageBytes } }, 200, cors)
}

async function accessOf({ deps, person, cors, params }: RouteContext): Promise<Response> {
  const [projectId] = params as [string]
  const project = await deps.store.project(projectId)
  if (!project) return jsonResponse({ error: 'not-found' }, 404, cors)
  const access = await accessOn(deps.store, projectId, person.id, deps.nowMs())
  if (!access) return jsonResponse({ error: 'no-access' }, 403, cors)
  return jsonResponse({ id: project.id, name: project.name, role: access.role }, 200, cors)
}

/** `GET /api/projects/:id` for someone without an account (S-13): the project's name and the
 *  link's role when its link is open to anyone, counted like their socket (`VISITOR_OPENS`). */
async function linkAccessSignedOut(request: Request, projectId: string, deps: SharingRouteDeps, cors: Record<string, string>): Promise<Response> {
  const project = deps.visitors ? await deps.store.project(projectId) : null
  if (!deps.visitors || !project || project.generalAccess === 'off') return jsonResponse({ error: 'signed-out' }, 401, cors)
  if (!(await deps.visitors.consume(`${await ipHashFor(request)}|/api/projects/live`, deps.nowMs()))) return jsonResponse({ error: 'rate-limited' }, 429, cors)
  return jsonResponse({ id: project.id, name: project.name, role: project.generalAccess }, 200, cors)
}

async function peopleOf({ deps, person, cors, params }: RouteContext): Promise<Response> {
  const [projectId] = params as [string]
  const project = await deps.store.project(projectId)
  if (!project) return jsonResponse({ error: 'not-found' }, 404, cors)
  const now = deps.nowMs()
  const access = await accessOn(deps.store, projectId, person.id, now)
  if (!access) return jsonResponse({ error: 'no-access' }, 403, cors)
  const whole = access.only === null
  const [people, pending, transfer] = await Promise.all([deps.store.people(projectId), deps.store.pending(projectId), deps.store.transfer(projectId)])
  return jsonResponse(
    {
      id: project.id,
      name: project.name,
      role: access.role,
      generalAccess: project.generalAccess,
      // Whoever has some pages is told of the owner and of themselves (ADR 0259 point 10).
      people: people
        .filter((row) => whole || row.role === 'owner' || row.userId === person.id)
        .map((row) => ({ userId: row.userId, name: shownName(row.name, row.email), email: row.email, role: row.role, ...limitsShown(row.limits, now) })),
      pending: whole ? pending.map(({ id, email, role, limits }) => ({ id, email, role, ...limitsShown(limits, now) })) : [],
      // Who a transfer of ownership waits for (S-8): "Pending owner" in the list, and the
      // choice to accept or decline for that person.
      transfer: transfer && (whole || transfer.toUserId === person.id) ? { userId: transfer.toUserId } : null,
    },
    200,
    cors,
  )
}

// ---------------------------------------------------------------------------
// Sharing
// ---------------------------------------------------------------------------

/** Somebody's limits as the people list says them: nothing for a person with neither. */
function limitsShown({ only, untilDay, until }: Limits, now: number) {
  return {
    ...(only !== null && { pages: only }),
    ...(until !== null && { untilDay, ended: isPast(until, now) }),
  }
}

/**
 * The limits a studio asks for: `{ pages, untilDay, timeZone }`, both named, each `null` for none.
 * `null` for anything else, and the answer is a refusal: limits that cannot be read never become the
 * whole project. The day ends by this server's clock, in the project's own time zone.
 */
function readLimits(value: unknown, now: number): Limits | 'day-passed' | null {
  if (!isPlainObject(value) || !('pages' in value) || !('untilDay' in value)) return null
  const only = value.pages === null ? null : readChosen(value.pages)
  if (value.pages !== null && (only === null || !isSomething(only))) return null
  if (value.untilDay === null) return { ...NO_LIMITS, only }
  const until = endOfDay(value.untilDay, value.timeZone)
  if (until === null) return null
  return until <= now ? 'day-passed' : { only, untilDay: value.untilDay as string, until }
}
const isSomething = (chosen: Chosen) => chosen.pages.length + chosen.folders.length > 0

/** The caller's access, when it allows `ability`; otherwise the answer to send instead. */
async function roleFor(
  ctx: RouteContext,
  projectId: string,
  ability: ProjectAbility,
): Promise<{ role: Access['role'] } | { answer: Response }> {
  const exists = await ctx.deps.store.project(projectId)
  if (!exists) return { answer: jsonResponse({ error: 'not-found' }, 404, ctx.cors) }
  const access = await accessOn(ctx.deps.store, projectId, ctx.person.id, ctx.deps.nowMs())
  if (!access) return { answer: jsonResponse({ error: 'no-access' }, 403, ctx.cors) }
  if (!mayWith(access, ability)) return { answer: jsonResponse({ error: 'not-allowed' }, 403, ctx.cors) }
  return { role: access.role }
}

async function invite(ctx: RouteContext): Promise<Response> {
  const { deps, person, cors, params } = ctx
  const [projectId] = params as [string]
  const allowed = await roleFor(ctx, projectId, 'share')
  if ('answer' in allowed) return allowed.answer

  const body = await readBody(ctx.request)
  // With pages or a last day the role stands beside them, under `limited`, and not where it stands
  // without (C9-12): a server older than this one finds no role and refuses, so it can never let
  // somebody into the whole project whom the writer gave four pages.
  const limited = body !== null && isPlainObject(body.limited) ? body.limited : null
  const role = limited ? limited.role : body?.role
  if (!body || !Array.isArray(body.emails) || !isGrantableRole(role) || typeof body.notify !== 'boolean' || typeof body.note !== 'string') {
    return jsonResponse({ error: 'bad-request' }, 400, cors)
  }
  if (body.note.length > MAX_NOTE_LENGTH) return jsonResponse({ error: 'bad-request' }, 400, cors)
  const addresses: string[] = []
  for (const value of body.emails) {
    const address = readAddress(value)
    if (!address) return jsonResponse({ error: 'bad-email', email: typeof value === 'string' ? value : '' }, 400, cors)
    if (!addresses.includes(address)) addresses.push(address)
  }
  if (addresses.length === 0 || addresses.length > MAX_ADDRESSES_PER_SEND) return jsonResponse({ error: 'bad-request' }, 400, cors)

  const at = deps.nowMs()
  const limits = body.limited === undefined ? NO_LIMITS : readLimits(limited, at)
  if (limits === null || limits === 'day-passed') return jsonResponse({ error: limits ?? 'bad-request' }, 400, cors)
  // G-2 (`limits.ts`): who the Send would reach is worked out first, and nothing is stored or
  // sent when a limit stops it. The sender and anyone already in the project are reached by none.
  const waiting = new Set((await deps.store.pending(projectId)).map((row) => row.email))
  // Somebody whose last day has passed has nothing, so they are invited like anybody else.
  const ended = new Set((await deps.store.people(projectId)).filter((row) => row.limits.until !== null && isPast(row.limits.until, at)).map((row) => row.userId))
  const plan: { address: string; userId: string | null }[] = []
  const already: string[] = []
  for (const address of addresses) {
    const userId = address === person.email.toLowerCase() ? person.id : await deps.store.userIdByEmail(address)
    if (userId !== null && (userId === person.id || (!ended.has(userId) && (await deps.store.memberRole(projectId, userId)) !== null))) {
      already.push(address)
      continue
    }
    plan.push({ address, userId })
  }
  const newMembers = plan.filter((entry) => entry.userId !== null && !ended.has(entry.userId)).length
  const newWaiting = plan.filter((entry) => entry.userId === null && !waiting.has(entry.address)).length
  const limit = await limitOfSending(deps, person.id, plan.length, at)
  if (limit) return limitAnswer(limit, cors)
  const counts = await deps.store.projectCounts(projectId)
  if (counts && (counts.members + newMembers > LIMITS_ON_USE.peoplePerProject || counts.waiting + newWaiting > LIMITS_ON_USE.waitingPerProject)) {
    return limitAnswer('project-full', cors)
  }
  if (plan.length > 0 && counts && counts.firstSharedAt === null) {
    const first = await limitOfFirstShare(deps, person.id, at)
    if (first) return limitAnswer(first, cors)
  }

  const added: string[] = []
  const invited: string[] = []
  for (const { address, userId } of plan) {
    if (userId) {
      if (ended.has(userId)) {
        await deps.store.setMemberRole(projectId, userId, role)
        await deps.store.setMemberLimits(projectId, userId, limits)
        added.push(address)
      } else if (await deps.store.addMember(projectId, userId, role, at, limits)) added.push(address)
      else already.push(address)
      continue
    }
    await deps.store.putPending({ id: deps.newId(), projectId, email: address, role, invitedBy: person.id, at, limits })
    invited.push(address)
  }
  await deps.store.addSent(person.id, hourOf(at), added.length + invited.length)
  if (added.length + invited.length > 0) await deps.store.markFirstShared(projectId, person.id, at, hourOf(at))

  if (body.notify) {
    const project = (await deps.store.project(projectId))!
    const emails: OutgoingEmail[] = []
    for (const to of [...added, ...invited]) {
      emails.push(
        buildInvitationEmail({
          to,
          lang: langOf(body),
          sharerName: shownName(person.name, person.email),
          projectName: project.name,
          note: body.note as string,
          until: limits.untilDay,
          link: await invitationOpen(deps, projectId, to),
          fromAddress: deps.emailFrom,
        }),
      )
    }
    await sendAll(deps, emails)
  }
  if (added.length > 0) await tellRoom(deps, projectId)
  return jsonResponse({ added, invited, already }, 200, cors)
}

async function changeRole(ctx: RouteContext): Promise<Response> {
  const { deps, cors, params } = ctx
  const [projectId, userId] = params as [string, string]
  const allowed = await roleFor(ctx, projectId, 'change-role')
  if ('answer' in allowed) return allowed.answer
  const body = await readBody(ctx.request)
  const limits = body && 'limits' in body ? readLimits(body.limits, deps.nowMs()) : undefined
  if (limits === 'day-passed') return jsonResponse({ error: limits }, 400, cors)
  if (!body || limits === null || (limits === undefined && !isGrantableRole(body.role))) return jsonResponse({ error: 'bad-request' }, 400, cors)
  const target = await deps.store.memberRole(projectId, userId)
  if (!target) return jsonResponse({ error: 'not-found' }, 404, cors)
  // Nobody changes their own: an editor by the link would take their own limits off, for after it closes.
  if (userId === ctx.person.id || !mayManageMember(allowed.role, 'change-role', target)) return jsonResponse({ error: 'not-allowed' }, 403, cors)
  if (limits !== undefined) {
    if (!(await deps.store.setMemberLimits(projectId, userId, limits))) return jsonResponse({ error: 'not-found' }, 404, cors)
    // Whoever has the project open at this minute is held to it now. If the project could not be told,
    // the writer hears it failed and presses again: the change stands for the next time they open it.
    return (await tellRoom(deps, projectId)) ? jsonResponse({ ok: true }, 200, cors) : jsonResponse({ error: 'not-told' }, 503, cors)
  }
  await deps.store.setMemberRole(projectId, userId, body.role as GrantableRole)
  await tellRoom(deps, projectId)
  return jsonResponse({ ok: true }, 200, cors)
}

async function removeMember(ctx: RouteContext): Promise<Response> {
  const { deps, cors, params } = ctx
  const [projectId, userId] = params as [string, string]
  const allowed = await roleFor(ctx, projectId, 'remove-member')
  if ('answer' in allowed) return allowed.answer
  const target = await deps.store.memberRole(projectId, userId)
  if (!target) return jsonResponse({ error: 'not-found' }, 404, cors)
  if (!mayManageMember(allowed.role, 'remove-member', target)) return jsonResponse({ error: 'not-allowed' }, 403, cors)
  await deps.store.removeMember(projectId, userId)
  await tellRoom(deps, projectId)
  // No email (ADR 0236 §1 point 10): removing someone only ends their access.
  return jsonResponse({ ok: true }, 200, cors)
}

async function changePending(ctx: RouteContext): Promise<Response> {
  const { deps, cors, params } = ctx
  const [projectId, invitationId] = params as [string, string]
  const allowed = await roleFor(ctx, projectId, 'change-role')
  if ('answer' in allowed) return allowed.answer
  const body = await readBody(ctx.request)
  if (body && 'limits' in body) {
    const limits = readLimits(body.limits, deps.nowMs())
    if (limits === null || limits === 'day-passed') return jsonResponse({ error: limits ?? 'bad-request' }, 400, cors)
    return (await deps.store.setPendingLimits(projectId, invitationId, limits)) ? jsonResponse({ ok: true }, 200, cors) : jsonResponse({ error: 'not-found' }, 404, cors)
  }
  if (!body || !isGrantableRole(body.role)) return jsonResponse({ error: 'bad-request' }, 400, cors)
  if (!(await deps.store.setPendingRole(projectId, invitationId, body.role))) return jsonResponse({ error: 'not-found' }, 404, cors)
  return jsonResponse({ ok: true }, 200, cors)
}

async function removePending(ctx: RouteContext): Promise<Response> {
  const { deps, cors, params } = ctx
  const [projectId, invitationId] = params as [string, string]
  const allowed = await roleFor(ctx, projectId, 'remove-member')
  if ('answer' in allowed) return allowed.answer
  if (!(await deps.store.removePending(projectId, invitationId))) return jsonResponse({ error: 'not-found' }, 404, cors)
  return jsonResponse({ ok: true }, 200, cors)
}

async function setGeneralAccess(ctx: RouteContext): Promise<Response> {
  const { deps, cors, params } = ctx
  const [projectId] = params as [string]
  const allowed = await roleFor(ctx, projectId, 'share')
  if ('answer' in allowed) return allowed.answer
  const body = await readBody(ctx.request)
  if (!body || !isGeneralAccess(body.access)) return jsonResponse({ error: 'bad-request' }, 400, cors)
  await deps.store.setGeneralAccess(projectId, body.access)
  await tellRoom(deps, projectId)
  return jsonResponse({ ok: true }, 200, cors)
}

// ---------------------------------------------------------------------------
// Asking for access
// ---------------------------------------------------------------------------

async function requestAccess(ctx: RouteContext): Promise<Response> {
  const { deps, person, cors, params } = ctx
  const [projectId] = params as [string]
  const project = await deps.store.project(projectId)
  if (!project) return jsonResponse({ error: 'not-found' }, 404, cors)
  // Someone with no role asks for access; someone who may only view or comment asks to edit
  // (S-6b, Google Docs' "Request edit access"). A person who may already edit has nothing to ask.
  const role = (await accessOn(deps.store, projectId, person.id, deps.nowMs()))?.role ?? null
  if (role !== null && may(role, 'edit')) return jsonResponse({ error: 'has-access' }, 409, cors)
  const body = await readBody(ctx.request)
  // The note is optional (`access-ended.md` row 3); anything but text is none.
  const note = typeof body?.note === 'string' ? body.note.trim() : ''
  if (note.length > MAX_NOTE_LENGTH) return jsonResponse({ error: 'bad-request' }, 400, cors)
  const at = deps.nowMs()
  // G-2: asking again while the first request still waits sends no second email, and counts
  // nothing; a new request counts as one invitation (`limits.ts`).
  if (await deps.store.requestWaiting(projectId, person.id)) {
    await deps.store.requestAccess(projectId, person.id, at, note)
    return jsonResponse({ ok: true }, 200, cors)
  }
  const limit = await limitOfSending(deps, person.id, 1, at)
  if (limit) return limitAnswer(limit, cors)
  await deps.store.requestAccess(projectId, person.id, at, note)
  await deps.store.addSent(person.id, hourOf(at), 1)
  // S-16: the dot on Share, for whoever is in the project and may answer.
  await tellRoom(deps, projectId)
  const people = await deps.store.people(projectId)
  await sendAll(deps, people
    .filter((row) => mayWith({ role: row.role, only: row.limits.only, until: row.limits.until }, 'share'))
    .map((row) =>
      buildAccessRequestEmail({
        to: row.email,
        lang: langOf(body),
        requesterName: shownName(person.name, person.email),
        requesterEmail: person.email,
        projectName: project.name,
        link: projectLink(deps.studioUrl, projectId),
        fromAddress: deps.emailFrom,
        // Someone who already has a role asks to edit (S-8's wording of S-6b's "Ask to edit").
        asking: role === null ? 'access' : 'edit',
        note,
      }),
    ))
  return jsonResponse({ ok: true }, 200, cors)
}

async function listRequests(ctx: RouteContext): Promise<Response> {
  const [projectId] = ctx.params as [string]
  const allowed = await roleFor(ctx, projectId, 'share')
  if ('answer' in allowed) return allowed.answer
  const requests = await ctx.deps.store.pendingRequests(projectId, ctx.deps.nowMs())
  return jsonResponse({ requests: requests.map((row) => ({ ...row, name: shownName(row.name, row.email) })) }, 200, ctx.cors)
}

async function approve(ctx: RouteContext): Promise<Response> {
  const { deps, person, cors, params } = ctx
  const [projectId, userId] = params as [string, string]
  const allowed = await roleFor(ctx, projectId, 'share')
  if ('answer' in allowed) return allowed.answer
  const body = await readBody(ctx.request)
  if (!body || !isGrantableRole(body.role)) return jsonResponse({ error: 'bad-request' }, 400, cors)
  // Nor answers their own request (`changeRole`).
  if (userId === person.id) return jsonResponse({ error: 'not-allowed' }, 403, cors)
  // Notify (S-16, `a-waiting-access-request.md` row 12): ticked unless said otherwise, as before it.
  if ('notify' in body && typeof body.notify !== 'boolean') return jsonResponse({ error: 'bad-request' }, 400, cors)
  const notify = body.notify !== false
  const at = deps.nowMs()
  // G-2: an approval answers a request and sends nothing of the sharer's own, so it is not
  // counted as an invitation; it adds someone to the project, so the project's people and the
  // first share are counted (`limits.ts`).
  if (!(await deps.store.requestWaiting(projectId, userId))) return jsonResponse({ error: 'not-found' }, 404, cors)
  const joining = (await deps.store.memberRole(projectId, userId)) === null
  const counts = await deps.store.projectCounts(projectId)
  if (joining && counts && counts.members + 1 > LIMITS_ON_USE.peoplePerProject) return limitAnswer('project-full', cors)
  if (joining && counts && counts.firstSharedAt === null) {
    const first = await limitOfFirstShare(deps, person.id, at)
    if (first) return limitAnswer(first, cors)
  }
  if (!(await deps.store.resolveRequest(projectId, userId, 'granted'))) return jsonResponse({ error: 'not-found' }, 404, cors)
  // A member who asked to edit keeps their place with the role chosen now (never the owner's), and
  // their pages; a last day that has passed goes, since it is what they asked about.
  if (!(await deps.store.addMember(projectId, userId, body.role, at))) {
    await deps.store.setMemberRole(projectId, userId, body.role)
    const theirs = (await deps.store.people(projectId)).find((row) => row.userId === userId)?.limits
    if (theirs && theirs.until !== null && isPast(theirs.until, at)) await deps.store.setMemberLimits(projectId, userId, { ...NO_LIMITS, only: theirs.only })
  }
  if (joining) await deps.store.markFirstShared(projectId, person.id, at, hourOf(at))
  const [project, requester] = await Promise.all([deps.store.project(projectId), deps.store.person(userId)])
  if (notify && project && requester) {
    await sendAll(deps, [
      buildInvitationEmail({
        to: requester.email,
        lang: langOf(body),
        sharerName: shownName(person.name, person.email),
        projectName: project.name,
        note: '',
        link: await invitationOpen(deps, projectId, requester.email),
        fromAddress: deps.emailFrom,
      }),
    ])
  }
  await tellRoom(deps, projectId)
  return jsonResponse({ ok: true }, 200, cors)
}

async function decline(ctx: RouteContext): Promise<Response> {
  const { deps, cors, params } = ctx
  const [projectId, userId] = params as [string, string]
  const allowed = await roleFor(ctx, projectId, 'share')
  if ('answer' in allowed) return allowed.answer
  if (!(await deps.store.resolveRequest(projectId, userId, 'declined'))) return jsonResponse({ error: 'not-found' }, 404, cors)
  await tellRoom(deps, projectId)
  return jsonResponse({ ok: true }, 200, cors)
}

// ---------------------------------------------------------------------------
// Members (S-8)
// ---------------------------------------------------------------------------

async function offerOwnership(ctx: RouteContext): Promise<Response> {
  const { deps, person, cors, params } = ctx
  const [projectId] = params as [string]
  const allowed = await roleFor(ctx, projectId, 'transfer-ownership')
  if ('answer' in allowed) return allowed.answer
  const body = await readBody(ctx.request)
  if (!body || typeof body.userId !== 'string') return jsonResponse({ error: 'bad-request' }, 400, cors)
  // Only to someone already in the project, as Google Docs transfers only to someone it is
  // shared with; never to the owner.
  const target = await deps.store.memberRole(projectId, body.userId)
  if (!target || target === 'owner') return jsonResponse({ error: 'not-found' }, 404, cors)
  // An owner has the whole project, so somebody with some pages or a last day is given it first.
  if ((await deps.store.people(projectId)).some((row) => row.userId === body.userId && (row.limits.only !== null || row.limits.until !== null))) return jsonResponse({ error: 'not-allowed' }, 409, cors)
  // One transfer at a time (S-16; the audit's finding 20): the one waiting is answered or taken
  // back before another is asked, never silently replaced.
  if (await deps.store.transfer(projectId)) return jsonResponse({ error: 'transfer-waiting' }, 409, cors)
  // G-2: an ownership offer emails the person asked, and counts as one invitation.
  const at = deps.nowMs()
  const limit = await limitOfSending(deps, person.id, 1, at)
  if (limit) return limitAnswer(limit, cors)
  await deps.store.putTransfer(projectId, { fromUserId: person.id, toUserId: body.userId, createdAt: at })
  await deps.store.addSent(person.id, hourOf(at), 1)
  const [project, next] = await Promise.all([deps.store.project(projectId), deps.store.person(body.userId)])
  if (project && next) {
    await sendAll(deps, [
      buildOwnershipEmail({
        to: next.email,
        lang: langOf(body),
        ownerName: shownName(person.name, person.email),
        projectName: project.name,
        link: projectLink(deps.studioUrl, projectId),
        fromAddress: deps.emailFrom,
      }),
    ])
  }
  return jsonResponse({ ok: true }, 200, cors)
}

async function cancelOwnership(ctx: RouteContext): Promise<Response> {
  const [projectId] = ctx.params as [string]
  const allowed = await roleFor(ctx, projectId, 'transfer-ownership')
  if ('answer' in allowed) return allowed.answer
  if (!(await ctx.deps.store.cancelTransfer(projectId))) return jsonResponse({ error: 'not-found' }, 404, ctx.cors)
  return jsonResponse({ ok: true }, 200, ctx.cors)
}

/** The transfer waiting on the project, when it waits for the caller; otherwise the answer. */
async function transferForCaller(ctx: RouteContext, projectId: string): Promise<{ ok: true } | { answer: Response }> {
  const project = await ctx.deps.store.project(projectId)
  if (!project) return { answer: jsonResponse({ error: 'not-found' }, 404, ctx.cors) }
  const transfer = await ctx.deps.store.transfer(projectId)
  if (!transfer || transfer.toUserId !== ctx.person.id) return { answer: jsonResponse({ error: 'not-found' }, 404, ctx.cors) }
  return { ok: true }
}

async function acceptOwnership(ctx: RouteContext): Promise<Response> {
  const { deps, person, cors, params } = ctx
  const [projectId] = params as [string]
  const waiting = await transferForCaller(ctx, projectId)
  if ('answer' in waiting) return waiting.answer
  if (!(await deps.store.acceptTransfer(projectId, person.id))) return jsonResponse({ error: 'not-found' }, 404, cors)
  await tellRoom(deps, projectId)
  return jsonResponse({ ok: true }, 200, cors)
}

async function declineOwnership(ctx: RouteContext): Promise<Response> {
  const [projectId] = ctx.params as [string]
  const waiting = await transferForCaller(ctx, projectId)
  if ('answer' in waiting) return waiting.answer
  await ctx.deps.store.declineTransfer(projectId, ctx.person.id)
  return jsonResponse({ ok: true }, 200, ctx.cors)
}

async function leave(ctx: RouteContext): Promise<Response> {
  const { deps, person, cors, params } = ctx
  const [projectId] = params as [string]
  if (!(await deps.store.project(projectId))) return jsonResponse({ error: 'not-found' }, 404, cors)
  // A member leaves their membership; someone in only by the link has none to leave.
  const role = await deps.store.memberRole(projectId, person.id)
  if (!role) return jsonResponse({ error: 'not-a-member' }, 404, cors)
  if (!may(role, 'leave')) return jsonResponse({ error: 'not-allowed' }, 403, cors)
  await deps.store.removeMember(projectId, person.id)
  await tellRoom(deps, projectId)
  return jsonResponse({ ok: true }, 200, cors)
}

/** S-12: the owner's Move to trash. The project stays shared, and open to everyone in it. */
async function moveToTrash(ctx: RouteContext): Promise<Response> {
  const [projectId] = ctx.params as [string]
  const allowed = await roleFor(ctx, projectId, 'delete-project')
  if ('answer' in allowed) return allowed.answer
  await ctx.deps.store.trashProject(projectId, ctx.deps.nowMs())
  return jsonResponse({ ok: true }, 200, ctx.cors)
}

/** S-12: the owner's Restore: out of the Trash, shared as it was. */
async function restoreFromTrash(ctx: RouteContext): Promise<Response> {
  const [projectId] = ctx.params as [string]
  const allowed = await roleFor(ctx, projectId, 'delete-project')
  if ('answer' in allowed) return allowed.answer
  await ctx.deps.store.restoreProject(projectId)
  return jsonResponse({ ok: true }, 200, ctx.cors)
}

/** Delete forever (S-12): the owner's, from the Trash only. */
async function deleteForEveryone(ctx: RouteContext): Promise<Response> {
  const [projectId] = ctx.params as [string]
  const allowed = await roleFor(ctx, projectId, 'delete-project')
  if ('answer' in allowed) return allowed.answer
  const project = await ctx.deps.store.project(projectId)
  if (project?.trashedAt === null) return jsonResponse({ error: 'not-in-trash' }, 409, ctx.cors)
  return takeOffServer(ctx, projectId)
}

/**
 * Deleting for everyone, on the server (see the file head): everyone but the owner is
 * removed and nobody is let back in, the project's object closes every socket and deletes
 * its storage and its history in R2, and then the project's rows go. No email goes to anyone
 * (ADR 0236 §1 point 10), as none goes from Drive's Delete forever.
 */
async function takeOffServer({ deps, cors }: RouteContext, projectId: string): Promise<Response> {
  await deps.store.endSharing(projectId)
  if (!(await purgeRoom(deps.rooms, projectId))) return jsonResponse({ error: 'not-deleted' }, 500, cors)
  await deps.store.deleteProject(projectId)
  return jsonResponse({ ok: true }, 200, cors)
}

// ---------------------------------------------------------------------------
// Limits on use (G-2; ADR 0240 point 4, as ADR 0248 and ADR 0249 amend it; `limits.ts`)
// ---------------------------------------------------------------------------

/** `sharing-quota` when `count` more invitations would pass what anyone may send in any 24
 *  hours; `null` when they may. */
export async function limitOfSending(deps: SharingRouteDeps, userId: string, count: number, at: number): Promise<LimitRefusal | null> {
  if (count <= 0) return null
  const sent = await deps.store.sentSince(userId, hourOf(at) - 24)
  return sent + count > LIMITS_ON_USE.invitations ? 'sharing-quota' : null
}

/** `sharing-quota` when this person has already first shared as many projects this hour as they
 *  may; `null` when they may share one more. */
async function limitOfFirstShare(deps: SharingRouteDeps, userId: string, at: number): Promise<LimitRefusal | null> {
  return (await deps.store.sharedInHour(userId, hourOf(at))) >= LIMITS_ON_USE.sharesAnHour ? 'sharing-quota' : null
}

/** The answer when a limit is reached: 429 for a rate, 409 for a project that is full, 413 for
 *  storage; the studio reads `error` and says the pattern record's words. */
export function limitAnswer(reason: LimitRefusal, cors: Record<string, string>): Response {
  const status = reason === 'sharing-quota' ? 429 : reason === 'project-full' ? 409 : 413
  return jsonResponse({ error: reason }, status, cors)
}

// ---------------------------------------------------------------------------
// Out of this route
// ---------------------------------------------------------------------------

/** How long a shared project stays in its owner's Trash before it is deleted forever (S-12b):
 *  30 days, Drive's and Notion's ("Files remain in Trash for 30 days, then they're deleted
 *  forever."; "pages will remain in Trash for 30 days"). */
export const TRASH_KEEPS_DAYS = 30

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * The daily purge's part for shared projects (S-12b): every project in its owner's Trash for
 * `TRASH_KEEPS_DAYS` or more goes, as Delete forever takes it (`takeOffServer`), without its
 * emails: everyone but the owner out, the object's storage and history deleted, then the rows.
 * One that cannot be purged keeps its rows, with only the owner in them, and is tried again
 * the next day; one failure never stops the others. Answers how many went.
 */
export async function purgeTrashedProjects(
  deps: { store: Pick<SharingStore, 'trashedBefore' | 'endSharing' | 'deleteProject'>; rooms: SharingRooms },
  nowMs: number,
): Promise<number> {
  let purged = 0
  for (const projectId of await deps.store.trashedBefore(nowMs - TRASH_KEEPS_DAYS * DAY_MS)) {
    try {
      await deps.store.endSharing(projectId)
      if (!(await purgeRoom(deps.rooms, projectId))) continue
      await deps.store.deleteProject(projectId)
      purged += 1
    } catch {
      // Tried again tomorrow.
    }
  }
  return purged
}

/** Asks a project's object to close everyone out and delete what it holds, with its history
 *  in R2 (`ProjectRoomCore.purge`). `false` when it could not be reached or did not finish. */
export async function purgeRoom(rooms: SharingRooms, projectId: string): Promise<boolean> {
  try {
    const room = rooms.get(rooms.idFromName(projectId))
    const response = await room.fetch(new Request(PROJECT_PURGE_URL, { method: 'POST' }))
    return response.ok
  } catch (error) {
    logFailure('project-purge', error, projectId)
    return false
  }
}

/** Every email, each on its own: one address that fails never stops the others, and never
 *  takes back the share that was made. */
async function sendAll(deps: SharingRouteDeps, emails: readonly OutgoingEmail[]): Promise<void> {
  logRejections('sharing-email', await Promise.allSettled(emails.map((email) => deps.emailSender.send(email))))
}

/** Tells the project's object who may be in it now (`ProjectRoom`'s `updateAccess`). The
 *  database is the record: an object that cannot be reached catches up at each person's next
 *  connection, which the Worker lets in only by the database's answer. `false`: it was not told. */
export async function tellRoom(deps: Pick<SharingRouteDeps, 'store' | 'rooms' | 'nowMs'>, projectId: string): Promise<boolean> {
  const told = await deps.store.accessTold(projectId, deps.nowMs())
  if (!told) return true
  const { number, ...access } = told
  try {
    const room = deps.rooms.get(deps.rooms.idFromName(projectId))
    const answer = await room.fetch(
      new Request(PROJECT_ACCESS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...accessNumberHeader(number) },
        body: JSON.stringify(access),
      }),
    )
    return answer.ok
  } catch (error) {
    logFailure('project-access', error, projectId)
    // See above: the next connection is checked against the database.
    return false
  }
}
