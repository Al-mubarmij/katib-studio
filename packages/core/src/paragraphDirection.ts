/**
 * Katib core — PER-PARAGRAPH TEXT DIRECTION (ADR 0175).
 *
 * Until this file, every paragraph in the studio rendered `dir="auto"` and the writer had
 * no say. `dir="auto"` is the first-strong-character rule: the browser reads the
 * paragraph's first strongly-directional character and lays the whole paragraph out that
 * way. It is the right DEFAULT — every product surveyed defaults to content-based
 * inference, and Word ships the same rule under the name "Context"
 * (`research/arabic-invocable-operations.md`) — and it is wrong often enough to need an
 * override: an Arabic paragraph that opens with a Latin brand name, a Latin quotation
 * mark, or an English term in parentheses lays out left to right, and nothing in the
 * studio could say otherwise.
 *
 * Every product that ships Arabic support ships that override, and it is the ONE Arabic
 * control any of them puts on a toolbar: Word's Left-to-right / Right-to-left pair in
 * Home ▸ Paragraph, Google Docs' **Paragraph direction** button, Apple Pages'
 * **Paragraph Direction** in the Format sidebar, LibreOffice's pair once CTL is on, and
 * InDesign's four separate scopes.
 *
 * ── WHAT IS STORED, AND WHY IT IS AN OFFSET SPAN ────────────────────────────────
 *
 * A `Section` gains `paragraphDirections`: spans over its own `body`, in the same UTF-16
 * coordinate space as `marks`, comments and Material-passage links. Only a paragraph the
 * writer has SET carries one; auto is the absence of a span, so a document nobody has
 * touched this way is byte-identical to one from before the field existed.
 *
 * Offsets rather than a paragraph INDEX, for a reason the codebase forces: three
 * different paragraph splitters live in this repo — `/\n{2,}/` in the canvas's `sync.ts`,
 * `/\n\s*\n/` in `export.ts` and `anchor.ts`, and the checks' own — and they disagree
 * about a blank line that holds spaces. An index would silently mean a different
 * paragraph to each of them. An offset means the same character to all three, and every
 * consumer reads its own paragraph's direction by asking which stored span CONTAINS that
 * paragraph's first character. The spans are normalised against the CANVAS's paragraph
 * ranges, the widest of the three, so where a downstream splitter cuts one written
 * paragraph into two, both halves fall inside the one span and inherit the direction
 * rather than half of them reverting to auto.
 *
 * ── WHAT ELSE A PARAGRAPH SAYS OF ITSELF (ADR 0257 VD-18) ───────────────────────
 *
 * The same span holds which Arabic the paragraph is in, where the writer said so, and
 * "Do not check". They are settings of one paragraph exactly as its direction is, kept
 * through a split, a join and an edit by the same code, so they are one record and not
 * three. The stored key keeps its first name, `paragraphDirections`.
 *
 * PURE: no clock, no DOM, no I/O.
 */

/** The two directions a writer can set. Auto is the absence of a value, never 'auto'. */
export type ParagraphDirection = 'rtl' | 'ltr'

/** What a writer set on one paragraph; each absent where they set nothing. */
export interface ParagraphSettings {
  dir?: ParagraphDirection
  /** Which Arabic it is in, a BCP 47 tag from the pack's `arabicRegisters`. */
  lang?: string
  /** "Do not check". */
  unchecked?: true
}

/** One paragraph the writer has set something on. */
export interface ParagraphDirectionSpan extends ParagraphSettings {
  /** Inclusive UTF-16 offset of the paragraph's first character. */
  start: number
  /** Exclusive UTF-16 offset of the paragraph's end. */
  end: number
}

/** Anything carrying the field — a `Section`, or a section-shaped value from a file. */
interface DirectionCarrier {
  paragraphDirections?: readonly ParagraphDirectionSpan[]
}

/**
 * The canvas's own paragraph rule (`sync.ts`'s `PARAGRAPH_BREAK`), and the one this
 * file normalises against: a run of two or more newlines. Kept as the widest of the
 * three splitters on purpose — see the header.
 */
const CANVAS_PARAGRAPH_BREAK = /\n{2,}/

/** Every paragraph of a body as a half-open range, in reading order. */
export function bodyParagraphRanges(body: string): { start: number; end: number }[] {
  const ranges: { start: number; end: number }[] = []
  let at = 0
  for (const part of body.split(CANVAS_PARAGRAPH_BREAK)) {
    ranges.push({ start: at, end: at + part.length })
    at += part.length
    // Step over the break itself. Its length varies (\n\n, \n\n\n …), so it is measured
    // from the text rather than assumed.
    const rest = body.slice(at)
    const match = /^\n{2,}/.exec(rest)
    at += match ? match[0].length : 0
  }
  return ranges
}

/** The paragraph containing `offset`, or null if the body has none. */
export function paragraphRangeAt(
  body: string,
  offset: number,
): { start: number; end: number } | null {
  const ranges = bodyParagraphRanges(body)
  for (const range of ranges) {
    if (offset >= range.start && offset <= range.end) return range
  }
  return ranges[ranges.length - 1] ?? null
}

/** The settings a stored value, or a page's paragraph, really holds: nothing else survives. */
export function paragraphSettings({ dir, lang, unchecked }: Record<string, unknown>): ParagraphSettings {
  return {
    ...((dir === 'rtl' || dir === 'ltr') && { dir }),
    ...(typeof lang === 'string' && /^[a-z]{2,3}(-[a-z\d]{2,8})*$/i.test(lang) && { lang }),
    ...(unchecked === true && { unchecked }),
  }
}

