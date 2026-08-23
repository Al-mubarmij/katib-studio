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

export function graphemeBoundaries(text: string): Set<number> {
  const boundaries = new Set<number>([0])
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  for (const item of segmenter.segment(text)) boundaries.add(item.index)
  boundaries.add(text.length)
  return boundaries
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
  const boundaries = [...graphemeBoundaries(text)].filter((boundary) => boundary <= at)
  const floor = Math.max(0, at - TEXT_RANGE_CONTEXT)
  const start = boundaries.find((boundary) => boundary >= floor) ?? at
  return text.slice(start, at)
}

function rangeSuffix(text: string, at: number): string {
  const ceiling = Math.min(text.length, at + TEXT_RANGE_CONTEXT)
  const boundaries = [...graphemeBoundaries(text)].filter(
    (boundary) => boundary >= at && boundary <= ceiling,
  )
  const end = boundaries.at(-1) ?? at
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
    end <= start || end > text.length || !boundaries.has(start) || !boundaries.has(end)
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
  const validAt = (start: number) => boundaries.has(start) && boundaries.has(start + anchor.quote.length)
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
    const valid = anchor.end <= ownerText.length && boundaries.has(anchor.start) && boundaries.has(anchor.end)
    if (!valid || ownerText.slice(anchor.start, anchor.end) !== anchor.quote) issues.push('range')
    if (valid && (anchor.prefix !== rangePrefix(ownerText, anchor.start) || anchor.suffix !== rangeSuffix(ownerText, anchor.end))) {
      issues.push('context')
    }
  }
  return [...new Set(issues)]
}
