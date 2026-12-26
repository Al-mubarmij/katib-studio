/**
 * SHA-256, from the browser's own Web Crypto.
 *
 * Core deliberately does not reach for a hash: it declares the shape it needs
 * (`Sha256Digest`) and the environment injects one (ADR 0021). This is the studio's
 * injection — sixteen lines, no dependency, and the same digest a recipient gets from
 * `shasum -a 256` on the file.
 *
 * `crypto.subtle` is only defined in a secure context. `localhost` counts as one, so
 * it is there in development as well as in any real deployment; if it ever is not, the
 * packet fails closed with `packet.invalid-digest` rather than shipping unstamped
 * files, which is the behaviour the engine already guarantees.
 */
export const sha256 = async (value: string | Uint8Array): Promise<string> => {
  const bytes = await globalThis.crypto.subtle.digest('SHA-256', new Uint8Array(typeof value === 'string' ? new TextEncoder().encode(value) : value))
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}
