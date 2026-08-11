import { describe, expect, it } from 'vitest'
import {
  countWords,
  formatMinutes,
  formatTickerReadout,
  runtimeMinutesForText,
} from './runtime'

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
