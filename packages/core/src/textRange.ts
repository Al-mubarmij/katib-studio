/** Owner-neutral durable text ranges. Offsets are UTF-16, matching DOM/ProseMirror. */
export const TEXT_RANGE_CONTEXT = 32

/**
 * CORE-014's "honest unresolved state" vocabulary (ADR 0079) — one shared word for a
 * fact that is genuinely not resolved, never quietly defaulted: disputed, ambiguous,
 * incomplete, detached, unavailable, withdrawn, unknown. A record kind that can be in
 * one of these states reuses one of these seven words rather than coining a synonym.
 *
 * The P4 grounding pass went looking for a collision to fix — three different-looking
 * words for what might have been one state — and, checking the actual code rather than
 * assuming, found the vocabulary was ALREADY right: `'detached'` here (comments, source
 * links, screen notes and shot rows all share it), and `'unknown'` on a back-catalogue
 * import's `sourceTrail` (`document.ts`), are the same two canonical words, used
 * consistently, not two accidental synonyms of each other. They are not the same FACT,
 * so they were never candidates to merge: `'detached'` means an anchor's exact place in
 * the text was lost; `'unknown'` means an import's provenance before a point was never
 * recorded. Two of this list's seven words are in use today; the other five have no
 * shipped state yet and are named here so a future one reaches for an existing word
 * before coining another.
 *
 * ONE STATE THIS LIST DELIBERATELY EXCLUDES: staleness ("Source changed — re-check",
 * LEX-035, ADR 0069) is NOT one of these seven, on purpose. It is a RESOLVED value that
 * may now be out of date — the translation exists and is anchored fine — not a fact
 * that was never resolved. Folding it into "detached" or "unknown" would blur a real
 * distinction rather than remove a duplicate, so it keeps its own wording.
 */
export const UNRESOLVED_STATES = [
  'disputed',
  'ambiguous',
  'incomplete',
  'detached',
  'unavailable',
  'withdrawn',
  'unknown',
] as const

export type UnresolvedState = (typeof UNRESOLVED_STATES)[number]

export type DurableTextRangeState = 'attached' | Extract<UnresolvedState, 'detached'>

export interface DurableTextRange {
  id: string
  start: number
  end: number
  quote: string
  prefix: string
  suffix: string
  state: DurableTextRangeState
}

export type DurableTextRangeIssue = 'id' | 'range' | 'quote' | 'context' | 'state'

/**
 * Bounded, content-keyed cache for `graphemeBoundaries` (ADR 0131; representation and
 * bound reworked by ADR 0153). Every writer-facing per-keystroke recomputation this
 * file is called from — `normaliseTextMarks` fingerprinting every section for the
 * canvas echo guard, a comment/link re-anchoring its quote, a breath mark validating
 * its position — asks for the SAME whole-body boundary table again and again for every
 * section the writer did NOT just touch, because a document-wide pass re-derives each
 * section from scratch rather than remembering that section's own unchanged text.
 *
 * Keyed by the exact string VALUE, not by object identity: `===` on a string is already a
 * value comparison in JavaScript, so two call sites that hand in separately-built but
 * byte-identical text (a ProseMirror snapshot rebuilds every section's body string on every
 * keystroke, not only the edited one) still hit the same cache entry — no object-identity
 * plumbing is needed for this to be correct. `Intl.Segmenter` grapheme boundaries are a
 * pure function of the text (the runtime's default locale does not change mid-session), so
 * a cached table is byte-identical to a freshly computed one, and a `Uint32Array` has no
 * mutating API a reader could reach for, so sharing one instance across callers is safe
 * STRUCTURALLY, not just by convention.
 *
 * Two decisions from the 2026-08-31 memory investigation (ADR 0153, grounding spec
 * `reference/memory-fix-grounding-2026-08-31.md` §1):
 *  · The value is a SORTED `Uint32Array`, not a `Set<number>` — the Set was measured at
 *    13.7 bytes per character retained (~46.7 MB for a filled cache at a 12k-character
 *    section); a raw 4-byte slot per boundary is ~3.4× smaller, and the nearest-boundary
 *    queries the callers actually make become O(log n) binary searches (the shipped
 *    precedent is mozilla/source-map's GREATEST_LOWER_BOUND/LEAST_UPPER_BOUND search).
 *  · The bound counts BYTES, not entries — an entry-count bound leaves the ceiling
 *    proportional to entry size, which is exactly how the actively-edited section (a
 *    permanent cache miss whose every version is a new key) filled ~100 MB. Eviction is
 *    oldest-first, which becomes LRU because a hit re-inserts its key at the newest
 *    position (`Map` preserves insertion order); one insert may evict SEVERAL small
 *    entries to fit a large one. A single entry larger than the whole budget is still
 *    admitted (the loop stops at an empty cache), matching the old bound's behavior of
 *    always caching at least the current text.
 */
