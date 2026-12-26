import { describe, expect, it } from 'vitest'
import { capCount } from './caps'
import { ADDRESSES, COUNTED } from './xCount.published'
import { xAddresses, xCount } from './xCount'

describe('a post counted as X counts it (ADR 0258)', () => {
  it.each(COUNTED)('X’s own case: %s', (_case, post, length) => {
    expect(xCount(post)).toBe(length)
  })

  it.each(ADDRESSES)('X’s own case of an address: %s', (_case, text, addresses) => {
    expect(xAddresses(text).map(({ start, end }) => text.slice(start, end))).toEqual(addresses)
  })

  it('counts the examples of X’s page on counting', () => {
    // docs.x.com, Counting Characters, read 2026-12-26.
    expect(xCount('Hello, world! 👋')).toBe(16)
    expect(xCount('👍🏽')).toBe(2)
    expect(xCount('👨‍👩‍👧‍👦')).toBe(2)
    expect(xCount('cafe\u0301')).toBe(4)
    expect(xCount('你好')).toBe(4)
  })

  it('counts an Arabic letter as one, and each mark written on it as one more', () => {
    expect(xCount('قهوة')).toBe(4)
    expect(xCount('قَهْوَة')).toBe(7)
    expect(xCount('٩ ريالات')).toBe(8)
    expect(xCount('#قهوة_الرياض')).toBe(12)
  })

  it('counts a link as 23 in either language, and the mark that turns a line as two', () => {
    expect(xCount('احجز: https://rawa.sa/ar/حجز')).toBe(6 + 23 + 3)
    expect(xCount('Book at rawa.sa/open.')).toBe(8 + 23 + 1)
    expect(xCount('\u200Frawa')).toBe(6)
  })

  it('is asked for by a cap that says so, and by no other', () => {
    const cap = { max: 280, countedIn: 'x' as const, limitSource: '' }
    expect(capCount('We are open 🎉 rawa.sa', cap, xCount)).toMatchObject({ used: 38, remaining: 242 })
    expect(capCount('We are open 🎉 rawa.sa', { max: 280, limitSource: '' }, xCount).used).toBe(21)
  })
})
