/**
 * Katib core — FORMATTING MARKS, stored as spans OVER the plain string (ADR 0035).
 *
 * The rule this file exists to keep: `Section.body` is still one plain, undecorated
 * string. Nothing here ever writes a `**` or a `<b>` into it. A mark is a pair of
 * UTF-16 offsets into that string — the same coordinate space comments (ADR 0019) and
 * exact Material-passage links (ADR 0020) already use — so Find, Replace, the
 * Arabic-correct concordance, the word count and both clocks keep reading exactly what
 * they read before this file existed, unchanged.
 *
 * WHY NOT THE DURABLE-ANCHOR SUBSTRATE. Comments and links re-anchor on quote-plus-
 * context evidence and can end up visibly DETACHED, which is right for a note somebody
 * wrote ABOUT a sentence. It is wrong for bold. A writer who bolds three words and then
 * rewrites the sentence around them does not want a "detached bold" reported anywhere.
 * So a mark is a plain span with a plain remap rule, and one whose text is gone is
 * dropped in silence — which is what every editor does, and what the writer means.
 */
import { graphemeBoundaries, nearestBoundaryAtOrAfter, nearestBoundaryAtOrBefore } from './textRange'

export type TextMarkKind =
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strikethrough'
  | 'highlight'
  | 'color'
  // A DELIVERY mark, not a formatting one (ADR 0091, delivery-marks family, piece 1 of
  // 3): a word or phrase the reader should stress aloud on a spoken read. Shaped exactly
  // like `strikethrough` — value-less, a plain span, no swatch — because the corpus
  // (`research/broadcast-rundowns-status-and-delivery-marks.md` §3) finds emphasis
  // marked the same way in every real script: a decoration the person who will read it
  // applies straight to the words, never a separate record with an identity. Its
  // AVAILABILITY (a spoken/teleprompter Format only) is the studio's own rule, enforced
  // in `apps/studio/src/app/commands.ts`'s `FORMAT_COMMANDS` — this file stays generic.
  | 'emphasis'

/** Declaration order — also the order the contextual bar and the Format menu show. */
export const TEXT_MARK_KINDS: readonly TextMarkKind[] = [
  'bold',
  'italic',
  'underline',
  // Strikethrough sits after underline and before the colours — the near-universal
  // toolbar order (Word's Font group, Quill's first group, and Final Draft's own
  // B/I/U/Strikethrough floating bar, the genre peer). ADR 0035 addendum.
  'strikethrough',
  // Emphasis sits right after strikethrough — the last of the plain (unswatched) marks,
  // where strikethrough itself landed when it joined this list (ADR 0091).
  'emphasis',
  'highlight',
  'color',
]

/** The two kinds that carry a declared swatch id. The other three carry nothing. */
export const VALUED_TEXT_MARK_KINDS: readonly TextMarkKind[] = ['highlight', 'color']

export interface TextMark {
  kind: TextMarkKind
  /** UTF-16 offset into the section's own body, inclusive. */
  start: number
  /** UTF-16 offset into the section's own body, exclusive. */
  end: number
  /** `highlight` and `color` only: a declared swatch id, never a raw colour value. */
  value?: string
}

/**
 * One named swatch. The NAME is the value the writer set (ADR 0004: a value is a
 * plainly-labelled thing, never a colour standing on its own), and the id resolves to
 * one of the studio's own dedicated `--w-mark-*` tokens in `marks.css` (ADR 0087) —
 * deliberately never to the `--w-status-*` family, so a coloured word can never read
 * as a verdict, and no longer to the categorical `--w-chart-*` data-viz palette either
 * (ADR 0035 §2's original choice — see ADR 0087 for why that palette was the wrong
 * source: it has no yellow, its hues are muted "chart-series" colour rather than bright
 * "marker-pen" colour, and its six-hue budget is already spent elsewhere).
 *
 * These live in core rather than in a pack because a Format decides what a PIECE is,
 * and it has no opinion about which colours a writer likes.
 *
 * HIGHLIGHT and COLOR share the SAME six named ids (Google Docs' pattern: one grid,
 * used two ways — a translucent wash for Highlight, full-strength ink for Text colour;
 * ADR 0087). Yellow is included on purpose — it is the corpus's most-confirmed missing
 * colour (Word's `WdColorIndex` highlighter starts with Yellow; its Standard Colors text
 * row includes it too) — and it is genuinely a fresh colour, not the studio's existing
 * amber: `--w-mark-yellow`/`--w-mark-yellow-ink` are their own tokens, tuned to a
 * visibly different hue from `--w-chart-4`'s comment/warn amber, never reused from it.
 */
