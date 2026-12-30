import { describe, expect, it } from 'vitest'
import type { Counted } from './count'
import { proofLines, proofOf, proofPage, type ProofWords } from './countProof'
import type { MaterialItem } from './document'

const WORDS: ProofWords = {
  yes: 'Yes', no: 'No', out: 'Out', pile: 'Pile', lang: 'en',
  of: (n) => `of ${n}`, once: (n) => `${n} without the repeats`, number: String,
  day: (day) => `d ${day}`, wholeDay: (day) => `day ${day}`,
}
const one = (id: string, text: string, answer?: Counted['answer'], more: Partial<Counted> = {}): Counted => ({ id, pile: 'p', text, ...(answer && { answer }), ...more })
const DOC = {
  title: 'Does it say the price?',
  piles: [{ id: 'p', name: 'Flats', day: '2026-12-26' }, { id: 'later', name: 'Not started' }],
  counted: [
    one('1', 'Studio, 4,200', 'yes', { from: 'Khalid', address: 'https://a.example/1' }),
    one('2', 'Ring for the price', 'no'),
    one('3', 'Studio,\n 4,200 a month', 'yes', { sameAs: '1' }),
    one('4', 'A car', 'out'),
    one('5', 'Not asked yet'),
    one('6', 'Two rooms, 5,300', 'yes'),
  ],
}
const material = (): MaterialItem => {
  const { title, body, proof } = proofOf(DOC, WORDS)!
  return { id: 'm', sources: [], title, body, proof }
}

describe('a count written out (ADR 0261)', () => {
  it('is the question, the number with what it is out of, the pile, its day, and every example under its answer', () => {
    const written = proofOf(DOC, WORDS)!
    expect(written.title).toBe('3 of 4, d 2026-12-26')
    expect(written.body.split('\n')).toEqual([
      'Does it say the price?', '3 of 4', 'Flats', 'day 2026-12-26', '2 without the repeats',
      '', 'Yes', 'Studio, 4,200', 'Khalid', 'https://a.example/1', 'Studio, 4,200 a month', 'Two rooms, 5,300',
      '', 'No', 'Ring for the price',
      '', 'Out', 'A car',
    ])
    expect(written.body.slice(written.number.start, written.number.end)).toBe('3 of 4')
    expect(proofLines(material())!.map(({ kind }) => kind)).toEqual([
      'question', 'number', 'pile', 'day', 'once', 'empty', 'answer', 'example', 'from', 'address', 'same', 'example', 'empty', 'answer', 'example', 'empty', 'answer', 'example',
    ])
  })

  it('says each line where it stands in the words', () => {
    const held = material()
    expect(proofLines(held)!.map(({ start, end }) => held.body.slice(start, end))).toEqual(held.body.split('\n'))
  })

  it('has every pile that was counted, and a day in its name only where they share one', () => {
    const two = { ...DOC, piles: [DOC.piles[0]!, { id: 'q', name: 'Last year', day: '2025-12-26' }], counted: [...DOC.counted, one('7', 'Room', 'no', { pile: 'q' })] }
    const written = proofOf(two, { ...WORDS, lang: 'ar' })!
    expect(written.title).toBe('3 of 4، 0 of 1')
    expect(written.body).toContain('\n\n0 of 1\nLast year\nday 2025-12-26\n\nNo\nRoom')
    const sameDay = { ...two, piles: [DOC.piles[0]!, { id: 'q', name: 'Last year', day: '2026-12-26' }] }
    expect(proofOf(sameDay, WORDS)!.title).toBe('3 of 4, 0 of 1, d 2026-12-26')
  })

  it('has a list each time it was counted, the newest first', () => {
    const again = { ...DOC, piles: [DOC.piles[0]!, { id: 'q', name: 'Flats', day: '2027-01-27', follows: 'p' }], counted: [...DOC.counted, one('7', 'Room', 'no', { pile: 'q' })] }
    const written = proofOf(again, WORDS)!
    expect(written.title).toBe('0 of 1, 3 of 4')
    expect(written.body.slice(written.number.start, written.number.end)).toBe('0 of 1')
    expect(written.body).toContain('0 of 1\nFlats\nday 2027-01-27\n\nNo\nRoom\n\n3 of 4\nFlats\nday 2026-12-26')
  })

  it('is nothing before a pile is counted, and words like any others once the two do not agree', () => {
    expect(proofOf({ ...DOC, piles: [DOC.piles[1]!] }, WORDS)).toBeNull()
    const held = material()
    expect(proofLines({ ...held, body: `${held.body}\nA line more` })).toBeNull()
  })

  it('makes no link of an address from a file somebody sent that is not a web address', () => {
    const sent: MaterialItem = { id: 'm', title: 't', sources: [], body: 'Yes\nA flat\njavascript:alert(1)', proof: 'hea' }
    expect(proofLines(sent)!.at(-1)!.kind).toBe('address')
    const page = proofPage([sent], 'Prices', { code: 'en', dir: 'ltr' })
    expect(page).toContain('javascript:alert(1)')
    expect(page).not.toContain('href')
  })

  it('goes out as a page, its words as words and only a web address as a link', () => {
    const held = proofOf({ ...DOC, title: '<b>Q</b>', counted: [one('1', '<script>alert(1)</script>', 'yes', { address: 'https://a.example/?a=1&b=2' }), one('2', 'شقة بالسعر', 'no')] }, WORDS)!
    const page = proofPage([{ id: 'm', sources: [], ...held }], 'Prices', { code: 'en', dir: 'ltr' })
    expect(page).not.toContain('<script>')
    expect(page).not.toContain('<b>')
    expect(page).toContain('<a dir="ltr" href="https://a.example/?a=1&amp;b=2">')
    expect(page).toMatch(/<p class="number" dir="ltr">1 of 2<\/p>/)
    expect(page).toMatch(/<p class="example" dir="rtl"[^>]*>شقة بالسعر<\/p>/)
    expect(page.match(/<ul>/g)).toHaveLength(2)
    expect(page.match(/<\/ul>/g)).toHaveLength(2)
  })
})