const GRAPHEME_BOUNDARIES_BUDGET_BYTES = 4 * 1024 * 1024
const graphemeBoundariesCache = new Map<string, Uint32Array>()
let graphemeBoundariesCacheBytes = 0

/** Key string (UTF-16, deliberately generous for latin1) + 4 bytes per boundary + overhead. */
function graphemeBoundariesEntryBytes(key: string, boundaryCount: number): number {
  return key.length * 2 + boundaryCount * 4 + 64
}

function computeGraphemeBoundaries(text: string): Uint32Array {
  const boundaries: number[] = [0]
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  for (const item of segmenter.segment(text)) {
    if (item.index !== boundaries[boundaries.length - 1]) boundaries.push(item.index)
  }
  if (boundaries[boundaries.length - 1] !== text.length) boundaries.push(text.length)
  return Uint32Array.from(boundaries)
}

export function graphemeBoundaries(text: string): Uint32Array {
  const cached = graphemeBoundariesCache.get(text)
  if (cached) {
    graphemeBoundariesCache.delete(text)
    graphemeBoundariesCache.set(text, cached)
    return cached
  }
  const boundaries = computeGraphemeBoundaries(text)
  const bytes = graphemeBoundariesEntryBytes(text, boundaries.length)
  while (
    graphemeBoundariesCache.size > 0 &&
    graphemeBoundariesCacheBytes + bytes > GRAPHEME_BOUNDARIES_BUDGET_BYTES
  ) {
    const oldestKey = graphemeBoundariesCache.keys().next().value
    if (oldestKey === undefined) break
    const oldest = graphemeBoundariesCache.get(oldestKey)
    graphemeBoundariesCache.delete(oldestKey)
    if (oldest) graphemeBoundariesCacheBytes -= graphemeBoundariesEntryBytes(oldestKey, oldest.length)
  }
  graphemeBoundariesCache.set(text, boundaries)
  graphemeBoundariesCacheBytes += bytes
  return boundaries
}

/** Binary search: is `value` one of `boundaries` (sorted ascending)? O(log n). */
export function hasGraphemeBoundary(boundaries: Uint32Array, value: number): boolean {
  let lo = 0
  let hi = boundaries.length - 1
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1
    const v = boundaries[mid]
    if (v === value) return true
    if (v !== undefined && v < value) lo = mid + 1
    else hi = mid - 1
  }
  return false
}

/** The largest boundary <= `at`. `boundaries[0]` is always 0, so this is always
 *  defined for any `at >= 0` — every caller already clamps to that range. */
export function nearestBoundaryAtOrBefore(boundaries: Uint32Array, at: number): number {
  let lo = 0
  let hi = boundaries.length - 1
  let ans = boundaries[0] ?? 0
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1
    const value = boundaries[mid]
    if (value !== undefined && value <= at) { ans = value; lo = mid + 1 } else hi = mid - 1
  }
  return ans
}

/** The smallest boundary >= `at`. The last entry is always `text.length`, so this is
 *  always defined for any `at <= text.length` — every caller already clamps. */
export function nearestBoundaryAtOrAfter(boundaries: Uint32Array, at: number): number {
  let lo = 0
  let hi = boundaries.length - 1
  let ans = boundaries[boundaries.length - 1] ?? 0
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1
    const value = boundaries[mid]
    if (value !== undefined && value >= at) { ans = value; hi = mid - 1 } else lo = mid + 1
  }
  return ans
}

/**
 * How many characters a READER would count — user-perceived characters (grapheme
 * clusters), not UTF-16 code units.
 *
 * `text.length` is wrong for exactly the content this studio is built for: an emoji
 * counts as two, a flag as four, and an Arabic letter carrying a diacritic as two.
 * GOV.UK document this as a known defect in their own character-count component; it
 * is not one worth inheriting when half the writing here is Arabic.
 */
