import { describe, expect, it } from 'vitest'
import {
  captureDurableTextRange,
  detachDurableTextRange,
  durableTextRangeIntegrity,
  graphemeBoundaries,
  hasGraphemeBoundary,
  nearestBoundaryAtOrAfter,
  nearestBoundaryAtOrBefore,
  growOrRemapDurableTextRangeInterior,
  keepDurableTextRangeOutsideItsEdges,
  reanchorDurableTextRange,
  reanchorDurableTextRangeAfterEdit,
  reattachDurableTextRange,
  UNRESOLVED_STATES,
  type DurableTextRange,
} from './textRange'

describe('durable text range substrate', () => {
  it('captures UTF-16 ranges only at grapheme boundaries', () => {
    expect(captureDurableTextRange('a👩🏽‍💻b', 1, 8, 'a')).toMatchObject({ quote: '👩🏽‍💻', state: 'attached' })
    expect(captureDurableTextRange('a👩🏽‍💻b', 1, 2, 'a')).toBeNull()
    expect(captureDurableTextRange('e\u0301lan', 0, 1, 'a')).toBeNull()
  })

  it('reanchors only a uniquely context-supported occurrence', () => {
    const anchor = captureDurableTextRange('before foo after', 7, 10, 'a')!
    expect(reanchorDurableTextRange(anchor, 'new before foo after')).toMatchObject({ start: 11, state: 'attached' })
    expect(reanchorDurableTextRange(anchor, 'foo / foo')).toMatchObject({ state: 'detached' })
    const contextFree = captureDurableTextRange('foo', 0, 3, 'b')!
    expect(reanchorDurableTextRange(contextFree, 'before foo after')).toMatchObject({ state: 'detached' })
  })

  it('detaches explicitly and manually reattaches while preserving identity', () => {
    const anchor = captureDurableTextRange('one two', 4, 7, 'stable')!
    const detached = detachDurableTextRange(anchor)
    const pinned = reattachDurableTextRange(detached, 'three two', 6, 9)
    expect(pinned).toMatchObject({ id: 'stable', quote: 'two', state: 'attached' })
    expect(durableTextRangeIntegrity(pinned!, 'three two')).toEqual([])
  })
})

/**
 * ADR 0245 §2 — a record about words never takes text typed at either edge. An insertion
 * that lands exactly at an attached anchor's start or end stays outside, and the anchor
 * keeps its words, attached, whatever it was typed as: a letter, a sentence key by key,
 * Enter (the body's "\n\n"), or a paste. The one exception is a combining mark typed at the
 * end, which joins the last letter. This reverses ADR 0139 §2, whose end growth these tests
 * used to pin.
 */
