/**
 * The co-writing ENGINE's app-level wire protocol (T1-3a; ADR 0235).
 *
 * `@katib/core/liveSession`'s `sealFrame`/`openFrame` carry opaque bytes between the two
 * browsers; the relay (`apps/share`) forwards them and cannot read them. What is INSIDE
 * those bytes — the six shapes below, UTF-8 JSON — is this module's whole job. The relay's
 * own control messages (`open`/`join`/`end`/`ready`/`peer-joined`/`peer-left`/`ended`/
 * `refused`) are a separate, TEXT-frame protocol, already typed and parsed by
 * `@katib/core/liveSession`; nothing here restates them.
 *
 * Every parser fails closed — a shape it does not recognise is `null`, never a best-effort
 * guess — the same discipline `parseClientToRelayMessage`/`parseRelayToClientMessage` keep,
 * because a frame that "mostly" parses is exactly how a corrupted or malicious payload gets
 * treated as real content.
 *
 * ONE DEVIATION FROM THE PINNED FIELD LIST, and why it could not be avoided: `hello` carries
 * an extra `isHost: boolean`. Nothing else on the wire says who the host is — the relay's own
 * `peer-joined`/`peer-left` control messages carry only a peer id (`@katib/core/liveSession`),
 * and the `doc`/`confirmed`/`steps` frames below carry no sender identity at all. But
 * `session.ts`'s `CoWritingPerson.isHost` is a pinned, pre-committed public field a second
 * agent is already coding against, and a guest has no other way to learn which of the
 * people in the room is hosting. `hello` — "who I am" — is the one honest home for it.
 */

// ---------------------------------------------------------------------------
// The six frames
// ---------------------------------------------------------------------------

/** Who I am. Sent on join and on a name change. */
export interface HelloFrame {
  readonly t: 'hello'
  readonly peer: string
  readonly name: string
  readonly colorIndex: number
  readonly isHost: boolean
}

/** A guest asks the host for the current page — on join, on reconnect, on a failed apply. */
export interface NeedDocFrame {
  readonly t: 'need-doc'
}

/**
 * The host's current document as JSON, plus the authority's version. `to`, when present,
 * names one peer; every other recipient ignores the frame — the relay only ever broadcasts
 * (`apps/share/src/room.ts`'s `onBinaryFrame` forwards to every OTHER ready socket, never to
 * one address), so a "reply to just this peer" is this field, not a routing feature.
 */
export interface DocFrame {
  readonly t: 'doc'
  readonly epoch: number
  readonly version: number
  readonly doc: unknown
  readonly to?: string
}

/** A client submits its sendable steps (`prosemirror-collab`'s own shape) against `version`. */
export interface StepsFrame {
  readonly t: 'steps'
  readonly epoch: number
  readonly version: number
  readonly clientID: number
  readonly steps: readonly unknown[]
}

/** The host broadcasts steps it accepted. `version` is the version BEFORE them. */
export interface ConfirmedFrame {
  readonly t: 'confirmed'
  readonly epoch: number
  readonly version: number
  readonly steps: readonly unknown[]
  readonly clientIDs: readonly number[]
}

/** My selection, throttled to about ten a second and sent only when it changed. */
export interface PresenceFrame {
  readonly t: 'presence'
  readonly peer: string
  readonly anchor: number | null
  readonly head: number | null
}

export type CoWritingFrame =
  | HelloFrame
  | NeedDocFrame
  | DocFrame
  | StepsFrame
  | ConfirmedFrame
  | PresenceFrame

