import { describe, expect, it } from 'vitest'
import { applyFindingFix } from './findingPlace'
import { dismissFinding, partitionDismissedFindings } from './findingDismissals'
import { numberNamed, numbersNoFactHolds } from './factNumbers'
import type { Section, StudioDocument } from './document'
import { keepBeside, newFact, numbersBeside, dropBeside, sayFact, setFactField, settleFact, type Fact } from './projectFacts'

const T = (day: number) => `2026-01-${String(day).padStart(2, '0')}T09:00:00.000Z`
const fact = (id: string, words: string, other?: string): Fact => {
  const one = newFact(words, 'en', { id, now: T(1), wordingId: `${id}-1` })
  return other ? sayFact(one, /\p{Script=Arabic}/u.test(other) ? 'ar' : 'en', other, { id: `${id}-2`, now: T(1) }) : one
}
const page = (...bodies: string[]): StudioDocument =>
  ({ id: 'd', title: 'Page', formatId: 'f', status: 'draft', createdAt: T(1), updatedAt: T(1), sections: bodies.map((body, i): Section => ({ id: `s${i}`, title: '', body })) }) as StudioDocument
const words = (facts: readonly Fact[], line: string) => numbersNoFactHolds(page(line), facts).map(({ at }) => line.slice(at!.start, at!.end))
/** The line once the finding's one correction is pressed. */
const mended = (facts: readonly Fact[], line: string) => {
  const doc = page(line)
  return applyFindingFix(doc, numbersNoFactHolds(doc, facts)[0]!).sections[0]!.body
}

describe('a price no fact holds (ADR 0259 point 5)', () => {
  const price = { ...fact('price', '109 ريالات', '109 riyals'), name: 'The price' }
  it.each([
    ['It costs 119 riyals a month.', 'It costs 109 riyals a month.'],
    ['العضوية بسعر 119 ريالًا في الشهر.', 'العضوية بسعر 109 ريالات في الشهر.'],
    ['العضوية بسعر ١١٩ ريالًا في الشهر.', 'العضوية بسعر ١٠٩ ريالات في الشهر.'],
    ['١١٩ ر.س', '١٠٩ ر.س'],
    ['SAR 119 a month', 'SAR 109 a month'],
    ['بـ١١٩ ريالًا', 'بـ١٠٩ ريالات'],
    ['The 1,109 riyals', 'The 109 riyals'],
    ['السعر ١٬٠٩٠ ريالًا', 'السعر ١٠٩ ريالات'],
  ])('%s', (line, next) => expect(mended([price], line)).toBe(next))
  it('says which fact, and shows what the button will put there', () => {
    const [one] = numbersNoFactHolds(page('It costs 119 riyals.'), [price])
    expect(one).toMatchObject({ check: 'fact', message: 'No fact says “119 riyals”. “The price” is “109 riyals”.', fix: { was: '119 riyals', replacement: '109 riyals' } })
  })
  it.each(['109 riyals', '١٠٩ ر.س', '119 cups', '119 dollars', 'page 119', 'in 119 days', '119', 'on 11/9', 'room 119', '119%'])('is told nothing of: %s', (line) => expect(words([price], line)).toEqual([]))
  it('is told nothing where no fact decides a number of that kind', () => {
    expect(words([], '119 riyals')).toEqual([])
    expect(words([fact('a', 'roasted this week')], '119 riyals')).toEqual([])
    expect(words([fact('a', 'under 4 riyals')], '119 riyals')).toEqual([])
    expect(words([settleFact(price, 'overruled', { on: '2026-01-02', now: T(2) })], '119 riyals')).toEqual([])
  })
  it('holds what a fact said before, and what its condition says', () => {
    expect(words([sayFact(price, 'en', '129 riyals', { id: 'x', now: T(3) })], '109 riyals, now 129 riyals')).toEqual([])
    expect(words([setFactField(price, 'condition', 'delivery is 15 riyals')], 'Delivery: 15 riyals')).toEqual([])
  })
  it('names the nearest of two prices', () => {
    const list = { ...fact('list', '89 riyals until 17 March'), name: 'The list' }
    expect(mended([price, list], '119 riyals')).toBe('109 riyals')
    expect(mended([price, list], '88 riyals')).toBe('89 riyals')
  })
  it('of anything but money, only the same thing in the same words', () => {
    const days = fact('d', '30 days to change your mind')
    expect(words([days], 'You have 20 days to change your mind.')).toEqual(['20 days'])
    expect(mended([days], 'You have 20 days to change your mind.')).toBe('You have 30 days to change your mind.')
    expect(words([days, fact('c', '30 cups'), fact('g', '500 g')], 'Delivered in 2 days. 2 cups a day, 18 g each.')).toEqual([])
  })
})

describe('kept on purpose', () => {
  const price = fact('price', '109 riyals', '109 ريالات')
  it('once, for every page and every way it is written', () => {
    const line = 'Delivery is 15 riyals.'
    const [one] = numbersNoFactHolds(page(line), [price])
    const kept = keepBeside(price, numberNamed(one!.fact!.words), one!.fact!.words, T(2))
    expect(numbersBeside(kept)).toEqual([{ number: '15', words: '15 riyals', at: T(2) }])
    expect(words([kept], `${line} التوصيل ١٥ ريالًا، ر.س. SAR 15 or 119 riyals`)).toEqual(['119 riyals'])
    expect(words([dropBeside(kept, '15')], line)).toEqual(['15 riyals'])
    expect(numberNamed('١٥ ريالًا')).toBe('15')
  })
  it('at one place alone', () => {
    const doc = page('Delivery is 15 riyals.\nGift: 15 riyals.')
    const all = numbersNoFactHolds(doc, [price])
    expect(partitionDismissedFindings(dismissFinding(doc, all[0]!, 'instance'), all).kept).toEqual([all[1]])
  })
})
