import { describe, expect, it } from 'vitest'
import { type DocumentSummary } from '@katib/core'
import {
  ALL_FORMATS,
  applyLibraryView,
  filterByFormat,
  isSortKey,
  sortDocuments,
} from './sortFilter'

/** A stand-in label resolver so the tests don't depend on the real pack. */
const LABELS: Record<string, string> = {
  'format.long-video': 'Long video',
  'format.short-video': 'Short',
  'format.newsletter': 'Newsletter',
}
const labelOf = (id: string): string => LABELS[id] ?? id

function doc(over: Partial<DocumentSummary> & Pick<DocumentSummary, 'id'>): DocumentSummary {
  return {
    title: 'Untitled',
    formatId: 'format.long-video',
    status: 'draft',
    updatedAt: '2026-01-01T00:00:00Z',
    wordCount: 0,
    ...over,
  }
}

/** A mixed library, deliberately NOT pre-sorted, so ordering is really exercised. */
function library(): DocumentSummary[] {
  return [
    doc({ id: 'a', title: 'Banana', formatId: 'format.short-video', updatedAt: '2026-03-01T00:00:00Z', wordCount: 500 }),
    doc({ id: 'b', title: 'apple', formatId: 'format.newsletter', updatedAt: '2026-05-01T00:00:00Z', wordCount: 120 }),
    doc({ id: 'c', title: 'Cherry', formatId: 'format.long-video', updatedAt: '2026-02-01T00:00:00Z', wordCount: 900 }),
  ]
}

describe('isSortKey', () => {
  it('accepts the four known keys and rejects anything else', () => {
    expect(isSortKey('updated')).toBe(true)
    expect(isSortKey('name')).toBe(true)
    expect(isSortKey('words')).toBe(true)
    expect(isSortKey('format')).toBe(true)
    expect(isSortKey('bogus')).toBe(false)
    expect(isSortKey(null)).toBe(false)
    expect(isSortKey(3)).toBe(false)
  })
})

describe('filterByFormat', () => {
  it('keeps everything for ALL_FORMATS', () => {
    expect(filterByFormat(library(), ALL_FORMATS).map((d) => d.id)).toEqual(['a', 'b', 'c'])
  })

  it('keeps only the matching format', () => {
    expect(filterByFormat(library(), 'format.newsletter').map((d) => d.id)).toEqual(['b'])
  })

  it('yields an empty array when no document matches', () => {
    expect(filterByFormat(library(), 'format.unknown')).toEqual([])
  })

  it('does not mutate the input', () => {
    const docs = library()
    const snapshot = docs.map((d) => d.id)
    filterByFormat(docs, 'format.newsletter')
    expect(docs.map((d) => d.id)).toEqual(snapshot)
  })
})

describe('sortDocuments', () => {
  it('updated: newest first', () => {
    expect(sortDocuments(library(), 'updated', labelOf).map((d) => d.id)).toEqual(['b', 'a', 'c'])
  })

  it('name: A→Z, case-insensitive', () => {
    // "apple" (b) sorts before "Banana" (a) before "Cherry" (c) ignoring case.
    expect(sortDocuments(library(), 'name', labelOf).map((d) => d.id)).toEqual(['b', 'a', 'c'])
  })

  it('words: high → low', () => {
    expect(sortDocuments(library(), 'words', labelOf).map((d) => d.id)).toEqual(['c', 'a', 'b'])
  })

  it('format: by label A→Z (Long video, Newsletter, Short)', () => {
    expect(sortDocuments(library(), 'format', labelOf).map((d) => d.id)).toEqual(['c', 'b', 'a'])
  })

  it('breaks ties deterministically by name then id', () => {
    const tied = [
      doc({ id: 'z', title: 'Same', wordCount: 100 }),
      doc({ id: 'a', title: 'Same', wordCount: 100 }),
    ]
    // Equal word count and title → id 'a' before 'z'.
    expect(sortDocuments(tied, 'words', labelOf).map((d) => d.id)).toEqual(['a', 'z'])
  })

  it('does not mutate the input array', () => {
    const docs = library()
    const snapshot = docs.map((d) => d.id)
    sortDocuments(docs, 'words', labelOf)
    expect(docs.map((d) => d.id)).toEqual(snapshot)
  })

  it('treats an unreadable timestamp as the oldest', () => {
    const docs = [
      doc({ id: 'good', updatedAt: '2026-01-01T00:00:00Z' }),
      doc({ id: 'bad', updatedAt: 'not-a-date' }),
    ]
    expect(sortDocuments(docs, 'updated', labelOf).map((d) => d.id)).toEqual(['good', 'bad'])
  })
})

describe('applyLibraryView', () => {
  it('filters then sorts', () => {
    const result = applyLibraryView(library(), { sort: 'words', formatId: ALL_FORMATS }, labelOf)
    expect(result.map((d) => d.id)).toEqual(['c', 'a', 'b'])
  })

  it('a format filter narrows the grid before ordering', () => {
    const result = applyLibraryView(
      library(),
      { sort: 'updated', formatId: 'format.short-video' },
      labelOf,
    )
    expect(result.map((d) => d.id)).toEqual(['a'])
  })
})
