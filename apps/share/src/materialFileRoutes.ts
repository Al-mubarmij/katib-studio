/**
 * A MATERIAL'S KEPT FILE, ON THE SERVER (MB-3; ADR 0244 §1, ADR 0249 points 1 and 8) — the
 * route the studio calls to keep a material's file in a shared project, and to fetch it back
 * on a device that holds no copy of its bytes. The bytes ride in R2 (`env.MATERIAL_FILES`,
 * `projectRoom.ts`'s `MaterialFileBucket`), under the key the document already names
 * (`MaterialFile.key`), minted once on the device that added it and never naming other bytes
 * (`materialFilesStore.ts`), so the same key on the server and on every device is the same file
 * everywhere, and nothing here ever deletes.
 *
 *  - `PUT /api/projects/:id/materials/files/:key`: the file's bytes, raw, with their type in
 *    `Content-Type`. Refused over the studio's own 25 MB (`file-too-large`) or at the owner's
 *    1 GB (`storage-full`, G-2, the same refusal a new document meets); an editor's act, never
 *    a commenter's or a viewer's (`may`, `'edit'`). The same bytes sent again under a key
 *    already held (a retry) is kept once and counted once.
 *  - `GET /api/projects/:id/materials/files/:key`: the bytes back, with their type; anyone with
 *    a role reads them, as every other project content (`'read'`).
 *
 * The Worker checks the size before asking the object anything, exactly as `projectRoutes.ts`
 * checks a project's own size before writing its row: a file too large never reaches storage or
 * spends a round trip on the owner's total. The same CORS and session handling as every other
 * `/api/projects` route (`sharingRoutes.ts`). Plain fetch-API types only, so it runs under
 * plain Node `vitest`; `index.ts` passes the real R2 binding through the object's own deps
 * (`ProjectRoomDeps.files`), never this file. `null`: not one of these routes.
 */

import { isId, may } from '@katib/core/sharedProject'
import { API_SECURITY_HEADERS, credentialedCorsHeaders, jsonResponse, preflightResponse } from './accountRoutes'
import type { SessionReader } from './auth'
import { LIMITS_ON_USE } from './limits'
import { limitAnswer } from './sharingRoutes'
import { roleOn } from './projectRoles'
import type { ProjectRoomCore } from './projectRoom'
import type { SharingStore } from './projectsStore'

/** Where the Worker asks a project's object about a material's file (only the binding reaches it). */
export const PROJECT_FILE_URL = 'https://project-room.internal/files'

export interface MaterialFileRouteDeps {
  allowedOrigins: string[]
  sessions: SessionReader | null
  store: Pick<SharingStore, 'project' | 'accessFor'>
  rooms: { idFromName(name: string): unknown; get(id: unknown): { fetch(request: Request): Promise<Response> } }
}

const FILE = /^\/api\/projects\/([^/]+)\/materials\/files\/([^/]+)$/