export function countGraphemes(text: string): number {
  if (text === '') return 0
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  let count = 0
  for (const _item of segmenter.segment(text)) count += 1
  return count
}

function graphemes(text: string): string[] {
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  return [...segmenter.segment(text)].map((item) => item.segment)
}

export function rangePrefix(text: string, at: number): string {
  const boundaries = graphemeBoundaries(text)
  const floor = Math.max(0, at - TEXT_RANGE_CONTEXT)
  const candidate = nearestBoundaryAtOrAfter(boundaries, floor)
  const start = candidate <= at ? candidate : at
  return text.slice(start, at)
}

export function rangeSuffix(text: string, at: number): string {
  const boundaries = graphemeBoundaries(text)
  const ceiling = Math.min(text.length, at + TEXT_RANGE_CONTEXT)
  const candidate = nearestBoundaryAtOrBefore(boundaries, ceiling)
  const end = candidate >= at ? candidate : at
  return text.slice(at, end)
}

/** Capture a non-empty grapheme-safe range, or null when the proposed selection is invalid. */
export function captureDurableTextRange(
  text: string,
  start: number,
  end: number,
  id: string,
): DurableTextRange | null {
  const boundaries = graphemeBoundaries(text)
  if (
    !id.trim() || !Number.isInteger(start) || !Number.isInteger(end) || start < 0 ||
    end <= start || end > text.length ||
    !hasGraphemeBoundary(boundaries, start) || !hasGraphemeBoundary(boundaries, end)
  ) return null
  return {
    id,
    start,
    end,
    quote: text.slice(start, end),
    prefix: rangePrefix(text, start),
    suffix: rangeSuffix(text, end),
    state: 'attached',
  }
}

function occurrences(text: string, quote: string): number[] {
  const found: number[] = []
  let from = 0
  while (quote && from <= text.length - quote.length) {
    const at = text.indexOf(quote, from)
    if (at < 0) break
    found.push(at)
    from = at + 1
  }
  return found
}

/** Re-anchor only when one quote occurrence has unique, positive contextual support. */
export function reanchorDurableTextRange(
  anchor: DurableTextRange,
  nextText: string,
): DurableTextRange {
  const boundaries = graphemeBoundaries(nextText)
  const validAt = (start: number) =>
    hasGraphemeBoundary(boundaries, start) &&
    hasGraphemeBoundary(boundaries, start + anchor.quote.length)
  const scored = occurrences(nextText, anchor.quote).filter(validAt).map((start) => {
    const end = start + anchor.quote.length
    const prefix = graphemes(rangePrefix(nextText, start))
    const suffix = graphemes(rangeSuffix(nextText, end))
    const expectedPrefix = graphemes(anchor.prefix)
    const expectedSuffix = graphemes(anchor.suffix)
    let score = 0
    for (let i = 1; i <= Math.min(prefix.length, expectedPrefix.length); i += 1) {
      if (prefix.at(-i) !== expectedPrefix.at(-i)) break
      score += 1
    }
    for (let i = 0; i < Math.min(suffix.length, expectedSuffix.length); i += 1) {
      if (suffix[i] !== expectedSuffix[i]) break
      score += 1
    }
    return { start, score }
  }).sort((a, b) => b.score - a.score || a.start - b.start)
  const winner = scored[0]
  if (!winner || winner.score === 0 || (scored[1] && scored[1].score === winner.score)) {
    return { ...anchor, state: 'detached' }
  }
  const start = winner.start
  const end = start + anchor.quote.length
  return {
    ...anchor,
    start,
    end,
    prefix: rangePrefix(nextText, start),
    suffix: rangeSuffix(nextText, end),
    state: 'attached',
  }
}

/**
 * The one edit between two bodies, read as their longest common prefix plus their longest
 * common suffix, capped so the two never overlap. `from` is where the edit starts in both
 * bodies; `toOld` and `toNew` are where it ends in each. A pure insertion has
 * `toOld === from`. Every edit-aware step below reads the edit this one way; a body that
 * changed in several places reads as one region spanning them all (the named limit of
 * ADR 0139's addendum).
 */
