import { describe, expect, it } from 'vitest'
import { handoffNoteOf, hasHandoffNote, sectionsWithHandoffNote, setHandoffNote } from './handoffNotes'
import type { StudioDocument } from './document'

/**
 * The note that goes out with a section (ADR 0195). The record itself: written, read,
 * and — the part that matters for every optional field in this codebase — cleared
 * without residue.
 */

function doc(bodies: readonly string[]): StudioDocument {
  return {
    id: 'd1',
    title: 'Message',
    formatId: 'format.message',
    status: 'draft',
    createdAt: '2026-09-04T00:00:00.000Z',
    updatedAt: '2026-09-04T00:00:00.000Z',
    sections: bodies.map((body, index) => ({ id: `s${index + 1}`, title: '', body })),
  } as unknown as StudioDocument
}

describe('the note that goes out with a section', () => {
  it('reads a missing note as empty', () => {
    const start = doc([''])
    expect(handoffNoteOf(start.sections[0]!)).toBe('')
    expect(hasHandoffNote(start.sections[0]!)).toBe(false)
  })

  it('writes one section and leaves its siblings alone', () => {
    const after = setHandoffNote(doc(['', '']), 's2', 'Sits under the fold, next to the photo.')
    expect(after.sections[1]?.handoffNote).toBe('Sits under the fold, next to the photo.')
    expect('handoffNote' in (after.sections[0] ?? {})).toBe(false)
  })

  it('DELETES the key when the note is blanked, rather than storing an empty string', () => {
    const filled = setHandoffNote(doc(['']), 's1', 'Hero, above the button.')
    const cleared = setHandoffNote(filled, 's1', '   ')
    expect('handoffNote' in (cleared.sections[0] ?? {})).toBe(false)
  })

  it('returns the same document when nothing changed', () => {
    const start = doc([''])
    expect(setHandoffNote(start, 'nope', 'x')).toBe(start)
    expect(setHandoffNote(start, 's1', '')).toBe(start)
    const filled = setHandoffNote(start, 's1', 'x')
    expect(setHandoffNote(filled, 's1', 'x')).toBe(filled)
  })

  it('never mutates the document it is handed', () => {
    const start = doc([''])
    setHandoffNote(start, 's1', 'x')
    expect(start.sections[0]?.handoffNote).toBeUndefined()
  })

  it('lists the sections carrying one, in document order', () => {
    const written = setHandoffNote(setHandoffNote(doc(['', '', '']), 's3', 'Third'), 's1', 'First')
    expect(sectionsWithHandoffNote(written).map((section) => section.id)).toEqual(['s1', 's3'])
  })

  it('keeps an Arabic note exactly as typed, with no normalisation of its own', () => {
    const arabic = 'يوضع تحت الطية، بجانب الصورة.'
    const after = setHandoffNote(doc(['']), 's1', arabic)
    expect(handoffNoteOf(after.sections[0]!)).toBe(arabic)
  })
})
