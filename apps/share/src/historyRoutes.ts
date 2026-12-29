/**
 * Version history (S-7; ADR 0236 §1 point 7, §4 "History") — the routes the studio's Version
 * history panel calls, and the project object's side of them. Google Docs' version history is
 * the precedent (grounding part A §7): anyone with a role reads a document's history, as a
 * viewer can in Figma; an editor or the owner names a version and restores one ("create, name,
 * remove, or restore" is Figma's Can-edit's).
 *
 *  - `GET  /api/projects/:id/documents/:documentId/versions?before=&limit=`: a page of the
 *    document's versions, newest first, and on the first page every named one; each with its
 *    time and the people whose changes it holds, each person with their name and colour.
 *  - `GET  …/versions/:versionId`: one version whole (its manuscript and its records as they
 *    were), the version before it, and the steps between with whose each is while the step
 *    log still holds them, for the page to colour each person's changes.
 *  - `PUT  …/versions/:versionId/name`: names a version, or takes its name away (`""`).
 *  - `PUT  …/versions/current/name` (S-14): "Name current version", Google Docs' File menu
 *    row: keeps the document as it is now as a version and names it; `""` keeps it with the
 *    name it has (the studio's restore of a version it keeps itself, which first keeps the page
 *    as it is). The answer gives the version's id (`ProjectRoomCore.keepCurrentVersion`).
 *  - `POST …/versions/:versionId/restore`: restores it; the answer names the new version it
 *    made (`ProjectRoomCore.restoreVersion`).
 *
 * The Worker checks the signed-in person's role (`roleOn`, `may`) and asks the project's
 * object (`ProjectRoom`) through its binding at `https://project-room.internal/history…`,
 * which only the binding reaches; the object answers with user ids and colours, and the Worker
 * adds each person's name from the database. The same CORS and session handling as every
 * other `/api/projects` route (`sharingRoutes.ts`). Plain fetch-API types only, so it runs
 * under plain Node `vitest`. `null`: not one of these routes.
 *
 * G-1 (ADR 0240 §1, D-1): one version whole carries a document, in the server's schema, so a
 * studio that says a protocol this server cannot serve is answered 426 or 503 there
 * (`protocolRefusal.ts`). The other three carry none.
 */

import { ALL_ANONYMOUS_USERS, isId, isSignedOutUserId, may, MAX_VERSION_NAME_LENGTH, SIGNED_OUT_ID_PREFIX, type HistoryPerson } from '@katib/core/sharedProject'
import { API_SECURITY_HEADERS, credentialedCorsHeaders, jsonResponse, preflightResponse } from './accountRoutes'
import type { SessionReader } from './auth'
import { accessFrom, accessHeader, accessOn } from './projectRoles'
import type { ProjectRoomCore } from './projectRoom'
import { shownName, type SharingStore } from './projectsStore'
import { protocolRefusal } from './protocolRefusal'
import type { SharingRooms } from './sharingRoutes'

/** Where the Worker asks a project's object about its history (only the binding reaches it). */
export const PROJECT_HISTORY_URL = 'https://project-room.internal/history'

/** How many versions a page holds, unless the studio asks for fewer. */
export const HISTORY_PAGE_SIZE = 50

export interface HistoryRouteDeps {
  allowedOrigins: string[]
  sessions: SessionReader | null
  store: Pick<SharingStore, 'project' | 'accessFor' | 'person'>
  rooms: SharingRooms
  nowMs: () => number
}

const BASE = String.raw`^\/api\/projects\/([^/]+)\/documents\/([^/]+)\/versions`
const VERSIONS = new RegExp(`${BASE}$`)
const VERSION = new RegExp(`${BASE}\\/(\\d+)$`)
const NAME = new RegExp(`${BASE}\\/(\\d+|current)\\/name$`)
const RESTORE = new RegExp(`${BASE}\\/(\\d+)\\/restore$`)

type Route = { kind: 'list' | 'version' | 'name' | 'restore'; method: string; params: string[] }

function match(path: string): Route | null {
  let found: RegExpExecArray | null
  if ((found = VERSIONS.exec(path))) return { kind: 'list', method: 'GET', params: [found[1]!, found[2]!] }
  if ((found = VERSION.exec(path))) return { kind: 'version', method: 'GET', params: [found[1]!, found[2]!, found[3]!] }
  if ((found = NAME.exec(path))) return { kind: 'name', method: 'PUT', params: [found[1]!, found[2]!, found[3]!] }
  if ((found = RESTORE.exec(path))) return { kind: 'restore', method: 'POST', params: [found[1]!, found[2]!, found[3]!] }
  return null
}

