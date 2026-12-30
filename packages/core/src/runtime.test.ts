import { describe, expect, it } from 'vitest'
import {
  countWords,
  formatMinutes,
  formatLengthFigure,
  formatTickerReadout,
  frontTimes,
  inferBlockKind,
  runtimeMinutesForText,
  spanContains,
  spanEndSeconds,
  type TimeSpanSeconds,
} from './runtime'

describe('TimeSpanSeconds — the interval primitive, end derived (ADR 0078)', () => {
  it('spanEndSeconds derives the exclusive end from start + duration, never a stored field', () => {
    const span: TimeSpanSeconds = { start: 10, duration: 5 }
    expect(spanEndSeconds(span)).toBe(15)
  })

  it('spanContains is the half-open [start, start+duration) test the playhead reads by', () => {
    const span: TimeSpanSeconds = { start: 10, duration: 5 }
    expect(spanContains(span, 10)).toBe(true) // start is inside
    expect(spanContains(span, 14.999)).toBe(true)
    expect(spanContains(span, 15)).toBe(false) // the end is EXCLUSIVE — OTIO end_time_exclusive
    expect(spanContains(span, 9.999)).toBe(false)
  })

  it('a zero-duration span (a point / OTIO duration-0 marker) contains nothing', () => {
    expect(spanContains({ start: 10, duration: 0 }, 10)).toBe(false)
  })
})

describe('front times — cumulative start seconds (ADR 0051)', () => {
  it('starts the first item at zero and sums the durations before each one', () => {
    expect(frontTimes([60, 30, 90])).toEqual({ starts: [0, 60, 90], totalSeconds: 180 })
  })

  it('floors each start to a whole second while the running total stays exact', () => {
    // 10.6 accumulates as 0, 10.6, 21.2, 31.8 — the STARTS floor, the sum does not, so
    // the rounding cannot drift as the list grows. This is `derivedChapters`' own rule.
    expect(frontTimes([10.6, 10.6, 10.6])).toEqual({ starts: [0, 10, 21], totalSeconds: 31 })
  })

  it('is empty for no items, and a single item starts at zero', () => {
    expect(frontTimes([])).toEqual({ starts: [], totalSeconds: 0 })
    expect(frontTimes([42])).toEqual({ starts: [0], totalSeconds: 42 })
  })

  it('clamps a negative duration to zero rather than walking a start backwards', () => {
    expect(frontTimes([60, -5, 30])).toEqual({ starts: [0, 60, 60], totalSeconds: 90 })
  })
})

describe('length engine (honest proxy, not a score — ADR 0004)', () => {
  it('counts whitespace-separated words, empty is zero', () => {
    expect(countWords('')).toBe(0)
    expect(countWords('   ')).toBe(0)
    expect(countWords('one two three')).toBe(3)
  })

  it('estimates more minutes for more words at a fixed tempo', () => {
    const short = runtimeMinutesForText('one two three', 240)
    const long = runtimeMinutesForText(
      'one two three four five six seven eight nine ten eleven twelve thirteen',
      240,
    )
    expect(long).toBeGreaterThan(short)
  })

  it('always keeps the word count alongside the format unit', () => {
    expect(formatTickerReadout(1840, 12, 'run-min')).toBe('1,840 words · 12 min run')
    expect(formatTickerReadout(1840, 12, 'read-min')).toBe('1,840 words · 12 min read')
  })

  it('reads a naming sheet in lines, and never in a clock (ADR 0207)', () => {
    // A sheet of name and tagline candidates has no clock — nobody performs a shortlist —
    // and its length is how many candidates are on the table. One section is one line,
    // the Thread's `posts` case one medium over.
    expect(formatTickerReadout(9, 0, 'lines', 6)).toBe('9 words · 6 lines')
    expect(formatTickerReadout(2, 0, 'lines', 1)).toBe('2 words · 1 line')
    // A caller that cannot say the count says words and minutes rather than guessing,
    // exactly as `posts` does.
    expect(formatTickerReadout(9, 1, 'lines')).toBe(formatTickerReadout(9, 1, 'words'))
  })

  it('leads with the format’s own figure, the ticker’s terms in the other order (ADR 0250)', () => {
    expect(formatLengthFigure(576, 4, 'run-min')).toBe('4 min run · 576 words')
    expect(formatLengthFigure(1240, 6, 'read-min')).toBe('6 min read · 1,240 words')
    expect(formatLengthFigure(112, 0.75, 'sec')).toBe('0:45 · 112 words')
    expect(formatLengthFigure(300, 1, 'posts', 7)).toBe('7 posts · 300 words')
    expect(formatLengthFigure(9, 0, 'lines', 1)).toBe('1 line · 9 words')
    expect(formatLengthFigure(20, 0, 'chars', undefined, 120)).toBe('120 characters · 20 words')
    // Words are the unit, or the unit's count was not given: the ticker's order stands.
    expect(formatLengthFigure(1240, 6, 'words')).toBe(formatTickerReadout(1240, 6, 'words'))
    expect(formatLengthFigure(9, 1, 'lines')).toBe(formatTickerReadout(9, 1, 'lines'))
  })

  it('rolls minutes into hours past sixty', () => {
    expect(formatMinutes(59)).toBe('59 min')
    expect(formatMinutes(75)).toBe('1h 15m')
  })
})

