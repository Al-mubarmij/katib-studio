/**
 * Accounts (S-2) — the HTTP surface: `/api/auth/*`, handed to Better Auth (`auth.ts`),
 * and `GET /api/switch`, which tells the studio whether sign-in is open
 * (`signInSwitch.ts`). Plain fetch-API types only, as in `pagesRoutes.ts`, so it runs and
 * is tested under plain Node `vitest`.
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
 * `index.ts` calls `handleAccountRequest` first; `null` means "not one of these routes".
 */

import { switchPayload, type SignInSwitch } from './signInSwitch'

export interface AuthHandler {
  handler(request: Request): Promise<Response>
}

export interface AccountRouteDeps {
  /** Origins allowed to call these routes with credentials — the same list as `/live` and `/api/pages`. */
  allowedOrigins: string[]
  signInSwitch: SignInSwitch
  /** Builds Better Auth for this request; `null` when `BETTER_AUTH_SECRET` is not set. */
  buildAuth: () => AuthHandler | null
}

const AUTH_PATH = /^\/api\/auth(\/|$)/
const SWITCH_PATH = '/api/switch'

export const API_SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex',
  'Cache-Control': 'no-store',
} as const

export function jsonResponse(body: unknown, status: number, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...API_SECURITY_HEADERS, ...extraHeaders },
  })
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
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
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
  if (!isAuth && !isSwitch) return null

  const origin = request.headers.get('Origin')
  const cors = credentialedCorsHeaders(origin, deps.allowedOrigins)
  if (origin && !cors) return new Response(null, { status: 403, headers: API_SECURITY_HEADERS })
  const corsHeaders = cors ?? {}

  if (request.method === 'OPTIONS') {
    return cors ? preflightResponse(cors) : new Response(null, { status: 403, headers: API_SECURITY_HEADERS })
  }

  if (isSwitch) {
    if (request.method !== 'GET') return jsonResponse({ error: 'method-not-allowed' }, 405, corsHeaders)
    return jsonResponse(switchPayload(deps.signInSwitch), 200, corsHeaders)
  }

  const auth = deps.buildAuth()
  if (!auth) return jsonResponse({ error: 'sign-in-not-configured' }, 503, corsHeaders)
  return withHeaders(await auth.handler(request), corsHeaders)
}