export function oneEdit(previousText: string, nextText: string): { from: number; toOld: number; toNew: number } {
  const shorter = Math.min(previousText.length, nextText.length)
  let p = 0
  while (p < shorter && previousText[p] === nextText[p]) p += 1
  let s = 0
  while (
    s < shorter - p &&
    previousText[previousText.length - 1 - s] === nextText[nextText.length - 1 - s]
  ) s += 1
  return { from: p, toOld: previousText.length - s, toNew: nextText.length - s }
}

/** The first and the last place a pure insertion could have gone in, or a pure deletion have begun. */
export function placesOfEdit(previousText: string, nextText: string): [first: number, last: number] {
  const shorter = Math.min(previousText.length, nextText.length)
  let s = 0
  while (s < shorter && previousText[previousText.length - 1 - s] === nextText[nextText.length - 1 - s]) s += 1
  return [shorter - s, oneEdit(previousText, nextText).from]
}

/**
 * Every place one pure insertion could have gone, as `[leftmost, rightmost]`. A string diff
 * cannot see the caret: typing "t" into "sat" gives the same new text whether it went before
 * or after the old last "t", and Enter at the start of a paragraph gives the same new text as
 * Enter at the end of the one before. The rightmost reading is `oneEdit`'s `from`; the
 * leftmost is the old body less its longest common suffix with the new one. Null when the
 * edit is not one pure insertion.
 */
function insertionReadings(
  previousText: string,
  nextText: string,
): { leftmost: number; rightmost: number } | null {
  if (nextText.length <= previousText.length) return null
  const { from, toOld } = oneEdit(previousText, nextText)
  if (toOld !== from) return null
  const [leftmost, rightmost] = placesOfEdit(previousText, nextText)
  return { leftmost, rightmost }
}

/**
 * Which edge of `anchor` one pure insertion can be read as landing exactly at: `'end'`
 * first, since writing on after the words is the common case, then `'start'`; null for
 * neither. Where the insertion could be read as inside OR at an edge, the edge wins
 * (ADR 0245 §2).
 */
function edgeOfInsertion(
  anchor: DurableTextRange,
  previousText: string,
  nextText: string,
): 'start' | 'end' | null {
  const readings = insertionReadings(previousText, nextText)
  if (!readings) return null
  const readableAt = (offset: number) => readings.leftmost <= offset && offset <= readings.rightmost
  if (readableAt(anchor.end)) return 'end'
  if (readableAt(anchor.start)) return 'start'
  return null
}

/** An attached anchor whose stored offsets still hold its quote in the old body. Any other
 *  anchor (detached, or stale) gets the ordinary re-match and no edit-aware step. */
function holdsInOldBody(anchor: DurableTextRange, previousText: string): boolean {
  return (
    anchor.state === 'attached' &&
    anchor.start >= 0 &&
    anchor.end <= previousText.length &&
    previousText.slice(anchor.start, anchor.end) === anchor.quote
  )
}

/**
 * A RECORD ABOUT WORDS NEVER TAKES TEXT TYPED AT ITS EDGE (ADR 0245 §2).
 *
 * A comment, a source-passage link, on-screen text, a quote card, a shot passage, a "keep
 * as-is" passage and a pronunciation first mention are records about particular words.
 * The engines' own primitives for such a record keep text inserted at either edge outside
 * it: ProseMirror's inline decorations, CKEditor's markers and Lexical's MarkNode
 * (`reference/annotation-edges-2026-09-25.md` §1). Formatting is the other family and keeps
 * the engine's inclusive rule (ADR 0035, ADR 0245 §1); it never reaches this file.
 *
 * The rule: when the edit is one pure insertion that can be read as landing exactly at the
 * anchor's start or end, the anchor keeps its own words, shifted when the insertion went in
 * before them, with its context recaptured from the new body. That covers a letter, a
 * sentence, Enter (the body's `"\n\n"`) and a paste, at either edge, and Enter at the start
 * of the paragraph after the anchor, which repeats the break that follows it.
 *
 * The anchor is MAPPED here, not handed to the ordinary re-match. That re-match scores the
 * context on both sides, a letter typed at an edge breaks one side, and an anchor with no
 * context on the other side (the first or last words of a section) would then detach on
 * every keystroke.
 *
 * Anything else returns the SAME anchor, and so does an insertion at the end that leaves the
 * end inside a letter: a combining mark (an Arabic vowel sign, an accent) extends the last
 * letter, and `growOrRemapDurableTextRangeInterior` takes it in.
 *
 * Kept apart from `reanchorDurableTextRange`, which stays a pure `(anchor, nextText)`
 * function: most of its callers have no old body to read an edit from. Only
 * `updateSection`'s reanchor step has both.
 */
