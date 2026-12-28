import { describe, expect, it } from 'vitest'
import { countedOf, joinRepeat, partRepeats, yesOnce, type Counted } from './count'
import type { StudioDocument } from './document'
import { nextRepeat } from './repeats'

const pile = (...lines: string[]): StudioDocument => ({ counted: lines.map((text, at) => ({ id: `e${at}`, pile: 'p', text, answer: 'yes' })) }) as unknown as StudioDocument
const others = ['Studio for rent near the university, water included, 4,200 a month', 'Ground floor with garden, pets welcome, 7,500', 'Bright room in a shared flat, 2,100, bills shared']
const two = (doc: StudioDocument) => nextRepeat(countedOf(doc))?.map(({ id }) => id) ?? null
const flats = pile('Furnished one-bedroom, 6,000 a month, two months deposit', ...others, 'One-bedroom furnished flat, 6,000, deposit of two months')

describe('two examples that look like the same thing', () => {
  it('are found in either language, with their spelling and the words before them', () => {
    expect(two(flats)).toEqual(['e0', 'e4'])
    expect(two(pile('شقة مفروشة غرفة واحدة، ٦٠٠٠ في الشهر', 'دور أرضي بحديقة صغيرة، ٧٥٠٠', 'الشقه المفروشه بغرفة واحده، 6000 شهرياً', 'غرفتين وصالة، ٥٣٠٠، بدون سمسار'))).toEqual(['e0', 'e2'])
  })

  it('are not two with other numbers, nor two with little in common', () => {
    expect(two(pile('Two-bedroom flat close to the metro, 5,000 a month', ...others, 'Two-bedroom flat close to the metro, 6,000 a month'))).toBeNull()
    expect(two(pile(...others))).toBeNull()
  })

  it('are looked for only among those answered Yes', () => {
    const doc = { counted: countedOf(flats).map((one) => (one.id === 'e4' ? { ...one, answer: 'no' } : one)) } as unknown as StudioDocument
    expect(two(doc)).toBeNull()
  })

  it('are asked about once, whichever the answer', () => {
    expect(two(joinRepeat(flats, 'e4', 'e0', true))).toBeNull()
    expect(two(joinRepeat(flats, 'e4', 'e0', false))).toBeNull()
    expect(two(partRepeats(joinRepeat(flats, 'e4', 'e0', true), new Set(['e0', 'e4'])))).toEqual(['e0', 'e4'])
  })
})

describe('the ones answered Yes, each once', () => {
  const read = (examples: Counted[]) => yesOnce(examples).map(({ one, with: same }) => [one.id, ...same.map(({ id }) => id)])

  it('keeps every example, whichever way round two people joined them', () => {
    const lines = countedOf(pile('a', 'b', 'c', 'd'))
    const joined = (to: Record<string, string>) => lines.map((one) => ({ ...one, ...(to[one.id] && { sameAs: to[one.id]! }) }))
    expect(read(joined({ e2: 'e0' }))).toEqual([['e0', 'e2'], ['e1'], ['e3']])
    expect(read(joined({ e0: 'e2', e2: 'e0' }))).toEqual([['e0', 'e2'], ['e1'], ['e3']])
    expect(read(joined({ e3: 'e2', e2: 'e1', e1: 'e3' }))).toEqual([['e0'], ['e1', 'e2', 'e3']])
  })

  it('lets go of one whose answer is no longer Yes, or that is gone', () => {
    const [a, b, c] = countedOf(pile('a', 'b', 'c')) as [Counted, Counted, Counted]
    expect(read([{ ...a, answer: 'no' }, { ...b, sameAs: a.id }, { ...c, sameAs: 'nobody' }])).toEqual([['e1'], ['e2']])
  })
})
