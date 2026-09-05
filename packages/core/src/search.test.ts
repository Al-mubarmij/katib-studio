import { describe, expect, it } from 'vitest'
import { searchDocuments } from './search'
import { type StudioDocument } from './document'

function doc(id: string, updatedAt: string, body: string): StudioDocument {
  return {
    id,
    title: `Doc ${id}`,
    formatId: 'format.long-video',
    status: 'draft',
    sections: [{ id: `${id}-s1`, title: 'Hook', body }],
    createdAt: updatedAt,
    updatedAt,
  }
}

describe('concordance search across all documents', () => {
  it('finds matches case-insensitively with a snippet', () => {
    const hits = searchDocuments([doc('a', '2026-01-01T00:00:00Z', 'The hidden Forty percent nobody mentions.')], 'forty percent')
    expect(hits).toHaveLength(1)
    expect(hits[0]?.docId).toBe('a')
    expect(hits[0]?.snippet.toLowerCase()).toContain('forty percent')
  })

  it('returns nothing for a too-short query', () => {
    expect(searchDocuments([doc('a', '2026-01-01T00:00:00Z', 'anything')], 'a')).toEqual([])
  })

  it('searches across the whole back-catalogue, newest doc first', () => {
    const docs = [
      doc('old', '2026-01-01T00:00:00Z', 'a budget note'),
      doc('new', '2026-02-01T00:00:00Z', 'another budget line'),
    ]
    const hits = searchDocuments(docs, 'budget')
    expect(hits.map((h) => h.docId)).toEqual(['new', 'old'])
  })

  it('reports multiple matches within one section', () => {
    const hits = searchDocuments([doc('a', '2026-01-01T00:00:00Z', 'budget budget budget')], 'budget')
    expect(hits.length).toBeGreaterThanOrEqual(3)
  })

  it('does not search materials (materials are not the manuscript)', () => {
    const d: StudioDocument = {
      ...doc('a', '2026-01-01T00:00:00Z', 'nothing to see in the body'),
      materials: [
        { id: 'm1', title: 'Budget', sources: [], body: 'the secret budget lives only in the materials' },
      ],
    }
    expect(searchDocuments([d], 'budget')).toEqual([])
  })

  it('finds Arabic across Alef, diacritic, digit-style and bidi-control differences while preserving the original snippet', () => {
    const body = 'قبل 🎬 ⁧إِنْسَان ۲٠۲٦⁩ بعد'
    const hits = searchDocuments([doc('a', '2026-01-01T00:00:00Z', body)], 'انسان 2026')
    expect(hits).toHaveLength(1)
    expect(hits[0]?.snippet).toContain('⁧إِنْسَان ۲٠۲٦⁩')
    expect(hits[0]?.snippet).toContain('🎬')
  })

  it('keeps section order and caps each section at five original-text hits', () => {
    const source = doc('a', '2026-01-01T00:00:00Z', 'إِنْسَان '.repeat(7))
    source.sections.push({ id: 'a-s2', title: 'Second', body: 'إنسان إنسان' })
    const hits = searchDocuments([source], 'انسان')
    expect(hits).toHaveLength(7)
    expect(hits.map((hit) => hit.sectionId)).toEqual([
      'a-s1', 'a-s1', 'a-s1', 'a-s1', 'a-s1', 'a-s2', 'a-s2',
    ])
    expect(hits.every((hit) => hit.snippet.includes('إ'))).toBe(true)
  })
})
