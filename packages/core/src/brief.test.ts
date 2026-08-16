import { describe, expect, it } from 'vitest'
import { briefField, briefOf, emptyBrief, isBriefEmpty, setBriefField } from './brief'
import { duplicateDocument, type StudioDocument } from './document'

const NOW = '2026-08-16T00:00:00.000Z'

function doc(partial: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id: 'doc-1',
    title: 'Script',
    formatId: 'format.long-video',
    status: 'draft',
    sections: [],
    createdAt: NOW,
    updatedAt: NOW,
    ...partial,
  }
}

describe('reading a brief off a document', () => {
  it('supplies an empty brief for a document that has none', () => {
    expect(briefOf(doc())).toEqual(emptyBrief())
    expect(isBriefEmpty(briefOf(doc()))).toBe(true)
  })

  it('reads a damaged record as far as it can rather than throwing', () => {
    expect(briefOf({ brief: 'the one idea' })).toEqual(emptyBrief())
    expect(briefOf({ brief: { fields: ['a'] } })).toEqual(emptyBrief())
    expect(briefOf({ brief: { fields: { 'key-message': 42, angle: 'A way in' } } })).toEqual({
      fields: { angle: 'A way in' },
    })
  })

  it('drops a field that holds only whitespace, so a blank field is no field', () => {
    expect(briefOf({ brief: { fields: { angle: '   ' } } })).toEqual(emptyBrief())
  })
})

describe('writing a field', () => {
  it('keys the text by the pack’s own field id — core names no field itself', () => {
    const brief = setBriefField(emptyBrief(), 'key-message', 'Nuclear power is boring.')
    expect(briefField(brief, 'key-message')).toBe('Nuclear power is boring.')
    expect(briefField(brief, 'angle')).toBe('')
  })

  it('blanking a field deletes its key rather than storing an empty string', () => {
    let brief = setBriefField(emptyBrief(), 'angle', 'The boring way in')
    brief = setBriefField(brief, 'angle', '   ')
    expect(brief.fields).toEqual({})
    expect(isBriefEmpty(brief)).toBe(true)
  })

  it('returns the SAME record on a no-op, so nothing is written and no step is recorded', () => {
    const brief = setBriefField(emptyBrief(), 'angle', 'The boring way in')
    expect(setBriefField(brief, 'angle', 'The boring way in')).toBe(brief)
    expect(setBriefField(brief, 'audience', '')).toBe(brief)
  })

  it('never mutates the record handed to it', () => {
    const brief = setBriefField(emptyBrief(), 'angle', 'One')
    const next = setBriefField(brief, 'angle', 'Two')
    expect(brief.fields.angle).toBe('One')
    expect(next.fields.angle).toBe('Two')
  })
})

describe('a brief and the rest of the studio', () => {
  it('travels with a Duplicate, as its own copy', () => {
    const source = doc({ brief: { fields: { 'key-message': 'One idea' } } })
    let n = 0
    const copy = duplicateDocument(source, {
      now: NOW,
      id: 'copy',
      sectionId: () => `s${(n += 1)}`,
    })
    expect(copy.brief).toEqual({ fields: { 'key-message': 'One idea' } })
    expect(copy.brief).not.toBe(source.brief)
  })
})