export interface TextMarkSwatch {
  id: string
  label: string
}

/**
 * Red → Yellow → Green → Teal → Blue → Purple — the near-universal warm-to-cool
 * spectrum order every reference tool's swatch row uses (Word's own Standard Colors
 * row runs Dark Red…Purple the same way). Highlight and Text colour share this exact
 * list and order (ADR 0087, Fork 4: the Google Docs pattern over Word's two-distinct-
 * sets pattern, as the simpler and more familiar choice for a writing tool).
 */
const SHARED_SWATCHES: readonly TextMarkSwatch[] = [
  { id: 'red', label: 'Red' },
  { id: 'yellow', label: 'Yellow' },
  { id: 'green', label: 'Green' },
  { id: 'teal', label: 'Teal' },
  { id: 'blue', label: 'Blue' },
  { id: 'purple', label: 'Purple' },
]

export const HIGHLIGHT_SWATCHES: readonly TextMarkSwatch[] = SHARED_SWATCHES

export const COLOR_SWATCHES: readonly TextMarkSwatch[] = SHARED_SWATCHES

// Yellow is the archetypal highlighter colour and Word's own first/default swatch
// (`WdColorIndex`: Yellow is listed first). Text colour's default is unchanged — Red
// was already a familiar, valid choice (Word's Standard Colors row also opens on a red)
// and moving it was no part of what this fix needed to correct.
export const DEFAULT_HIGHLIGHT = 'yellow'
export const DEFAULT_TEXT_COLOR = 'red'

/** The swatches a kind offers, or `[]` for the three that carry no value. */
export function swatchesFor(kind: TextMarkKind): readonly TextMarkSwatch[] {
  if (kind === 'highlight') return HIGHLIGHT_SWATCHES
  if (kind === 'color') return COLOR_SWATCHES
  return []
}

/** The swatch a kind starts with when the writer just presses the button. */
export function defaultSwatchFor(kind: TextMarkKind): string | undefined {
  if (kind === 'highlight') return DEFAULT_HIGHLIGHT
  if (kind === 'color') return DEFAULT_TEXT_COLOR
  return undefined
}

const KIND_ORDER = new Map<TextMarkKind, number>(TEXT_MARK_KINDS.map((kind, i) => [kind, i]))

function isKind(value: unknown): value is TextMarkKind {
  return typeof value === 'string' && KIND_ORDER.has(value as TextMarkKind)
}

/**
 * The one definition of "a usable swatch for this kind": a value the pack actually
 * declares, or the kind's default, or `undefined` for the three kinds that carry none.
 * Anything else — an empty string, a stale id from an older pack, a number off disk —
 * comes back as the default rather than being passed on.
 *
 * Exported since F5. It was private and read only by `readTextMarks`, which meant the
 * rule guarded marks arriving from STORAGE while the surfaces that apply a mark had no
 * such guard — and `Edit ▸ Highlight` duly applied an empty value, which paints the
 * browser's default yellow (a colour ADR 0035 §2 excludes). One validator, both
 * directions: what is read back and what is applied now agree by construction.
 */
export function resolveSwatch(kind: TextMarkKind, value: unknown): string | undefined {
  const swatches = swatchesFor(kind)
  if (swatches.length === 0) return undefined
  const found = swatches.find((swatch) => swatch.id === value)
  return found ? found.id : defaultSwatchFor(kind)
}

