import { afterEach, describe, expect, it, vi } from 'vitest'
import { premiereTimeText } from '@katib/core'
import { DAY, DAY_AND_TIME, DAY_AND_YEAR, relativeTime, TIME, when } from './when'

/** A reader whose browser is in this language. */
function browserIn(locale: string) {
  const own = new Intl.DateTimeFormat().resolvedOptions()
  vi.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions').mockReturnValue({ ...own, locale })
}

const AT = '2026-12-25T18:47:00'

describe('a date in the interface is in English, whatever the browser’s language (ADR 0243 §4)', () => {
  afterEach(() => vi.restoreAllMocks())

  it.each(['ar', 'ar-SA', 'ar-EG', 'fr-FR'])('%s', (locale) => {
    browserIn(locale)
    expect(when(AT, DAY)).toBe('Dec 25')
    expect(when(AT, DAY_AND_YEAR)).toBe('Dec 25, 2026')
    expect(when(AT, TIME)).toMatch(/^6:47\sPM$/)
    expect(when(AT, DAY_AND_TIME)).toMatch(/^Dec 25, 6:47\sPM$/)
    expect(when(AT)).toMatch(/^12\/25\/2026, 6:47:00\sPM$/)
    expect(premiereTimeText('2026-09-04T19:00')).toMatch(/^September 4, 2026 at 7:00\sPM$/)
  })

  it('in their own country’s form where the browser is in English', () => {
    browserIn('en-GB')
    expect(when(AT, DAY_AND_TIME)).toBe('25 Dec, 18:47')
  })

  it('and nothing, or what is asked for, where it is no moment', () => {
    expect(when('soon', DAY)).toBe('')
    expect(when('soon', DAY, '—')).toBe('—')
  })
})

describe('how long ago, the same words everywhere', () => {
  const ago = (seconds: number) => relativeTime(new Date(Date.parse(AT) - seconds * 1000).toISOString(), Date.parse(AT))
  it('reads', () => {
    expect([3, 45, 300, 3600, 7200, 90000, 3 * 86400, 8 * 86400, 40 * 86400, 800 * 86400].map(ago)).toEqual([
      'just now', '45s ago', '5 min ago', '1 hour ago', '2 hours ago', 'yesterday', '3 days ago', '1 week ago', '1 month ago', '2 years ago',
    ])
  })
})