export function keepDurableTextRangeOutsideItsEdges(
  anchor: DurableTextRange,
  previousText: string,
  nextText: string,
): DurableTextRange {
  if (!holdsInOldBody(anchor, previousText)) return anchor
  const edge = edgeOfInsertion(anchor, previousText, nextText)
  if (!edge) return anchor
  const shift = edge === 'start' ? nextText.length - previousText.length : 0
  // Recaptured so quote, prefix and suffix stay one coherent fact; `captureDurableTextRange`
  // also refuses bounds that fall inside a letter of the new body.
  const kept = captureDurableTextRange(nextText, anchor.start + shift, anchor.end + shift, anchor.id)
  return kept ? { ...anchor, ...kept } : anchor
}

/**
 * An edit made strictly INSIDE an attached range remaps the range instead of detaching
 * it (ADR 0139 addendum, owner register row 29: "when you modify it it becomes normal
 * again"). This is the Word/Google Docs standard the corpus records
 * (`research/annotated-text-interaction.md`, 2026-08-27 G22): typing inside a commented
 * run extends the highlight and keeps the comment attached; only destroying the whole
 * anchored text detaches it.
 *
 * The rule: read the ONE edit region between the two bodies (`oneEdit`). When that region
 * sits inside the anchor (`from >= start` and the region's old end `<= end`), the range's
 * end shifts by the edit's length delta and quote/prefix/suffix recapture as one coherent
 * fact, grapheme-verified. "Genuinely destroyed" is the precise opposite: the edit region
 * entirely CONTAINS the anchor, meaning no character of the quoted run survives in the
 * diff's unchanged prefix or suffix, and the function steps aside so the ordinary
 * exact-match path detaches. Anything else returns the SAME anchor.
 *
 * An insertion at either edge is NOT inside (ADR 0245 §2): one that can be read as landing
 * exactly at `start` or at `end` returns the same anchor, and
 * `keepDurableTextRangeOutsideItsEdges` keeps it outside. The one exception is a combining
 * mark typed at the end, which extends the anchor's last letter and so joins it: the new end
 * is the letter's own end in the new body, and anything typed after the mark stays out. The
 * studio stores a range only on letter boundaries, so leaving the mark outside would split
 * the letter and detach the record (`textRange.test.ts`, the combining-mark case).
 *
 * Named limits, recorded rather than hidden (G22, ADR 0245):
 *  · A replacement SPANNING a boundary — crossing `start` or `end` without fully
 *    containing the range — is not specially handled: the anchor falls through to the
 *    ordinary exact match (which almost always detaches). No source settles it.
 *  · MULTI-EDIT diffs (a Replace-All touching several disjoint spots in one call) are
 *    out of scope: prefix/suffix can only represent one contiguous edit region.
 *  · A string diff cannot see the caret: a letter typed just inside an edge that repeats
 *    the letter at that edge ("sa|t" plus "t") reads as typed at the edge, and stays out.
 */
