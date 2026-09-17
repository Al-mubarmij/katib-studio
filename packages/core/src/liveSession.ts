/**
 * Katib core — the live co-writing link (T1-1): two people write on the same page
 * at once, holding one link, with no account and no separate login. This module is
 * the whole contract between the browser and the relay that carries the bytes:
 *
 *  1. IDS AND KEYS — random values with no meaning of their own.
 *  2. THE LINK — `buildLiveLink`/`parseLiveLink`, and the one rule that makes the
 *     relay unable to read a word: the encryption key lives ONLY after the `#`,
 *     which a browser never sends to a server (RFC 3986 §3.5 — a fragment is
 *     stripped before the request line is built). The relay only ever sees the
 *     session id, in the path; the key never leaves the two browsers.
 *  3. THE ENCRYPTION — AES-GCM over WebCrypto. The relay forwards the sealed
 *     bytes it is handed; it holds no key and could not open them if it wanted to.
 *  4. THE CONTROL PROTOCOL — small JSON messages that open a session, join one,
 *     end one, and report who is there. Every parser fails closed: a shape it does
 *     not recognise is `null`, never a best-effort guess.
 *
 * `crypto` (Web Crypto) is called directly rather than through an
 * injected port, unlike `Sha256Digest` in `deliverables.ts` (ADR 0021's
 * dependency-inversion pattern for that packet-stamping seam). That pattern exists
 * because core itself must stay free of a runtime dependency; here the same global
 * is already the one, real implementation in every place this module runs —
 * browser, Cloudflare Worker, and Node 20+ — so a second, injected layer would add
 * a seam with nothing on the other side of it.
 */

// ---------------------------------------------------------------------------
// 1. Limits
// ---------------------------------------------------------------------------

/** The whole session's shape, in one place, so no number is repeated or guessed. */
export const LIVE_SESSION_LIMITS = {
  /** Ready sockets a session ever holds at once, host included. */
  maxPeople: 5,
  /** One sealed frame's ceiling, in bytes — 256 KiB. */
  maxFrameBytes: 262_144,
  /** How long a session waits for its host to come back before it ends. */
  hostGraceMs: 120_000,
  /** A session's whole lifetime, from its first `open`, however busy it stays. */
  maxSessionMs: 43_200_000,
} as const

// ---------------------------------------------------------------------------
// 2. Base64url — a small, dependency-free codec
// ---------------------------------------------------------------------------
//
// Not `btoa`/`atob`: those read/write ASCII-as-bytes, which is the wrong shape for
// raw key and id bytes, and `atob` is not defined in every target runtime the same
// way. This works directly on a `Uint8Array` in all three.

const BASE64URL_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'

/** One 6-bit group to its base64url character. `group` is always 0–63 by construction. */
function base64UrlChar(group: number): string {
  return BASE64URL_ALPHABET[group & 63]!
}

/** Bytes to base64url text, no padding. */
export function bytesToBase64Url(bytes: Uint8Array<ArrayBuffer>): string {
  let text = ''
  let i = 0
  for (; i + 3 <= bytes.length; i += 3) {
    const chunk = (bytes[i]! << 16) | (bytes[i + 1]! << 8) | bytes[i + 2]!
    text += base64UrlChar(chunk >> 18) + base64UrlChar(chunk >> 12) + base64UrlChar(chunk >> 6) + base64UrlChar(chunk)
  }
  const remaining = bytes.length - i
  if (remaining === 1) {
    const chunk = bytes[i]! << 16
    text += base64UrlChar(chunk >> 18) + base64UrlChar(chunk >> 12)
  } else if (remaining === 2) {
    const chunk = (bytes[i]! << 16) | (bytes[i + 1]! << 8)
    text += base64UrlChar(chunk >> 18) + base64UrlChar(chunk >> 12) + base64UrlChar(chunk >> 6)
  }
  return text
}

const BASE64URL_CHAR_PATTERN = /^[A-Za-z0-9_-]*$/

/**
 * Base64url text to bytes, or `null` for anything not strictly base64url: an
 * out-of-alphabet character (including `+`, `/`, or `=` padding), or a length that
 * cannot be a valid unpadded base64 grouping (`% 4 === 1` fits no whole byte run).
 */
