import { describe, expect, it } from 'vitest'
import type { StudioDocument } from './document'
import { renameTermInDocuments, termRenameTotal, type TermRenameInput } from './renameTerm'
import { termPlaceLine, termPlaces } from './termPlaces'

/**
 * EVERY PLACE A NAME IS WRITTEN (ADR 0257 VD-2). What a match is belongs to
 * `findReplace.test.ts`; what is held here is what the page of a name adds: the same places
 * the rename changes, the longest spelling where two meet, the grouping, and the line each
 * place is read in.
 */

function input(id: string, sections: { id?: string; title: string; body: string }[]): TermRenameInput {
  const document: StudioDocument = {
    id,
    title: `The document ${id}`,
    formatId: 'format.long-video',
    status: 'draft',
    sections: sections.map((section, index) => ({ id: `${id}-s${index + 1}`, ...section })),
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  }
  return { document, title: document.title }
}

const job = [
  input('one', [
    { title: 'Khartoum at dawn', body: 'North of Khartoum.\n\nKhartoum again, khartoum, Khartoumi and Al-Khartoum.' },
    { title: 'The market', body: 'Nobody here.' },
  ]),
  input('two', [{ title: 'The bridge', body: 'They left Khartoum.' }]),
  input('three', [{ title: 'Elsewhere', body: 'Nothing.' }]),
]
const all = (documents: readonly TermRenameInput[], spellings: readonly string[]) =>
  termPlaces(documents, spellings).flatMap((group) => group.places)
const words = (documents: readonly TermRenameInput[], spellings: readonly string[]) =>
  all(documents, spellings).map((place) => termPlaceLine(place, true).words)

describe('the places of a name', () => {
  it('count a name whose article is small inside a sentence, as the rename does', () => {
    const box = [input('box', [{ title: 'Page', body: 'Try the Starter Box. The Starter Box is new.' }])]
    expect(words(box, ['The Starter Box'])).toEqual(['the Starter Box', 'The Starter Box'])
    expect(termRenameTotal(renameTermInDocuments(box, 'The Starter Box', 'The First Box'))).toBe(2)
  })

  it('are the places the rename would change, in number and in each document', () => {
    for (const [documents, word] of [
      [job, 'Khartoum'],
      [[input('ar', [{ title: 'الخرطوم', body: 'إلى الخرطوم، والخرطوم بالخرطوم.\nالخُرطوم' }])], 'الخرطوم'],
      // The matcher reads alef forms as one letter, so the rename changes both, and so does this.
      [[input('ar', [{ title: 'أحمد', body: 'احمد وأحمد وآحمد' }])], 'أحمد'],
    ] as const) {
      const renamed = renameTermInDocuments(documents, word, 'X')
      expect(all(documents, [word]).length).toBeGreaterThan(0)
      expect(all(documents, [word])).toHaveLength(termRenameTotal(renamed))
      for (const row of renamed) {
        expect(all(documents, [word]).filter((place) => place.documentId === row.id)).toHaveLength(row.count)
      }
    }
  })

  it('are grouped by document and section, a title before its body, in reading order', () => {
    const groups = termPlaces(job, ['Khartoum'])
    expect(groups.map((group) => [group.documentTitle, group.sectionTitle, group.places.length])).toEqual([
      ['The document one', 'Khartoum at dawn', 5],
      ['The document two', 'The bridge', 1],
    ])
    expect(groups[0]?.places.map((place) => [place.field, place.start])).toEqual([
      ['title', 0],
      ['body', 9],
      ['body', 20],
      ['body', 46],
      ['body', 63],
    ])
  })

  it('take every spelling, and count the longer once where two meet', () => {
    expect(words(job, ['Khartoum', 'Al-Khartoum'])).toEqual(['Khartoum', 'Khartoum', 'Khartoum', 'Khartoum', 'Al-Khartoum', 'Khartoum'])
    // The order they are kept in does not matter, nor does one spelling listed twice.
    expect(words(job, ['Al-Khartoum', 'Khartoum', 'Khartoum'])).toEqual(words(job, ['Khartoum', 'Al-Khartoum']))
    expect(words(job, ['khartoum'])).toEqual(['khartoum'])
  })

  it('are none for a blank spelling or a name nobody wrote', () => {
    expect(termPlaces(job, ['', '  '])).toEqual([])
    expect(termPlaces(job, ['Port Sudan'])).toEqual([])
  })
})

describe('the line a place is read in', () => {
  const long = 'One two three four five six seven eight nine ten eleven twelve Khartoum thirteen fourteen fifteen sixteen seventeen eighteen nineteen.'
  const [place] = all([input('long', [{ title: 'T', body: `Before.\n\n${long}\n\nAfter.` }])], ['Khartoum'])

  it('is the whole paragraph, or a line of it cut at whole words', () => {
    const whole = termPlaceLine(place!, true)
    expect(whole.before + whole.words + whole.after).toBe(long)
    const line = termPlaceLine(place!, false)
    expect(line.words).toBe('Khartoum')
    expect(line.before.startsWith('…')).toBe(true)
    expect(line.after.endsWith('…')).toBe(true)
    // Every word kept is a word of the paragraph, whole.
    for (const word of `${line.before} ${line.after}`.replaceAll('…', ' ').trim().split(/\s+/)) {
      expect(long.split(' ')).toContain(word)
    }
  })

  it('is the same either way for a paragraph that fits', () => {
    const [short] = all(job, ['Al-Khartoum'])
    expect(termPlaceLine(all(job, ['Khartoum'])[0]!, false)).toEqual({ before: '', words: 'Khartoum', after: ' at dawn' })
    expect(short?.paragraph).toBe('Khartoum again, khartoum, Khartoumi and Al-Khartoum.')
  })
})