export function growOrRemapDurableTextRangeInterior(
  anchor: DurableTextRange,
  previousText: string,
  nextText: string,
): DurableTextRange {
  if (previousText === nextText) return anchor
  if (!holdsInOldBody(anchor, previousText)) return anchor
  const { start, end } = anchor
  let { from, toOld } = oneEdit(previousText, nextText)
  // A word deleted with the space beside it reads the same whichever of the two spaces went.
  // `oneEdit` gives the rightmost reading; the one inside the anchor is the one meant, as at
  // its last word, or the space after the anchor would count as cut through its edge.
  while (toOld > end && from > start && nextText.length < previousText.length && from + previousText.length - nextText.length === toOld && previousText[from - 1] === previousText[toOld - 1]) {
    from -= 1
    toOld -= 1
  }
  // Destroyed: the edit region contains the whole quoted run — step aside; the
  // ordinary exact match will not find the old quote and detaches, exactly as today.
  if (from <= start && toOld >= end) return anchor
  // Boundary-spanning: crosses start or end without containing the range — named
  // limit, not specially handled; the ordinary path decides.
  if (from < start || toOld > end) return anchor
  if (edgeOfInsertion(anchor, previousText, nextText)) {
    // An insertion at an edge stays outside (ADR 0245 §2), unless it is a combining mark
    // typed at the end: the end then falls inside a letter of the new body, and the
    // anchor takes the rest of that letter and nothing after it.
    const boundaries = graphemeBoundaries(nextText)
    if (from !== end || hasGraphemeBoundary(boundaries, end)) return anchor
    const joined = captureDurableTextRange(nextText, start, nearestBoundaryAtOrAfter(boundaries, end), anchor.id)
    return joined ? { ...anchor, ...joined } : anchor
  }
  const delta = nextText.length - previousText.length
  // Recapture at the remapped bounds so quote/prefix/suffix stay coherent as one fact —
  // `captureDurableTextRange` also re-verifies both bounds sit on grapheme boundaries
  // in the NEW text, refusing the remap rather than storing a split-grapheme range.
  const remapped = captureDurableTextRange(nextText, start, end + delta, anchor.id)
  return remapped ? { ...anchor, ...remapped } : anchor
}

/**
 * An edit wholly before or wholly after the anchor leaves its words where they were, moved by
 * the length of what changed before them. Anything else returns the SAME anchor.
 */
function moveDurableTextRangeBesideAnEdit(anchor: DurableTextRange, previousText: string, nextText: string): DurableTextRange {
  const { from, toOld } = oneEdit(previousText, nextText)
  const shift = from >= anchor.end ? 0 : toOld <= anchor.start ? nextText.length - previousText.length : null
  if (shift === null) return anchor
  const moved = captureDurableTextRange(nextText, anchor.start + shift, anchor.end + shift, anchor.id)
  return moved ? { ...anchor, ...moved } : anchor
}

/**
 * A quote's first or last word taken out and typed again: the word typed in its place is the
 * quote's, where a word typed beside a whole quote is not (ADR 0245 §2). The space the old word
 * left at the quote's edge is what tells the two apart, since a source's words are kept without
 * the space around them.
 */
function takeARetypedEdge(anchor: DurableTextRange, previousText: string, nextText: string): DurableTextRange {
  const edge = edgeOfInsertion(anchor, previousText, nextText)
  if (!edge || !(edge === 'end' ? /\s$/ : /^\s/).test(anchor.quote)) return anchor
  const at = edge === 'end' ? anchor.end : anchor.start
  const grown = nextText.length - previousText.length
  const typed = (edge === 'end' ? /^\S*/ : /\S*$/).exec(nextText.slice(at, at + grown))?.[0].length ?? 0
  const joined =
    edge === 'end'
      ? captureDurableTextRange(nextText, anchor.start, at + typed, anchor.id)
      : captureDurableTextRange(nextText, at + grown - typed, anchor.end + grown, anchor.id)
  return joined ? { ...anchor, ...joined } : anchor
}

/**
 * An edit through one edge of an exact quote takes the words it cut and leaves the rest, which
 * keep the quote's place: the check then says it no longer matches its source (ADR 0257 VD-5).
 * A record that let go here could never be told that its words had changed.
 */
function keepWhatACutLeft(anchor: DurableTextRange, previousText: string, nextText: string, otherwise: DurableTextRange): DurableTextRange {
  const { from, toOld, toNew } = oneEdit(previousText, nextText)
  const head = from > anchor.start && from < anchor.end
  if (!head && !(toOld > anchor.start && toOld < anchor.end)) return otherwise
  const start = head ? anchor.start : toNew
  const kept = nextText.slice(start, head ? from : anchor.end + nextText.length - previousText.length)
  // The space beside the words that went is not one of the quote's.
  const at = start + (head ? 0 : kept.length - kept.trimStart().length)
  const left = captureDurableTextRange(nextText, at, at + (head ? kept.trimEnd() : kept.trimStart()).length, anchor.id)
  // Less than half of it is no longer that quote: a section written anew can share a letter with it.
  return left && left.quote.length * 2 >= anchor.quote.length ? { ...anchor, ...left } : otherwise
}

