import { describe, expect, it } from 'vitest'
import {
  countWords,
  formatMinutes,
  formatTickerReadout,
  frontTimes,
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

  it('rolls minutes into hours past sixty', () => {
    expect(formatMinutes(59)).toBe('59 min')
    expect(formatMinutes(75)).toBe('1h 15m')
  })
})
