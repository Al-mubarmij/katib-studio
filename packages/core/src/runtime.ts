/**
 * Katib core — the length / runtime engine (ported verbatim from the `tableread`
 * prototype's `model/runtime.ts`; it was already good and charter-safe).
 *
 * A piece has a runtime: words move through the reader at a pace the prose
 * controls. This is a deterministic PROXY, never a quality score (ADR 0004) —
 * dialogue and clipped lines read faster, dense description/interiority slower,
 * default 240 wpm.
 *
 * Two entry points on purpose:
 *  - `runtimeMinutesForBlocks` uses each block's stored `kind` (the data model).
 *  - `runtimeMinutesForText` re-infers kind per paragraph, so a live ticker stays
 *    accurate while the writer types into the editable page.
 * Both share one paragraph model, so a seeded block and a freshly typed one are
 * measured identically.
 */
import { type Block, type BlockKind, type LengthUnit } from './types'
import { chromeCount } from './numerals'

export const DEFAULT_WPM = 240

/**
 * Per-kind time multipliers. >1 is slower than the base tempo, <1 faster. These
 * are the honest "the label says proxy" knobs — chosen, not fitted.
 */
const KIND_FACTOR: Record<BlockKind, number> = {
  dialogue: 0.9, // quick to read; ear-paced
  action: 0.95, // clipped, forward
  description: 1.1, // denser to take in
  interiority: 1.15, // slowest; the reader dwells
}

const SHORT_PARAGRAPH_WORDS = 12
const SHORT_PARAGRAPH_FACTOR = 0.9 // short lines land fast (dialogue beats, one-line paras)

/**
 * Bounded, content-keyed cache for `countWords` (ADR 0131). `documentWordCount` sums this
 * over EVERY section on every keystroke elsewhere in the document, so an unedited
 * section's word count was being recomputed from scratch every time, not just the one
 * section that changed. Keyed by the exact string value — `===` on a string is already
 * value equality in JavaScript — so it is correct regardless of which layer rebuilt an
 * unchanged section's text. Bounded because the actively-edited section's body changes on
 * every keystroke and must not grow this without limit; see `graphemeBoundaries`'
 * matching cache in `textRange.ts` for the fuller rationale, shared here.
 *
 * The bound counts BYTES, not entries (ADR 0153): the value is one number, so the KEY
 * string dominates every entry — an entry-count bound left the ceiling proportional to
 * the actively-edited section's length, which is how the 2026-08-31 memory
 * investigation found ~25 KB retained per cached version of a 12k-character section.
 * Same oldest-first LRU as before; one large insert may evict several small entries.
 */
const WORD_COUNT_BUDGET_BYTES = 512 * 1024
const wordCountCache = new Map<string, number>()
let wordCountCacheBytes = 0

/** Key string (UTF-16, deliberately generous) + Map-entry/boxed-number overhead. */
const wordCountEntryBytes = (key: string) => key.length * 2 + 16