/** Read a section's marks defensively: a missing, damaged or foreign value reads as none. */
export function readTextMarks(value: unknown, body: string): TextMark[] {
  if (!Array.isArray(value)) return []
  const marks: TextMark[] = []
  for (const entry of value) {
    if (typeof entry !== 'object' || entry === null) continue
    const raw = entry as Record<string, unknown>
    if (!isKind(raw.kind)) continue
    if (typeof raw.start !== 'number' || typeof raw.end !== 'number') continue
    if (!Number.isInteger(raw.start) || !Number.isInteger(raw.end)) continue
    const mark: TextMark = { kind: raw.kind, start: raw.start, end: raw.end }
    const swatch = resolveSwatch(raw.kind, raw.value)
    if (swatch !== undefined) mark.value = swatch
    marks.push(mark)
  }
  return normaliseTextMarks(marks, body)
}

/** A section's formatting marks, read the residue-free way every optional field is read. */
export function marksOf(section: { body: string; marks?: unknown }): TextMark[] {
  return readTextMarks(section.marks, section.body)
}

/**
 * Put a mark list into its one canonical shape: clamped inside the body, snapped to
 * whole graphemes, empty spans dropped, sorted, and touching or overlapping runs of the
 * same kind AND the same value merged into one.
 *
 * Canonical matters for more than tidiness: `canvasSignature` fingerprints the marks, so
 * two lists that mean the same thing have to serialize the same way or the canvas would
 * rebuild itself on top of the writer's cursor for no reason.
 */
export function normaliseTextMarks(marks: readonly TextMark[], body: string): TextMark[] {
  // No marks, nothing to snap or merge — and, deliberately, no grapheme pass at all.
  // Most sections in an ordinary manuscript carry no formatting, yet the canvas echo
  // guard fingerprints EVERY section on EVERY keystroke through this function; before
  // this return, that meant computing (and caching) a whole-body boundary table per
  // unmarked section version — the dominant fill traffic of the memory investigation
  // (ADR 0153, grounding spec §1.3(a); traced behavior-identical: with zero marks the
  // loops below never run and the function returned [] regardless of the boundaries).
  if (marks.length === 0) return []
  const limit = body.length
  const boundaries = graphemeBoundaries(body)
  const snapDown = (at: number): number =>
    nearestBoundaryAtOrBefore(boundaries, Math.max(0, Math.min(at, limit)))
  const snapUp = (at: number): number =>
    nearestBoundaryAtOrAfter(boundaries, Math.max(0, Math.min(at, limit)))

  const cleaned: TextMark[] = []
  for (const mark of marks) {
    const start = snapDown(Math.min(mark.start, mark.end))
    const end = snapUp(Math.max(mark.start, mark.end))
    if (end <= start) continue
    const next: TextMark = { kind: mark.kind, start, end }
    if (mark.value !== undefined) next.value = mark.value
    cleaned.push(next)
  }

  cleaned.sort((left, right) => {
    const byKind = (KIND_ORDER.get(left.kind) ?? 0) - (KIND_ORDER.get(right.kind) ?? 0)
    if (byKind !== 0) return byKind
    if (left.start !== right.start) return left.start - right.start
    if (left.end !== right.end) return left.end - right.end
    return (left.value ?? '').localeCompare(right.value ?? '')
  })

  const merged: TextMark[] = []
  for (const mark of cleaned) {
    const last = merged[merged.length - 1]
    if (last && last.kind === mark.kind && last.value === mark.value && mark.start <= last.end) {
      last.end = Math.max(last.end, mark.end)
      continue
    }
    merged.push({ ...mark })
  }
  return merged
}

/** Do two mark lists say the same thing? Both are normalised first. */
export function sameTextMarks(
  left: readonly TextMark[],
  right: readonly TextMark[],
  body: string,
): boolean {
  const a = normaliseTextMarks(left, body)
  const b = normaliseTextMarks(right, body)
  if (a.length !== b.length) return false
  return a.every((mark, i) => {
    const other = b[i]
    return (
      other !== undefined &&
      other.kind === mark.kind &&
      other.start === mark.start &&
      other.end === mark.end &&
      other.value === mark.value
    )
  })
}

