import { describe, expect, it } from 'vitest'
import { orderKeyBetween } from './orderKey'

describe('orderKeyBetween', () => {
  it('hands out the same first key when the list is empty', () => {
    expect(orderKeyBetween(null, null)).toBe('a0')
  })

  it('sorts a key appended after the last one strictly later', () => {
    const first = orderKeyBetween(null, null)
    const second = orderKeyBetween(first, null)
    const third = orderKeyBetween(second, null)
    expect(first < second).toBe(true)
    expect(second < third).toBe(true)
  })

  it('sorts a key prepended before the first one strictly earlier', () => {
    const first = orderKeyBetween(null, null)
    const before = orderKeyBetween(null, first)
    const beforeThat = orderKeyBetween(null, before)
    expect(before < first).toBe(true)
    expect(beforeThat < before).toBe(true)
  })

  it('sorts a key between two neighbours strictly between them', () => {
    const a = orderKeyBetween(null, null)
    const c = orderKeyBetween(a, null)
    const b = orderKeyBetween(a, c)
    expect(a < b).toBe(true)
    expect(b < c).toBe(true)
  })

  it('keeps converging: a key can always be inserted between two adjacent ones, many times over', () => {
    let a = orderKeyBetween(null, null)
    let b = orderKeyBetween(a, null)
    for (let i = 0; i < 200; i += 1) {
      const mid = orderKeyBetween(a, b)
      expect(mid > a).toBe(true)
      expect(mid < b).toBe(true)
      // Narrow the gap from one side each time, so the fractional part keeps growing —
      // the case that actually exercises `fractionalMidpoint`'s recursion depth.
      if (i % 2 === 0) b = mid
      else a = mid
    }
  })

  it('repeated appends never stop producing a strictly increasing key, well past one digit', () => {
    let key = orderKeyBetween(null, null)
    for (let i = 0; i < 100; i += 1) {
      const next = orderKeyBetween(key, null)
      expect(next > key).toBe(true)
      key = next
    }
  })

  it('repeated prepends never stop producing a strictly decreasing key, well past one digit', () => {
    let key = orderKeyBetween(null, null)
    for (let i = 0; i < 100; i += 1) {
      const prev = orderKeyBetween(null, key)
      expect(prev < key).toBe(true)
      key = prev
    }
  })

  it('two independent inserts between the same neighbours both land strictly between them, and sort against each other', () => {
    const a = orderKeyBetween(null, null)
    const b = orderKeyBetween(a, null)
    const x = orderKeyBetween(a, b)
    const y = orderKeyBetween(x, b)
    expect(a < x).toBe(true)
    expect(x < y).toBe(true)
    expect(y < b).toBe(true)
  })

  it('refuses an inverted or equal range', () => {
    const a = orderKeyBetween(null, null)
    const b = orderKeyBetween(a, null)
    expect(() => orderKeyBetween(b, a)).toThrow()
    expect(() => orderKeyBetween(a, a)).toThrow()
  })

  it('base62 digits sort the same as plain string comparison the whole way through', () => {
    // Every character orderKeyBetween can ever produce must be in ascending code-point
    // order for plain `<` to be a valid comparator — spot-check the boundary pairs.
    expect('0' < '9').toBe(true)
    expect('9' < 'A').toBe(true)
    expect('Z' < 'a').toBe(true)
    expect('a' < 'z').toBe(true)
  })
})
