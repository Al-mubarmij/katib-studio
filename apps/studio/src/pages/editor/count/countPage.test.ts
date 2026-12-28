import { describe, expect, it } from 'vitest'
import { countWords } from './countWords'
import { wordsIn } from './useCount'

/** THE COUNT'S PAGE, the parts of it with no screen (ADR 0261). The rest is `e2e/count.spec.ts`. */

describe('the words in a file', () => {
  const said = 'السعر عند الاتصال'

  it('are read in the code page the file was saved in', () => {
    expect(wordsIn(new TextEncoder().encode(said))).toBe(said)
    // Excel's own two for Arabic: its Unicode text, and the computer's code page.
    const wide = new Uint8Array(2 + said.length * 2)
    wide.set([0xff, 0xfe])
    ;[...said].forEach((letter, at) => new DataView(wide.buffer).setUint16(2 + at * 2, letter.charCodeAt(0), true))
    expect(wordsIn(wide)).toBe(said)
    expect(wordsIn(new Uint8Array([0xc7, 0xe1, 0xd3, 0xda, 0xd1]))).toBe('السعر')
  })

  it('are none in a picture or a program’s own file', () => {
    expect(wordsIn(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0]))).toBeNull()
    expect(wordsIn(new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14, 0, 0, 0]))).toBeNull()
  })
})

describe('the page’s own words', () => {
  it('follow the question, and the project while there is none', () => {
    expect(countWords('هل يذكر الإعلان السعر؟', 'en', null)).toMatchObject({ dir: 'rtl', lang: 'ar', yes: 'نعم', no: 'لا' })
    expect(countWords('Does it say the price?', 'ar', null)).toMatchObject({ dir: 'ltr', lang: 'en', yes: 'Yes', no: 'No' })
    expect(countWords('', 'ar-SD', null)).toMatchObject({ dir: 'rtl', lang: 'ar' })
    expect(countWords('', undefined, null)).toMatchObject({ dir: 'ltr', lang: 'en' })
  })

  it('write numbers and days in the numerals the project chose', () => {
    expect(countWords('كم؟', 'ar', { metadata: { numerals: 'arab' } }).number(31)).toBe('٣١')
    expect(countWords('كم؟', 'ar', null).day('2026-12-27')).toBe('27 ديسمبر 2026')
    expect(countWords('How many?', 'en', null).number(31)).toBe('31')
    expect(countWords('How many?', 'en', null).day('2026-13-45')).toBe('')
  })
})