/**
 * Read a stored value tolerantly and snap it to this body's paragraphs — the same
 * posture `marksOf` takes for formatting: a damaged, stale or hand-edited value reads as
 * "no override" rather than throwing, and nothing out of range survives.
 *
 * Snapping is what makes the offsets durable. A span is kept for the paragraph that
 * CONTAINS its start, re-cut to that paragraph's current bounds; a second span landing in
 * a paragraph that already has one is dropped, so an edit that merged two differently
 * directed paragraphs resolves to the first rather than to a contradiction.
 */
export function readParagraphDirections(
  value: unknown,
  body: string,
): ParagraphDirectionSpan[] {
  if (!Array.isArray(value)) return []
  const ranges = bodyParagraphRanges(body)
  const claimed = new Set<number>()
  const out: ParagraphDirectionSpan[] = []
  for (const raw of value) {
    if (typeof raw !== 'object' || raw === null) continue
    const { start, ...rest } = raw as Record<string, unknown>
    if (typeof start !== 'number' || !Number.isFinite(start)) continue
    const settings = paragraphSettings(rest)
    if (Object.keys(settings).length === 0) continue
    const index = ranges.findIndex((range) => start >= range.start && start <= range.end)
    const range = ranges[index]
    if (!range || range.end === range.start) continue
    if (claimed.has(index)) continue
    claimed.add(index)
    out.push({ start: range.start, end: range.end, ...settings })
  }
  return out.sort((a, b) => a.start - b.start)
}

/** Every override on a section, read the tolerant way. Residue-free: absent reads as none. */
export function paragraphDirectionsOf(
  section: DirectionCarrier & { body: string },
): ParagraphDirectionSpan[] {
  return readParagraphDirections(section.paragraphDirections, section.body)
}

/**
 * What is set on the paragraph containing `offset`, or nothing.
 *
 * Containment, not equality, is the lookup — that is what lets a downstream splitter cut
 * one written paragraph into two and have both halves answer the same way.
 */
export const paragraphSpanAt = (
  spans: readonly ParagraphDirectionSpan[],
  offset: number,
): ParagraphDirectionSpan | undefined => spans.find((span) => offset >= span.start && offset <= span.end)

/** The direction of the paragraph containing `offset`, or null for auto. */
export const paragraphDirectionAt = (
  spans: readonly ParagraphDirectionSpan[],
  offset: number,
): ParagraphDirection | null => paragraphSpanAt(spans, offset)?.dir ?? null

/**
 * Set — or clear, with `null` — the direction of the paragraph containing `offset`.
 *
 * Clearing returns the paragraph to auto by removing the value rather than storing a
 * third one, which is what keeps an untouched document byte-identical to one written
 * before the field existed. It is also the second-press-goes-home behaviour the studio's
 * own lens and tree rows already ship: pressing the direction the paragraph is already
 * set to hands it back to the browser's inference.
 */
export function setParagraphDirection(
  body: string,
  spans: readonly ParagraphDirectionSpan[],
  offset: number,
  dir: ParagraphDirection | null,
): ParagraphDirectionSpan[] {
  const range = paragraphRangeAt(body, offset)
  if (!range || range.end === range.start) return [...spans]
  const held = paragraphSpanAt(spans, offset)
  const others = spans.filter((span) => span !== held)
  // What else is set on the paragraph stays.
  return readParagraphDirections([{ ...held, ...range, dir }, ...others], body)
}

/**
 * Move the overrides through a body edit made OUTSIDE the canvas — Replace all, an Arabic
 * operation, an imported change.
 *
 * The same conservative common-prefix / common-suffix reading `remapTextMarks` uses
 * (ADR 0035 §5), and it is enough here for a reason a formatting span cannot rely on: a
 * direction span is only ever read by what CONTAINS its start, and `readParagraphDirections`
 * re-cuts every span to the paragraph it lands in. So the end offset does not have to
 * survive the edit — only the start has to stay inside the same paragraph, which a
 * prefix/suffix shift gives for every edit that does not delete the paragraph itself.
 */
export function remapParagraphDirections(
  spans: readonly ParagraphDirectionSpan[],
  before: string,
  after: string,
): ParagraphDirectionSpan[] {
  if (spans.length === 0) return []
  if (before === after) return readParagraphDirections(spans, after)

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
  const delta = after.length - tail - beforeTailStart

  const moved = spans.map((span) =>
    span.start >= beforeTailStart ? { ...span, start: span.start + delta } : span,
  )
  return readParagraphDirections(moved, after)
}

/* ---- A line's direction from its first strong letter (ADR 0242 §1) ------------ */

/** The scripts written right to left. A letter in any other script reads left to right. */
const RIGHT_TO_LEFT_SCRIPT =
  /[\u200f\u061c\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Samaritan}\p{Script=Mandaic}\p{Script=Adlam}]/u

/** Letters, and the three marks written to be read as one (UAX #9 §2.6). */
const STRONG = /[\p{L}\u200e\u200f\u061c]/u

/**
 * The direction HTML's `dir="auto"` gives a run of text: the one its FIRST strong letter
 * reads in, or null when it has none (an empty title, a number, punctuation).
 *
 * The browser's rule reads Unicode's bidi classes, which a script regex cannot name, so
 * this reads letters: every letter is strong, and digits, spaces and punctuation are not. For the Charter's two languages the two rules agree letter for letter.
 *
 * A section heading takes its line's direction from here (ADR 0242 §1). The heading holds
 * the role's word and the tool row as well as the title, so the direction is read from the
 * title and set on the whole line; `dir="auto"` on the title alone left everything else in
 * the page's direction.
 */
export function firstStrongDirection(text: string): ParagraphDirection | null {
  const first = STRONG.exec(text)
  return first && (RIGHT_TO_LEFT_SCRIPT.test(first[0]) ? 'rtl' : 'ltr')
}
