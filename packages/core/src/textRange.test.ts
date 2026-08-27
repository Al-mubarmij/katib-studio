import { describe, expect, it } from 'vitest'
import {
  captureDurableTextRange,
  detachDurableTextRange,
  durableTextRangeIntegrity,
  graphemeBoundaries,
  growDurableTextRangeAtEnd,
  reanchorDurableTextRange,
  reanchorDurableTextRangeAfterEdit,
  reattachDurableTextRange,
  UNRESOLVED_STATES,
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
 * ADR 0139 — text typed at an attached range's END joins the range, the way a real
 * `inclusive: true` mark grows. Growth is detected from the old/new body pair (only
 * `updateSection` has both), then the ordinary quote re-match re-verifies uniqueness.
 * The START edge deliberately does not grow — no engine checked gives a mark backward
 * growth — and every non-insertion edit takes the ordinary path untouched.
 */
describe('end-boundary growth — typed text joins the range (ADR 0139)', () => {
  it('grows over text inserted exactly at the end — English', () => {
    const prev = 'The falcon dives fast.'
    const anchor = captureDurableTextRange(prev, 11, 16, 'a')!
    expect(anchor.quote).toBe('dives')
    const next = 'The falcon divesxy fast.'
    expect(growDurableTextRangeAtEnd(anchor, prev, next)).toMatchObject({
      start: 11, end: 18, quote: 'divesxy', state: 'attached',
    })
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toMatchObject({
      start: 11, end: 18, quote: 'divesxy', state: 'attached',
    })
  })

  it('grows over text inserted exactly at the end — Arabic', () => {
    const prev = 'قبل مرحبا بعد'
    const anchor = captureDurableTextRange(prev, 4, 9, 'a')!
    expect(anchor.quote).toBe('مرحبا')
    const next = 'قبل مرحباين بعد'
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toMatchObject({
      start: 4, end: 11, quote: 'مرحباين', state: 'attached',
    })
  })

  it('a combining mark typed at the end joins the range — where NOT growing would detach', () => {
    // The rescue case: without growth, the old quote's end now falls INSIDE the final
    // grapheme cluster (base + typed diacritic), so the ordinary re-match cannot even
    // consider the occurrence and detaches. Growth keeps the range whole. The same
    // shape covers an Arabic tashkeel mark typed after a marked word.
    const prev = 'cafe latte'
    const anchor = captureDurableTextRange(prev, 0, 4, 'a')!
    const next = 'café latte'
    expect(reanchorDurableTextRange(anchor, next)).toMatchObject({ state: 'detached' })
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toMatchObject({
      start: 0, end: 5, quote: 'café', state: 'attached',
    })
    const arabicPrev = 'قبل مرحبا بعد'
    const arabicAnchor = captureDurableTextRange(arabicPrev, 4, 9, 'b')!
    const arabicNext = 'قبل مرحباً بعد'
    expect(reanchorDurableTextRangeAfterEdit(arabicAnchor, arabicPrev, arabicNext)).toMatchObject({
      start: 4, end: 10, quote: 'مرحباً', state: 'attached',
    })
  })

  it('text typed just before the START stays outside — the range shifts, never grows backward', () => {
    const prev = 'The falcon dives fast.'
    const anchor = captureDurableTextRange(prev, 11, 16, 'a')!
    const next = 'The falcon xydives fast.'
    expect(growDurableTextRangeAtEnd(anchor, prev, next)).toBe(anchor)
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toMatchObject({
      start: 13, end: 18, quote: 'dives', state: 'attached',
    })
    const arabicPrev = 'قبل مرحبا بعد'
    const arabicAnchor = captureDurableTextRange(arabicPrev, 4, 9, 'b')!
    expect(reanchorDurableTextRangeAfterEdit(arabicAnchor, arabicPrev, 'قبل ينمرحبا بعد')).toMatchObject({
      start: 6, end: 11, quote: 'مرحبا', state: 'attached',
    })
  })

  it('text typed INSIDE the range still detaches — the exact words were split, unchanged from before', () => {
    const prev = 'The falcon dives fast.'
    const anchor = captureDurableTextRange(prev, 11, 16, 'a')!
    const next = 'The falcon dixves fast.'
    expect(growDurableTextRangeAtEnd(anchor, prev, next)).toBe(anchor)
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toMatchObject({ state: 'detached' })
  })

  it('text typed just PAST the edge does not grow — the anchor re-attaches exactly as it was', () => {
    const prev = 'ab cd ef'
    const anchor = captureDurableTextRange(prev, 3, 5, 'a')!
    const next = 'ab cd xef'
    expect(growDurableTextRangeAtEnd(anchor, prev, next)).toBe(anchor)
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toMatchObject({
      start: 3, end: 5, quote: 'cd', state: 'attached',
    })
  })

  it('never grows a detached anchor, a deletion, a replacement, or a stale-offset anchor', () => {
    const prev = 'ab cd ef'
    const anchor = captureDurableTextRange(prev, 3, 5, 'a')!
    const detached = detachDurableTextRange(anchor)
    expect(growDurableTextRangeAtEnd(detached, prev, 'ab cdxy ef')).toBe(detached)
    expect(growDurableTextRangeAtEnd(anchor, prev, 'ab c ef')).toBe(anchor)
    expect(growDurableTextRangeAtEnd(anchor, prev, 'ab cq ef')).toBe(anchor)
    // Offsets that no longer describe the old body get the ordinary re-match, never a grow.
    const stale = { ...anchor, start: 0, end: 2 }
    expect(growDurableTextRangeAtEnd(stale, prev, 'ab xcd ef')).toBe(stale)
  })

  it('without the old body it IS the ordinary re-match — the other call sites are untouched', () => {
    const anchor = captureDurableTextRange('before foo after', 7, 10, 'a')!
    expect(reanchorDurableTextRangeAfterEdit(anchor, undefined, 'new before foo after')).toEqual(
      reanchorDurableTextRange(anchor, 'new before foo after'),
    )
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
    // Push well past the cache's bound (300) with distinct strings so `target`'s own
    // entry is evicted, then ask for it again — it must recompute correctly, not
    // return a stale or wrong Set.
    for (let i = 0; i < 400; i += 1) graphemeBoundaries(`filler-${i}-مرحبا`)
    expect([...graphemeBoundaries(target)]).toEqual(expected)
  })

  it('returns a Set every caller in this file only reads — captureDurableTextRange keeps working off it', () => {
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