// ---------------------------------------------------------------------------
// Parsing — strict both ways, the same discipline liveSession.ts's own parsers keep
// ---------------------------------------------------------------------------

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasExactlyKeys(record: Record<string, unknown>, keys: readonly string[]): boolean {
  const actual = Object.keys(record)
  return actual.length === keys.length && keys.every((key) => actual.includes(key))
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isNumberOrNull(value: unknown): value is number | null {
  return value === null || isFiniteNumber(value)
}

function parseHello(value: Record<string, unknown>): HelloFrame | null {
  return hasExactlyKeys(value, ['t', 'peer', 'name', 'colorIndex', 'isHost']) &&
    typeof value.peer === 'string' && value.peer !== '' &&
    typeof value.name === 'string' &&
    isFiniteNumber(value.colorIndex) &&
    typeof value.isHost === 'boolean'
    ? { t: 'hello', peer: value.peer, name: value.name, colorIndex: value.colorIndex, isHost: value.isHost }
    : null
}

function parseDoc(value: Record<string, unknown>): DocFrame | null {
  const keys = 'to' in value ? ['t', 'epoch', 'version', 'doc', 'to'] : ['t', 'epoch', 'version', 'doc']
  if (!hasExactlyKeys(value, keys)) return null
  if (!isFiniteNumber(value.epoch) || !isFiniteNumber(value.version)) return null
  if (!('doc' in value)) return null
  if ('to' in value && (typeof value.to !== 'string' || value.to === '')) return null
  const to = typeof value.to === 'string' ? value.to : undefined
  return { t: 'doc', epoch: value.epoch, version: value.version, doc: value.doc, to }
}

function parseSteps(value: Record<string, unknown>): StepsFrame | null {
  return hasExactlyKeys(value, ['t', 'epoch', 'version', 'clientID', 'steps']) &&
    isFiniteNumber(value.epoch) &&
    isFiniteNumber(value.version) &&
    isFiniteNumber(value.clientID) &&
    Array.isArray(value.steps)
    ? { t: 'steps', epoch: value.epoch, version: value.version, clientID: value.clientID, steps: value.steps }
    : null
}

function parseConfirmed(value: Record<string, unknown>): ConfirmedFrame | null {
  if (!hasExactlyKeys(value, ['t', 'epoch', 'version', 'steps', 'clientIDs'])) return null
  if (!isFiniteNumber(value.epoch) || !isFiniteNumber(value.version)) return null
  if (!Array.isArray(value.steps) || !Array.isArray(value.clientIDs)) return null
  if (value.steps.length !== value.clientIDs.length) return null
  if (!value.clientIDs.every(isFiniteNumber)) return null
  return {
    t: 'confirmed',
    epoch: value.epoch,
    version: value.version,
    steps: value.steps,
    clientIDs: value.clientIDs,
  }
}

function parsePresence(value: Record<string, unknown>): PresenceFrame | null {
  return hasExactlyKeys(value, ['t', 'peer', 'anchor', 'head']) &&
    typeof value.peer === 'string' && value.peer !== '' &&
    isNumberOrNull(value.anchor) &&
    isNumberOrNull(value.head)
    ? { t: 'presence', peer: value.peer, anchor: value.anchor, head: value.head }
    : null
}

/** `value` (already-parsed JSON) to a `CoWritingFrame`, or `null` for anything malformed. */
export function parseCoWritingFrame(value: unknown): CoWritingFrame | null {
  if (!isPlainObject(value)) return null
  switch (value.t) {
    case 'hello':
      return parseHello(value)
    case 'need-doc':
      return hasExactlyKeys(value, ['t']) ? { t: 'need-doc' } : null
    case 'doc':
      return parseDoc(value)
    case 'steps':
      return parseSteps(value)
    case 'confirmed':
      return parseConfirmed(value)
    case 'presence':
      return parsePresence(value)
    default:
      return null
  }
}

// ---------------------------------------------------------------------------
// The wire's own bytes — one frame, one JSON object, UTF-8, sealed by the caller
// ---------------------------------------------------------------------------

const encoder = new TextEncoder()
const decoder = new TextDecoder()

/** A frame to the plaintext bytes `sealFrame` encrypts. */
export function encodeCoWritingFrame(frame: CoWritingFrame): Uint8Array<ArrayBuffer> {
  return encoder.encode(JSON.stringify(frame))
}

/** The bytes `openFrame` decrypted, back to a frame — `null` for anything that does not
 *  decode as JSON or does not match one of the six shapes above. */
export function decodeCoWritingFrame(bytes: Uint8Array<ArrayBuffer>): CoWritingFrame | null {
  let text: string
  try {
    text = decoder.decode(bytes)
  } catch {
    return null
  }
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return null
  }
  return parseCoWritingFrame(value)
}