export function base64UrlToBytes(text: string): Uint8Array<ArrayBuffer> | null {
  if (!BASE64URL_CHAR_PATTERN.test(text) || text.length % 4 === 1) return null
  const bytes: number[] = []
  let buffer = 0
  let bitsHeld = 0
  for (const char of text) {
    const value = BASE64URL_ALPHABET.indexOf(char)
    buffer = (buffer << 6) | value
    bitsHeld += 6
    if (bitsHeld >= 8) {
      bitsHeld -= 8
      bytes.push((buffer >> bitsHeld) & 0xff)
    }
  }
  return new Uint8Array(bytes)
}

// ---------------------------------------------------------------------------
// 3. Ids and keys
// ---------------------------------------------------------------------------

function randomBytes(length: number): Uint8Array<ArrayBuffer> {
  return crypto.getRandomValues(new Uint8Array(length))
}

/** A session id: 128 random bits, base64url, no padding. Travels in the URL path/query. */
export function newSessionId(): string {
  return bytesToBase64Url(randomBytes(16))
}

/** The host's proof of return: 256 random bits, base64url. The relay stores only its hash. */
export function newHostSecret(): string {
  return bytesToBase64Url(randomBytes(32))
}

/** A fresh AES-256 key's raw bytes. Never sent to the relay — only after the link's `#`. */
export function newSessionKeyBytes(): Uint8Array<ArrayBuffer> {
  return randomBytes(32)
}

// ---------------------------------------------------------------------------
// 4. The link
// ---------------------------------------------------------------------------

/** How the session id names itself in the query string. */
const LINK_SESSION_PARAM = 'together'

/**
 * The link two people share. The key sits after `#`, on purpose: a browser never
 * includes a fragment when it sends a request (RFC 3986 §3.5), so the relay's own
 * server logs, and every hop between it and the browser, never see the key at all.
 */
export function buildLiveLink(appOrigin: string, sessionId: string, keyBytes: Uint8Array<ArrayBuffer>): string {
  const origin = appOrigin.replace(/\/+$/, '')
  return `${origin}/?${LINK_SESSION_PARAM}=${sessionId}#${bytesToBase64Url(keyBytes)}`
}

export interface ParsedLiveLink {
  sessionId: string
  keyBytes: Uint8Array<ArrayBuffer>
}

/**
 * The reverse of `buildLiveLink`, strict both ways: a session id that is not
 * exactly 16 decoded bytes, or a fragment that is not exactly 32, is `null` —
 * never a best guess at a link someone half-typed or half-copied.
 */
export function parseLiveLink(href: string): ParsedLiveLink | null {
  let url: URL
  try {
    url = new URL(href)
  } catch {
    return null
  }

  const sessionIdText = url.searchParams.get(LINK_SESSION_PARAM)
  if (!sessionIdText) return null
  const sessionIdBytes = base64UrlToBytes(sessionIdText)
  if (!sessionIdBytes || sessionIdBytes.length !== 16) return null

  const fragment = url.hash.startsWith('#') ? url.hash.slice(1) : url.hash
  if (!fragment) return null
  const keyBytes = base64UrlToBytes(fragment)
  if (!keyBytes || keyBytes.length !== 32) return null

  return { sessionId: sessionIdText, keyBytes }
}

// ---------------------------------------------------------------------------
// 5. Encryption — AES-GCM, a fresh IV per frame
// ---------------------------------------------------------------------------

/** AES-GCM's standard IV size — 96 bits. */
const IV_BYTES = 12

/** Imports raw key bytes as a non-extractable AES-GCM key, for `sealFrame`/`openFrame` only. */
export function importSessionKey(keyBytes: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt'])
}

/** Seals one frame: a fresh random IV, then the ciphertext, concatenated. */
export async function sealFrame(key: CryptoKey, plainBytes: Uint8Array<ArrayBuffer>): Promise<Uint8Array<ArrayBuffer>> {
  const iv = randomBytes(IV_BYTES)
  const cipherBuffer = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plainBytes)
  const frame = new Uint8Array(iv.length + cipherBuffer.byteLength)
  frame.set(iv, 0)
  frame.set(new Uint8Array(cipherBuffer), iv.length)
  return frame
}

/** Why a frame could not be opened — never which byte, so nothing about the plaintext leaks. */
export class LiveSessionFrameError extends Error {
  readonly reason: 'too-short' | 'rejected'

  constructor(reason: 'too-short' | 'rejected') {
    super(
      reason === 'too-short'
        ? 'This frame is too short to hold sealed bytes.'
        : 'This frame could not be opened. It may have been changed.',
    )
    this.name = 'LiveSessionFrameError'
    this.reason = reason
  }
}

