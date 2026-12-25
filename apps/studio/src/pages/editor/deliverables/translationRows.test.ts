import { describe, expect, it } from 'vitest'
import { bodyParagraphRanges } from '@katib/core'
import { translationRows, withTranslationRow } from './translationRows'

const shown = (stored: string) => translationRows(stored).map(({ text }) => text)
/** Typing, letter by letter, each from what the last one stored. */
const type = (stored: string, at: number, words: string) =>
  [...words].reduce((now, letter) => withTranslationRow(translationRows(now), at, (shown(now)[at] ?? '') + letter), stored)

describe('a row left empty keeps its place (ADR 0053)', () => {
  it('the third paragraph translated first stays the third', () => {
    const stored = type('', 2, 'الثالثة هنا')
    expect(shown(stored)).toEqual(['', '', 'الثالثة هنا'])
    expect(bodyParagraphRanges(stored)).toHaveLength(3)
  })

  it('a middle row emptied to be written again leaves the ones after it', () => {
    const emptied = withTranslationRow(translationRows('Uno.\n\nDos.\n\nTres.'), 1, '')
    expect(shown(emptied)).toEqual(['Uno.', '', 'Tres.'])
    expect(shown(type(emptied, 1, 'Dos, otra vez.'))).toEqual(['Uno.', 'Dos, otra vez.', 'Tres.'])
  })

  it('the gaps filled, no space is left behind', () => {
    let stored = type('', 2, 'Tres.')
    stored = type(stored, 0, 'Uno.')
    stored = type(stored, 1, 'Dos.')
    expect(stored).toBe('Uno.\n\nDos.\n\nTres.')
  })

  it('nothing written is stored as nothing', () => {
    expect(withTranslationRow(translationRows(type('', 2, 'x')), 2, '')).toBe('')
  })

  it('a longer blank run and a line break inside a row are kept', () => {
    expect(withTranslationRow(translationRows('Uno.\n\n\nDos\ny medio.'), 0, 'Uno nuevo.')).toBe('Uno nuevo.\n\n\nDos\ny medio.')
  })

  it('Enter at the end of any row starts a line in it, and the words typed there stay', () => {
    const three = 'Uno.\n\nDos.\n\nTres.'
    for (const at of [0, 1, 2]) {
      const rows = ['Uno.', 'Dos.', 'Tres.']
      const entered = type(three, at, '\n')
      expect(shown(entered)).toEqual(rows.map((row, index) => (index === at ? `${row}\n` : row)))
      expect(shown(type(entered, at, 'más'))).toEqual(rows.map((row, index) => (index === at ? `${row}\nmás` : row)))
      expect(bodyParagraphRanges(entered).map(({ start, end }) => entered.slice(start, end).trim())).toEqual(rows)
    }
  })

  it('Enter above a row’s first word, and Enter again, move no other row', () => {
    const stored = 'أولا.\n\nثانيا.\n\nثالثا.'
    expect(shown(withTranslationRow(translationRows(stored), 1, '\nثانيا.'))).toEqual(['أولا.', '\nثانيا.', 'ثالثا.'])
    expect(shown(withTranslationRow(translationRows(stored), 2, '\nثالثا.'))).toEqual(['أولا.', 'ثانيا.', '\nثالثا.'])
    expect(shown(withTranslationRow(translationRows(stored), 1, 'ثانيا.\n\n'))).toEqual(['أولا.', 'ثانيا.\n', 'ثالثا.'])
    expect(shown(withTranslationRow(translationRows(stored), 1, '\n'))).toEqual(['أولا.', '\n', 'ثالثا.'])
  })
})