/**
 * The reanchor step for the ONE call site that holds both the old and the new body
 * (`updateSection`): keep an insertion at either edge outside (ADR 0245 §2), then remap an
 * edit made inside (ADR 0139 addendum, G22), then move the anchor past an edit beside it, and
 * only then the ordinary quote re-match.
 *
 * THE FIRST THREE ARE POSITIONS AND NOT SEARCHES. The old body, the new body and the anchor's
 * place in the old one say where its words are now, so there is nothing to look for. They used
 * to be looked for all the same, by the words around them, and an anchor with no words around it
 * let go: one letter changed in a quote, or in a comment, that was the whole of its section
 * detached it (ADR 0257 VD-5, `textRange.test.ts`). The search is for what a position cannot
 * say: an edit through the anchor's own words, several places changed at once, or an anchor that
 * does not hold in the old body.
 *
 * `cut: 'keep'` is an exact quote's: see `takeARetypedEdge` and `keepWhatACutLeft`.
 *
 * `inside: 'exact'` is the pronunciation first mention's narrower rule (ADR 0073): it marks
 * one word, so an edit inside that word detaches it rather than remapping, while an
 * insertion at its edge stays outside like every other record's.
 */
export function reanchorDurableTextRangeAfterEdit(
  anchor: DurableTextRange,
  previousText: string | undefined,
  nextText: string,
  { inside = 'follow', cut = 'detach' }: { inside?: 'follow' | 'exact'; cut?: 'detach' | 'keep' } = {},
): DurableTextRange {
  if (previousText !== undefined && holdsInOldBody(anchor, previousText)) {
    for (const step of [
      ...(cut === 'keep' ? [takeARetypedEdge] : []),
      keepDurableTextRangeOutsideItsEdges,
      ...(inside === 'follow' ? [growOrRemapDurableTextRangeInterior] : []),
      moveDurableTextRangeBesideAnEdit,
    ]) {
      const placed = step(anchor, previousText, nextText)
      if (placed !== anchor) return placed
    }
    const found = reanchorDurableTextRange(anchor, nextText)
    return found.state === 'detached' && cut === 'keep' ? keepWhatACutLeft(anchor, previousText, nextText, found) : found
  }
  return reanchorDurableTextRange(anchor, nextText)
}

export const detachDurableTextRange = (anchor: DurableTextRange): DurableTextRange =>
  anchor.state === 'detached' ? anchor : { ...anchor, state: 'detached' }

/** Manual re-pin keeps the durable identity while replacing quote and context. */
export function reattachDurableTextRange(
  anchor: DurableTextRange,
  text: string,
  start: number,
  end: number,
): DurableTextRange | null {
  return captureDurableTextRange(text, start, end, anchor.id)
}

export function durableTextRangeIntegrity(
  anchor: DurableTextRange,
  ownerText?: string,
): DurableTextRangeIssue[] {
  const issues: DurableTextRangeIssue[] = []
  if (!anchor?.id?.trim()) issues.push('id')
  if (anchor?.state !== 'attached' && anchor?.state !== 'detached') issues.push('state')
  if (typeof anchor?.quote !== 'string' || anchor.quote.length === 0) issues.push('quote')
  if (
    !Number.isInteger(anchor?.start) || !Number.isInteger(anchor?.end) || anchor.start < 0 ||
    anchor.end <= anchor.start || anchor.end - anchor.start !== anchor.quote.length
  ) issues.push('range')
  if (
    typeof anchor?.prefix !== 'string' || typeof anchor?.suffix !== 'string' ||
    anchor.prefix.length > TEXT_RANGE_CONTEXT || anchor.suffix.length > TEXT_RANGE_CONTEXT
  ) issues.push('context')
  if (ownerText !== undefined && anchor.state === 'attached') {
    const boundaries = graphemeBoundaries(ownerText)
    const valid =
      anchor.end <= ownerText.length &&
      hasGraphemeBoundary(boundaries, anchor.start) &&
      hasGraphemeBoundary(boundaries, anchor.end)
    if (!valid || ownerText.slice(anchor.start, anchor.end) !== anchor.quote) issues.push('range')
    if (valid && (anchor.prefix !== rangePrefix(ownerText, anchor.start) || anchor.suffix !== rangeSuffix(ownerText, anchor.end))) {
      issues.push('context')
    }
  }
  return [...new Set(issues)]
}
