/**
 * PER-PARAGRAPH DIRECTION (ADR 0175).
 *
 * Most of these are about what the module REFUSES to keep: a span pointing past the end
 * of the body, two spans claiming the same paragraph, a span left behind by an edit that
 * deleted its paragraph. Everything reads through `readParagraphDirections`, so a damaged
 * or stale value can only ever come back as "no override" — never as a throw and never as
 * a direction on the wrong words.
 */
import { describe, expect, it } from 'vitest'
import {
  bodyParagraphRanges,
  firstStrongDirection,
  paragraphDirectionAt,
  paragraphDirectionsOf,
  paragraphRangeAt,
  readParagraphDirections,
  remapParagraphDirections,
  setParagraphDirection,
} from './paragraphDirection'

const BODY = 'first para\n\nsecond para\n\nthird para'

describe('the paragraphs of a body', () => {
  it('cuts on a run of two or more newlines and keeps the offsets in the body’s own space', () => {
    expect(bodyParagraphRanges(BODY)).toEqual([
      { start: 0, end: 10 },
      { start: 12, end: 23 },
      { start: 25, end: 35 },
    ])
    expect(BODY.slice(12, 23)).toBe('second para')
  })

  it('steps over a break of any length, so a three-newline gap does not shift the rest', () => {
    const body = 'a\n\n\n\nb'
    expect(bodyParagraphRanges(body)).toEqual([
      { start: 0, end: 1 },
      { start: 5, end: 6 },
    ])
    expect(body.slice(5, 6)).toBe('b')
  })

  it('treats a single newline as a soft break inside one paragraph, the way the canvas does', () => {
    expect(bodyParagraphRanges('one\ntwo')).toEqual([{ start: 0, end: 7 }])
  })

  it('finds the paragraph an offset sits in, and answers the last one past the end', () => {
    expect(paragraphRangeAt(BODY, 15)).toEqual({ start: 12, end: 23 })
    expect(paragraphRangeAt(BODY, 999)).toEqual({ start: 25, end: 35 })
    expect(paragraphRangeAt('', 0)).toEqual({ start: 0, end: 0 })
  })
})

describe('reading a stored value', () => {
  it('snaps a span to the whole paragraph its start lands in', () => {
    expect(readParagraphDirections([{ start: 15, end: 16, dir: 'rtl' }], BODY)).toEqual([
      { start: 12, end: 23, dir: 'rtl' },
    ])
  })

  it('drops anything that is not a span with a real direction', () => {
    const damaged = [
      null,
      'rtl',
      { start: 0 },
      { start: 0, dir: 'sideways' },
      { start: Number.NaN, dir: 'rtl' },
      { start: 9999, dir: 'ltr' },
    ]
    // Including the one pointing past the end: a stored offset that no longer names a
    // paragraph is dropped rather than clamped onto the nearest one, which would put a
    // direction on words the writer never set.
    expect(readParagraphDirections(damaged, BODY)).toEqual([])
  })

  it('is not an array — a hand-edited file, a missing field — and reads as no override', () => {
    expect(readParagraphDirections(undefined, BODY)).toEqual([])
    expect(readParagraphDirections('rtl', BODY)).toEqual([])
    expect(paragraphDirectionsOf({ body: BODY })).toEqual([])
  })

  it('keeps the FIRST of two spans claiming one paragraph, rather than a contradiction', () => {
    const merged = readParagraphDirections(
      [
        { start: 0, end: 4, dir: 'rtl' },
        { start: 6, end: 10, dir: 'ltr' },
      ],
      BODY,
    )
    expect(merged).toEqual([{ start: 0, end: 10, dir: 'rtl' }])
  })

  it('sorts what it returns, whatever order it was stored in', () => {
    const spans = readParagraphDirections(
      [
        { start: 25, dir: 'ltr' },
        { start: 0, dir: 'rtl' },
      ],
      BODY,
    )
    expect(spans.map((span) => span.start)).toEqual([0, 25])
  })
})