describe('a record never takes text typed at its edge (ADR 0245)', () => {
  /** One `reanchorDurableTextRangeAfterEdit` per keystroke, as the canvas writes the body. */
  function typeAt(body: string, caret: number, typed: string, anchor: DurableTextRange) {
    let current = anchor
    let text = body
    let at = caret
    const states: string[] = []
    for (const char of typed) {
      const next = text.slice(0, at) + char + text.slice(at)
      current = reanchorDurableTextRangeAfterEdit(current, text, next)
      states.push(current.state)
      text = next
      at += char.length
    }
    return { body: text, anchor: current, states }
  }

  const insert = (body: string, at: number, text: string) => body.slice(0, at) + text + body.slice(at)

  it('text inserted exactly at the end stays outside — English', () => {
    const prev = 'The falcon dives fast.'
    const anchor = captureDurableTextRange(prev, 11, 16, 'a')!
    expect(anchor.quote).toBe('dives')
    const next = 'The falcon divesxy fast.'
    expect(growOrRemapDurableTextRangeInterior(anchor, prev, next)).toBe(anchor)
    expect(keepDurableTextRangeOutsideItsEdges(anchor, prev, next)).toMatchObject({
      start: 11, end: 16, quote: 'dives', suffix: 'xy fast.', state: 'attached',
    })
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toMatchObject({
      start: 11, end: 16, quote: 'dives', state: 'attached',
    })
  })

  it('text inserted exactly at the end stays outside — Arabic', () => {
    const prev = 'قبل مرحبا بعد'
    const anchor = captureDurableTextRange(prev, 4, 9, 'a')!
    expect(anchor.quote).toBe('مرحبا')
    const next = 'قبل مرحباين بعد'
    expect(growOrRemapDurableTextRangeInterior(anchor, prev, next)).toBe(anchor)
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toMatchObject({
      start: 4, end: 9, quote: 'مرحبا', state: 'attached',
    })
  })

  it('a sentence typed key by key after the words stays outside, attached at every key — English and Arabic', () => {
    const english = typeAt('The falcon dives', 16, ' toward the river. Then', captureDurableTextRange('The falcon dives', 11, 16, 'a')!)
    expect(english.body).toBe('The falcon dives toward the river. Then')
    expect(english.anchor).toMatchObject({ start: 11, end: 16, quote: 'dives', state: 'attached' })
    expect(english.states.every((state) => state === 'attached')).toBe(true)

    const arabic = typeAt('الصقر ينقض', 10, ' على الفريسة', captureDurableTextRange('الصقر ينقض', 6, 10, 'b')!)
    expect(arabic.body).toBe('الصقر ينقض على الفريسة')
    expect(arabic.anchor).toMatchObject({ start: 6, end: 10, quote: 'ينقض', state: 'attached' })
    expect(arabic.states.every((state) => state === 'attached')).toBe(true)
  })

  it('Enter at the end, and Enter at the start of the next paragraph, both stay outside — English', () => {
    const body = 'The falcon dives\n\nNext para.'
    const anchor = () => captureDurableTextRange(body, 11, 16, 'a')!
    // Enter at the end, then a line typed in the new paragraph.
    const atEnd = typeAt(body, 16, '\n\nNew line', anchor())
    expect(atEnd.body).toBe('The falcon dives\n\nNew line\n\nNext para.')
    expect(atEnd.anchor).toMatchObject({ start: 11, end: 16, quote: 'dives', state: 'attached' })
    // Enter at the start of the paragraph after: the new break repeats the one after the
    // words, so the diff can read it as typed at their end. The edge reading is outside.
    const nextStart = insert(body, 18, '\n\n')
    const entered = reanchorDurableTextRangeAfterEdit(anchor(), body, nextStart)
    expect(entered).toMatchObject({ start: 11, end: 16, quote: 'dives', state: 'attached' })
    const typed = typeAt(nextStart, 18, 'Mid', entered)
    expect(typed.body).toBe('The falcon dives\n\nMid\n\nNext para.')
    expect(typed.anchor).toMatchObject({ start: 11, end: 16, quote: 'dives', state: 'attached' })
  })

  it('Enter at the end, and Enter at the start of the next paragraph, both stay outside — Arabic', () => {
    const body = 'الصقر ينقض\n\nالتالي'
    const anchor = () => captureDurableTextRange(body, 6, 10, 'b')!
    const atEnd = typeAt(body, 10, '\n\nسطر', anchor())
    expect(atEnd.body).toBe('الصقر ينقض\n\nسطر\n\nالتالي')
    expect(atEnd.anchor).toMatchObject({ start: 6, end: 10, quote: 'ينقض', state: 'attached' })
    const nextStart = insert(body, 12, '\n\n')
    expect(reanchorDurableTextRangeAfterEdit(anchor(), body, nextStart)).toMatchObject({
      start: 6, end: 10, quote: 'ينقض', state: 'attached',
    })
  })

  it('a paste at the end stays outside, and so does one after the following space that repeats it — English and Arabic', () => {
    const body = 'The falcon dives fast.'
    const anchor = () => captureDurableTextRange(body, 11, 16, 'a')!
    expect(reanchorDurableTextRangeAfterEdit(anchor(), body, insert(body, 16, ' Pasted sentence here.'))).toMatchObject({
      start: 11, end: 16, quote: 'dives', state: 'attached',
    })
    // "very " pasted after the space reads equally as " very" pasted at the end.
    expect(reanchorDurableTextRangeAfterEdit(anchor(), body, insert(body, 17, 'very '))).toMatchObject({
      start: 11, end: 16, quote: 'dives', state: 'attached',
    })
    const arabic = 'الصقر ينقض بسرعة'
    const arabicAnchor = () => captureDurableTextRange(arabic, 6, 10, 'b')!
    expect(reanchorDurableTextRangeAfterEdit(arabicAnchor(), arabic, insert(arabic, 10, ' على الفريسة'))).toMatchObject({
      start: 6, end: 10, quote: 'ينقض', state: 'attached',
    })
    expect(reanchorDurableTextRangeAfterEdit(arabicAnchor(), arabic, insert(arabic, 11, 'جدا '))).toMatchObject({
      start: 6, end: 10, quote: 'ينقض', state: 'attached',
    })
  })

  it('the first or last words of a section stay attached while text is typed at their edge — English and Arabic', () => {
    // The re-match scores the context on both sides; these words have none on one side,
    // and a letter typed at the other edge used to break the rest (the start) or grow them
    // (the end). Mapped outside, they keep their words and stay attached.
    const opens = 'dives fast.'
    const typedAfter = typeAt(opens, 5, ', then', captureDurableTextRange(opens, 0, 5, 'a')!)
    expect(typedAfter.anchor).toMatchObject({ start: 0, end: 5, quote: 'dives', state: 'attached' })
    expect(typedAfter.states.every((state) => state === 'attached')).toBe(true)
    const closes = 'The falcon dives'
    const typedBefore = typeAt(closes, 11, 'x', captureDurableTextRange(closes, 11, 16, 'a')!)
    expect(typedBefore.anchor).toMatchObject({ start: 12, end: 17, quote: 'dives', state: 'attached' })

    const arabicOpens = 'ينقض الصقر'
    const arabicAfter = typeAt(arabicOpens, 4, 'وا', captureDurableTextRange(arabicOpens, 0, 4, 'b')!)
    expect(arabicAfter.anchor).toMatchObject({ start: 0, end: 4, quote: 'ينقض', state: 'attached' })
    expect(arabicAfter.states.every((state) => state === 'attached')).toBe(true)
    const arabicCloses = 'الصقر ينقض'
    const arabicBefore = typeAt(arabicCloses, 6, 'و', captureDurableTextRange(arabicCloses, 6, 10, 'b')!)
    expect(arabicBefore.anchor).toMatchObject({ start: 7, end: 11, quote: 'ينقض', state: 'attached' })
  })

  it('a combining mark typed at the end joins the range — where leaving it out would detach', () => {
    // The one exception. The old quote's end now falls INSIDE the final letter (base +
    // typed mark), so the ordinary re-match cannot even consider the occurrence and
    // detaches. The mark belongs to the last letter, so it joins the record. The same shape
    // covers an Arabic vowel sign typed after a marked word.
    const prev = 'cafe latte'
    const anchor = captureDurableTextRange(prev, 0, 4, 'a')!
    const next = 'cafe\u0301 latte'
    expect(reanchorDurableTextRange(anchor, next)).toMatchObject({ state: 'detached' })
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toMatchObject({
      start: 0, end: 5, quote: 'cafe\u0301', state: 'attached',
    })
    const arabicPrev = 'قبل مرحبا بعد'
    const arabicAnchor = captureDurableTextRange(arabicPrev, 4, 9, 'b')!
    const arabicNext = 'قبل مرحباً بعد'
    expect(reanchorDurableTextRangeAfterEdit(arabicAnchor, arabicPrev, arabicNext)).toMatchObject({
      start: 4, end: 10, quote: 'مرحباً', state: 'attached',
    })
  })

  it('a combining mark pasted at the end with words after it: the mark joins, the words stay out — English and Arabic', () => {
    const prev = 'cafe latte'
    const anchor = captureDurableTextRange(prev, 0, 4, 'a')!
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, 'cafe\u0301 au latte')).toMatchObject({
      start: 0, end: 5, quote: 'cafe\u0301', state: 'attached',
    })
    const arabicPrev = 'الصقر ينقض'
    const arabicAnchor = captureDurableTextRange(arabicPrev, 6, 10, 'b')!
    expect(reanchorDurableTextRangeAfterEdit(arabicAnchor, arabicPrev, 'الصقر ينقضً بسرعة')).toMatchObject({
      start: 6, end: 11, quote: 'ينقضً', state: 'attached',
    })
  })

  it('text typed just before the START stays outside — the range shifts, never grows backward', () => {
    const prev = 'The falcon dives fast.'
    const anchor = captureDurableTextRange(prev, 11, 16, 'a')!
    const next = 'The falcon xydives fast.'
    expect(growOrRemapDurableTextRangeInterior(anchor, prev, next)).toBe(anchor)
    expect(keepDurableTextRangeOutsideItsEdges(anchor, prev, next)).toMatchObject({
      start: 13, end: 18, quote: 'dives', prefix: 'The falcon xy', state: 'attached',
    })
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toMatchObject({
      start: 13, end: 18, quote: 'dives', state: 'attached',
    })
    const arabicPrev = 'قبل مرحبا بعد'
    const arabicAnchor = captureDurableTextRange(arabicPrev, 4, 9, 'b')!
    expect(reanchorDurableTextRangeAfterEdit(arabicAnchor, arabicPrev, 'قبل ينمرحبا بعد')).toMatchObject({
      start: 6, end: 11, quote: 'مرحبا', state: 'attached',
    })
  })

  it('where the diff reads an insertion as inside OR at an edge, the edge reading is taken — English and Arabic', () => {
    // The ADR's first stated limit: "t" typed at "sa|t" gives the same text as "t" typed
    // after "sat", so it reads as typed at the edge and stays out. The start mirrors it.
    const sat = 'a sat dog'
    const satAnchor = captureDurableTextRange(sat, 2, 5, 'a')!
    expect(reanchorDurableTextRangeAfterEdit(satAnchor, sat, insert(sat, 4, 't'))).toMatchObject({
      start: 2, end: 5, quote: 'sat', state: 'attached',
    })
    const dives = 'a dives'
    const divesAnchor = captureDurableTextRange(dives, 2, 7, 'a')!
    expect(reanchorDurableTextRangeAfterEdit(divesAnchor, dives, insert(dives, 3, 'd'))).toMatchObject({
      start: 3, end: 8, quote: 'dives', state: 'attached',
    })
    const salam = 'قبل سلام بعد'
    const salamAnchor = captureDurableTextRange(salam, 4, 8, 'b')!
    expect(reanchorDurableTextRangeAfterEdit(salamAnchor, salam, insert(salam, 7, 'م'))).toMatchObject({
      start: 4, end: 8, quote: 'سلام', state: 'attached',
    })
    expect(reanchorDurableTextRangeAfterEdit(salamAnchor, salam, insert(salam, 5, 'س'))).toMatchObject({
      start: 5, end: 9, quote: 'سلام', state: 'attached',
    })
  })

  it('text typed INSIDE the range is not an edge insertion — the interior remap owns that case', () => {
    const prev = 'The falcon dives fast.'
    const anchor = captureDurableTextRange(prev, 11, 16, 'a')!
    const next = 'The falcon dixves fast.'
    expect(keepDurableTextRangeOutsideItsEdges(anchor, prev, next)).toBe(anchor)
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toMatchObject({
      start: 11, end: 17, quote: 'dixves', state: 'attached',
    })
  })

  it('text typed just PAST the edge is not at it — the anchor re-attaches exactly as it was', () => {
    const prev = 'ab cd ef'
    const anchor = captureDurableTextRange(prev, 3, 5, 'a')!
    const next = 'ab cd xef'
    expect(keepDurableTextRangeOutsideItsEdges(anchor, prev, next)).toBe(anchor)
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toMatchObject({
      start: 3, end: 5, quote: 'cd', state: 'attached',
    })
  })

  it('never adjusts a detached anchor, a deletion, a replacement, or a stale-offset anchor', () => {
    const prev = 'ab cd ef'
    const anchor = captureDurableTextRange(prev, 3, 5, 'a')!
    const detached = detachDurableTextRange(anchor)
    expect(keepDurableTextRangeOutsideItsEdges(detached, prev, 'ab cdxy ef')).toBe(detached)
    expect(keepDurableTextRangeOutsideItsEdges(anchor, prev, 'ab c ef')).toBe(anchor)
    expect(keepDurableTextRangeOutsideItsEdges(anchor, prev, 'ab cq ef')).toBe(anchor)
    // Offsets that no longer describe the old body get the ordinary re-match, never a mapping.
    const stale = { ...anchor, start: 0, end: 2 }
    expect(keepDurableTextRangeOutsideItsEdges(stale, prev, 'ab xcd ef')).toBe(stale)
  })

  it('without the old body it IS the ordinary re-match — the other call sites are untouched', () => {
    const anchor = captureDurableTextRange('before foo after', 7, 10, 'a')!
    expect(reanchorDurableTextRangeAfterEdit(anchor, undefined, 'new before foo after')).toEqual(
      reanchorDurableTextRange(anchor, 'new before foo after'),
    )
  })

  it('`inside: exact` keeps an edge insertion outside and never remaps an edit inside', () => {
    // The pronunciation first mention's narrower rule (ADR 0073): one word, kept exact.
    const prev = 'The reactor was hot.'
    const anchor = captureDurableTextRange(prev, 4, 11, 'a')!
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, 'The reactors was hot.', { inside: 'exact' })).toMatchObject({
      start: 4, end: 11, quote: 'reactor', state: 'attached',
    })
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, 'The reaxctor was hot.', { inside: 'exact' })).toMatchObject({
      state: 'detached',
    })
    const arabicPrev = 'قبل مرحبا بعد'
    const arabicAnchor = captureDurableTextRange(arabicPrev, 4, 9, 'b')!
    expect(reanchorDurableTextRangeAfterEdit(arabicAnchor, arabicPrev, 'قبل مرحباين بعد', { inside: 'exact' })).toMatchObject({
      start: 4, end: 9, quote: 'مرحبا', state: 'attached',
    })
    expect(reanchorDurableTextRangeAfterEdit(arabicAnchor, arabicPrev, 'قبل مركبا بعد', { inside: 'exact' })).toMatchObject({
      state: 'detached',
    })
  })
})