/** The document as it is now, in place of a version's id (`…/versions/current/name`). */
const CURRENT = 'current'

/** A version's id from the path, or `null`. */
function readVersionId(text: string | undefined): number | null {
  const id = Number(text)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

/** A name from a body: trimmed, at most `MAX_VERSION_NAME_LENGTH`; `''` when `empty` allows it. */
function readName(body: unknown, empty: boolean): string | null {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return null
  const name = (body as { name?: unknown }).name
  if (typeof name !== 'string') return null
  const trimmed = name.trim()
  if (trimmed.length > MAX_VERSION_NAME_LENGTH || (!empty && trimmed === '')) return null
  return trimmed
}

async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json()
  } catch {
    return null
  }
}

export async function handleHistoryRequest(request: Request, url: URL, deps: HistoryRouteDeps): Promise<Response | null> {
  const route = match(url.pathname)
  if (!route) return null

  const origin = request.headers.get('Origin')
  const cors = credentialedCorsHeaders(origin, deps.allowedOrigins)
  if (origin && !cors) return new Response(null, { status: 403, headers: API_SECURITY_HEADERS })
  const corsHeaders = cors ?? {}
  if (request.method === 'OPTIONS') {
    return cors ? preflightResponse(cors) : new Response(null, { status: 403, headers: API_SECURITY_HEADERS })
  }
  if (request.method !== route.method) return jsonResponse({ error: 'method-not-allowed' }, 405, corsHeaders)
  const refused = route.kind === 'version' ? protocolRefusal(url, corsHeaders) : null
  if (refused) return refused
  if (!deps.sessions) return jsonResponse({ error: 'sign-in-not-configured' }, 503, corsHeaders)
  const person = await deps.sessions.personFor(request)
  if (!person) return jsonResponse({ error: 'signed-out' }, 401, corsHeaders)

  let projectId: string
  let documentId: string
  try {
    projectId = decodeURIComponent(route.params[0]!)
    documentId = decodeURIComponent(route.params[1]!)
  } catch {
    return jsonResponse({ error: 'not-found' }, 404, corsHeaders)
  }
  const current = route.kind === 'name' && route.params[2] === CURRENT
  const versionId = route.kind === 'list' || current ? null : readVersionId(route.params[2])
  if (!isId(projectId) || !isId(documentId) || (route.kind !== 'list' && !current && versionId === null)) {
    return jsonResponse({ error: 'not-found' }, 404, corsHeaders)
  }
  if (!(await deps.store.project(projectId))) return jsonResponse({ error: 'not-found' }, 404, corsHeaders)
  const access = await accessOn(deps.store, projectId, person.id, deps.nowMs())
  if (!access) return jsonResponse({ error: 'no-access' }, 403, corsHeaders)
  // Anyone with a role reads the history; an editor or the owner names and restores.
  if (!may(access.role, route.kind === 'list' || route.kind === 'version' ? 'read' : 'edit')) {
    return jsonResponse({ error: 'not-allowed' }, 403, corsHeaders)
  }

  const room = deps.rooms.get(deps.rooms.idFromName(projectId))
  const ask = async (path: string, init?: { method: string; body: unknown }): Promise<{ status: number; json: Record<string, unknown> | null }> => {
    const answer = await room.fetch(
      new Request(`${PROJECT_HISTORY_URL}${path}`, { headers: { 'Content-Type': 'application/json', ...accessHeader(access) }, ...(init && { method: init.method, body: JSON.stringify(init.body) }) }),
    )
    const text = await answer.text()
    let json: Record<string, unknown> | null = null
    try {
      json = text ? (JSON.parse(text) as Record<string, unknown>) : null
    } catch {
      json = null
    }
    return { status: answer.status, json }
  }
  const query = (values: Record<string, string>) => `?${new URLSearchParams(values).toString()}`

  switch (route.kind) {
    case 'list': {
      const before = url.searchParams.get('before')
      const limit = Number(url.searchParams.get('limit') ?? HISTORY_PAGE_SIZE)
      const values: Record<string, string> = { documentId, limit: String(Number.isSafeInteger(limit) && limit > 0 ? Math.min(limit, HISTORY_PAGE_SIZE) : HISTORY_PAGE_SIZE) }
      if (before !== null) {
        const beforeId = readVersionId(before)
        if (beforeId === null) return jsonResponse({ error: 'bad-request' }, 400, corsHeaders)
        values.before = String(beforeId)
      }
      const answer = await ask(query(values))
      if (answer.status === 404) return jsonResponse({ error: 'not-found' }, 404, corsHeaders)
      if (answer.status !== 200 || !answer.json) return jsonResponse({ error: 'not-stored' }, 500, corsHeaders)
      const { colors, ...page } = withAnonymousAsOne(answer.json)
      return jsonResponse({ ...page, people: await peopleFor(deps, colors) }, 200, corsHeaders)
    }
    case 'version': {
      const answer = await ask(`/version${query({ documentId, id: String(versionId) })}`)
      if (answer.status === 404) return jsonResponse({ error: 'not-found' }, 404, corsHeaders)
      if (answer.status !== 200 || !answer.json) return jsonResponse({ error: 'not-stored' }, 500, corsHeaders)
      const { colors, ...content } = withAnonymousAsOne(answer.json)
      return jsonResponse({ ...content, people: await peopleFor(deps, colors) }, 200, corsHeaders)
    }
    case 'name': {
      const name = readName(await readJsonBody(request), true)
      if (name === null) return jsonResponse({ error: 'bad-request' }, 400, corsHeaders)
      if (current) {
        const kept = await ask('/current', { method: 'POST', body: { documentId, name: name === '' ? null : name } })
        if (kept.status === 404) return jsonResponse({ error: 'not-found' }, 404, corsHeaders)
        return kept.status === 200 && kept.json ? jsonResponse({ ok: true, id: kept.json.id ?? null }, 200, corsHeaders) : jsonResponse({ error: 'not-stored' }, 500, corsHeaders)
      }
      const answer = await ask('/name', { method: 'POST', body: { documentId, id: versionId, name: name === '' ? null : name } })
      if (answer.status === 404) return jsonResponse({ error: 'not-found' }, 404, corsHeaders)
      return answer.status === 200 ? jsonResponse({ ok: true }, 200, corsHeaders) : jsonResponse({ error: 'not-stored' }, 500, corsHeaders)
    }
    case 'restore': {
      const name = readName(await readJsonBody(request), false)
      if (name === null) return jsonResponse({ error: 'bad-request' }, 400, corsHeaders)
      const answer = await ask('/restore', { method: 'POST', body: { documentId, id: versionId, userId: person.id, name } })
      if (answer.status === 404) return jsonResponse({ error: 'not-found' }, 404, corsHeaders)
      if (answer.status === 413) return jsonResponse({ error: 'too-large' }, 413, corsHeaders)
      if (answer.status !== 200 || !answer.json) return jsonResponse({ error: 'not-stored' }, 500, corsHeaders)
      return jsonResponse({ ok: true, id: answer.json.id ?? null }, 200, corsHeaders)
    }
  }
}

