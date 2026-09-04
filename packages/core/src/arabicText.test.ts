import { describe, expect, it } from 'vitest'
import {
  ARABIC_PUNCTUATION_SWAPS,
  TATWEEL,
  findDetachedWaw,
  findLatinPunctuation,
  findPresentationForms,
  findSpaceBeforePunctuation,
  findTatweelRuns,
  isArabicDiacritic,
  stripArabicDiacritics,
} from './arabicText'
import { foldDigitsToWestern, numeralFamiliesIn } from './numerals'

describe('tatweel', () => {
  it('is U+0640 and is found as runs, not characters', () => {
    expect(TATWEEL).toBe('ـ')
    const text = 'الكـــتاب والقلـم'
    expect(findTatweelRuns(text)).toEqual([
      { start: 3, end: 6 },
      { start: 15, end: 16 },
    ])
    expect(text.slice(3, 6)).toBe('ـــ')
  })

  it('finds nothing in text that has none', () => {
    expect(findTatweelRuns('الكتاب والقلم')).toEqual([])
    expect(findTatweelRuns('')).toEqual([])
  })
})

describe('presentation forms', () => {
  it('finds a run of shaped letters', () => {
    // ﺍﻟﻜﺘﺎﺏ written in Arabic Presentation Forms-B, the shape a PDF paste arrives in.
    const shaped = 'ﺍﻟﻜﺘﺎﺏ'
    expect(findPresentationForms(`نص ${shaped} هنا`)).toEqual([{ start: 3, end: 9 }])
  })

  it('leaves ordinary Arabic, the byte-order mark, and Forms-A symbols alone', () => {
    expect(findPresentationForms('الكتاب')).toEqual([])
    // U+FEFF sits inside the same Unicode block but is a byte-order mark, not a letter.
    expect(findPresentationForms('﻿الكتاب')).toEqual([])
    // ﷽ (U+FDFD) and ﷲ (U+FDF2) are Forms-A symbols a writer may legitimately type.
    expect(findPresentationForms('﷽ ﷲ')).toEqual([])
  })
})

describe('punctuation Arabic writes its own way', () => {
  it('names three swaps and no more', () => {
    expect(ARABIC_PUNCTUATION_SWAPS.map((row) => row.latin)).toEqual([',', ';', '?'])
    expect(ARABIC_PUNCTUATION_SWAPS.map((row) => row.arabic)).toEqual(['،', '؛', '؟'])
  })

  it('finds a Latin comma and question mark, and leaves the borrowed marks alone', () => {
    const hits = findLatinPunctuation('ذهبت, ثم عدت. هل رأيت؟ نعم! لا: ربما?')
    expect(hits.map((hit) => hit.latin)).toEqual([',', '?'])
    expect(hits[0]).toMatchObject({ start: 4, end: 5, arabic: '،', name: 'ARABIC COMMA' })
  })

  it('finds a space sitting before a closing mark, in either script', () => {
    expect(findSpaceBeforePunctuation('ما رأيك ؟')).toEqual([{ start: 7, end: 9 }])
    expect(findSpaceBeforePunctuation('ما رأيك ?')).toEqual([{ start: 7, end: 9 }])
    expect(findSpaceBeforePunctuation('ما رأيك؟')).toEqual([])
  })
})

describe('the detached conjunction waw', () => {
  it('finds a lone waw with a space after it', () => {
    const text = 'ذهبت و عدت'
    expect(findDetachedWaw(text)).toEqual([{ start: 5, end: 7 }])
    expect(text.slice(5, 7)).toBe('و ')
  })

  it('never mistakes a waw inside or ending a word for a detached one', () => {
    expect(findDetachedWaw('والكتاب جميل')).toEqual([])
    expect(findDetachedWaw('هو ذهب')).toEqual([])
    expect(findDetachedWaw('دلو كبير')).toEqual([])
  })

  it('finds one after an opening bracket or a comma, where it also detaches', () => {
    expect(findDetachedWaw('(و الكتاب)')).toEqual([{ start: 1, end: 3 }])
  })
})

describe('diacritics', () => {
  it('recognises a vowel mark and not the letter under it', () => {
    expect(isArabicDiacritic('َ')).toBe(true) // FATHA
    expect(isArabicDiacritic('ّ')).toBe(true) // SHADDA
    expect(isArabicDiacritic('ٰ')).toBe(true) // SUPERSCRIPT ALEF
    expect(isArabicDiacritic('ا')).toBe(false)
    expect(isArabicDiacritic('́')).toBe(false) // a Latin combining acute
  })

  it('strips the marks and keeps every letter', () => {
    expect(stripArabicDiacritics('إِنْسَان')).toBe('إنسان')
    expect(stripArabicDiacritics('مَرْحَبًا بِالعَالَم')).toBe('مرحبا بالعالم')
  })

  it('keeps a hamza that arrived decomposed, because NFC composes it first', () => {
    // ا + U+0654 is the decomposed form of أ, and U+0654 is itself a nonspacing mark.
    expect(stripArabicDiacritics('أمان')).toBe('أمان')
  })

  it('leaves text with no Arabic marks exactly as it was', () => {
    expect(stripArabicDiacritics('الكتاب on the table')).toBe('الكتاب on the table')
    expect(stripArabicDiacritics('')).toBe('')
  })
})

describe('digit families', () => {
  it('reports which families appear, in a fixed order', () => {
    expect(numeralFamiliesIn('عام 2026')).toEqual(['latn'])
    expect(numeralFamiliesIn('عام ٢٠٢٦')).toEqual(['arab'])
    expect(numeralFamiliesIn('عام ۲۰۲۶')).toEqual(['arabext'])
    expect(numeralFamiliesIn('2026 و ١٤٤٧')).toEqual(['latn', 'arab'])
    expect(numeralFamiliesIn('لا أرقام هنا')).toEqual([])
  })

  it('folds Arabic digits, separators and the percent sign to one comparable spelling', () => {
    expect(foldDigitsToWestern('٣٫٥٪')).toBe('3.5%')
    expect(foldDigitsToWestern('١٬٢٣٤')).toBe('1,234')
    expect(foldDigitsToWestern('۲۰۲۶')).toBe('2026')
    expect(foldDigitsToWestern('3.5%')).toBe('3.5%')
  })
})