/**
 * ADR 0139 addendum (owner register row 29, §G22) — an edit made strictly INSIDE an
 * attached range remaps the range instead of detaching it, the way Word and Google
 * Docs keep a comment on text you correct a typo inside. The end shifts by the edit's
 * length delta; quote/prefix/suffix recapture; the ordinary re-match then re-verifies
 * uniqueness. Detach happens only when the whole quoted run is genuinely destroyed
 * (the edit region contains the entire anchor). Boundary-spanning replacements and
 * multi-edit diffs are named limits: the function steps aside and the ordinary path
 * decides.
 */
describe('interior edits remap the range (ADR 0139 addendum)', () => {
  it('an insertion inside the range grows it in place — English', () => {
    const prev = 'The falcon dives fast.'
    const anchor = captureDurableTextRange(prev, 11, 16, 'a')!
    const next = 'The falcon dixves fast.'
    expect(growOrRemapDurableTextRangeInterior(anchor, prev, next)).toMatchObject({
      start: 11, end: 17, quote: 'dixves', state: 'attached',
    })
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toMatchObject({
      start: 11, end: 17, quote: 'dixves', state: 'attached',
    })
  })

  it('an insertion inside the range grows it in place — Arabic', () => {
    const prev = 'قبل مرحبا بعد'
    const anchor = captureDurableTextRange(prev, 4, 9, 'a')!
    expect(anchor.quote).toBe('مرحبا')
    const next = 'قبل مرينحبا بعد'
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toMatchObject({
      start: 4, end: 11, quote: 'مرينحبا', state: 'attached',
    })
  })

  it('a replacement inside the range keeps the anchor on the edited run — English and Arabic', () => {
    const prev = 'The falcon dives fast.'
    const anchor = captureDurableTextRange(prev, 11, 16, 'a')!
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, 'The falcon doves fast.')).toMatchObject({
      start: 11, end: 16, quote: 'doves', state: 'attached',
    })
    const arabicPrev = 'قبل مرحبا بعد'
    const arabicAnchor = captureDurableTextRange(arabicPrev, 4, 9, 'b')!
    expect(reanchorDurableTextRangeAfterEdit(arabicAnchor, arabicPrev, 'قبل مركبا بعد')).toMatchObject({
      start: 4, end: 9, quote: 'مركبا', state: 'attached',
    })
  })

  it('a deletion inside the range shrinks it and the anchor survives — English and Arabic', () => {
    const prev = 'The falcon dives fast.'
    const anchor = captureDurableTextRange(prev, 11, 16, 'a')!
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, 'The falcon dies fast.')).toMatchObject({
      start: 11, end: 15, quote: 'dies', state: 'attached',
    })
    const arabicPrev = 'قبل مرحبا بعد'
    const arabicAnchor = captureDurableTextRange(arabicPrev, 4, 9, 'b')!
    expect(reanchorDurableTextRangeAfterEdit(arabicAnchor, arabicPrev, 'قبل مربا بعد')).toMatchObject({
      start: 4, end: 8, quote: 'مربا', state: 'attached',
    })
  })

  it('destroying the whole quoted run still detaches — English and Arabic', () => {
    // "Genuinely destroyed": the edit region contains the entire anchor — no character
    // of the quoted text survives in the diff's unchanged prefix or suffix.
    const prev = 'The falcon dives fast.'
    const anchor = captureDurableTextRange(prev, 11, 16, 'a')!
    const next = 'The falcon leapt fast.'
    expect(growOrRemapDurableTextRangeInterior(anchor, prev, next)).toBe(anchor)
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toMatchObject({ state: 'detached' })
    const arabicPrev = 'قبل مرحبا بعد'
    const arabicAnchor = captureDurableTextRange(arabicPrev, 4, 9, 'b')!
    expect(reanchorDurableTextRangeAfterEdit(arabicAnchor, arabicPrev, 'قبل سلام بعد')).toMatchObject({
      state: 'detached',
    })
    // Deleting the whole quoted run outright is the same destruction.
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, 'The falcon  fast.')).toMatchObject({
      state: 'detached',
    })
  })

  it('a boundary-spanning replacement is not specially handled — it falls through, not silently wrong', () => {
    const prev = 'The falcon dives fast.'
    const anchor = captureDurableTextRange(prev, 11, 16, 'a')!
    // Crosses the START: replaces "on di" (9..14), reaching into the range from outside.
    const acrossStart = 'The falcXXves fast.'
    expect(growOrRemapDurableTextRangeInterior(anchor, prev, acrossStart)).toBe(anchor)
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, acrossStart)).toMatchObject({ state: 'detached' })
    // Crosses the END: replaces "es fa" (14..19), reaching out of the range.
    const acrossEnd = 'The falcon divXXst.'
    expect(growOrRemapDurableTextRangeInterior(anchor, prev, acrossEnd)).toBe(anchor)
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, acrossEnd)).toMatchObject({ state: 'detached' })
  })

  it('an insertion exactly at the END is not inside: the remap refuses it, as it refuses one at the start (ADR 0245)', () => {
    // It used to pass every guard here and grow the range too ("divesx").
    const prev = 'The falcon dives fast.'
    const anchor = captureDurableTextRange(prev, 11, 16, 'a')!
    const next = 'The falcon divesxy fast.'
    expect(growOrRemapDurableTextRangeInterior(anchor, prev, next)).toBe(anchor)
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toEqual(
      reanchorDurableTextRange(keepDurableTextRangeOutsideItsEdges(anchor, prev, next), next),
    )
    const arabicPrev = 'قبل مرحبا بعد'
    const arabicAnchor = captureDurableTextRange(arabicPrev, 4, 9, 'b')!
    expect(growOrRemapDurableTextRangeInterior(arabicAnchor, arabicPrev, 'قبل مرحباين بعد')).toBe(arabicAnchor)
  })

  it('an edit elsewhere leaves an unrelated anchor alone — the remap never fires outside the range', () => {
    const prev = 'The falcon dives fast.'
    const anchor = captureDurableTextRange(prev, 11, 16, 'a')!
    const next = 'The grey falcon dives fast.'
    expect(growOrRemapDurableTextRangeInterior(anchor, prev, next)).toBe(anchor)
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toMatchObject({
      start: 16, end: 21, quote: 'dives', state: 'attached',
    })
  })

  it('a pure insertion exactly at the START stays outside — the start edge still does not grow', () => {
    const prev = 'The falcon dives fast.'
    const anchor = captureDurableTextRange(prev, 11, 16, 'a')!
    const next = 'The falcon xydives fast.'
    expect(growOrRemapDurableTextRangeInterior(anchor, prev, next)).toBe(anchor)
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toMatchObject({
      start: 13, end: 18, quote: 'dives', state: 'attached',
    })
  })

  it('never remaps a detached anchor, a stale-offset anchor, or an unchanged body', () => {
    const prev = 'ab cd ef'
    const anchor = captureDurableTextRange(prev, 3, 5, 'a')!
    const detached = detachDurableTextRange(anchor)
    expect(growOrRemapDurableTextRangeInterior(detached, prev, 'ab cxd ef')).toBe(detached)
    const stale = { ...anchor, start: 0, end: 2 }
    expect(growOrRemapDurableTextRangeInterior(stale, prev, 'ab cxd ef')).toBe(stale)
    expect(growOrRemapDurableTextRangeInterior(anchor, prev, prev)).toBe(anchor)
  })
})