/** Each person the object named, with their name from the database and their colour. A person
 *  whose account is gone keeps their colour and has no name (`''`). Everyone who changed the
 *  document without an account is one person, "All anonymous users" (S-13; Google Docs' own
 *  words), in the colour of the first of them: `withAnonymousAsOne` gives them one id. */
async function peopleFor(deps: HistoryRouteDeps, colors: unknown): Promise<HistoryPerson[]> {
  if (typeof colors !== 'object' || colors === null) return []
  const people: HistoryPerson[] = []
  for (const [userId, color] of Object.entries(colors as Record<string, unknown>)) {
    if (typeof color !== 'number') continue
    if (userId === ANONYMOUS_EDITORS) {
      people.push({ userId, name: ALL_ANONYMOUS_USERS, color })
      continue
    }
    const row = await deps.store.person(userId)
    people.push({ userId, name: row ? shownName(row.name, row.email) : '', color })
  }
  return people.sort((a, b) => a.color - b.color)
}

/** The one id every visitor without an account has in a page of history (S-13). */
export const ANONYMOUS_EDITORS = `${SIGNED_OUT_ID_PREFIX}all`

/**
 * The object's answer with every id of someone without an account (`isSignedOutUserId`) made one:
 * in each version's editors, in the authors of each step, and in the colours, which keep the
 * lowest. Each visit has an id of its own, and version history names them all as one (S-13).
 */
