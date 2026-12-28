import { describe, expect, it } from 'vitest'
import { updateSection, type StudioDocument } from './document'
import { findLines, linesOf, litIn, putLine, type OldLine } from './oldLines'
import type { TextMark } from './textMarks'

const page = (id: string, body: string, marks: TextMark[] = []): StudioDocument => {
  const sections = [{ id: `${id}-1`, title: '', body: '' }]
  return updateSection({ id, title: '', formatId: 'note', status: 'draft', createdAt: '', updatedAt: '', sections }, `${id}-1`, { body, marks })
}
const texts = (lines: readonly OldLine[]) => lines.map(({ text }) => text)

describe('a line written before', () => {
  it('is a paragraph as its writer broke it, with the marks that stand on it', () => {
    const doc = page('a', 'One\n\n  The key is still hers.  \nThree', [{ kind: 'bold', start: 7, end: 18 }])
    const lines = linesOf(doc)
    expect(texts(lines)).toEqual(['One', 'The key is still hers.', 'Three'])
    expect(lines[1]!.marks).toEqual([{ kind: 'bold', start: 0, end: 11 }])
  })

  it('is found by every word in any order, the words together first, with Arabic folded', () => {
    const lines = linesOf(page('a', 'A key for the neighbour\n\nThe neighbour key\n\nA key\n\nأعطت جارتها مِفتاحَ البيت'))
    expect(texts(findLines(lines, 'neighbour key'))).toEqual(['The neighbour key', 'A key for the neighbour'])
    expect(texts(findLines(lines, 'مفتاح اعطت'))).toEqual(['أعطت جارتها مِفتاحَ البيت'])
    expect(findLines(lines, 'k')).toEqual([])
    expect(findLines(lines, '  ')).toEqual([])
    const line = 'أعطت جارتها مِفتاحَ البيت'
    expect(litIn(line, 'مفتاح').map(({ start, end }) => line.slice(start, end))).toEqual(['مِفتاحَ'])
    expect(litIn('A key for the neighbour', 'neighbour key').length).toBe(2)
  })

  const line = { text: 'She kept the key', marks: [{ kind: 'bold', start: 13, end: 16 }] as TextMark[] }
  const put = (body: string, position: number | null, marks: TextMark[] = []) => {
    const doc = page('b', body, marks)
    const made = putLine(doc, line, { sectionId: 'b-1', position })!
    return { ...made, body: made.doc.sections[0]!.body, marks: made.doc.sections[0]!.marks }
  }
  it('goes in as its own paragraph where the caret is, its marks with it', () => {
    expect(put('', 0)).toMatchObject({ body: 'She kept the key', start: 0, end: 16, marks: [{ kind: 'bold', start: 13, end: 16 }] })
    expect(put('One\n\nTwo', 2)).toMatchObject({ body: 'One\n\nShe kept the key\n\nTwo', start: 5, end: 21 })
    expect(put('One\n\nTwo', 5)).toMatchObject({ body: 'One\n\nShe kept the key\n\nTwo', start: 5 })
    expect(put('One\n\n\n\nTwo', 5)).toMatchObject({ body: 'One\n\nShe kept the key\n\nTwo', start: 5 })
    expect(put('One\n\nTwo', 8)).toMatchObject({ body: 'One\n\nTwo\n\nShe kept the key' })
  })
  it('leaves the marks that were there on their own words', () => {
    const made = put('One\n\nTwo', 3, [{ kind: 'italic', start: 0, end: 8 }])
    expect([...made.marks!].sort((a, b) => a.start - b.start).map(({ kind, start, end }) => [kind, made.body.slice(start, end).trim()])).toEqual([['italic', 'One'], ['bold', 'key'], ['italic', 'Two']])
  })
  it('goes under the writing where there is no caret in it', () => {
    expect(putLine(page('b', 'One'), line, null)!.doc.sections[0]!.body).toBe('One\n\nShe kept the key')
  })
})
