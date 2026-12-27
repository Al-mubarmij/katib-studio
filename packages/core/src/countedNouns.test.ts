import { describe, expect, it } from 'vitest'
import { formAfter, inArabicWords, inEnglishWords, inTheDigitsOf, isSameNoun, nounAfter, nounFor, numberIn, spelledOut } from './countedNouns'

/** A number and the noun it counts (ADR 0258 point 13). The rules are the grammars' and CLDR's. */
const after = (text: string, number: number) => {
  const noun = nounAfter(text)!
  const now = nounFor(noun, number)
  return noun.gap + now.noun + noun.between + now.adjective
}

describe('the noun changes with its number', () => {
  it('takes the plural after 3 to 10 and each number ending in one, the singular with its tanween after 11 to 99, and the plain one after a hundred', () => {
    expect([3, 10, 103, 109, 1005].map(formAfter)).toEqual(['few', 'few', 'few', 'few', 'few'])
    expect([11, 89, 99, 111, 1250].map(formAfter)).toEqual(['many', 'many', 'many', 'many', 'many'])
    expect([100, 200, 1000, 1500, 102].map(formAfter)).toEqual(['one', 'one', 'one', 'one', 'one'])
    // One and two are said by the noun itself.
    expect([1, 2, 0, 1.5].map(formAfter)).toEqual([null, null, null, null])
  })
  it.each([
    [' ريالًا', 109, ' ريالات'],
    [' ريالا', 109, ' ريالات'],
    [' ريالاً', 100, ' ريال'],
    [' ريالات', 95, ' ريالًا'],
    [' ريال', 99, ' ريالًا'],
    [' يومًا', 7, ' أيام'],
    [' ايام', 14, ' يومًا'],
    [' ليرة', 109, ' ليرات'],
    [' ليرات', 89, ' ليرة'],
    [' كوبًا', 5, ' أكواب'],
    ['\u00a0درهمًا', 110, '\u00a0دراهم'],
  ])('%s after %i is %s', (text, number, words) => expect(after(text, number)).toBe(words))
  it('takes what is said of the noun with it', () => {
    expect(after(' ريالًا سعوديًا في الشهر', 109)).toBe(' ريالات سعودية')
    expect(after(' ريالات سعودية', 95)).toBe(' ريالًا سعوديًا')
    expect(after(' ريالًا سعوديًا', 100)).toBe(' ريال سعودي')
    expect(after(' ليرة سورية', 5)).toBe(' ليرات سورية')
    // What follows and is not said of it is not touched.
    expect(nounAfter(' ريالًا فقط')).toMatchObject({ noun: 'ريالًا', adjective: '' })
  })
  it('leaves a noun it does not have as it was written, and one that already fits', () => {
    expect(after(' كبسولةً', 109)).toBe(' كبسولةً')
    expect(after(' شهور', 5)).toBe(' شهور')
    expect(after(' ريالا', 12)).toBe(' ريالا')
  })
  it('counts nothing where the next word is not counted', () => {
    expect([' في الشهر', ' حتى نهاية مارس', ' والتوصيل علينا', ' للفنجان', '', '.', ' SAR', '، ريال', ' الشهر'].map(nounAfter)).toEqual(Array(9).fill(null))
    expect(nounAfter(' وردة')).toBeNull()
  })
  it('knows the same noun in another form, and one it does not have by how it begins', () => {
    const noun = nounAfter(' ريالًا')!
    expect(isSameNoun(noun, 'ريالات')).toBe(true)
    expect(isSameNoun(noun, 'درهم')).toBe(false)
    expect(isSameNoun(nounAfter(' كبسولة')!, 'كبسولات')).toBe(true)
  })
})

describe('a number written in words', () => {
  const masc = { fem: false, subject: false, alef: false }
  it.each([
    [89, 'تسعة وثمانين'],
    [109, 'مئة وتسعة'],
    [100, 'مئة'],
    [5, 'خمسة'],
    [12, 'اثني عشر'],
    [15, 'خمسة عشر'],
    [21, 'واحد وعشرين'],
    [250, 'مئتين وخمسين'],
    [349, 'ثلاثمئة وتسعة وأربعين'],
    [1500, 'ألف وخمسمئة'],
    [3000, 'ثلاثة آلاف'],
  ])('%i is %s', (number, words) => expect(inArabicWords(number, masc)).toBe(words))
  it('takes the other gender from what it counts, and the ending the sentence asks for', () => {
    expect(inArabicWords(89, { ...masc, fem: true })).toBe('تسع وثمانين')
    expect(inArabicWords(89, { ...masc, subject: true })).toBe('تسعة وثمانون')
    expect(inArabicWords(12, { ...masc, fem: true, subject: true })).toBe('اثنتا عشرة')
    expect(inArabicWords(18, { ...masc, fem: true })).toBe('ثماني عشرة')
    expect(inArabicWords(200, { ...masc, alef: true })).toBe('مائتين')
    expect([1, 2, 10_000, 4.5].map((number) => inArabicWords(number, masc))).toEqual([null, null, null, null])
  })
  it('in English too', () => {
    expect([89, 109, 100, 14, 1250].map((number) => inEnglishWords(number, { and: true, hyphen: true }))).toEqual(['eighty-nine', 'one hundred and nine', 'one hundred', 'fourteen', 'one thousand two hundred and fifty'])
    expect(inEnglishWords(109, { and: false, hyphen: true })).toBe('one hundred nine')
  })
  it('is written again in the way it was found', () => {
    const found = spelledOut(89).find(({ words }) => words === 'تسع وثمانون')!
    expect(found.as(109, undefined)).toBe('مئة وتسع')
    expect(found.as(95, undefined)).toBe('خمس وتسعون')
    expect(spelledOut(89).find(({ words }) => words === 'eighty nine')!.as(95, undefined)).toBe('ninety five')
  })
})

it('reads the whole number a text begins with, in any of the three families of digits', () => {
  expect(numberIn('109 ريالات')).toEqual({ number: 109, rest: 'ريالات' })
  expect(numberIn('١٠٩')).toEqual({ number: 109, rest: '' })
  expect(numberIn('1,500')).toEqual({ number: 1500, rest: '' })
  expect(['89.5', 'price', '', '-4'].map(numberIn)).toEqual([null, null, null, null])
})

it('writes the new digits in the family of the old', () => {
  expect(inTheDigitsOf('٨٩', '109')).toBe('١٠٩')
  expect(inTheDigitsOf('89', '109')).toBe('109')
  expect(inTheDigitsOf('price', '109')).toBe('109')
})