function computeWordCount(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

export function countWords(text: string): number {
  const cached = wordCountCache.get(text)
  if (cached !== undefined) {
    wordCountCache.delete(text)
    wordCountCache.set(text, cached)
    return cached
  }
  const words = computeWordCount(text)
  const bytes = wordCountEntryBytes(text)
  while (wordCountCache.size > 0 && wordCountCacheBytes + bytes > WORD_COUNT_BUDGET_BYTES) {
    const oldestKey = wordCountCache.keys().next().value
    if (oldestKey === undefined) break
    wordCountCache.delete(oldestKey)
    wordCountCacheBytes -= wordCountEntryBytes(oldestKey)
  }
  wordCountCache.set(text, words)
  wordCountCacheBytes += bytes
  return words
}

/**
 * Heuristic kind inference (regex, deterministic) — a stand-in for the real
 * build's POS pass. The same signal seeded onto Blocks, recomputed for live-typed
 * prose.
 */
export function inferBlockKind(text: string): BlockKind {
  const t = text.trim()
  // Quotation marks anywhere (straight or curly) read as dialogue.
  if (/["“”].*["“”]/.test(t) || /^["“”'‘]/.test(t)) return 'dialogue'
  if (/\b(felt|knew|thought|remembered|wondered|realized|realised|wanted|hoped)\b/i.test(t)) {
    return 'interiority'
  }
  return countWords(t) <= SHORT_PARAGRAPH_WORDS ? 'action' : 'description'
}

function minutesForParagraph(text: string, kind: BlockKind, wpm: number): number {
  const words = countWords(text)
  if (words === 0) return 0
  const shortFactor = words <= SHORT_PARAGRAPH_WORDS ? SHORT_PARAGRAPH_FACTOR : 1
  return (words / wpm) * KIND_FACTOR[kind] * shortFactor
}

export function runtimeMinutesForBlocks(blocks: Block[], wpm: number = DEFAULT_WPM): number {
  return blocks.reduce((sum, b) => sum + minutesForParagraph(b.text, b.kind, wpm), 0)
}

function computeRuntimeMinutesForText(text: string, wpm: number): number {
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .reduce((sum, p) => sum + minutesForParagraph(p, inferBlockKind(p), wpm), 0)
}

/**
 * Bounded, content-keyed cache for `runtimeMinutesForText` (ADR 0131), one bucket per wpm
 * actually asked for (a session queries only a handful of distinct tempos — the reading
 * and speaking clocks, occasionally a Format's own or a runtime target's — so the outer
 * map stays small; each bucket is independently bounded the same way `countWords`' cache
 * above is). `documentRuntimeMinutes` sums this over EVERY section on every keystroke
 * elsewhere in the document, so this closes the identical whole-document-recomputed-per-
 * keystroke gap `countWords`' cache closes, at the one extra dimension (wpm) this
 * function's result actually depends on.
 *
 * Each bucket is bounded in BYTES (ADR 0153), tracked per bucket exactly as the old
 * per-bucket entry count was — the key string dominates the entry, same reasoning as
 * `countWords`' cache above.
 */
const RUNTIME_MINUTES_BUDGET_BYTES_PER_WPM = 256 * 1024
const runtimeMinutesCache = new Map<number, { entries: Map<string, number>; bytes: number }>()

/** Key string (UTF-16, deliberately generous) + Map-entry/boxed-number overhead. */
const runtimeMinutesEntryBytes = (key: string) => key.length * 2 + 16

/** Split an editable buffer into paragraphs (blank-line separated), infer each
 *  kind, and sum — so a ticker reflects exactly what is on screen. */
export function runtimeMinutesForText(text: string, wpm: number = DEFAULT_WPM): number {
  let bucket = runtimeMinutesCache.get(wpm)
  if (!bucket) {
    bucket = { entries: new Map<string, number>(), bytes: 0 }
    runtimeMinutesCache.set(wpm, bucket)
  }
  const cached = bucket.entries.get(text)
  if (cached !== undefined) {
    bucket.entries.delete(text)
    bucket.entries.set(text, cached)
    return cached
  }
  const minutes = computeRuntimeMinutesForText(text, wpm)
  const bytes = runtimeMinutesEntryBytes(text)
  while (bucket.entries.size > 0 && bucket.bytes + bytes > RUNTIME_MINUTES_BUDGET_BYTES_PER_WPM) {
    const oldestKey = bucket.entries.keys().next().value
    if (oldestKey === undefined) break
    bucket.entries.delete(oldestKey)
    bucket.bytes -= runtimeMinutesEntryBytes(oldestKey)
  }
  bucket.entries.set(text, minutes)
  bucket.bytes += bytes
  return minutes
}

/** "59 min" under an hour; "4h 12m" at or above. */
export function formatMinutes(mins: number): string {
  const total = Math.max(0, Math.round(mins))
  if (total < 60) return `${total} min`
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${h}h ${m}m`
}

/**
 * The canonical readout — BOTH always: "14,200 words · 59 min". Word count is not
 * retired; runtime rides alongside.
 */
export function formatRuntime(words: number, minutes: number): string {
  return `${chromeCount(words)} words · ${formatMinutes(minutes)}`
}

/** "1:45" / "0:45" — mm:ss, for hard-capped short formats. */
export function formatSeconds(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds))
  const m = Math.floor(s / 60)
  const rem = s % 60
  return `${m}:${rem.toString().padStart(2, '0')}`
}

/**
 * FRONT TIME (ADR 0051) — where each item STARTS on a running clock, counted cumulatively
 * by summing the estimated durations of everything before it. Start of item N is the sum
 * of durations 1..N−1; the first is always 0. This is the one broadcast-rundown derivation
 * the studio already performed inside `derivedChapters` (ADR 0024), pulled out so a marked
 * Short's position and a YouTube chapter's start are the SAME arithmetic.
 *
 * Each start is FLOORED to a whole second while the running total stays exact, so the
 * stamps read as whole-second clock times without the rounding drifting as the sum grows —
 * exactly what `derivedChapters` did, and why this is a lift rather than a rewrite.
 */
export function frontTimes(
  sectionSeconds: readonly number[],
): { starts: number[]; totalSeconds: number } {
  const starts: number[] = []
  let running = 0
  for (const seconds of sectionSeconds) {
    starts.push(Math.floor(running))
    running += Math.max(0, seconds)
  }
  return { starts, totalSeconds: Math.floor(running) }
}

/**
 * AN INTERVAL ON THE FRONT-TIME CLOCK (ADR 0078) — OTIO `TimeRange`-shaped: a start plus a
 * duration, with the END DERIVED, never stored. `frontTimes` above is the studio's
 * `RationalTime`-equivalent (it emits POINTS — the cumulative starts); this is its missing
 * `TimeRange`-equivalent, the first-class interval that keeps a duration BESIDE each start
 * instead of discarding it and letting each consumer re-invent an end its own way.
 *
 * It invents NO new clock and NO second duration formula (ADR 0015 / ADR 0051): it only
 * holds numbers `frontTimes` / `runtimeMinutesForText` already produce. The half-open
 * containment below is the SAME `[start, start + duration)` test already written twice —
 * `sectionAtFrontTime` (`packaging.ts`) and the preview's `isActiveAt` — promoted onto the
 * type so a playhead reads any interval the one way the OTIO `end_time_exclusive` shape
 * intends. Points stay points: chapters, cuts, the position and the playhead are NOT
 * expressed in this type (ADR 0078 §4b).
 */
export interface TimeSpanSeconds {
  /** Whole/real seconds from the start of the running clock. */
  start: number
  /** How long the span runs, in seconds. The end is `start + duration`, derived. */
  duration: number
}

/** The derived exclusive end: `start + duration`. OTIO's `end_time_exclusive`, never stored. */
export function spanEndSeconds(span: TimeSpanSeconds): number {
  return span.start + span.duration
}

/**
 * Is `seconds` inside `[start, start + duration)` — the half-open containment a playhead
 * reads an interval by (the OTIO `end_time_exclusive` shape). This is the one test
 * `sectionAtFrontTime` and `isActiveAt` were each already spelling out; the type owns it now.
 */
export function spanContains(span: TimeSpanSeconds, seconds: number): boolean {
  return seconds >= span.start && seconds < span.start + span.duration
}

/**
 * The Format-driven ticker readout. The word count is always present; the SECOND
 * term is the Format's length unit — run-time at speaking tempo for video,
 * read-time for prose, a mm:ss clock for capped shorts. One Format record decides
 * which; adding a unit is a case here, not a rewrite.
 */
export function formatTickerReadout(
  words: number,
  minutes: number,
  unit: LengthUnit,
  /**
   * How many PARTS the document is in — its sections. Only the `posts` unit reads it,
   * because only a thread measures its length that way: one section is one post
   * (N9, ADR 0038). Absent for every other unit and for every caller written before it.
   */
  parts?: number,
  /**
   * The document's own CHARACTER count, in grapheme clusters. Only the `chars` unit
   * reads it, for the same reason `parts` above exists: a Format whose length is a
   * character count cannot have that count derived from words and minutes. Absent
   * falls through to words and minutes rather than guessing (ADR 0208).
   */
  characters?: number,
): string {
  // "1 words" was the readout for a one-word document until the Naming sheet made small
  // counts ordinary (ADR 0207): a name candidate really is one word, and the bar said so
  // ungrammatically. The plural rule is the one the `posts` and `lines` cases below
  // already use, applied to the count every unit prints.
  const w = `${chromeCount(words)} word${words === 1 ? '' : 's'}`
  switch (unit) {
    case 'sec':
      return `${w} · ${formatSeconds(minutes * 60)}`
    // The unit `LengthUnit` reserved and no Format ever spent, until the Thread Format
    // (ADR 0038). A thread's length is a COUNT, not a clock: neither minutes nor words
    // tells the writer the thing they need, which is how many posts this is. A caller
    // that cannot say falls through to words and minutes rather than guessing.
    case 'posts':
      return parts === undefined ? formatRuntime(words, minutes) : `${w} · ${parts} post${parts === 1 ? '' : 's'}`
    // The unit reserved since `LengthUnit` was written and never spent, until a Format
    // whose sections ARE a destination's capped slots (ADR 0208). A slot format's
    // length is neither a clock nor a word count: it is how many characters have been
    // written, because that is the number the destination itself is measuring.
    case 'chars':
      return characters === undefined
        ? formatRuntime(words, minutes)
        : `${w} · ${chromeCount(characters)} character${characters === 1 ? '' : 's'}`
    // The third reserved unit to be spent, and the Thread's case one medium over: the
    // Naming sheet (ADR 0207). A sheet of name and tagline candidates has no clock to
    // read — nobody performs a shortlist — and its length is how many candidates are on
    // the table, which is its section count. The same fallback rule as `posts` and
    // `chars`: a caller that cannot say the count says words and minutes rather than
    // guessing.
    case 'lines':
      return parts === undefined ? formatRuntime(words, minutes) : `${w} · ${parts} line${parts === 1 ? '' : 's'}`
    case 'read-min':
      return `${w} · ${formatMinutes(minutes)} read`
    case 'run-min':
      return `${w} · ${formatMinutes(minutes)} run`
    default:
      return formatRuntime(words, minutes)
  }
}

/**
 * THE LENGTH FIGURE, the format's own unit first (ADR 0250; the phone design's Part 2,
 * decision 3): "4 min run · 576 words" for a script, "0:45 · 112 words" for a Short, "6
 * posts · 300 words" for a thread. The head line of the Outline leads with it, on the desk
 * and on a phone, and so do the status bar, the Inspector and a phone's Word count (ADR 0247).
 * The terms are the ticker's own (`formatTickerReadout` above), only their order differs, so
 * the two can never disagree about a number. Where words ARE the unit, or the count the unit
 * needs was not given, the ticker's order stands.
 */
export function formatLengthFigure(
  words: number,
  minutes: number,
  unit: LengthUnit,
  parts?: number,
  characters?: number,
): string {
  const readout = formatTickerReadout(words, minutes, unit, parts, characters)
  const ownTerm =
    unit === 'run-min' ||
    unit === 'sec' ||
    unit === 'read-min' ||
    ((unit === 'posts' || unit === 'lines') && parts !== undefined) ||
    (unit === 'chars' && characters !== undefined)
  const at = readout.indexOf(' · ')
  return ownTerm && at >= 0 ? `${readout.slice(at + 3)} · ${readout.slice(0, at)}` : readout
}