/**
 * Apply one mark over a range, the way a toolbar button does: if every grapheme in the
 * range already carries this kind with this value, the button REMOVES it; otherwise it
 * covers the whole range. That is the familiar toggle in Word, Docs, Bear and Ulysses,
 * and it is why a partly-bold selection goes fully bold on the first press.
 */
export function toggleTextMark(
  marks: readonly TextMark[],
  body: string,
  kind: TextMarkKind,
  start: number,
  end: number,
  value?: string,
): TextMark[] {
  const current = normaliseTextMarks(marks, body)
  const span = normaliseTextMarks([{ kind, start, end, ...(value === undefined ? {} : { value }) }], body)[0]
  if (!span) return current
  const on = coversWholly(current, kind, span.start, span.end, value)
  const without = current.flatMap((mark) =>
    mark.kind === kind ? subtract(mark, span.start, span.end) : [mark],
  )
  return normaliseTextMarks(on ? without : [...without, span], body)
}

/** Is every character of `[start,end)` already covered by this kind (and value)? */
export function coversWholly(
  marks: readonly TextMark[],
  kind: TextMarkKind,
  start: number,
  end: number,
  value?: string,
): boolean {
  let at = start
  const relevant = marks
    .filter((mark) => mark.kind === kind && (value === undefined || mark.value === value))
    .sort((left, right) => left.start - right.start)
  for (const mark of relevant) {
    if (mark.start > at) return false
    at = Math.max(at, mark.end)
    if (at >= end) return true
  }
  return at >= end
}

/** One mark minus a range — nothing, one piece, or the two ends of a hole. */
function subtract(mark: TextMark, start: number, end: number): TextMark[] {
  if (end <= mark.start || start >= mark.end) return [mark]
  const out: TextMark[] = []
  if (mark.start < start) out.push({ ...mark, end: start })
  if (mark.end > end) out.push({ ...mark, start: end })
  return out
}

/** Which kinds (and their values) cover the WHOLE of a range — what the bar shows as on. */
export function activeMarksIn(
  marks: readonly TextMark[],
  start: number,
  end: number,
): { kind: TextMarkKind; value?: string }[] {
  if (end <= start) return []
  const out: { kind: TextMarkKind; value?: string }[] = []
  for (const kind of TEXT_MARK_KINDS) {
    const here = marks.filter((mark) => mark.kind === kind)
    if (here.length === 0) continue
    if (!coversWholly(here, kind, start, end)) continue
    const value = here.find((mark) => mark.start <= start && mark.end >= end)?.value ?? here[0]?.value
    out.push(value === undefined ? { kind } : { kind, value })
  }
  return out
}

/**
 * The marks that belong to `[start,end)` of a body, rebased to start at zero — what a
 * Cut takes with it when a section's text is sliced out.
 */
export function sliceTextMarks(
  marks: readonly TextMark[],
  start: number,
  end: number,
): TextMark[] {
  const out: TextMark[] = []
  for (const mark of marks) {
    const from = Math.max(mark.start, start)
    const to = Math.min(mark.end, end)
    if (to <= from) continue
    out.push({ ...mark, start: from - start, end: to - start })
  }
  return out
}

/** Shift every mark at or after `at` by `delta`, clipping anything that would go negative. */
export function shiftTextMarks(marks: readonly TextMark[], at: number, delta: number): TextMark[] {
  return marks.map((mark) => ({
    ...mark,
    start: mark.start >= at ? Math.max(at, mark.start + delta) : mark.start,
    end: mark.end > at ? Math.max(at, mark.end + delta) : mark.end,
  }))
}