function withAnonymousAsOne(json: Record<string, unknown>): Record<string, unknown> {
  const one = (id: unknown) => (typeof id === 'string' && isSignedOutUserId(id) ? ANONYMOUS_EDITORS : id)
  const editors = (version: unknown) => {
    if (typeof version !== 'object' || version === null || !Array.isArray((version as { editors?: unknown }).editors)) return version
    return { ...version, editors: [...new Set(((version as { editors: unknown[] }).editors).map(one))] }
  }
  const out: Record<string, unknown> = { ...json }
  if (Array.isArray(json.versions)) out.versions = json.versions.map(editors)
  if (Array.isArray(json.named)) out.named = json.named.map(editors)
  if (json.version !== undefined) out.version = editors(json.version)
  const steps = json.steps as { authors?: unknown } | null | undefined
  if (steps && Array.isArray(steps.authors)) out.steps = { ...steps, authors: steps.authors.map(one) }
  if (typeof json.colors === 'object' && json.colors !== null) {
    const colors: Record<string, number> = {}
    for (const [userId, color] of Object.entries(json.colors as Record<string, unknown>)) {
      if (typeof color !== 'number') continue
      const id = one(userId) as string
      colors[id] = Math.min(colors[id] ?? color, color)
    }
    out.colors = colors
  }
  return out
}

// ---------------------------------------------------------------------------
// The project object's side (`ProjectRoom` in `index.ts` hands these requests here)
// ---------------------------------------------------------------------------

function answer(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

/** The object's history calls, over `ProjectRoomCore`; `null` for any other request. */
export async function handleRoomHistoryRequest(core: ProjectRoomCore, request: Request): Promise<Response | null> {
  const url = new URL(request.url)
  if (url.pathname !== '/history' && !url.pathname.startsWith('/history/')) return null
  // Whose question it is comes with every request; a page they were not given is answered as one
  // that is not there (C9-12).
  const access = accessFrom(request.headers)
  if (!access) return answer({ error: 'bad-request' }, 400)
  const { only } = access
  if (request.method === 'GET' && url.pathname === '/history') {
    const documentId = url.searchParams.get('documentId')
    const limit = Number(url.searchParams.get('limit'))
    const before = url.searchParams.get('before')
    if (!isId(documentId) || !Number.isSafeInteger(limit) || limit < 1) return answer({ error: 'bad-request' }, 400)
    const beforeId = before === null ? null : readVersionId(before)
    if (before !== null && beforeId === null) return answer({ error: 'bad-request' }, 400)
    const listed = core.listHistory(documentId, beforeId, limit, only)
    return listed ? answer(listed, 200) : answer({ error: 'not-found' }, 404)
  }
  if (request.method === 'GET' && url.pathname === '/history/version') {
    const documentId = url.searchParams.get('documentId')
    const id = readVersionId(url.searchParams.get('id') ?? undefined)
    if (!isId(documentId) || id === null) return answer({ error: 'bad-request' }, 400)
    const reading = await core.historyVersion(documentId, id, only)
    return reading ? answer(reading, 200) : answer({ error: 'not-found' }, 404)
  }
  if (request.method === 'POST' && url.pathname === '/history/current') {
    const body = (await readJsonBody(request)) as Record<string, unknown> | null
    const documentId = body?.documentId
    const name = body?.name
    if (!isId(documentId) || (name !== null && typeof name !== 'string')) return answer({ error: 'bad-request' }, 400)
    const id = await core.keepCurrentVersion(documentId, name, only)
    return id === null ? answer({ error: 'not-found' }, 404) : answer({ ok: true, id }, 200)
  }
  if (request.method === 'POST' && (url.pathname === '/history/name' || url.pathname === '/history/restore')) {
    const body = (await readJsonBody(request)) as Record<string, unknown> | null
    const documentId = body?.documentId
    const id = typeof body?.id === 'number' && Number.isSafeInteger(body.id) ? body.id : null
    if (!isId(documentId) || id === null) return answer({ error: 'bad-request' }, 400)
    if (url.pathname === '/history/name') {
      const name = body?.name
      if (name !== null && typeof name !== 'string') return answer({ error: 'bad-request' }, 400)
      return core.nameVersion(documentId, id, name, only) ? answer({ ok: true }, 200) : answer({ error: 'not-found' }, 404)
    }
    if (!isId(body?.userId) || typeof body?.name !== 'string') return answer({ error: 'bad-request' }, 400)
    const outcome = await core.restoreVersion(documentId, id, { userId: body.userId, ...access }, body.name)
    if (outcome.ok) return answer({ ok: true, id: outcome.id }, 200)
    return answer({ error: outcome.reason }, outcome.reason === 'gone' ? 404 : outcome.reason === 'too-large' ? 413 : 403)
  }
  return answer({ error: 'not-found' }, 404)
}
