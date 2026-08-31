/**
 * Katib core — the breath/pause mark (ADR 0091, piece 2 of 3): a single POINT in a
 * spoken read, not a span.
 *
 * Every other anchored family (comments, source links, screen notes, shot rows,
 * do-not-translate, pronunciation) is `RangeAnchor`/`DurableTextRange`-shaped: a
 * `[start,end)` pair over a NON-EMPTY quote, re-anchored by matching that quote's exact
 * characters and its surrounding context after an edit (`textRange.ts`). A breath sits
 * BETWEEN two graphemes — it has no characters of its own to quote-match against, and
 * `captureDurableTextRange` refuses exactly this shape (`end <= start` returns `null`)
 * for the same reason `normaliseTextMarks` drops a zero-width span (the grounding's own
 * finding, `reference/p7-grounding-2026-08-23.md` §C2). So a breath mark is a plain,
 * grapheme-snapped OFFSET, carried through edits the same conservative way
 * `remapTextMarks` carries a formatting span (ADR 0035 §5): the parts of the body that
 * provably did not change (a common head, a common tail) keep their mark; a point that
 * fell inside the CHANGED middle is dropped rather than guessed at — there is no quote
 * to fall back on, so there is no honest "detached" state to report either, unlike the
 * anchored family.
 *
 * It still carries its own `id` and a `sectionId`, unlike a formatting `TextMark`,
 * because a breath mark has the same lifecycle obligations the anchored-record family
 * does (Cut slice/restore, `.ktb` identity claiming, Duplicate/import remint — ADR
 * 0073's own pattern) — only its remap MATH is `TextMark`'s, not `RangeAnchor`'s.
 */
import { graphemeBoundaries, hasGraphemeBoundary } from './textRange'

/** One breath/pause mark: "take a breath here." A point, not a range. */
export interface BreathMark {
  id: string
  sectionId: string
  /** UTF-16 offset into the section's own body, snapped to a grapheme boundary. */
  position: number
}

/** Is this offset a real, in-range, grapheme-safe point inside `body`? */
export function isValidBreathPosition(body: string, position: number): boolean {
  return (
    Number.isInteger(position) && position >= 0 && position <= body.length &&
    hasGraphemeBoundary(graphemeBoundaries(body), position)
  )
}

/** Capture a breath mark at a caret position, or `null` when the position is invalid. */
export function captureBreathMark(
  sectionId: string,
  body: string,
  position: number,
  id: string,
): BreathMark | null {
  if (!id.trim() || !sectionId.trim() || !isValidBreathPosition(body, position)) return null
  return { id, sectionId, position }
}

/** Read one section's breath marks defensively: a missing, damaged or foreign value reads as none. */
export function readBreathMarks(value: unknown, sectionId: string, body: string): BreathMark[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const out: BreathMark[] = []
  for (const entry of value) {
    if (typeof entry !== 'object' || entry === null) continue
    const raw = entry as Record<string, unknown>
    if (typeof raw.id !== 'string' || !raw.id.trim() || seen.has(raw.id)) continue
    if (typeof raw.position !== 'number' || !isValidBreathPosition(body, raw.position)) continue
    seen.add(raw.id)
    out.push({ id: raw.id, sectionId, position: raw.position })
  }
  return out.sort((a, b) => a.position - b.position)
}

/**
 * Remap one section's breath marks onto its new body, the same head/tail-delta rule
 * `remapTextMarks` uses (ADR 0035 §5), simplified for a single point rather than a
 * `[start,end)` pair: a mark inside the untouched head keeps its offset; a mark inside
 * the untouched tail shifts by the length delta; a mark inside the CHANGED middle is
 * dropped — there is no quote to re-anchor by, so a point whose neighbourhood was
 * rewritten cannot honestly claim to still be "here".
 */
export function remapBreathMarks(
  marks: readonly BreathMark[],
  before: string,
  after: string,
): BreathMark[] {
  if (marks.length === 0) return []
  if (before === after) return marks.slice()

  let head = 0
  const shortest = Math.min(before.length, after.length)
  while (head < shortest && before[head] === after[head]) head += 1

  let tail = 0
  while (
    tail < shortest - head &&
    before[before.length - 1 - tail] === after[after.length - 1 - tail]
  ) {
    tail += 1
  }

  const beforeTailStart = before.length - tail
  const afterTailStart = after.length - tail
  const delta = afterTailStart - beforeTailStart

  const out: BreathMark[] = []
  for (const mark of marks) {
    if (mark.position <= head) out.push(mark)
    else if (mark.position >= beforeTailStart) out.push({ ...mark, position: mark.position + delta })
    // else: inside the changed middle — dropped, the same silent-drop posture a
    // formatting mark's own vanished text takes (ADR 0035 §5).
  }
  return out
}

export interface BreathMarkIntegrityIssue {
  index: number
  reason: 'duplicate-id' | 'owner' | 'position'
}

/**
 * Every structural problem in a list of breath marks — what `.ktb` validation refuses.
 * `sections` maps a section id to its current body, so a mark's position can be checked
 * against the text it actually claims to sit inside.
 */
export function breathMarkPositionIssues(
  marks: readonly BreathMark[],
  sections: ReadonlyMap<string, string>,
): BreathMarkIntegrityIssue[] {
  const issues: BreathMarkIntegrityIssue[] = []
  const ids = new Set<string>()
  marks.forEach((mark, index) => {
    if (!mark?.id?.trim() || ids.has(mark.id)) issues.push({ index, reason: 'duplicate-id' })
    else ids.add(mark.id)
    const body = sections.get(mark?.sectionId)
    if (body === undefined) {
      issues.push({ index, reason: 'owner' })
      return
    }
    if (!isValidBreathPosition(body, mark.position)) issues.push({ index, reason: 'position' })
  })
  return issues
}
