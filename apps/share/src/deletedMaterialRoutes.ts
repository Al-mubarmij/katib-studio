/**
 * DELETE FOR GOOD, THE ROUTE (C9-4; ADR 0259 point 2) — what the studio calls when a material is
 * taken out of a shared project and out of every earlier version of it.
 *
 *  - `POST /api/projects/:id/materials/delete`, `{ materials: [{ id, files? }] }`: the project's
 *    owner alone (`may`, `'delete-for-good'`), as deleting the project is. The answer's
 *    `finished` is false when the project has let go of them and its earlier versions and files
 *    still follow: the object does those itself (`ProjectRoomCore.deleteMaterials`). Asked again
 *    for the same material, it finishes what is left and answers the same.
 *
 * The same CORS and session handling as every other `/api/projects` route (`sharingRoutes.ts`).
 * Plain fetch-API types only, so it runs under plain Node `vitest`. `null`: not this route.
 */

import { isId, isProjectRole } from '@katib/core/sharedProject'
import { mayWith } from '@katib/core/sharedProject/reach'
import { API_SECURITY_HEADERS, credentialedCorsHeaders, jsonResponse, preflightResponse } from './accountRoutes'
import { readAskedToDelete } from './deleteForGood'
import type { MaterialFileRouteDeps } from './materialFileRoutes'
import { accessOn } from './projectRoles'
import type { ProjectRoomCore } from './projectRoom'
import { shownName } from './projectsStore'

/** Where the Worker asks a project's object to delete them (only the binding reaches it). */
export const PROJECT_DELETE_MATERIALS_URL = 'https://project-room.internal/materials/delete'

const PATH = /^\/api\/projects\/([^/]+)\/materials\/delete$/

export async function handleDeletedMaterialRequest(request: Request, url: URL, deps: MaterialFileRouteDeps): Promise<Response | null> {
  const found = PATH.exec(url.pathname)
  if (!found) return null

  const origin = request.headers.get('Origin')
  const cors = credentialedCorsHeaders(origin, deps.allowedOrigins)
  if (origin && !cors) return new Response(null, { status: 403, headers: API_SECURITY_HEADERS })
  const corsHeaders = cors ?? {}
  if (request.method === 'OPTIONS') {
    return cors ? preflightResponse(cors) : new Response(null, { status: 403, headers: API_SECURITY_HEADERS })
  }
  if (request.method !== 'POST') return jsonResponse({ error: 'method-not-allowed' }, 405, corsHeaders)
  if (!deps.sessions) return jsonResponse({ error: 'sign-in-not-configured' }, 503, corsHeaders)
  const person = await deps.sessions.personFor(request)
  if (!person) return jsonResponse({ error: 'signed-out' }, 401, corsHeaders)

  let projectId: string
  try {
    projectId = decodeURIComponent(found[1]!)
  } catch {
    return jsonResponse({ error: 'not-found' }, 404, corsHeaders)
  }
  if (!isId(projectId) || !(await deps.store.project(projectId))) return jsonResponse({ error: 'not-found' }, 404, corsHeaders)
  const access = await accessOn(deps.store, projectId, person.id, deps.nowMs())
  if (!access) return jsonResponse({ error: 'no-access' }, 403, corsHeaders)
  if (!mayWith(access, 'delete-for-good')) return jsonResponse({ error: 'not-allowed' }, 403, corsHeaders)
  const body = await request.json().catch(() => null)
  const materials = readAskedToDelete(body)
  if (!materials) return jsonResponse({ error: 'bad-request' }, 400, corsHeaders)

  const room = deps.rooms.get(deps.rooms.idFromName(projectId))
  const answer = await room.fetch(
    new Request(PROJECT_DELETE_MATERIALS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ materials, person: { userId: person.id, name: shownName(person.name, person.email), role: access.role } }),
    }),
  )
  if (answer.status !== 200) return jsonResponse({ error: 'not-stored' }, 500, corsHeaders)
  return jsonResponse(await answer.json(), 200, corsHeaders)
}

/** The object's side, over `ProjectRoomCore`; `null` for any other request. */
export async function handleRoomDeleteRequest(core: ProjectRoomCore, request: Request): Promise<Response | null> {
  if (request.method !== 'POST' || new URL(request.url).pathname !== '/materials/delete') return null
  const body = (await request.json().catch(() => null)) as { person?: { userId?: unknown; name?: unknown; role?: unknown } } | null
  const materials = readAskedToDelete(body)
  const { userId, name, role } = body?.person ?? {}
  if (!materials || !isId(userId) || typeof name !== 'string' || !isProjectRole(role)) return new Response(null, { status: 400 })
  const outcome = await core.deleteMaterials(materials, { userId, name, role })
  if (outcome === 'not-allowed') return new Response(null, { status: 403 })
  if (outcome === 'gone') return new Response(null, { status: 404 })
  return new Response(JSON.stringify({ ok: true, ...outcome }), { status: 200, headers: { 'Content-Type': 'application/json' } })
}