/** Opens one frame sealed by `sealFrame`. Throws `LiveSessionFrameError` on tampering or a short frame. */
export async function openFrame(key: CryptoKey, frame: Uint8Array<ArrayBuffer>): Promise<Uint8Array<ArrayBuffer>> {
  if (frame.length <= IV_BYTES) throw new LiveSessionFrameError('too-short')
  const iv = frame.subarray(0, IV_BYTES)
  const ciphertext = frame.subarray(IV_BYTES)
  try {
    const plainBuffer = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext)
    return new Uint8Array(plainBuffer)
  } catch {
    throw new LiveSessionFrameError('rejected')
  }
}

/** The host secret's hash, for the relay to store instead of the secret itself. */
export async function sha256Base64url(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return bytesToBase64Url(new Uint8Array(digest))
}

// ---------------------------------------------------------------------------
// 6. The control protocol
// ---------------------------------------------------------------------------

/** What a browser sends the relay, as TEXT frames, JSON-encoded. */
export type ClientToRelayMessage =
  | { t: 'open'; hostSecret: string }
  | { t: 'join' }
  | { t: 'end' }

/** What the relay sends a browser, as TEXT frames, JSON-encoded. */
export type RelayToClientMessage =
  | { t: 'ready'; you: string; host: boolean; people: number }
  | { t: 'peer-joined'; peer: string }
  | { t: 'peer-left'; peer: string }
  | { t: 'ended'; reason: 'host-ended' | 'host-away' | 'too-long' }
  | { t: 'refused'; reason: 'full' | 'no-session' | 'bad-secret' | 'bad-frame' }

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** True only when `record`'s own keys are exactly `keys` — no more, no fewer. */
function hasExactlyKeys(record: Record<string, unknown>, keys: readonly string[]): boolean {
  const actual = Object.keys(record)
  return actual.length === keys.length && keys.every((key) => actual.includes(key))
}

const ENDED_REASONS = new Set(['host-ended', 'host-away', 'too-long'])
const REFUSED_REASONS = new Set(['full', 'no-session', 'bad-secret', 'bad-frame'])

/**
 * `text` to a `ClientToRelayMessage`, or `null` for anything malformed: not JSON,
 * not an object, an unknown `t`, a wrong field type, or an extra field.
 */
export function parseClientToRelayMessage(text: string): ClientToRelayMessage | null {
  const value = parseJson(text)
  if (!isPlainObject(value)) return null

  switch (value.t) {
    case 'open':
      return hasExactlyKeys(value, ['t', 'hostSecret']) && typeof value.hostSecret === 'string' && value.hostSecret !== ''
        ? { t: 'open', hostSecret: value.hostSecret }
        : null
    case 'join':
      return hasExactlyKeys(value, ['t']) ? { t: 'join' } : null
    case 'end':
      return hasExactlyKeys(value, ['t']) ? { t: 'end' } : null
    default:
      return null
  }
}

/**
 * `text` to a `RelayToClientMessage`, or `null` for anything malformed — the
 * browser's side of the same rule `parseClientToRelayMessage` applies.
 */
export function parseRelayToClientMessage(text: string): RelayToClientMessage | null {
  const value = parseJson(text)
  if (!isPlainObject(value)) return null

  switch (value.t) {
    case 'ready':
      return hasExactlyKeys(value, ['t', 'you', 'host', 'people']) &&
        typeof value.you === 'string' && value.you !== '' &&
        typeof value.host === 'boolean' &&
        typeof value.people === 'number' && Number.isInteger(value.people) && value.people >= 0
        ? { t: 'ready', you: value.you, host: value.host, people: value.people }
        : null
    case 'peer-joined':
      return hasExactlyKeys(value, ['t', 'peer']) && typeof value.peer === 'string' && value.peer !== ''
        ? { t: 'peer-joined', peer: value.peer }
        : null
    case 'peer-left':
      return hasExactlyKeys(value, ['t', 'peer']) && typeof value.peer === 'string' && value.peer !== ''
        ? { t: 'peer-left', peer: value.peer }
        : null
    case 'ended':
      return hasExactlyKeys(value, ['t', 'reason']) && typeof value.reason === 'string' && ENDED_REASONS.has(value.reason)
        ? { t: 'ended', reason: value.reason as 'host-ended' | 'host-away' | 'too-long' }
        : null
    case 'refused':
      return hasExactlyKeys(value, ['t', 'reason']) && typeof value.reason === 'string' && REFUSED_REASONS.has(value.reason)
        ? { t: 'refused', reason: value.reason as 'full' | 'no-session' | 'bad-secret' | 'bad-frame' }
        : null
    default:
      return null
  }
}
