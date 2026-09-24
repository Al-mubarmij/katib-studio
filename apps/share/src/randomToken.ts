/**
 * One tiny, dependency-free base64url random-token generator — the one home for
 * this shape, shared by the CSP nonce (`pageSecurityHeaders.ts`) and the read
 * token / owner key / ids `pagesRandom.ts` mints.
 */
export function randomUrlSafeToken(byteLength: number): string {
  const bytes = crypto.getRandomValues(new Uint8Array(byteLength))
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
