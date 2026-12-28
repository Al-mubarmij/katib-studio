import { describe, expect, it } from 'vitest'
import { addToPile, answerExample, countedOf, examplesIn, namePile, nextToAsk, pilesOf, PILE_LIMIT, setAside, startPile, tallyOf } from './count'
import type { StudioDocument } from './document'

const blank = { id: 'd', title: 'Does it say the price?', sections: [] } as unknown as StudioDocument
const mint = () => {
  let next = 0
  return () => `e${(next += 1)}`
}
const line = (text: string, aside?: true) => ({ text, ...(aside && { aside }) })
const counting = startPile(addToPile(blank, { id: 'p', name: 'Flats' }, ['a', 'b', 'c', 'd'].map((text) => line(text)), mint()), 'p', '2026-12-27')

describe('a list brought in', () => {
  it('makes a pile, keeps its order, and names the pile once', () => {
    const doc = addToPile(addToPile(blank, { id: 'p' }, [line('one')], mint()), { id: 'p', name: 'Flats' }, [line('two')], () => 'later')
    expect(pilesOf(doc)).toEqual([{ id: 'p', name: 'Flats' }])
    expect(examplesIn(doc, 'p').map(({ text }) => text)).toEqual(['one', 'two'])
    expect(pilesOf(addToPile(namePile(doc, 'p', 'Rents'), { id: 'p', name: 'Another' }, [line('three')], () => 'x'))[0]!.name).toBe('Rents')
  })

  it('takes three hundred and no more, however many times one is brought', () => {
    const many = Array.from({ length: PILE_LIMIT - 1 }, (_, at) => line(String(at)))
    const ids = mint()
    const nearly = addToPile(blank, { id: 'p' }, many, ids)
    const full = addToPile(nearly, { id: 'p' }, [line('last'), line('over'), line('left out', true)], ids)
    expect(examplesIn(full, 'p').filter(({ aside }) => !aside).at(-1)!.text).toBe('last')
    expect(examplesIn(full, 'p')).toHaveLength(PILE_LIMIT + 1)
    expect(addToPile(full, { id: 'p' }, [line('over')], ids)).toBe(full)
  })

  it('lets go of the lines left out when counting starts, and keeps those put back', () => {
    const doc = addToPile(blank, { id: 'p' }, [line('a'), line('More', true), line('b'), line('BBC', true)], mint())
    const back = setAside(doc, new Set(['e2']), false)
    expect(examplesIn(back, 'p')[1]).toEqual({ id: 'e2', pile: 'p', text: 'More' })
    const started = startPile(setAside(back, new Set(['e1']), true), 'p', '2026-12-27')
    expect(examplesIn(started, 'p').map(({ text }) => text)).toEqual(['More', 'b'])
    expect(pilesOf(started)[0]!.day).toBe('2026-12-27')
  })
})

describe('answering', () => {
  it('keeps one answer to an example, takes it back, and touches no other', () => {
    const yes = answerExample(counting, 'e2', 'yes')
    expect(countedOf(yes).map(({ answer }) => answer)).toEqual([undefined, 'yes', undefined, undefined])
    expect(countedOf(answerExample(yes, 'e2', undefined))[1]).toEqual({ id: 'e2', pile: 'p', text: 'b' })
    expect(answerExample(yes, 'e2', 'yes')).toBe(yes)
    expect(answerExample(yes, 'gone', 'yes')).toBe(yes)
  })

  it('counts yes among the ones asked, and one taken out in neither', () => {
    const doc = answerExample(answerExample(answerExample(counting, 'e1', 'yes'), 'e2', 'no'), 'e3', 'out')
    expect(tallyOf(examplesIn(doc, 'p'))).toEqual({ yes: 1, of: 2, left: 1 })
  })

  it('asks the next one after this, then the ones passed over', () => {
    const doc = answerExample(answerExample(counting, 'e2', 'yes'), 'e4', 'no')
    const examples = examplesIn(doc, 'p')
    expect(nextToAsk(examples, 'e1')).toBe('e3')
    expect(nextToAsk(examples, 'e4')).toBe('e1')
    expect(nextToAsk(examplesIn(answerExample(answerExample(doc, 'e1', 'no'), 'e3', 'no'), 'p'), 'e3')).toBeNull()
  })
})

it('reads past what is damaged, and lets no address through but http', () => {
  expect(pilesOf({ piles: [null, { name: 'x' }, { id: 'p' }] })).toEqual([{ id: 'p', name: '' }])
  expect(
    countedOf({
      counted: ['x', { id: 'a', pile: 'p' }, { id: 'b', pile: 'p', text: 'words', answer: 'maybe', address: 'javascript:alert(1)', aside: 'yes', from: 4 }, { id: 'c', pile: 'p', text: 'more', answer: 'out', address: 'https://example.org' }],
    }),
  ).toEqual([
    { id: 'b', pile: 'p', text: 'words' },
    { id: 'c', pile: 'p', text: 'more', answer: 'out', address: 'https://example.org' },
  ])
})
