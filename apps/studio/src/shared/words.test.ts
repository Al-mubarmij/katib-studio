import { describe, expect, it } from 'vitest'
import { alphabetical, apart, holdsTyped, sameName } from './words'

describe('the writer’s words looked for, in order, and in a row (ADR 0243 points 5 and 8)', () => {
  it('finds Arabic with or without its marks and its hamza, and either kind of figure', () => {
    expect(holdsTyped('ارتفع', 'أرتفعَ الماء')).toBe(true)
    expect(holdsTyped('أرتفع', 'ارتفع الماء')).toBe(true)
    expect(holdsTyped('25', 'سنة ٢٥')).toBe(true)
    expect(holdsTyped('NILE', 'Down the Nile')).toBe(true)
    expect(holdsTyped('  ', 'anything')).toBe(true)
    expect(holdsTyped('بحر', 'النيل')).toBe(false)
    expect(sameName('أحمد ', 'احمد')).toBe(true)
  })

  it('puts Arabic in the order of its letters, whichever hamza an alef carries', () => {
    const names = ['بيت', 'أحمد', 'آدم', 'ابن', 'تمر']
    expect([...names].sort(alphabetical(names))).toEqual(['آدم', 'ابن', 'أحمد', 'بيت', 'تمر'])
    expect(['Part 10', 'part 2'].sort(alphabetical(['Part 10', 'part 2']))).toEqual(['part 2', 'Part 10'])
  })

  it('sets each name of a row apart where one is Arabic, and leaves plain English as it is', () => {
    expect(apart(['Lina', '', undefined, 'Sami'])).toBe('Lina, Sami')
    expect(apart(['أمل', 'Lina'])).toBe('\u2068أمل\u2069, \u2068Lina\u2069')
  })
})
