/**
 * The reader's link (L-1) — the headers every response under `/p/*` carries, and
 * the per-response CSP nonce. Pure functions, no `HTMLRewriter`, so this file (like
 * `pageBanner.ts`) is fully covered by plain `vitest` under Node.
 */

import { randomUrlSafeToken } from './randomToken'

/** A fresh per-response nonce — 128 random bits, base64url. */
export function newCspNonce(): string {
  return randomUrlSafeToken(16)
}

export function buildHandoffCsp(nonce: string): string {
  return [
    "default-src 'none'",
    `script-src 'nonce-${nonce}'`,
    "style-src 'unsafe-inline' 'self'",
    "img-src data:",
    "connect-src 'self'",
    "form-action 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
  ].join('; ')
}

/** Every header a `/p/*` response carries, whether the page is served or refused. */
export function handoffPageHeaders(nonce: string): Record<string, string> {
  return {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy': buildHandoffCsp(nonce),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Robots-Tag': 'noindex',
    'Cache-Control': 'no-store',
  }
}
