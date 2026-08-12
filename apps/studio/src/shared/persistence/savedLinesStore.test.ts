import { beforeEach, describe, expect, it } from 'vitest'
import { makeSavedLine, type SavedLine } from '@katib/core'
import { readSavedLines, writeSavedLines } from './savedLinesStore'

const KEY = 'katib.savedLines.v1'

const line = (text: string, docId = 'doc-a'): SavedLine =>
  makeSavedLine(
    { text, docId, docTitle: 'A piece', sectionId: 's1', sectionTitle: 'Hook' },
    '2026-08-12T10:00:00.000Z',
  )

describe('savedLinesStore', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('reads back what was written', () => {
    const lines = [line('the river remembers'), line('a second one', 'doc-b')]
    writeSavedLines(lines)
    expect(readSavedLines().map((l) => l.text)).toEqual([
      'the river remembers',
      'a second one',
    ])
  })

  it('is ONE library-wide list, not a list per document', () => {
    writeSavedLines([line('from a', 'doc-a'), line('from b', 'doc-b')])
    // Both documents' lines come back from the same read — which is what lets a line
    // resurface while a DIFFERENT piece is open.
    expect(new Set(readSavedLines().map((l) => l.docId))).toEqual(new Set(['doc-a', 'doc-b']))
  })

  it('reads an untouched store as nothing yet', () => {
    expect(readSavedLines()).toEqual([])
  })

  it('reads garbled stored data as nothing yet instead of throwing', () => {
    localStorage.setItem(KEY, '{ not json')
    expect(readSavedLines()).toEqual([])
    localStorage.setItem(KEY, '{"not":"an array"}')
    expect(readSavedLines()).toEqual([])
  })

  it('drops an unusable record rather than handing the drawer a hole', () => {
    localStorage.setItem(KEY, JSON.stringify([{ id: 'x' }, line('a real one'), null, 7]))
    expect(readSavedLines().map((l) => l.text)).toEqual(['a real one'])
  })
})
