/**
 * The reader's link (L-1) — the HTTP surface over `PagesCore`: parses requests,
 * decides status codes, and hands back plain `Response` objects. Plain fetch-API
 * types only (`Request`/`Response`/`Headers`/`URL`), so this whole file runs and is
 * tested under plain Node `vitest`, the same way `index.ts`'s existing routing is
 * — no Cloudflare-specific type appears here at all.
 *
 * `index.ts` calls `handlePagesRequest` first; a `null` return means "not one of
 * this unit's routes", so the caller falls through to its own `/assets/*` handling
 * and, after that, its own 404.
 */

import {
  HANDOFF_PAGE_LIMITS,
  isPictureName,
  parseCreatePageRequest,
  parseNewAnswerRequest,
  parseNewCommentRequest,
  parseUpdatePageRequest,
  type PageComment,
} from '@katib/core/handoffPage'
import type { PagesCore } from './pagesCore'
import { ipHashFor } from './limits'
import { buildGoneHtml } from './pageBanner'
import { API_SECURITY_HEADERS, gonePageHeaders, PICTURE_HEADERS } from './pageSecurityHeaders'

/**
 * What `renderPage` is given. It lives here, beside the seam, rather than in `pageRewrite.ts`, so
 * that importing these routes never pulls the Workers-only `HTMLRewriter` into a program checked
 * without the Workers types (the studio's browser checks stand the routes in, `apps/studio/e2e/
 * pagesStandIn.ts`).
 */
export interface RewritePageInput {
  html: string
  forWhom: string
  expiresAtIso: string
  privacyUrl: string
  /** The page's own language, which the lines above it are in. */
  lang: string
  /** When these words were kept: a page that is open asks whether there are newer ones. */
  writtenAtIso: string
}

export interface PagesRouteDeps {
  core: PagesCore
  /** Origins allowed to call `/api/*` cross-origin — the same list `index.ts` uses everywhere. */
  allowedOrigins: string[]
  /** The public site's privacy page, named in the served page's banner. */
  privacyUrl: string
  /**
   * The address a page's url is built on, from configuration. Never the incoming request's
   * own origin: behind the custom-domain route, and under `wrangler dev`, that origin is not
   * the address to hand out (a local smoke run got `http://share.katibstudio.com/…`).
   */
  publicOrigin?: string
  /**
   * Builds the reader-facing `Response` for a stored page — `buildHandoffResponse`
   * (`pageRewrite.ts`) in production. Injected rather than imported directly so
   * this file's own tests never call the real `HTMLRewriter`, which does not exist
   * under plain Node `vitest` (see `pageRewrite.ts`'s header).
   */
  renderPage: (input: RewritePageInput) => Response
}

const API_PAGES_ROOT = /^\/api\/pages\/?$/
const API_PAGE_BY_ID = /^\/api\/pages\/([^/]+)$/
const API_PAGE_COMMENTS = /^\/api\/pages\/([^/]+)\/comments$/
const API_PAGE_ANSWERS = /^\/api\/pages\/([^/]+)\/answers$/
const API_PAGE_PICTURES = /^\/api\/pages\/([^/]+)\/pictures(?:\/([^/]+))?$/
const API_PAGE_TAKE_BACK = /^\/api\/pages\/([^/]+)\/take-back$/
const PUBLIC_PAGE = /^\/p\/([^/]+)$/
const PUBLIC_PAGE_ANSWERS = /^\/p\/([^/]+)\/answers$/
const PUBLIC_PAGE_PICTURE = /^\/p\/([^/]+)\/pictures\/([^/]+)$/
const PUBLIC_PAGE_COMMENTS = /^\/p\/([^/]+)\/comments$/

function jsonResponse(body: unknown, status: number, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...API_SECURITY_HEADERS, ...extraHeaders },
  })
}

function toIso(ms: number): string {
  return new Date(ms).toISOString()
}

// ---------------------------------------------------------------------------
// CORS — only `/api/*` is ever called cross-origin (from the studio app); the
// served page and its comments layer are same-origin fetches on `share.*` itself.
// ---------------------------------------------------------------------------

