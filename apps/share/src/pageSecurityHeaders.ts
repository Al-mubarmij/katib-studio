/**
 * The server's header sets (ADR 0254): the headers every response under `/p/*` carries and
 * the per-response CSP nonce (the reader's link, L-1), the set every `/api/*` answer carries,
 * and the one value of `Strict-Transport-Security` on every host of katibstudio.com. One home,
 * so a route added later takes the set and never a copy. Pure functions, no `HTMLRewriter`, so
 * this file (like `pageBanner.ts`) is fully covered by plain `vitest` under Node.
 */

import { randomUrlSafeToken } from './randomToken'

/**
 * The site's own value (`apps/web/deploy/headers.mjs`, from OWASP's HTTP Headers Cheat Sheet,
 * read 2026-08-30): two years, subdomains included, no `preload`, which is a browser-vendor list
 * a person submits to on purpose. The same value on the app and here, so a browser that met any
 * one host of katibstudio.com holds every one of them to HTTPS.
 */
export const STRICT_TRANSPORT_SECURITY = 'max-age=63072000; includeSubDomains'

/** Every `/api/*` answer: never a guessed type, never a referrer, never indexed, never cached. */
export const API_SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex',
  'Cache-Control': 'no-store',
  'Strict-Transport-Security': STRICT_TRANSPORT_SECURITY,
} as const

/** A fresh per-response nonce — 128 random bits, base64url. */
export function newCspNonce(): string {
  return randomUrlSafeToken(16)
}

export function buildHandoffCsp(nonce: string): string {
  return [
    "default-src 'none'",
    `script-src 'nonce-${nonce}'`,
    "style-src 'unsafe-inline' 'self'",
    // Its own pictures, from its own address (ADR 0258 point 4), and none from anywhere else.
    "img-src 'self' data:",
    "connect-src 'self'",
    "form-action 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
  ].join('; ')
}

/**
 * A page's caching: never stored, and never changed on the way. `no-transform` keeps
 * Cloudflare's proxy from adding its Web Analytics script to the page, which the privacy
 * page discloses for the public site only ("the Beacon script will not be automatically
 * injected", developers.cloudflare.com/web-analytics/get-started/, read 2026-10-16).
 */
export const PAGE_CACHE_CONTROL = 'no-store, no-transform'

/** Every header a served `/p/*` page carries. */
export function handoffPageHeaders(nonce: string): Record<string, string> {
  return {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy': buildHandoffCsp(nonce),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Robots-Tag': 'noindex',
    'Cache-Control': PAGE_CACHE_CONTROL,
    'Strict-Transport-Security': STRICT_TRANSPORT_SECURITY,
  }
}

/** A page's picture: a JPEG whose name is its bytes, so the browser that has it does not ask again that day.
 *  Opened by itself it is a picture and nothing else. */
export const PICTURE_HEADERS = {
  'Content-Type': 'image/jpeg',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; sandbox",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Cache-Control': 'private, max-age=86400, immutable, no-transform',
  'Strict-Transport-Security': STRICT_TRANSPORT_SECURITY,
} as const

/** Every header a refused `/p/*` page carries (`buildGoneHtml`): the same set, with a policy
 *  that loads and runs nothing, since the page is one sentence with no script or style. */
export function gonePageHeaders(): Record<string, string> {
  return {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy': "default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Robots-Tag': 'noindex',
    'Cache-Control': PAGE_CACHE_CONTROL,
    'Strict-Transport-Security': STRICT_TRANSPORT_SECURITY,
  }
}
