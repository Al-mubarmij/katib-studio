import { describe, expect, it } from 'vitest'
import {
  documentKeywords,
  duplicateDocument,
  jobKeywords,
  markPassage,
  markedPassagesForMaterial,
  unmarkPassage,
  updateMaterial,
  type StudioDocument,
} from './document'
import { markedPassageIntegrity } from './ktb'

const NOW = '2026-09-11T00:00:00.000Z'
const doc = (): StudioDocument => ({
  id: 'd', title: 'T', formatId: 'long', status: 'draft', createdAt: NOW, updatedAt: NOW,
  materials: [{ id: 'm', title: 'Interview one', sources: [], body: 'قبل rainfall fell by a third بعد' }],
  sections: [{ id: 's', title: 'Opening', body: 'We know rainfall fell by a third today.' }],
})

function mark(source = doc(), keyword = 'Water', start = 4, end = 28, suffix = '') {
  return markPassage(source, 'm', start, end, keyword, {
    passageId: `p${suffix}`, anchorId: `a${suffix}`, now: NOW,
  })
}

describe('a passage carries a keyword (ADR 0228)', () => {
  it('marks a passage without a manuscript range, and keeps both texts untouched', () => {
    const source = doc()
    const marked = mark(source)
    expect(marked.materials).toEqual(source.materials)
    expect(marked.sections).toEqual(source.sections)
    expect(marked.markedPassages).toHaveLength(1)
    expect(marked.markedPassages?.[0]).toMatchObject({
      id: 'p',
      keywords: ['Water'],
      material: { id: 'a', materialId: 'm', quote: 'rainfall fell by a third', state: 'attached' },
    })
    expect(markedPassagesForMaterial(marked, 'm')).toHaveLength(1)
    expect(markedPassageIntegrity(marked)).toEqual([])
  })

  it('adds a second keyword to the SAME words rather than a second record, and refuses a repeat', () => {
    const once = mark()
    const twice = mark(once, 'Cost', 4, 28, '-2')
    expect(twice.markedPassages).toHaveLength(1)
    expect(twice.markedPassages?.[0]?.keywords).toEqual(['Water', 'Cost'])
    expect(mark(twice, 'Cost', 4, 28, '-3')).toBe(twice)
    // Different words, so a different mark.
    expect(mark(twice, 'Water', 11, 15, '-4').markedPassages).toHaveLength(2)
  })

  it('refuses a blank keyword, an unknown material and a range that splits a grapheme', () => {
    const source = doc()
    expect(mark(source, '   ')).toBe(source)
    expect(markPassage(source, 'nope', 4, 28, 'Water', { passageId: 'p', anchorId: 'a', now: NOW })).toBe(source)
    const emoji: StudioDocument = { ...source, materials: [{ ...source.materials![0]!, body: 'é 👩🏽‍💻 evidence' }] }
    expect(markPassage(emoji, 'm', 0, 1, 'Water', { passageId: 'p', anchorId: 'a', now: NOW })).toBe(emoji)
    const whole = markPassage(emoji, 'm', 0, 10, 'Water', { passageId: 'p', anchorId: 'a', now: NOW })
    expect(whole.markedPassages?.[0]?.material.quote).toBe('é 👩🏽‍💻')
  })

  it('takes one keyword off, and the last keyword takes the mark with it', () => {
    const two = mark(mark(), 'Cost', 4, 28, '-2')
    const one = unmarkPassage(two, 'p', 'Water')
    expect(one.markedPassages?.[0]?.keywords).toEqual(['Cost'])
    expect(unmarkPassage(one, 'p', 'Cost').markedPassages).toBeUndefined()
    expect(unmarkPassage(one, 'p', 'Water')).toBe(one)
  })

  it('re-pins a mark when the source body is retyped, and detaches rather than guessing', () => {
    const marked = mark()
    const shifted = updateMaterial(marked, 'm', { body: 'NEW قبل rainfall fell by a third بعد' })
    expect(shifted.markedPassages?.[0]?.material).toMatchObject({ start: 8, state: 'attached' })
    const gone = updateMaterial(shifted, 'm', { body: 'Completely different.' })
    expect(gone.markedPassages?.[0]?.material.state).toBe('detached')
    expect(gone.markedPassages?.[0]?.keywords).toEqual(['Water'])
  })

  it('reads the job’s keywords across sections and marked passages, sorted and de-duped', () => {
    const source = doc()
    source.sections[0]!.threads = ['Water', 'Trust']
    const marked = mark(mark(source), 'Cost', 11, 19, '-2')
    expect(documentKeywords(marked)).toEqual(['Cost', 'Trust', 'Water'])
    const other: StudioDocument = { ...doc(), id: 'd2', sections: [{ id: 's2', title: '', body: 'x', threads: ['Price'] }] }
    expect(jobKeywords([marked, other])).toEqual(['Cost', 'Price', 'Trust', 'Water'])
    expect(jobKeywords([])).toEqual([])
  })

  it('gives a duplicate its own mark identities, pointed at the copy’s own material', () => {
    const marked = mark()
    let n = 0
    const copy = duplicateDocument(marked, {
      now: NOW, id: 'copy', sectionId: () => 'copy-section', ownedId: () => `id-${++n}`,
      markedPassageId: () => 'copy-p', markedPassageAnchorId: () => 'copy-a',
    })
    expect(copy.markedPassages?.[0]).toMatchObject({
      id: 'copy-p',
      keywords: ['Water'],
      material: { id: 'copy-a', materialId: copy.materials?.[0]?.id },
    })
    expect(copy.materials?.[0]?.id).not.toBe('m')
  })

  it('reports a mark whose material is gone, and a repeated id', () => {
    const marked = mark()
    const orphan: StudioDocument = { ...marked, materials: [] }
    expect(markedPassageIntegrity(orphan).some((issue) => issue.reason === 'owner')).toBe(true)
    const repeated: StudioDocument = {
      ...marked,
      markedPassages: [marked.markedPassages![0]!, marked.markedPassages![0]!],
    }
    expect(markedPassageIntegrity(repeated).some((issue) => issue.reason === 'duplicate-id')).toBe(true)
    const empty: StudioDocument = {
      ...marked,
      markedPassages: [{ ...marked.markedPassages![0]!, keywords: [] }],
    }
    expect(markedPassageIntegrity(empty).some((issue) => issue.reason === 'keywords')).toBe(true)
  })
})