export async function handleMaterialFileRequest(request: Request, url: URL, deps: MaterialFileRouteDeps): Promise<Response | null> {
  const found = FILE.exec(url.pathname)
  if (!found) return null

  const origin = request.headers.get('Origin')
  const cors = credentialedCorsHeaders(origin, deps.allowedOrigins)
  if (origin && !cors) return new Response(null, { status: 403, headers: API_SECURITY_HEADERS })
  const corsHeaders = cors ?? {}
  if (request.method === 'OPTIONS') {
    return cors ? preflightResponse(cors) : new Response(null, { status: 403, headers: API_SECURITY_HEADERS })
  }
  if (request.method !== 'GET' && request.method !== 'PUT') return jsonResponse({ error: 'method-not-allowed' }, 405, corsHeaders)
  if (!deps.sessions) return jsonResponse({ error: 'sign-in-not-configured' }, 503, corsHeaders)
  const person = await deps.sessions.personFor(request)
  if (!person) return jsonResponse({ error: 'signed-out' }, 401, corsHeaders)

  let projectId: string
  let key: string
  try {
    projectId = decodeURIComponent(found[1]!)
    key = decodeURIComponent(found[2]!)
  } catch {
    return jsonResponse({ error: 'not-found' }, 404, corsHeaders)
  }
  if (!isId(projectId) || !isId(key)) return jsonResponse({ error: 'not-found' }, 404, corsHeaders)
  if (!(await deps.store.project(projectId))) return jsonResponse({ error: 'not-found' }, 404, corsHeaders)
  const role = await roleOn(deps.store, projectId, person.id)
  if (!role) return jsonResponse({ error: 'no-access' }, 403, corsHeaders)
  if (!may(role, request.method === 'GET' ? 'read' : 'edit')) return jsonResponse({ error: 'not-allowed' }, 403, corsHeaders)

  const room = deps.rooms.get(deps.rooms.idFromName(projectId))
  const path = `${PROJECT_FILE_URL}/${encodeURIComponent(key)}`

  if (request.method === 'GET') {
    const answer = await room.fetch(new Request(path))
    if (answer.status === 404) return jsonResponse({ error: 'not-found' }, 404, corsHeaders)
    if (answer.status !== 200) return jsonResponse({ error: 'not-stored' }, 500, corsHeaders)
    const headers = new Headers(corsHeaders)
    headers.set('Content-Type', answer.headers.get('Content-Type') ?? 'application/octet-stream')
    return new Response(answer.body, { status: 200, headers })
  }

  // PUT: read the whole body first — at most `LIMITS_ON_USE.fileBytes`, the same order
  // `projectRoutes.ts` reads a project's whole seed before writing anything.
  let bytes: ArrayBuffer
  try {
    bytes = await request.arrayBuffer()
  } catch {
    return jsonResponse({ error: 'bad-request' }, 400, corsHeaders)
  }
  if (bytes.byteLength > LIMITS_ON_USE.fileBytes) return limitAnswer('file-too-large', corsHeaders)
  const contentType = request.headers.get('Content-Type') ?? 'application/octet-stream'
  const answer = await room.fetch(new Request(path, { method: 'PUT', headers: { 'Content-Type': contentType }, body: bytes }))
  if (answer.status === 413) {
    const body = await answer.json().catch(() => null)
    const reason = body && typeof body === 'object' && (body as { error?: unknown }).error === 'storage-full' ? 'storage-full' : 'file-too-large'
    return limitAnswer(reason, corsHeaders)
  }
  if (answer.status !== 200) return jsonResponse({ error: 'not-stored' }, 500, corsHeaders)
  return jsonResponse({ ok: true }, 200, corsHeaders)
}

// ---------------------------------------------------------------------------
// The project object's side (`ProjectRoom` in `index.ts` hands these requests here)
// ---------------------------------------------------------------------------

/** The object's material-file calls, over `ProjectRoomCore`; `null` for any other request. */
export async function handleRoomFileRequest(core: ProjectRoomCore, request: Request): Promise<Response | null> {
  const url = new URL(request.url)
  if (!url.pathname.startsWith('/files/')) return null
  const key = url.pathname.slice('/files/'.length)
  if (key === '') return null

  if (request.method === 'GET') {
    const file = await core.getFile(key)
    if (!file) return new Response(null, { status: 404 })
    return new Response(file.bytes, { status: 200, headers: { 'Content-Type': file.contentType } })
  }
  if (request.method === 'PUT') {
    const bytes = await request.arrayBuffer()
    const contentType = request.headers.get('Content-Type') ?? 'application/octet-stream'
    const outcome = await core.putFile(key, bytes, contentType)
    if (outcome === 'ok') return new Response(null, { status: 200 })
    return new Response(JSON.stringify({ error: outcome }), { status: 413, headers: { 'Content-Type': 'application/json' } })
  }
  return new Response(null, { status: 404 })
}
