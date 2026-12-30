import { describe, expect, it } from 'vitest'
import { guessedParts, levelRows } from './levelRows'

const page = (prefix: string, ...roles: (string | undefined)[]) => roles.map((role, at) => ({ id: `${prefix}${at + 1}`, ...(role && { role }) }))
const said = (rows: ReturnType<typeof levelRows>) => rows.map(({ left = '-', right = '-', elsewhere }) => `${left} ${right}${elsewhere ? ` (${elsewhere})` : ''}`)

describe('two pages, level', () => {
  it('puts the same role level, and leaves a gap where one page has none', () => {
    expect(said(levelRows(page('e', 'hero', 'refunds', 'price', 'cta'), page('a', 'hero', 'price', 'guests', 'cta')))).toEqual(['e1 a1', 'e2 -', 'e3 a2', '- a3', 'e4 a4'])
  })
  it('takes a role that is there more than once in its order: five here and three there', () => {
    expect(said(levelRows(page('e', 'faq', 'faq', 'faq', 'faq', 'faq'), page('a', 'faq', 'faq', 'faq')))).toEqual(['e1 a1', 'e2 a2', 'e3 a3', 'e4 -', 'e5 -'])
  })
  it('goes by what the writer said over the role', () => {
    const right = page('a', 'faq', 'faq')
    expect(said(levelRows(page('e', 'faq', 'faq', 'faq'), [right[0]!, { ...right[1]!, 'also:e3': true } as never]))).toEqual(['e1 a1', 'e2 -', 'e3 a2'])
  })
  it('says where one is that stands in another order', () => {
    expect(said(levelRows(page('e', 'hero', 'price', 'proof', 'cta'), page('a', 'hero', 'proof', 'cta', 'price')))).toEqual(['e1 a1', 'e2 - (a4)', 'e3 a2', 'e4 a3', '- a4 (e2)'])
  })
  it('puts parts of no role in their order', () => {
    expect(said(levelRows(page('e', undefined, 'hero', undefined), page('a', undefined, undefined)))).toEqual(['e1 a1', 'e2 -', 'e3 a2'])
  })
  it('knows which are matched by a guess: by their order, of a kind the two have a different number of', () => {
    const five = page('e', 'hero', 'faq', 'faq', 'faq', 'faq', 'faq')
    expect(guessedParts(five, page('a', 'hero', 'faq', 'faq', 'faq'))).toEqual(['e2', 'e3', 'e4'])
    expect(guessedParts(five, page('a', 'hero', 'faq', 'faq', 'faq', 'faq', 'faq'))).toEqual([])
    // A kind only one of them has is matched with nothing.
    expect(guessedParts(five, page('a', 'hero'))).toEqual([])
    const said = page('a', 'faq', 'faq').map((part, at) => ({ ...part, [`also:e${at + 4}`]: true }))
    expect(guessedParts(five, said as never)).toEqual([])
  })
  it('is quick on ninety', () => {
    const roles = Array.from({ length: 90 }, (_, at) => `role${at % 7}`)
    const from = performance.now()
    expect(levelRows(page('e', ...roles), page('a', ...roles.slice(3)))).toHaveLength(levelRows(page('e', ...roles), page('a', ...roles.slice(3))).length)
    expect(performance.now() - from).toBeLessThan(200)
  })
})
