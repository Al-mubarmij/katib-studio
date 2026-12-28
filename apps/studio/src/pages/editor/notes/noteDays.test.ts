import { describe, expect, it } from 'vitest'
import { byDay, byMonth, dayOf, factsOf, timeOf } from './noteDays'

const now = new Date(2027, 0, 2, 0, 30)
const at = (...parts: [number, number, number, number, number]) => ({ updatedAt: new Date(...parts).toISOString() })

describe('the Notebook’s list by day (ADR 0262)', () => {
  it('goes by the calendar: half an hour ago, before midnight, was yesterday', () => {
    expect(dayOf(at(2027, 0, 2, 0, 5).updatedAt, now)).toBe('Today')
    expect(dayOf(at(2027, 0, 1, 23, 59).updatedAt, now)).toBe('Yesterday')
    // A clock that is ahead of this one.
    expect(dayOf(at(2027, 0, 2, 9, 0).updatedAt, now)).toBe('Today')
  })
  it('names a month, with its year when it is another', () => {
    expect(byDay([at(2027, 0, 2, 0, 5), at(2026, 11, 31, 9, 0), at(2026, 11, 3, 9, 0), at(2026, 10, 30, 9, 0)], now).map(({ label, notes }) => [label, notes.length])).toEqual([
      ['Today', 1],
      ['December 2026', 2],
      ['November 2026', 1],
    ])
  })
  it('says the time for the first two days and the date after', () => {
    expect(timeOf(at(2027, 0, 1, 14, 4).updatedAt, now)).toMatch(/2:04/)
    expect(timeOf(at(2026, 11, 3, 14, 4).updatedAt, now)).toMatch(/Dec.*2026|2026.*Dec/)
  })
  it('says what went out by its month, and under each its kind and its day', () => {
    const out = (...parts: [number, number, number, number, number]) => ({ ...at(2026, 0, 1, 9, 0), kind: 'X · Thread', publishedAt: at(...parts).updatedAt })
    const rows = [out(2027, 0, 2, 0, 5), out(2027, 0, 1, 23, 0), out(2026, 11, 26, 9, 0), out(2026, 11, 3, 9, 0)]
    expect(byMonth(rows, now).map(({ label, notes }) => [label, notes.length])).toEqual([['January', 2], ['December 2026', 2]])
    expect(rows.slice(0, 2).map((row) => factsOf(row, now))).toEqual([['X · Thread', 'today'], ['X · Thread', 'yesterday']])
    expect(factsOf(rows[2]!, now)[1]).toMatch(/26/)
    expect(factsOf({ ...at(2027, 0, 1, 14, 4), kind: 'X · Post' }, now)[1]).toBe('X · Post')
    expect(factsOf({ ...at(2027, 0, 1, 14, 4), kind: null }, now)).toHaveLength(1)
  })
})