/**
 * `countWords` and `runtimeMinutesForText` gained bounded, content-keyed caches (ADR
 * 0131) so `documentWordCount`/`documentRuntimeMinutes` — which sum these over EVERY
 * section on every keystroke elsewhere in the document — do not re-scan an unedited
 * section's body from scratch each time. Both functions' public contract is unchanged
 * (same text/wpm in, same number out); these tests prove the cache never returns a
 * stale or cross-contaminated result.
 */
describe('countWords / runtimeMinutesForText — bounded content-keyed caches (ADR 0131)', () => {
  it('countWords is a pure function of the text: repeated and interleaved calls agree', () => {
    const a = 'one two three four five'
    const b = 'a single lone word plus six seven eight nine ten'
    const expectedA = countWords(a)
    const expectedB = countWords(b)
    for (let i = 0; i < 5; i += 1) {
      expect(countWords(a)).toBe(expectedA)
      expect(countWords(b)).toBe(expectedB)
    }
    // Push well past the cache's byte budget with distinct strings, including some
    // that count to zero words, so `a`/`b`'s own entries are evicted, then ask again.
    for (let i = 0; i < 600; i += 1) {
      countWords(i % 7 === 0 ? '   ' : `filler word count ${i} ${'padding '.repeat(120)}`)
    }
    expect(countWords(a)).toBe(expectedA)
    expect(countWords(b)).toBe(expectedB)
  })

  it('countWords evicts by BYTES: one huge key can displace many small ones, all stay correct (ADR 0153)', () => {
    const smalls = Array.from({ length: 8 }, (_, i) => `tiny ${i} entry`)
    const expected = smalls.map((s) => countWords(s))
    // Two ~480 KB keys in a row — each near the whole 512 KB budget, so the second
    // insert must displace the first (and anything else) in ONE insert. The old
    // entry-count bound could never evict more than one entry per insert.
    const bigA = `${'alpha '.repeat(40_000)}end`
    const bigB = `${'beta '.repeat(48_000)}end`
    expect(countWords(bigA)).toBe(40_001)
    expect(countWords(bigB)).toBe(48_001)
    smalls.forEach((s, i) => expect(countWords(s)).toBe(expected[i]))
    expect(countWords(bigA)).toBe(40_001)
  })

  it('runtimeMinutesForText caches per wpm — the SAME text at two tempos is not confused', () => {
    const text = 'one two three four five six seven eight nine ten eleven twelve'
    const at240 = runtimeMinutesForText(text, 240)
    const at150 = runtimeMinutesForText(text, 150)
    expect(at240).not.toBe(at150)
    // Re-asking (now a cache hit in each wpm's own bucket) must return the identical
    // number, not the other tempo's.
    expect(runtimeMinutesForText(text, 240)).toBe(at240)
    expect(runtimeMinutesForText(text, 150)).toBe(at150)
  })

  it('runtimeMinutesForText stays correct once many distinct bodies have pushed a text out of its wpm bucket', () => {
    const text = 'one two three four five six seven eight nine ten'
    const expected = runtimeMinutesForText(text, 240)
    for (let i = 0; i < 400; i += 1) runtimeMinutesForText(`filler paragraph number ${i} with several words`, 240)
    expect(runtimeMinutesForText(text, 240)).toBe(expected)
  })
})

describe('speech by its marks', () => {
  it('reads « » as it reads “ ”', () => {
    expect(['«تعال إلى هنا», قال.', 'قال: «تعال إلى هنا».', '“Come here,” he said.'].map(inferBlockKind)).toEqual(['dialogue', 'dialogue', 'dialogue'])
    expect(inferBlockKind('تعال إلى هنا.')).toBe('action')
  })
})