/**
 * ADR 0131 — `graphemeBoundaries` gained a bounded, content-keyed cache so a
 * document-wide pass (the canvas echo signature, a whole-document Arabic-share scan)
 * does not re-run `Intl.Segmenter` over every unchanged section's body on every
 * keystroke. These tests prove the cache is transparent: identical input always
 * produces an identical-VALUE result, whether the call is a cache miss, a hit, or a
 * hit after other strings evicted intervening entries.
 */
describe('graphemeBoundaries — bounded content-keyed cache (ADR 0131)', () => {
  it('is a pure function of the text: same string in, same boundary set out, every time', () => {
    const text = 'a👩🏽‍💻b مرحبا élan'
    const first = graphemeBoundaries(text)
    const second = graphemeBoundaries(text)
    expect([...second]).toEqual([...first])
    // Two separately-built strings with the SAME content are `===` in JavaScript
    // (string equality is by value), so a freshly concatenated copy still hits the
    // cache and still agrees byte-for-byte with the first computation.
    const rebuilt = graphemeBoundaries(`${text.slice(0, 5)}${text.slice(5)}`)
    expect([...rebuilt]).toEqual([...first])
  })

  it('never confuses two different strings, even interleaved repeatedly', () => {
    const a = 'one two three'
    const b = 'واحد اثنان ثلاثة'
    const expectedA = [...graphemeBoundaries(a)]
    const expectedB = [...graphemeBoundaries(b)]
    for (let i = 0; i < 5; i += 1) {
      expect([...graphemeBoundaries(a)]).toEqual(expectedA)
      expect([...graphemeBoundaries(b)]).toEqual(expectedB)
    }
    expect(expectedA).not.toEqual(expectedB)
  })

  it('stays correct once many distinct strings have pushed earlier entries out of the bound', () => {
    const target = 'a👩🏽‍💻b'
    const expected = [...graphemeBoundaries(target)]
    // Push well past the cache's byte budget with distinct strings so `target`'s own
    // entry is evicted, then ask for it again — it must recompute correctly, not
    // return a stale or wrong table. Long fillers, so 400 of them genuinely exceed
    // the 4 MB budget (each ~10 KB of boundary table + key).
    for (let i = 0; i < 400; i += 1) graphemeBoundaries(`filler-${i}-${'مرحبا '.repeat(400)}`)
    expect([...graphemeBoundaries(target)]).toEqual(expected)
  })

  it('evicts by BYTES, not entry count: one oversized insert pushes out several small entries (ADR 0153)', () => {
    // Fill with a handful of small entries, then insert ONE string whose boundary
    // table alone approaches the whole 4 MB budget. Under the old entry-count bound
    // a single insert could only ever evict a single entry; under the byte budget it
    // must evict as many as it takes — and every survivor and the newcomer must
    // still answer correctly (correctness is observable; the byte total is not).
    const smalls = Array.from({ length: 6 }, (_, i) => `small-${i}-abc`)
    const expectedSmalls = smalls.map((s) => [...graphemeBoundaries(s)])
    const huge = 'x'.repeat(650_000) // ~2.6 MB of boundaries + ~1.3 MB of key
    const hugeBoundaries = graphemeBoundaries(huge)
    expect(hugeBoundaries.length).toBe(650_001)
    const huge2 = 'y'.repeat(650_000) // a second oversized entry forces real eviction
    expect(graphemeBoundaries(huge2).length).toBe(650_001)
    smalls.forEach((s, i) => {
      expect([...graphemeBoundaries(s)]).toEqual(expectedSmalls[i])
    })
  })

  it('still admits a single entry larger than the whole budget, like the old bound always cached at least one', () => {
    const oversized = 'z'.repeat(1_200_000) // ~4.8 MB of boundaries alone, over the 4 MB budget
    const table = graphemeBoundaries(oversized)
    expect(table.length).toBe(1_200_001)
    expect(hasGraphemeBoundary(table, 0)).toBe(true)
    expect(hasGraphemeBoundary(table, 1_200_000)).toBe(true)
  })

  it('returns a table no caller can mutate — captureDurableTextRange keeps working off it', () => {
    // Regression guard for cache-sharing safety: if any caller ever mutated the
    // returned Set, a shared cache entry would corrupt every OTHER caller of the same
    // text. Round-tripping through the public capture/reanchor API exercises exactly
    // the read-only usage (`.has(...)`) the cache relies on.
    const text = 'before foo after'
    const anchor = captureDurableTextRange(text, 7, 10, 'a')!
    expect(anchor.quote).toBe('foo')
    expect(reanchorDurableTextRange(anchor, 'new before foo after')).toMatchObject({
      start: 11,
      state: 'attached',
    })
  })
})