/**
 * Remap marks onto a body that changed WITHOUT the writer's editor telling us where
 * (Find and Replace, a take swap, a back-catalogue import).
 *
 * The rule is deliberately conservative, and ADR 0035 §5 says why: the common prefix and
 * the common suffix of the two strings are the parts we KNOW did not move. A span inside
 * the head keeps its offsets; a span inside the tail shifts by the length delta; a span
 * that straddles the changed middle is clipped back to the untouched parts and dropped
 * if nothing survives. Where it cannot be sure it removes formatting rather than
 * spreading it over words the writer never formatted.
 */
export function remapTextMarks(
  marks: readonly TextMark[],
  before: string,
  after: string,
): TextMark[] {
  if (marks.length === 0) return []
  if (before === after) return normaliseTextMarks(marks, after)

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

  const out: TextMark[] = []
  for (const mark of marks) {
    // The part of the mark inside the untouched head.
    const headStart = Math.min(mark.start, head)
    const headEnd = Math.min(mark.end, head)
    if (headEnd > headStart) out.push({ ...mark, start: headStart, end: headEnd })
    // The part inside the untouched tail, moved by however much the middle grew or shrank.
    const tailStart = Math.max(mark.start, beforeTailStart)
    const tailEnd = Math.max(mark.end, beforeTailStart)
    if (tailEnd > tailStart) {
      out.push({ ...mark, start: tailStart + delta, end: tailEnd + delta })
    }
  }
  return normaliseTextMarks(out, after)
}

/* ---- rendering ------------------------------------------------------------- */

/** One piece of text and every mark covering the whole of it. */
export interface TextRun {
  text: string
  marks: readonly TextMark[]
}

/**
 * Cut a string into the fewest runs where each run's set of marks is constant — what
 * every renderer here walks: the canvas builder, the prompter lens and the HTML
 * serializers. Offsets are relative to `text` itself.
 */
export function textRuns(text: string, marks: readonly TextMark[]): TextRun[] {
  const active = normaliseTextMarks(marks, text)
  if (active.length === 0) return text.length > 0 ? [{ text, marks: [] }] : []
  const cuts = new Set<number>([0, text.length])
  for (const mark of active) {
    cuts.add(mark.start)
    cuts.add(mark.end)
  }
  const points = [...cuts].filter((at) => at >= 0 && at <= text.length).sort((a, b) => a - b)
  const runs: TextRun[] = []
  for (let i = 0; i < points.length - 1; i += 1) {
    const from = points[i] ?? 0
    const to = points[i + 1] ?? 0
    if (to <= from) continue
    runs.push({
      text: text.slice(from, to),
      marks: active.filter((mark) => mark.start <= from && mark.end >= to),
    })
  }
  return runs
}

/** The class the stylesheets key a mark off. One name, one place. */
export function markClassName(mark: TextMark): string {
  return mark.value ? `w-mark-${mark.kind}-${mark.value}` : `w-mark-${mark.kind}`
}

/**
 * Which three kinds get a semantic HTML element instead of a styled span, and which
 * element (ADR 0035 §6). ONE place for this decision: the HTML exporters
 * (`runsToHtml`) and the studio's own read-only `MarkedText` component both read it,
 * so bold reads as `<strong>` — not a `<span>` with a bold-looking class — everywhere
 * the writer's formatting is drawn, in the file a recipient opens and in the app.
 *
 * `emphasis` falls through to `null` on purpose, the same as `highlight`/`color`: no
 * HTML element means "vocal stress", so it draws as a plain `<span class="w-mark-
 * emphasis">` everywhere, styled by `marks.css`'s own rung-6 rule (ADR 0091).
 */
export function markSemanticTag(kind: TextMarkKind): 'strong' | 'em' | 'u' | 's' | null {
  if (kind === 'bold') return 'strong'
  if (kind === 'italic') return 'em'
  if (kind === 'underline') return 'u'
  // `<s>` — struck-but-present text, the sibling of `<u>`. Deliberately not `<del>`,
  // which means an edit-tracking DELETION; a strikethrough mark removes nothing (the
  // words stay counted and spoken), which is the whole difference from a Cut. ADR 0035.
  if (kind === 'strikethrough') return 's'
  return null
}
