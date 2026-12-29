/**
 * A MATERIAL'S KEPT FILE, ON THE SERVER (MB-3; ADR 0244 §1, ADR 0249 points 1 and 8) — the
 * route the studio calls to keep a material's file in a shared project, and to fetch it back
 * on a device that holds no copy of its bytes. The bytes ride in R2 (`env.MATERIAL_FILES`,
 * `projectRoom.ts`'s `MaterialFileBucket`), under the key the document already names
 * (`MaterialFile.key`), minted once on the device that added it and never naming other bytes
 * (`materialFilesStore.ts`), so the same key on the server and on every device is the same file
 * everywhere. Nothing here deletes a file: one goes when its material is deleted for good
 * (`deletedMaterialRoutes.ts`), after which a studio that sends it again is answered 410, and
 * all of them go with the project (`ProjectRoomCore.purge`).
 *
 *  - `PUT /api/projects/:id/materials/files/:key`: the file's bytes, raw, with their type in
 *    `Content-Type`, kept as a bare media type (`storedContentType`). Refused over the studio's
 *    own 25 MB (`file-too-large`) or at the owner's 1 GB (`storage-full`, G-2, the same refusal
 *    a new document meets); an editor's act, never a commenter's or a viewer's (`may`,
 *    `'edit'`). The same bytes sent again under a key already held (a retry) is kept once and
 *    counted once.
 *  - `GET /api/projects/:id/materials/files/:key`: the bytes back, with their type; anyone with
 *    a role reads them, as every other project content (`'read'`). The answer carries
 *    `fileResponseHeaders`: the file comes from the origin that holds the session cookie, so a
 *    browser that opens the address itself must never run it as the member (ADR 0254). Asked for
 *    a part of it (`Range: bytes=`, C9-3), it answers 206 with at most `PART_BYTES`, so a
 *    recording plays and is moved through as it comes, by whoever could already read it whole.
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
import { accessFrom, accessHeader, accessOn } from './projectRoles'

/** Who sends the file: somebody with some pages may name one they sent themselves (`own_file`). */
const SENDER_HEADER = 'X-Katib-User-Id'
import type { ProjectRoomCore } from './projectRoom'
import type { SharingStore } from './projectsStore'

/** Where the Worker asks a project's object about a material's file (only the binding reaches it). */
export const PROJECT_FILE_URL = 'https://project-room.internal/files'

export interface MaterialFileRouteDeps {
  allowedOrigins: string[]
  sessions: SessionReader | null
  store: Pick<SharingStore, 'project' | 'accessFor'>
  rooms: { idFromName(name: string): unknown; get(id: unknown): { fetch(request: Request): Promise<Response> } }
  nowMs: () => number
}

const FILE = /^\/api\/projects\/([^/]+)\/materials\/files\/([^/]+)$/

