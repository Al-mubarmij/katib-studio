import { describe, expect, it } from 'vitest'
import { addToPile, answerExample, COUNT_BYTES, closedPiles, countedOf, examplesIn, joinRepeat, keepClosed, listsOf, namePile, nextToAsk, partRepeats, pilesOf, PILE_LIMIT, setAside, startPiles, tallyOf } from './count'
import type { StudioDocument } from './document'

const blank = { id: 'd', title: 'Does it say the price?', sections: [] } as unknown as StudioDocument
const mint = () => {
  let next = 0
  return () => `e${(next += 1)}`
}
const line = (text: string, aside?: true) => ({ text, ...(aside && { aside }) })
const counting = startPiles(addToPile(blank, { id: 'p', name: 'Flats' }, ['a', 'b', 'c', 'd'].map((text) => line(text)), mint()), '2026-12-27')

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
    const started = startPiles(setAside(back, new Set(['e1']), true), '2026-12-27')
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

describe('counted again', () => {
  const ids = mint()
  const december = answerExample(startPiles(addToPile(blank, { id: 'dec', name: 'Flats' }, ['a', 'b', 'c'].map((text) => line(text)), ids), '2026-12-26'), 'e1', 'yes')
  const brought = addToPile(december, { id: 'jan', name: 'Flats', follows: 'dec' }, [line('d')], ids)
  const january = startPiles(brought, '2027-01-27')

  it('leaves the older one open until the new one starts, and then nothing changes it', () => {
    expect(pilesOf(brought)[1]).toEqual({ id: 'jan', name: 'Flats', follows: 'dec' })
    expect(closedPiles(pilesOf(brought)).size).toBe(0)
    expect(countedOf(answerExample(brought, 'e2', 'no'))[1]!.answer).toBe('no')
    expect([...closedPiles(pilesOf(january))]).toEqual(['dec'])
    expect(answerExample(january, 'e2', 'no')).toBe(january)
    expect(answerExample(january, 'e1', undefined)).toBe(january)
    expect(joinRepeat(january, 'e2', 'e1', true)).toBe(january)
    expect(partRepeats(january, new Set(['e1', 'e2']))).toBe(january)
    expect(namePile(january, 'dec', 'Houses')).toBe(january)
    expect(countedOf(answerExample(january, 'e4', 'yes'))[3]!.answer).toBe('yes')
  })

  it('opens it again where the new list was all taken out', () => {
    const none = startPiles(setAside(brought, new Set(['e4']), true), '2027-01-27')
    expect(pilesOf(none).map(({ id }) => id)).toEqual(['dec'])
    expect(closedPiles(pilesOf(none)).size).toBe(0)
  })

  it('reads each list newest first, and one still to start before the rest', () => {
    const piles = [
      { id: 'dec', name: 'Flats', day: '2026-12-26' },
      { id: 'cars', name: 'Cars', day: '2026-12-27' },
      { id: 'feb', name: 'Flats', follows: 'jan' },
      { id: 'jan', name: 'Flats', day: '2027-01-27', follows: 'dec' },
      { id: 'jan-too', name: 'Flats', day: '2027-01-27', follows: 'dec' },
      { id: 'lost', name: 'Flats', day: '2027-01-27', follows: 'gone' },
    ]
    expect(listsOf(piles).map((list) => list.map(({ id }) => id))).toEqual([['feb', 'jan-too', 'jan', 'dec'], ['cars'], ['lost']])
    // Two that say they follow each other are read, and end.
    expect(listsOf([{ id: 'a', name: '', follows: 'b' }, { id: 'b', name: '', follows: 'a' }]).flat()).toHaveLength(2)
  })

  it('keeps a closed one from somebody’s own Undo, and lets the Undo of the Start open it', () => {
    const undone = { ...january, piles: pilesOf(january).map((pile) => (pile.id === 'dec' ? { ...pile, name: '' } : pile)), counted: countedOf(january).filter(({ id }) => id !== 'e2').map((one) => (one.id === 'e1' ? { id: 'e1', pile: 'dec', text: 'a' } : one.id === 'e4' ? { ...one, answer: 'no' as const } : one)) }
    const kept = keepClosed(january, undone)
    expect(examplesIn(kept, 'dec')).toEqual(examplesIn(january, 'dec'))
    expect(pilesOf(kept)).toEqual(pilesOf(january))
    expect(examplesIn(kept, 'jan')[0]!.answer).toBe('no')
    const own = answerExample(january, 'e4', 'no')
    expect(keepClosed(january, own)).toBe(own)
    expect(keepClosed(january, brought)).toBe(brought)
  })

  it('has room for a year of a hundred with the longest addresses, and stops before a count is too large to send', () => {
    const long = (n: number) => ({ text: `شقة غرفتين وصالة في الدور الثالث قريبة من المترو والسعر عند الاتصال ${n}`, from: 'سوق الشقق', address: `https://news.example/${'A'.repeat(745)}` })
    const year = (each: number) =>
      Array.from({ length: 12 }, (_, month) => month).reduce((doc, month) => addToPile(doc, { id: `m${month}`, ...(month && { follows: `m${month - 1}` }) }, Array.from({ length: each }, (_, n) => long(n)), () => crypto.randomUUID()), blank)
    expect(countedOf(year(100))).toHaveLength(1200)
    const full = year(300)
    expect(countedOf(full).length).toBeGreaterThan(1300)
    expect(new TextEncoder().encode(JSON.stringify(full.counted)).length).toBeLessThan(COUNT_BYTES)
  })
})