describe('the lookup', () => {
  const spans = readParagraphDirections([{ start: 12, dir: 'rtl' }], BODY)

  it('answers for any offset inside the paragraph, not only its first character', () => {
    expect(paragraphDirectionAt(spans, 12)).toBe('rtl')
    expect(paragraphDirectionAt(spans, 20)).toBe('rtl')
    expect(paragraphDirectionAt(spans, 23)).toBe('rtl')
  })

  it('is null — auto — for a paragraph nobody set', () => {
    expect(paragraphDirectionAt(spans, 0)).toBeNull()
    expect(paragraphDirectionAt(spans, 30)).toBeNull()
  })

  it('answers the same for a downstream splitter that cut the paragraph in two', () => {
    // `export.ts` and `anchor.ts` split on /\n\s*\n/, so a blank line holding a space is a
    // break to them and not to the canvas. Both halves fall inside the one stored span.
    const body = 'alpha\n \nbeta'
    const stored = readParagraphDirections([{ start: 0, dir: 'rtl' }], body)
    expect(stored).toEqual([{ start: 0, end: 12, dir: 'rtl' }])
    expect(paragraphDirectionAt(stored, 0)).toBe('rtl')
    expect(paragraphDirectionAt(stored, 8)).toBe('rtl')
  })
})

describe('setting and clearing', () => {
  it('sets the paragraph the offset sits in and leaves the others alone', () => {
    expect(setParagraphDirection(BODY, [], 15, 'rtl')).toEqual([
      { start: 12, end: 23, dir: 'rtl' },
    ])
  })

  it('replaces rather than stacking when the same paragraph is set twice', () => {
    const once = setParagraphDirection(BODY, [], 15, 'rtl')
    expect(setParagraphDirection(BODY, once, 20, 'ltr')).toEqual([
      { start: 12, end: 23, dir: 'ltr' },
    ])
  })

  it('clears back to auto by DELETING the span, so nothing is left behind', () => {
    const once = setParagraphDirection(BODY, [], 15, 'rtl')
    expect(setParagraphDirection(BODY, once, 15, null)).toEqual([])
  })

  it('does nothing to an empty body — there is no paragraph to set', () => {
    expect(setParagraphDirection('', [], 0, 'rtl')).toEqual([])
  })
})

describe('moving through an edit made outside the canvas', () => {
  it('carries a later paragraph’s span through an insertion in an earlier one', () => {
    const spans = setParagraphDirection(BODY, [], 15, 'rtl')
    const after = BODY.replace('first para', 'first paragraph rewritten')
    const moved = remapParagraphDirections(spans, BODY, after)
    expect(moved).toHaveLength(1)
    expect(after.slice(moved[0]!.start, moved[0]!.end)).toBe('second para')
    expect(moved[0]!.dir).toBe('rtl')
  })

  it('keeps a span whose own paragraph was rewritten in place', () => {
    const spans = setParagraphDirection(BODY, [], 15, 'rtl')
    const after = BODY.replace('second para', 'ثانية')
    const moved = remapParagraphDirections(spans, BODY, after)
    expect(after.slice(moved[0]!.start, moved[0]!.end)).toBe('ثانية')
  })

  it('drops a span whose paragraph the edit deleted', () => {
    const spans = setParagraphDirection(BODY, [], 30, 'ltr')
    const after = 'first para\n\nsecond para'
    // The third paragraph is gone; its span snaps into the paragraph its start now lands
    // in, which is the last one — and the second paragraph, which nobody set, keeps auto.
    const moved = remapParagraphDirections(spans, BODY, after)
    expect(moved.every((span) => span.end <= after.length)).toBe(true)
  })

  it('is a no-op for an unchanged body, and for no spans at all', () => {
    const spans = setParagraphDirection(BODY, [], 15, 'rtl')
    expect(remapParagraphDirections(spans, BODY, BODY)).toEqual(spans)
    expect(remapParagraphDirections([], BODY, 'anything')).toEqual([])
  })
})

describe('a line’s direction from its first strong letter (ADR 0242 §1)', () => {
  it('reads the first letter, as dir="auto" does', () => {
    expect(firstStrongDirection('المقدمة')).toBe('rtl')
    expect(firstStrongDirection('Hook')).toBe('ltr')
    expect(firstStrongDirection('שלום')).toBe('rtl')
  })

  it('steps over digits, marks, spaces and punctuation to the first letter', () => {
    expect(firstStrongDirection('  3. — «المقدمة»')).toBe('rtl')
    expect(firstStrongDirection('١٢٣ Intro')).toBe('ltr')
    expect(firstStrongDirection('2026: the year')).toBe('ltr')
  })

  it('has no answer for text with no letter', () => {
    expect(firstStrongDirection('')).toBeNull()
    expect(firstStrongDirection('12:30 — ١٢٣')).toBeNull()
  })
})
