/**
 * Katib Studio — the prompter's Diacritics control (ADR 0163): the two named steps, the
 * gate that decides whether the row appears at all, and the display-only strip behind it.
 * DOM-free, the same reason `teleprompterView.ts`'s arithmetic and `breathLineSegments`
 * have their own files beside the component.
 */
import { describe, expect, it } from 'vitest'
import { stripArabicDiacritics, type AutocueBlock } from '@katib/core'
import { blocksCarryDiacritics } from './TeleprompterLens'
import { DIACRITICS, DIACRITICS_OPTIONS } from './teleprompterView'

const block = (...lines: string[]): AutocueBlock => ({
  sectionId: 's1',
  header: 'المقدمة',
  lines: lines.map((text) => ({ text, runs: [{ text, marks: [] }], offsets: [...text].map((_, at) => at) })),
  cues: [],
})

describe('the Diacritics steps', () => {
  it('offers Show and Hide, and nothing between them', () => {
    expect(DIACRITICS.map((step) => step.id)).toEqual(['show', 'hide'])
    expect(DIACRITICS_OPTIONS).toEqual([
      { id: 'show', label: 'Show' },
      { id: 'hide', label: 'Hide' },
    ])
  })
})

describe('when the row appears', () => {
  it('appears for a script that carries a diacritic', () => {
    expect(blocksCarryDiacritics([block('مَرْحَبًا بِالعَالَم')])).toBe(true)
  })

  it('does not appear for undiacritised Arabic', () => {
    expect(blocksCarryDiacritics([block('مرحبا بالعالم')])).toBe(false)
  })

  it('does not appear for English, whatever accents it carries', () => {
    expect(blocksCarryDiacritics([block('Café résumé naïve')])).toBe(false)
  })

  it('finds a diacritic in any line of any block', () => {
    expect(blocksCarryDiacritics([block('مرحبا'), block('سلام', 'إِنْسَان')])).toBe(true)
    expect(blocksCarryDiacritics([])).toBe(false)
  })
})

describe('what Hide actually does to a line', () => {
  it('takes the marks off and leaves every letter and every space', () => {
    expect(stripArabicDiacritics('مَرْحَبًا بِالعَالَم')).toBe('مرحبا بالعالم')
  })

  it('never touches the run the writer stored — the strip is a render, not an edit', () => {
    const stored = 'إِنْسَان'
    // The hamza stays: أ/إ are precomposed LETTERS, not marks — only the vowels go.
    expect(stripArabicDiacritics(stored)).toBe('إنسان')
    expect(stored).toBe('إِنْسَان')
  })
})