function corsHeadersFor(origin: string | null, allowedOrigins: string[]): Record<string, string> {
  if (!origin || !allowedOrigins.includes(origin)) return {}
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    Vary: 'Origin',
  }
}

function handlePreflight(request: Request, allowedOrigins: string[]): Response {
  const origin = request.headers.get('Origin')
  if (!origin || !allowedOrigins.includes(origin)) {
    return new Response(null, { status: 403, headers: API_SECURITY_HEADERS })
  }
  return new Response(null, {
    status: 204,
    headers: { ...corsHeadersFor(origin, allowedOrigins), 'Access-Control-Max-Age': '600', ...API_SECURITY_HEADERS },
  })
}

// ---------------------------------------------------------------------------
// Small request helpers
// ---------------------------------------------------------------------------

function bearerToken(request: Request): string | null {
  const header = request.headers.get('Authorization')
  if (!header) return null
  const match = /^Bearer (.+)$/.exec(header)
  return match ? match[1]! : null
}

async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json()
  } catch {
    return undefined
  }
}

function commentsPayload(comments: readonly PageComment[]): { comments: readonly PageComment[] } {
  return { comments }
}

// ---------------------------------------------------------------------------
// /api/pages/* — owner-side, cross-origin from the studio app
// ---------------------------------------------------------------------------

