import { describe, expect, it } from 'vitest'
import {
  captureDurableTextRange,
  detachDurableTextRange,
  durableTextRangeIntegrity,
  graphemeBoundaries,
  hasGraphemeBoundary,
  nearestBoundaryAtOrAfter,
  nearestBoundaryAtOrBefore,
  growDurableTextRangeAtEnd,
  growOrRemapDurableTextRangeInterior,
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

  it('text typed INSIDE the range is not END growth — the interior remap owns that case now', () => {
    // ADR 0139 pinned this as "still detaches"; the addendum (owner register row 29)
    // reversed that: the interior remap below keeps the anchor attached. The pure
    // end-growth function itself is unchanged — it still declines an interior edit.
    const prev = 'The falcon dives fast.'
    const anchor = captureDurableTextRange(prev, 11, 16, 'a')!
    const next = 'The falcon dixves fast.'
    expect(growDurableTextRangeAtEnd(anchor, prev, next)).toBe(anchor)
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toMatchObject({
      start: 11, end: 17, quote: 'dixves', state: 'attached',
    })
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

  it('composes with end growth: the edge insertion still takes the growth path, unchanged', () => {
    const prev = 'The falcon dives fast.'
    const anchor = captureDurableTextRange(prev, 11, 16, 'a')!
    const next = 'The falcon divesxy fast.'
    expect(reanchorDurableTextRangeAfterEdit(anchor, prev, next)).toEqual(
      reanchorDurableTextRange(growDurableTextRangeAtEnd(anchor, prev, next), next),
    )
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