describe('CORE-014 — the one shared "unresolved state" vocabulary (ADR 0079)', () => {
  it('names each of the seven canonical words exactly once', () => {
    expect(UNRESOLVED_STATES).toEqual([
      'disputed',
      'ambiguous',
      'incomplete',
      'detached',
      'unavailable',
      'withdrawn',
      'unknown',
    ])
    expect(new Set(UNRESOLVED_STATES).size).toBe(UNRESOLVED_STATES.length)
  })

  it('is the same word a detached anchor already carries', () => {
    const anchor = captureDurableTextRange('one two', 0, 3, 'a')!
    const detached = detachDurableTextRange(anchor)
    expect(UNRESOLVED_STATES).toContain(detached.state)
  })
})

/**
 * The binary-search boundary queries (ADR 0153) — proven equivalent to a plain linear
 * reference scan over the same table, across the scripts this studio actually holds:
 * ASCII, Arabic with heavy diacritics, emoji ZWJ families, flag-emoji regional
 * indicators, and mixes. The grounding pass ran 3,186 ad-hoc assertions of the same
 * comparison before the code changed; this is the committed, property-shaped residue.
 */
describe('grapheme boundary queries — binary search agrees with a linear scan (ADR 0153)', () => {
  const fixtures = [
    '',
    'a',
    'plain ascii words here',
    'مَرْحَبًا بِكَ فِي هَذَا الِاخْتِبَارِ',
    'a👩‍👩‍👧‍👦b',
    '🇸🇩🇸🇦 مَرْحَبًا and ascii',
    'mixed مرحبا text élan 👩🏽‍💻 end',
  ]

  it('hasGraphemeBoundary matches a linear membership scan at every offset', () => {
    for (const text of fixtures) {
      const table = graphemeBoundaries(text)
      const linear = new Set(table)
      for (let at = 0; at <= text.length + 1; at += 1) {
        expect(hasGraphemeBoundary(table, at)).toBe(linear.has(at))
      }
    }
  })

  it('nearestBoundaryAtOrBefore/After match linear scans at every offset in range', () => {
    for (const text of fixtures) {
      const table = graphemeBoundaries(text)
      const all = [...table]
      for (let at = 0; at <= text.length; at += 1) {
        const before = all.filter((b) => b <= at).at(-1) ?? 0
        const after = all.find((b) => b >= at) ?? text.length
        expect(nearestBoundaryAtOrBefore(table, at)).toBe(before)
        expect(nearestBoundaryAtOrAfter(table, at)).toBe(after)
      }
    }
  })

  it('the table is sorted, strictly increasing, and framed by 0 and text.length', () => {
    for (const text of fixtures) {
      const table = graphemeBoundaries(text)
      expect(table[0]).toBe(0)
      expect(table[table.length - 1]).toBe(text.length)
      for (let i = 1; i < table.length; i += 1) {
        expect(table[i]!).toBeGreaterThan(table[i - 1]!)
      }
    }
  })
})