async function handleApiRequest(request: Request, url: URL, deps: PagesRouteDeps): Promise<Response> {
  const origin = request.headers.get('Origin')
  const cors = corsHeadersFor(origin, deps.allowedOrigins)
  if (origin && Object.keys(cors).length === 0) {
    return new Response(null, { status: 403, headers: API_SECURITY_HEADERS })
  }

  if (request.method === 'OPTIONS') return handlePreflight(request, deps.allowedOrigins)

  if (API_PAGES_ROOT.test(url.pathname)) {
    if (request.method !== 'POST') return jsonResponse({ error: 'method-not-allowed' }, 405, cors)
    const body = await readJson(request)
    const parsed = parseCreatePageRequest(body)
    if (!parsed) return jsonResponse({ error: 'invalid-request' }, 400, cors)
    const ipHash = await ipHashFor(request)
    const outcome = await deps.core.createPage(parsed, ipHash, deps.publicOrigin ?? url.origin)
    if (!outcome.ok) return jsonResponse({ error: outcome.reason }, 429, cors)
    return jsonResponse(outcome.response, 201, cors)
  }

  const takeBackMatch = API_PAGE_TAKE_BACK.exec(url.pathname)
  if (takeBackMatch) {
    if (request.method !== 'POST') return jsonResponse({ error: 'method-not-allowed' }, 405, cors)
    const ownerKey = bearerToken(request)
    if (!ownerKey) return jsonResponse({ error: 'unauthorized' }, 401, cors)
    const outcome = await deps.core.takeBack(takeBackMatch[1]!, ownerKey)
    if (!outcome.ok) return jsonResponse({ error: outcome.reason }, outcome.reason === 'not-found' ? 404 : 401, cors)
    return jsonResponse({ ok: true }, 200, cors)
  }

  const commentsMatch = API_PAGE_COMMENTS.exec(url.pathname)
  if (commentsMatch) {
    if (request.method !== 'GET') return jsonResponse({ error: 'method-not-allowed' }, 405, cors)
    const ownerKey = bearerToken(request)
    if (!ownerKey) return jsonResponse({ error: 'unauthorized' }, 401, cors)
    const outcome = await deps.core.getCommentsForOwner(commentsMatch[1]!, ownerKey)
    if (!outcome.ok) return jsonResponse({ error: outcome.reason }, outcome.reason === 'not-found' ? 404 : 401, cors)
    return jsonResponse(commentsPayload(outcome.comments), 200, cors)
  }

  const answersMatch = API_PAGE_ANSWERS.exec(url.pathname)
  if (answersMatch) {
    if (request.method !== 'GET') return jsonResponse({ error: 'method-not-allowed' }, 405, cors)
    const ownerKey = bearerToken(request)
    if (!ownerKey) return jsonResponse({ error: 'unauthorized' }, 401, cors)
    const outcome = await deps.core.getAnswersForOwner(answersMatch[1]!, ownerKey)
    if (!outcome.ok) return jsonResponse({ error: outcome.reason }, outcome.reason === 'not-found' ? 404 : 401, cors)
    return jsonResponse({ answers: outcome.answers }, 200, cors)
  }

  const picturesMatch = API_PAGE_PICTURES.exec(url.pathname)
  if (picturesMatch) {
    const [, id, name] = picturesMatch
    const ownerKey = bearerToken(request)
    if (!ownerKey) return jsonResponse({ error: 'unauthorized' }, 401, cors)
    if (request.method === 'GET' && name === undefined) {
      const outcome = await deps.core.getPicturesForOwner(id!, ownerKey)
      if (!outcome.ok) return jsonResponse({ error: outcome.reason }, outcome.reason === 'not-found' ? 404 : 401, cors)
      return jsonResponse({ pictures: outcome.pictures }, 200, cors)
    }
    if (request.method === 'PUT' && name !== undefined) {
      if (!isPictureName(name)) return jsonResponse({ error: 'invalid-request' }, 400, cors)
      // Said before it is read, where the sender says how long it is; measured again in the core.
      if (Number(request.headers.get('Content-Length')) > HANDOFF_PAGE_LIMITS.pictureBytes) return jsonResponse({ error: 'too-large' }, 413, cors)
      const outcome = await deps.core.putPicture(id!, ownerKey, name, await request.arrayBuffer(), await ipHashFor(request))
      if (!outcome.ok) return jsonResponse({ error: outcome.reason }, { 'not-found': 404, unauthorized: 401, gone: 410, 'rate-limited': 429, 'invalid-request': 400, 'too-large': 413 }[outcome.reason], cors)
      return jsonResponse({ ok: true }, 200, cors)
    }
    return jsonResponse({ error: 'method-not-allowed' }, 405, cors)
  }

  const byIdMatch = API_PAGE_BY_ID.exec(url.pathname)
  if (byIdMatch) {
    const ownerKey = bearerToken(request)
    if (!ownerKey) return jsonResponse({ error: 'unauthorized' }, 401, cors)
    if (request.method === 'GET') {
      const outcome = await deps.core.getPageState(byIdMatch[1]!, ownerKey)
      if (!outcome.ok) return jsonResponse({ error: outcome.reason }, outcome.reason === 'not-found' ? 404 : 401, cors)
      return jsonResponse(outcome.state, 200, cors)
    }
    if (request.method === 'PUT') {
      const parsed = parseUpdatePageRequest(await readJson(request))
      if (!parsed) return jsonResponse({ error: 'invalid-request' }, 400, cors)
      const outcome = await deps.core.updatePage(byIdMatch[1]!, ownerKey, parsed.html, await ipHashFor(request))
      if (!outcome.ok) return jsonResponse({ error: outcome.reason }, { 'not-found': 404, unauthorized: 401, gone: 410, 'rate-limited': 429 }[outcome.reason], cors)
      return jsonResponse({ writtenAt: outcome.writtenAt }, 200, cors)
    }
    if (request.method === 'DELETE') {
      const outcome = await deps.core.deleteEverything(byIdMatch[1]!, ownerKey)
      if (!outcome.ok) return jsonResponse({ error: outcome.reason }, outcome.reason === 'not-found' ? 404 : 401, cors)
      return jsonResponse({ ok: true }, 200, cors)
    }
    return jsonResponse({ error: 'method-not-allowed' }, 405, cors)
  }

  return jsonResponse({ error: 'not-found' }, 404, cors)
}

// ---------------------------------------------------------------------------
// /p/:token* — the reader's own side, same-origin only
// ---------------------------------------------------------------------------

function statusFor(reason: 'unknown' | 'gone'): number {
  return reason === 'unknown' ? 404 : 410
}

