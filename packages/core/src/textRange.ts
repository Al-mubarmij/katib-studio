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

function rangePrefix(text: string, at: number): string {
  const boundaries = graphemeBoundaries(text)
  const floor = Math.max(0, at - TEXT_RANGE_CONTEXT)
  const candidate = nearestBoundaryAtOrAfter(boundaries, floor)
  const start = candidate <= at ? candidate : at
  return text.slice(start, at)
}

function rangeSuffix(text: string, at: number): string {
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
 * Text typed at the very END of an attached range JOINS the range (ADR 0139) — the
 * behaviour ProseMirror's own `MarkSpec.inclusive: true` gives a real mark, built here
 * for the studio's quote-re-matched anchors, which are not marks and so cannot take the
 * setting (`research/annotated-text-interaction.md`, 2026-08-27 G9).
 *
 * The rule, exactly as the grounding specs it: when the whole edit READS as one pure
 * insertion starting at the anchor's old `end` — everything before that offset
 * unchanged, and everything after it unchanged once the inserted length is accounted
 * for — the anchor's `quote` and `end` are extended over the inserted run. Anything
 * else (a deletion, a replacement, an insertion anywhere else, a detached anchor)
 * returns the SAME anchor object, so callers can tell nothing grew.
 *
 * Two stated limits, recorded rather than hidden:
 *  · The START boundary deliberately does not grow. No engine checked gives a mark
 *    backward growth (`inclusive`, RichEdit's `Gravity` and CKEditor's two-step caret
 *    are all end-of-run mechanisms), so text typed just before `start` stays outside.
 *  · A string diff cannot see the caret. An inserted run whose characters repeat what
 *    already follows the range ("sat" + "t", a space typed before an existing space)
 *    is readable as typing at the edge OR just past it; this function takes the edge
 *    reading, which is what `inclusive: true` does when the caret sat at the boundary.
 *
 * This is deliberately NOT folded into `reanchorDurableTextRange`: that stays a pure
 * `(anchor, nextText)` function because most of its callers have no old body to diff
 * against. Growth lives only where both bodies exist (`updateSection`'s reanchor step).
 */
export function growDurableTextRangeAtEnd(
  anchor: DurableTextRange,
  previousText: string,
  nextText: string,
): DurableTextRange {
  if (anchor.state !== 'attached') return anchor
  const inserted = nextText.length - previousText.length
  if (inserted <= 0) return anchor
  const { start, end } = anchor
  if (start < 0 || end > previousText.length) return anchor
  // The stored offsets must still be TRUE of the old body — a stale anchor (one whose
  // quote no longer sits at its offsets) gets the ordinary re-match, never a grow.
  if (previousText.slice(start, end) !== anchor.quote) return anchor
  if (previousText.slice(0, end) !== nextText.slice(0, end)) return anchor
  if (previousText.slice(end) !== nextText.slice(end + inserted)) return anchor
  // Recapture at the grown bounds so quote/prefix/suffix stay coherent as one fact —
  // `captureDurableTextRange` also re-verifies both bounds sit on grapheme boundaries
  // in the NEW text (an inserted combining mark can move the boundary), refusing the
  // grow rather than storing a split-grapheme range.
  const grown = captureDurableTextRange(nextText, start, end + inserted, anchor.id)
  return grown ? { ...anchor, ...grown } : anchor
}

/**
 * An edit made strictly INSIDE an attached range remaps the range instead of detaching
 * it (ADR 0139 addendum, owner register row 29: "when you modify it it becomes normal
 * again"). This is the Word/Google Docs standard the corpus records
 * (`research/annotated-text-interaction.md`, 2026-08-27 G22): typing inside a commented
 * run extends the highlight and keeps the comment attached; only destroying the whole
 * anchored text detaches it.
 *
 * The rule: find the ONE edit region between the two bodies as longest common prefix
 * (`p`) plus longest common suffix (`s`, capped so the windows never overlap). When
 * that region sits inside the anchor — `p >= start` and the region's old end `<= end`
 * — the range's end shifts by the edit's length delta and quote/prefix/suffix
 * recapture as one coherent fact, grapheme-verified. "Genuinely destroyed" is the
 * precise opposite: the edit region entirely CONTAINS the anchor (`p <= start` and the
 * region's old end `>= end`), meaning no character of the quoted run survives in the
 * diff's unchanged prefix or suffix — the function steps aside and the ordinary
 * exact-match path detaches, exactly as today. Anything else returns the SAME anchor.
 *
 * Named honest limits, recorded rather than hidden (G22):
 *  · A replacement SPANNING a boundary — crossing `start` or `end` without fully
 *    containing the range — is not specially handled: the anchor falls through to the
 *    ordinary exact match (which almost always detaches). This mirrors ADR 0139's own
 *    START-edge precedent: no engine checked handles a boundary-crossing edit either.
 *  · MULTI-EDIT diffs (a Replace-All touching several disjoint spots in one call) are
 *    out of scope: prefix/suffix can only represent one contiguous edit region — the
 *    same single-edit assumption `growDurableTextRangeAtEnd` already carries.
 *  · A string diff cannot see the caret: an insertion whose characters repeat the
 *    text around a boundary can read as inside or outside; the computed region is the
 *    reading taken. A pure insertion landing exactly AT `start` stays outside — the
 *    START boundary deliberately does not grow (ADR 0139).
 */
export function growOrRemapDurableTextRangeInterior(
  anchor: DurableTextRange,
  previousText: string,
  nextText: string,
): DurableTextRange {
  if (anchor.state !== 'attached') return anchor
  if (previousText === nextText) return anchor
  const { start, end } = anchor
  if (start < 0 || end > previousText.length) return anchor
  // The stored offsets must still be TRUE of the old body — a stale anchor (one whose
  // quote no longer sits at its offsets) gets the ordinary re-match, never a remap.
  if (previousText.slice(start, end) !== anchor.quote) return anchor
  const shorter = Math.min(previousText.length, nextText.length)
  let p = 0
  while (p < shorter && previousText[p] === nextText[p]) p += 1
  let s = 0
  while (
    s < shorter - p &&
    previousText[previousText.length - 1 - s] === nextText[nextText.length - 1 - s]
  ) s += 1
  const editEndOld = previousText.length - s
  // Destroyed: the edit region contains the whole quoted run — step aside; the
  // ordinary exact match will not find the old quote and detaches, exactly as today.
  if (p <= start && editEndOld >= end) return anchor
  // Boundary-spanning: crosses start or end without containing the range — named
  // limit, not specially handled; the ordinary path decides.
  if (p < start || editEndOld > end) return anchor
  // A pure insertion exactly AT the start boundary stays outside (ADR 0139: the START
  // edge does not grow); the ordinary re-match shifts the range, attached, as today.
  if (p === editEndOld && p === start) return anchor
  const delta = nextText.length - previousText.length
  // Recapture at the remapped bounds so quote/prefix/suffix stay coherent as one fact —
  // `captureDurableTextRange` also re-verifies both bounds sit on grapheme boundaries
  // in the NEW text, refusing the remap rather than storing a split-grapheme range.
  const remapped = captureDurableTextRange(nextText, start, end + delta, anchor.id)
  return remapped ? { ...anchor, ...remapped } : anchor
}

/**
 * The reanchor step for the ONE call site that holds both the old and the new body
 * (`updateSection`): try end-boundary growth first (ADR 0139), then the interior remap
 * (ADR 0139 addendum, G22), then let the ordinary quote re-match verify uniqueness
 * exactly as it always has — the same try-in-order shape, extended by one step. Each
 * adjusted anchor is re-verified through `reanchorDurableTextRange` before it wins; if
 * the adjusted quote cannot re-attach (a pathological ambiguity the new quote itself
 * creates), the unadjusted anchor takes the ordinary path instead — an adjustment may
 * never detach an anchor that would have survived without it.
 */
export function reanchorDurableTextRangeAfterEdit(
  anchor: DurableTextRange,
  previousText: string | undefined,
  nextText: string,
): DurableTextRange {
  if (previousText !== undefined) {
    for (const attempt of [growDurableTextRangeAtEnd, growOrRemapDurableTextRangeInterior]) {
      const adjusted = attempt(anchor, previousText, nextText)
      if (adjusted !== anchor) {
        const reanchored = reanchorDurableTextRange(adjusted, nextText)
        if (reanchored.state === 'attached') return reanchored
      }
    }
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
