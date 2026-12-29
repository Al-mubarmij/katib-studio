/**
 * Ask, and catch up (C9-7; ADR 0259 point 7): what the list needs that no page of the project
 * holds, and one email. The list itself is worked out in the studio (`@katib/core/catchUp`) and is
 * neither sent nor kept.
 *
 *  - `GET /api/projects/:id/catch-up`: when this member last opened each page, who else wrote in
 *    each since the earliest of those times, the project's members by name, and which questions
 *    somebody was reminded of in the last day. Everything about opening is the caller's own; no
 *    answer says when somebody else opened anything.
 *  - `POST /api/projects/:id/opened` with `{ pages }`: this member has these pages open now, by the
 *    server's clock. Someone in by the link alone is no member and nothing is kept of them.
 *  - `POST /api/projects/:id/remind` with `{ commentId }`: one email, to the member one open question
 *    is for, about that question. Whoever asked it or may edit sends it; the project's object lets
 *    one go for a question in a day (`ProjectRoomCore.remind`); it counts among what a person may
 *    send (G-2); and a person who chose no emails about comments gets none, which the answer says.
 *
 * The same CORS, session and roles as every other `/api/projects` route.
 */

import { ALL_ANONYMOUS_USERS, isId, isSignedOutUserId } from '@katib/core/sharedProject'
import { accessNow, type Access, type AccessRow } from '@katib/core/sharedProject/reach'
import { API_SECURITY_HEADERS, credentialedCorsHeaders, jsonResponse, preflightResponse } from './accountRoutes'
import { commentLink, notificationsLink } from './commentNoticeMailer'
import { logFailure } from './failureLog'
import { ANONYMOUS_EDITORS } from './historyRoutes'
import { hourOf } from './limits'
import type { NoticeSetting } from './noticeSettings'
import { accessFrom, accessHeader, accessOn } from './projectRoles'
import type { AskedQuestion, ProjectRoomCore } from './projectRoom'
import { shownName } from './projectsStore'
import { buildCommentEmail } from './sharingEmails'
import { limitAnswer, limitOfSending, projectLink, type SharingRouteDeps } from './sharingRoutes'

/** Where the Worker asks a project's object (only reachable through the binding). */
export const PROJECT_CATCH_UP_URL = 'https://project-room.internal/catch-up'

/** The most pages of one project a member's times are kept for: far over any project's, so that
 *  made-up ids cannot fill the table. */
export const PAGES_REMEMBERED = 1000

/** The pages one call says are open: the one left and the one come to. */
const MOST_PAGES_A_CALL = 4

/** When a member last opened each page (`0013_page_opened.sql`), and which emails somebody chose. */
export interface CatchUpStore {
  openedBy(projectId: string, userId: string): Promise<Record<string, number>>
  markOpened(projectId: string, userId: string, pages: readonly string[], at: number): Promise<void>
  noticeSetting(userId: string): Promise<NoticeSetting>
}

const ROUTE = /^\/api\/projects\/([^/]+)\/(catch-up|opened|remind)$/
const METHODS = { 'catch-up': 'GET', opened: 'POST', remind: 'POST' } as const

async function bodyOf(request: Request): Promise<Record<string, unknown>> {
  const body: unknown = await request.json().catch(() => null)
  return typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : {}
}

