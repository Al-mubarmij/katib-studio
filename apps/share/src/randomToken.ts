/**
 * One tiny, dependency-free base64url random-token generator — the one home for
 * this shape, shared by the CSP nonce (`pageSecurityHeaders.ts`) and the read
 * token / owner key / ids `pagesRandom.ts` mints. Not imported from
 * `@katib/core/liveSession`'s own base64url codec on purpose: that module is T1's
 * own contract (ADR 0235 treats the two links as two separate mechanisms), and this
 * one is small enough that duplicating it costs less than coupling the two.
 */
export function randomUrlSafeToken(byteLength: number): string {
  const bytes = crypto.getRandomValues(new Uint8Array(byteLength))
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