/** A media type as RFC 9110 §8.3.1 spells it: `type/subtype`, each a token; no parameters. */
const MEDIA_TYPE = /^[a-z0-9][a-z0-9!#$&^_.+-]{0,126}\/[a-z0-9][a-z0-9!#$&^_.+-]{0,126}$/

/**
 * The type a file is kept under: what the studio sent, lowercased, without its parameters, or
 * `application/octet-stream` when it is not a media type at all. The type is the studio's own
 * word for the file's kind (`fileFacts.ts`), and it goes back out in a response header, so only
 * a well-formed one is kept.
 */
export function storedContentType(header: string | null): string {
  const base = (header ?? '').split(';')[0]!.trim().toLowerCase()
  return MEDIA_TYPE.test(base) ? base : 'application/octet-stream'
}

/**
 * The kinds a browser may show in place when it opens the file's own address: those it cannot
 * run, the same list the studio's own viewer shows (`materialFileActs.ts`, `viewableType`).
 * Everything else, HTML and SVG first, comes as a download.
 */
const SHOWN_INLINE = /^(image\/(png|jpeg|gif|webp|avif|bmp)|application\/pdf|audio\/[a-z0-9.+-]+|video\/[a-z0-9.+-]+|text\/plain)$/

/**
 * The headers a member's file is served with, from the origin that holds the session (ADR
 * 0254). The set is Google's for user data served from the application's own origin ("Securely
 * hosting user data in modern web applications", web.dev, 2023) and what GitHub's raw files
 * carry (`raw.githubusercontent.com`, read 2026-10-09: `default-src 'none'; sandbox`, `nosniff`):
 *  - `X-Content-Type-Options: nosniff`: the browser takes the type as given, never guesses HTML
 *    from the bytes;
 *  - `Content-Security-Policy: default-src 'none'; sandbox`: a page made of the file runs no
 *    script, loads nothing, and is of no origin at all (`sandbox`), so even a browser that shows
 *    it cannot act as the member;
 *  - `Content-Disposition`: `inline` only for a kind a browser cannot run, `attachment` for
 *    every other, so an HTML or SVG file opened by its address is saved, never shown;
 *  - `Cross-Origin-Resource-Policy: same-site`: no other site may embed it.
 * The studio itself never opens this address in a tab: it fetches the bytes and shows them from
 * its own origin (`materialFileActs.ts`), so these headers change nothing it does.
 */
export function fileResponseHeaders(contentType: string): Record<string, string> {
  const inline = SHOWN_INLINE.test(contentType)
  return {
    'Content-Type': contentType === 'text/plain' ? 'text/plain; charset=utf-8' : contentType,
    'Content-Disposition': inline ? 'inline' : 'attachment',
    'Content-Security-Policy': "default-src 'none'; sandbox",
    'Cross-Origin-Resource-Policy': 'same-site',
    ...API_SECURITY_HEADERS,
  }
}

/**
 * The most of a file one answer to `Range` carries. A player asks for what it needs next and takes
 * less than it asked (RFC 9110 §15.3.7: the answer's own `Content-Range` says what it holds), so a
 * press on a place in a 25 MB recording waits for this much and no more.
 */
export const PART_BYTES = 1024 * 1024

/** The bytes a request asks for, one stretch with a beginning; `null` for the whole file, which any
 *  other form of the header is answered with (RFC 9110 §14.2 lets it be ignored). */
export function askedBytes(header: string | null): { from: number; to: number } | null {
  const found = /^bytes=(\d{1,15})-(\d{0,15})$/.exec(header?.trim() ?? '')
  if (!found) return null
  const from = Number(found[1])
  const to = found[2] ? Number(found[2]) : Infinity
  return to < from ? null : { from, to: Math.min(to, from + PART_BYTES - 1) }
}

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
  const access = await accessOn(deps.store, projectId, person.id, deps.nowMs())
  if (!access) return jsonResponse({ error: 'no-access' }, 403, corsHeaders)
  if (!may(access.role, request.method === 'GET' ? 'read' : 'edit')) return jsonResponse({ error: 'not-allowed' }, 403, corsHeaders)

  const room = deps.rooms.get(deps.rooms.idFromName(projectId))
  const path = `${PROJECT_FILE_URL}/${encodeURIComponent(key)}`

  if (request.method === 'GET') {
    const range = request.headers.get('Range')
    const answer = await room.fetch(new Request(path, { headers: { ...accessHeader(access), ...(range !== null && { Range: range }) } }))
    if (answer.status === 404) return jsonResponse({ error: 'not-found' }, 404, corsHeaders)
    const held = answer.headers.get('Content-Range')
    if (answer.status === 416 && held) return new Response(null, { status: 416, headers: { ...corsHeaders, ...API_SECURITY_HEADERS, 'Content-Range': held } })
    if (answer.status !== 200 && answer.status !== 206) return jsonResponse({ error: 'not-stored' }, 500, corsHeaders)
    const headers = new Headers({ ...corsHeaders, ...fileResponseHeaders(storedContentType(answer.headers.get('Content-Type'))) })
    headers.set('Accept-Ranges', 'bytes')
    if (answer.status === 206 && held) headers.set('Content-Range', held)
    return new Response(answer.body, { status: answer.status, headers })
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
  const contentType = storedContentType(request.headers.get('Content-Type'))
  const answer = await room.fetch(new Request(path, { method: 'PUT', headers: { 'Content-Type': contentType, [SENDER_HEADER]: person.id, ...accessHeader(access) }, body: bytes }))
  if (answer.status === 410) return jsonResponse({ error: 'gone' }, 410, corsHeaders)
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
  const access = accessFrom(request.headers)
  if (!access) return new Response(null, { status: 404 })

  if (request.method === 'GET') {
    const asked = askedBytes(request.headers.get('Range'))
    if (asked) {
      const part = await core.getFilePart(key, asked.from, asked.to, access.only)
      if (!part) return new Response(null, { status: 404 })
      if (part.bytes.byteLength === 0) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${part.size}` } })
      const last = asked.from + part.bytes.byteLength - 1
      return new Response(part.bytes, { status: 206, headers: { 'Content-Type': part.contentType, 'Content-Range': `bytes ${asked.from}-${last}/${part.size}` } })
    }
    const file = await core.getFile(key, access.only)
    if (!file) return new Response(null, { status: 404 })
    return new Response(file.bytes, { status: 200, headers: { 'Content-Type': file.contentType } })
  }
  if (request.method === 'PUT') {
    const userId = request.headers.get(SENDER_HEADER)
    const bytes = await request.arrayBuffer()
    const contentType = request.headers.get('Content-Type') ?? 'application/octet-stream'
    const outcome = await core.putFile(key, bytes, contentType, access.only !== null && isId(userId) ? { userId, only: access.only } : undefined)
    if (outcome === 'ok') return new Response(null, { status: 200 })
    return new Response(JSON.stringify({ error: outcome }), { status: outcome === 'gone' ? 410 : 413, headers: { 'Content-Type': 'application/json' } })
  }
  return new Response(null, { status: 404 })
}