export async function handleCatchUpRequest(request: Request, url: URL, deps: SharingRouteDeps): Promise<Response | null> {
  const found = ROUTE.exec(url.pathname)
  if (!found || !deps.catchUp) return null
  const route = found[2] as keyof typeof METHODS
  const store = deps.catchUp

  const origin = request.headers.get('Origin')
  const cors = credentialedCorsHeaders(origin, deps.allowedOrigins)
  if (origin && !cors) return new Response(null, { status: 403, headers: API_SECURITY_HEADERS })
  const corsHeaders = cors ?? {}
  const answer = (body: unknown, status = 200) => jsonResponse(body, status, corsHeaders)
  if (request.method === 'OPTIONS') return cors ? preflightResponse(cors) : new Response(null, { status: 403, headers: API_SECURITY_HEADERS })
  if (request.method !== METHODS[route]) return answer({ error: 'method-not-allowed' }, 405)
  if (!deps.sessions) return answer({ error: 'sign-in-not-configured' }, 503)
  const person = await deps.sessions.personFor(request)
  if (!person) return answer({ error: 'signed-out' }, 401)

  const projectId = decodeURIComponent(found[1]!)
  const project = isId(projectId) ? await deps.store.project(projectId) : null
  if (!project) return answer({ error: 'not-found' }, 404)
  const now = deps.nowMs()
  const access = await accessOn(deps.store, projectId, person.id, now)
  if (!access) return answer({ error: 'no-access' }, 403)
  const ask = (path: string, body?: unknown): Promise<Response> =>
    deps.rooms.get(deps.rooms.idFromName(projectId)).fetch(new Request(`${PROJECT_CATCH_UP_URL}${path}`, { headers: accessHeader(access), ...(body !== undefined && { method: 'POST', body: JSON.stringify(body) }) }))

  if (route === 'opened') {
    const { pages } = await bodyOf(request)
    if (!Array.isArray(pages) || pages.length === 0 || pages.length > MOST_PAGES_A_CALL || !pages.every(isId)) return answer({ error: 'bad-request' }, 400)
    await store.markOpened(projectId, person.id, [...new Set(pages)], now)
    return answer({ ok: true })
  }

  if (route === 'catch-up') {
    const [opened, everyone] = await Promise.all([store.openedBy(projectId, person.id), deps.store.people(projectId)])
    const times = Object.values(opened)
    const since = times.length > 0 ? Math.min(...times) : null
    const room = await ask(`?${new URLSearchParams({ userId: person.id, ...(since === null ? {} : { since: String(since) }) }).toString()}`)
    if (!room.ok) return answer({ error: 'not-read' }, 500)
    // Whoever has some pages is told of the owner and of themselves, and of times on those pages.
    const people = access.only === null ? everyone : everyone.filter((row) => row.role === 'owner' || row.userId === person.id)
    const { wrote, reminded, pages } = (await room.json()) as ReturnType<ProjectRoomCore['catchUp']>
    const names = new Map(people.map((row) => [row.userId, shownName(row.name, row.email)]))
    // Somebody who has left the project, or came by the link, wrote it all the same; everyone
    // without an account is one, as in Version history (S-13).
    const others = new Map<string, string>([[ANONYMOUS_EDITORS, ALL_ANONYMOUS_USERS]])
    for (const { userId } of wrote) {
      if (names.has(userId) || others.has(userId) || isSignedOutUserId(userId)) continue
      const row = await deps.store.person(userId)
      others.set(userId, row ? shownName(row.name, row.email) : '')
    }
    return answer({
      now,
      opened: pages === null ? opened : Object.fromEntries(Object.entries(opened).filter(([page]) => pages.includes(page))),
      wrote: wrote.map(({ documentId, userId: id, at }) => {
        const userId = isSignedOutUserId(id) ? ANONYMOUS_EDITORS : id
        return { documentId, userId, name: names.get(userId) ?? others.get(userId) ?? '', at }
      }),
      reminded,
      people: people.map((row) => {
        const name = names.get(row.userId)!
        // Two of one name are told apart by their addresses, which Share shows every member.
        const same = [...names.values()].filter((one) => one === name).length > 1
        return { userId: row.userId, name, role: row.role, ...(same ? { email: row.email } : {}) }
      }),
    })
  }

  const { commentId } = await bodyOf(request)
  if (!isId(commentId)) return answer({ error: 'bad-request' }, 400)
  const limit = await limitOfSending(deps, person.id, 1, now)
  if (limit) return limitAnswer(limit, corsHeaders)
  const marked = await ask('/remind', { commentId, userId: person.id })
  const outcome = (await marked.json()) as ReturnType<ProjectRoomCore['remind']>
  if (!outcome.ok) return answer({ error: outcome.reason }, outcome.reason === 'not-allowed' ? 403 : outcome.reason === 'gone' ? 404 : 409)
  const { question } = outcome
  const refuse = async (error: string, status: number) => {
    await ask('/not-reminded', { commentId, forUserId: question.forUserId })
    return answer({ error }, status)
  }
  const to = (await deps.store.people(projectId)).find((row) => row.userId === question.forUserId)
  // Somebody whose day has passed, or who was not given the page, has nothing to answer there.
  const theirs = to && accessNow({ generalAccess: project.generalAccess, memberRole: to.role, only: to.limits.only, until: to.limits.until } satisfies AccessRow, now)
  const seen = theirs && (theirs.only === null || (await ask('/sees', { only: theirs.only, question })).ok)
  if (!to || !seen) return refuse('not-a-member', 409)
  const setting = await store.noticeSetting(to.userId)
  if (setting.choice === 'none') return refuse('no-emails', 409)
  try {
    await deps.emailSender.send(
      buildCommentEmail({
        to: to.email,
        lang: setting.lang,
        projectName: project.name,
        projectLink: projectLink(deps.studioUrl, projectId),
        reminder: shownName(person.name, person.email),
        items: [
          {
            reason: 'question',
            authorName: question.askedBy || shownName(person.name, person.email),
            quote: question.quote,
            text: question.text,
            by: question.by,
            thread: null,
            openLink: commentLink(deps.studioUrl, projectId, question.commentId),
            replyLink: commentLink(deps.studioUrl, projectId, question.commentId, true),
          },
        ],
        notificationsLink: notificationsLink(deps.studioUrl),
        fromAddress: deps.emailFrom,
      }),
    )
  } catch (error) {
    logFailure('reminder-email', error, projectId)
    return refuse('not-sent', 502)
  }
  await deps.store.addSent(person.id, hourOf(now), 1)
  return answer({ at: now })
}

/** The object's side of the routes above (`ProjectRoom` in `index.ts`); `null` for any other request. */
export async function handleRoomCatchUpRequest(core: ProjectRoomCore, request: Request): Promise<Response | null> {
  const url = new URL(request.url)
  if (url.pathname !== '/catch-up' && !url.pathname.startsWith('/catch-up/')) return null
  const answer = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
  const access = accessFrom(request.headers)
  if (!access) return answer({ error: 'bad-request' }, 400)
  if (url.pathname === '/catch-up') {
    const since = url.searchParams.get('since')
    return answer(core.catchUp(since === null ? null : Number(since), url.searchParams.get('userId') ?? '', access.only))
  }
  const body = await bodyOf(request)
  if (url.pathname === '/catch-up/not-reminded') {
    core.notReminded(body as unknown as AskedQuestion)
    return answer({ ok: true })
  }
  if (url.pathname === '/catch-up/sees') {
    const { only, question } = body as unknown as { only: Access['only']; question: AskedQuestion }
    return answer({}, core.sees(only, { kind: 'comment', ...question }) ? 200 : 404)
  }
  return answer(core.remind(String(body.commentId), { userId: String(body.userId), ...access }))
}
