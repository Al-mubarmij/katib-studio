/**
 * Splitting a frame too large for one WebSocket message into numbered pieces, and joining
 * them back on arrival before the frame is parsed (S-3; ADR 0236 §6, "sends a project in
 * pieces"). Works BELOW the frames, on their JSON text, the same in both directions: a
 * whole project sent to a joining studio is the usual large one, a big pasted document sent
 * to the server the rarer one.
 *
 * Taken from the branch `salvage/t1-9-engine-2026-09-23` (`pieces.ts`, T1-9), whose splitting
 * and joining grounding part C §6 found reusable as they are. What changed: that file budgeted
 * for the sealed relay's 256 KiB cap and AES-GCM's 28 bytes; a shared project is not sealed
 * (ADR 0236 §2), so the budget is now `SHARED_PROJECT_LIMITS.maxWireFrameBytes`, well under
 * what Cloudflare lets a Durable Object receive; and the joiner now refuses a batch that would
 * grow past `maxJoinedFrameBytes`, since the server joins what a client sends.
 */

import { encodeFrame, SHARED_PROJECT_LIMITS, type ClientFrame, type PieceFrame, type ServerFrame } from './frames'

/** Room for the piece envelope's own JSON: field names, the batch id, the index and count
 *  digits. Only the first guess at a chunk's length uses it; every piece's actual encoded
 *  size, escaping included, is measured before it is accepted, never assumed. */
const ENVELOPE_MARGIN_BYTES = 256

const textEncoder = new TextEncoder()
const utf8Length = (text: string): number => textEncoder.encode(text).length

/**
 * A slice boundary that never falls inside a UTF-16 surrogate pair — splitting a pair in two
 * would turn each half into a lone surrogate, which `TextEncoder` replaces with U+FFFD,
 * corrupting whatever astral character sat at the seam.
 */
function safeSliceEnd(text: string, target: number): number {
  if (target <= 0) return 0
  if (target >= text.length) return text.length
  const code = text.charCodeAt(target)
  return code >= 0xdc00 && code <= 0xdfff ? target - 1 : target
}

function pieceText(piece: PieceFrame): string {
  return encodeFrame(piece)
}

/**
 * `frame` as the texts of the WebSocket messages that carry it: itself, when it fits in
 * `maxBytes`, or numbered `piece` frames, each of which fits. Send every one, in order.
 */
export function toWireTexts(frame: ClientFrame | ServerFrame, maxBytes: number = SHARED_PROJECT_LIMITS.maxWireFrameBytes): string[] {
  const text = encodeFrame(frame)
  if (utf8Length(text) <= maxBytes) return [text]

  const budget = maxBytes - ENVELOPE_MARGIN_BYTES
  const batch = crypto.randomUUID()
  const chunks: string[] = []
  let pos = 0
  while (pos < text.length) {
    // Worst case a character costs 4 UTF-8 bytes and 2 more when JSON escapes it inside the
    // piece's own string, so a quarter of the budget in characters never overshoots; the
    // loop below shrinks the chunk if the measured piece still does.
    let end = safeSliceEnd(text, Math.min(text.length, pos + Math.max(1, Math.floor(budget / 6))))
    if (end <= pos) end = Math.min(text.length, pos + 1)
    const fits = (candidateEnd: number) =>
      utf8Length(pieceText({ t: 'piece', batch, index: chunks.length, count: 999_999, chunk: text.slice(pos, candidateEnd) })) <= maxBytes
    while (!fits(end) && end > pos + 1) end = safeSliceEnd(text, end - Math.max(1, Math.floor((end - pos) / 4)))
    chunks.push(text.slice(pos, end))
    pos = end
  }
  return chunks.map((chunk, index) => pieceText({ t: 'piece', batch, index, count: chunks.length, chunk }))
}

/** A batch of pieces would join into more than the joiner allows. */
export class PiecesTooLargeError extends Error {
  constructor() {
    super('A frame sent in pieces is larger than allowed.')
    this.name = 'PiecesTooLargeError'
  }
}

/**
 * Collects `piece` frames by batch id and returns the reassembled JSON text once every piece
 * of a batch has arrived — `null` while the batch is still incomplete. Pieces may arrive in
 * any order (each carries its own index); a batch that turns up with a different `count` than
 * one already in progress for the same id restarts that batch rather than mixing two sets of
 * pieces. Throws `PiecesTooLargeError` once the batches held pass `maxJoinedBytes` in all.
 */
export class PieceJoiner {
  private readonly batches = new Map<string, { count: number; parts: Map<number, string>; length: number }>()
  private held = 0

  constructor(private readonly maxJoinedBytes: number = SHARED_PROJECT_LIMITS.maxJoinedFrameBytes) {}

  add(piece: PieceFrame): string | null {
    let batch = this.batches.get(piece.batch)
    if (!batch || batch.count !== piece.count) {
      if (batch) this.held -= batch.length
      batch = { count: piece.count, parts: new Map(), length: 0 }
      this.batches.set(piece.batch, batch)
    }
    const previous = batch.parts.get(piece.index)
    if (previous !== undefined) {
      batch.length -= previous.length
      this.held -= previous.length
    }
    batch.parts.set(piece.index, piece.chunk)
    batch.length += piece.chunk.length
    this.held += piece.chunk.length
    // Characters, not bytes: a character is at least one byte, so this never lets more
    // through than the byte limit would, and it costs no encoding on every piece.
    if (this.held > this.maxJoinedBytes) {
      this.batches.clear()
      this.held = 0
      throw new PiecesTooLargeError()
    }
    if (batch.parts.size < batch.count) return null
    this.batches.delete(piece.batch)
    this.held -= batch.length
    const ordered: string[] = []
    for (let i = 0; i < batch.count; i += 1) ordered.push(batch.parts.get(i)!)
    return ordered.join('')
  }
}

/**
 * One received message's text, through the joiner, to a frame: `{ frame }` once one is
 * whole, `{ pending: true }` while a batch of pieces is still arriving, `null` for anything
 * malformed, including a piece whose joined text is itself a piece.
 */
export function readWireText<F extends { readonly t: string }>(
  text: string,
  joiner: PieceJoiner,
  decode: (text: string) => F | PieceFrame | null,
): { frame: F } | { pending: true } | null {
  const decoded = decode(text)
  if (!decoded) return null
  if (decoded.t !== 'piece') return { frame: decoded as F }
  const joined = joiner.add(decoded as PieceFrame)
  if (joined === null) return { pending: true }
  const whole = decode(joined)
  if (!whole || whole.t === 'piece') return null
  return { frame: whole as F }
}