async function handlePublicRequest(request: Request, url: URL, deps: PagesRouteDeps): Promise<Response | null> {
  const commentsMatch = PUBLIC_PAGE_COMMENTS.exec(url.pathname)
  if (commentsMatch) {
    const token = commentsMatch[1]!
    if (request.method === 'GET') {
      const outcome = await deps.core.listPublicComments(token)
      if (!outcome.ok) return jsonResponse({ error: outcome.reason }, statusFor(outcome.reason))
      return jsonResponse(commentsPayload(outcome.comments), 200)
    }
    if (request.method === 'POST') {
      const body = await readJson(request)
      const parsed = parseNewCommentRequest(body)
      if (!parsed) return jsonResponse({ error: 'invalid-request' }, 400)
      const outcome = await deps.core.addComment(token, parsed)
      if (!outcome.ok) {
        if (outcome.reason === 'too-many') return jsonResponse({ error: 'too-many' }, 409)
        return jsonResponse({ error: outcome.reason }, statusFor(outcome.reason))
      }
      return jsonResponse({ comment: outcome.comment }, 201)
    }
    return jsonResponse({ error: 'method-not-allowed' }, 405)
  }

  const answersMatch = PUBLIC_PAGE_ANSWERS.exec(url.pathname)
  if (answersMatch) {
    const token = answersMatch[1]!
    if (request.method === 'GET') {
      const outcome = await deps.core.listShownAnswers(token)
      if (!outcome.ok) return jsonResponse({ error: outcome.reason }, statusFor(outcome.reason))
      return jsonResponse({ answers: outcome.answers, writtenAt: outcome.writtenAt }, 200)
    }
    if (request.method === 'POST') {
      const parsed = parseNewAnswerRequest(await readJson(request))
      if (!parsed) return jsonResponse({ error: 'invalid-request' }, 400)
      const outcome = await deps.core.addAnswer(token, parsed)
      if (!outcome.ok) return jsonResponse({ error: outcome.reason }, outcome.reason === 'too-many' ? 409 : statusFor(outcome.reason))
      return jsonResponse({ answer: outcome.answer }, 201)
    }
    return jsonResponse({ error: 'method-not-allowed' }, 405)
  }

  const pictureMatch = PUBLIC_PAGE_PICTURE.exec(url.pathname)
  if (pictureMatch) {
    if (request.method !== 'GET') return jsonResponse({ error: 'method-not-allowed' }, 405)
    const [, token, name] = pictureMatch
    if (!isPictureName(name)) return jsonResponse({ error: 'unknown' }, 404)
    const outcome = await deps.core.servePicture(token!, name)
    if (!outcome.ok) return jsonResponse({ error: outcome.reason }, statusFor(outcome.reason))
    return new Response(outcome.bytes, { status: 200, headers: PICTURE_HEADERS })
  }

  const pageMatch = PUBLIC_PAGE.exec(url.pathname)
  if (pageMatch) {
    if (request.method !== 'GET') return new Response('Method not allowed', { status: 405 })
    const token = pageMatch[1]!
    const outcome = await deps.core.servePage(token, url.searchParams.has('again'))
    if (!outcome.ok) {
      return new Response(buildGoneHtml(outcome.reason), { status: statusFor(outcome.reason), headers: gonePageHeaders() })
    }
    return deps.renderPage({
      html: outcome.html,
      forWhom: outcome.page.forWhom,
      expiresAtIso: toIso(outcome.page.expiresAt),
      privacyUrl: deps.privacyUrl,
      lang: outcome.page.lang,
      writtenAtIso: toIso(outcome.writtenAt),
    })
  }

  return null // `/p/` with no token, or an unrecognised sub-path — not this unit's route
}

export async function handlePagesRequest(request: Request, url: URL, deps: PagesRouteDeps): Promise<Response | null> {
  if (url.pathname.startsWith('/api/pages')) return handleApiRequest(request, url, deps)
  if (url.pathname.startsWith('/p/')) return handlePublicRequest(request, url, deps)
  return null
}
