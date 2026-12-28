import { describe, expect, it } from 'vitest'
import { jobKeywordPlaces, renameKeywordInDocuments } from './renameKeyword'
import type { MarkedPassage, StudioDocument } from './document'
import { markedPassageIntegrity } from './ktb'
import { captureDurableTextRange } from './textRange'

/**
 * THE KEYWORD BOARD'S TWO READINGS (ADR 0229) — what the whole job carries, and the
 * rename that merges two keywords into one. The per-document records are
 * `document.test.ts`'s and `markedPassages.test.ts`'s; what is held here is what only a
 * JOB has: one row per keyword, the places under it in a stated order, and what happens
 * to a section or a passage that ends up carrying the same word twice.
 */

function makeDoc(over: Partial<StudioDocument> & Pick<StudioDocument, 'id'>): StudioDocument {
  return {
    title: 'Untitled',
    formatId: 'format.message',
    status: 'draft',
    sections: [],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    ...over,
  }
}

const INTERVIEW = 'They said the price is what stopped them. Then trust.'

/** A marked passage over `INTERVIEW`, anchored the way `markPassage` anchors one. */
function mark(id: string, words: string, keywords: string[]): MarkedPassage {
  const start = INTERVIEW.indexOf(words)
  const anchor = captureDurableTextRange(INTERVIEW, start, start + words.length, `${id}-anchor`)
  if (!anchor) throw new Error(`no such words in the fixture: ${words}`)
  return {
    id,
    material: { ...anchor, materialId: 'm1' },
    keywords,
    createdAt: '2026-01-01T00:00:00Z',
  }
}

const message = makeDoc({
  id: 'message',
  title: 'Message',
  sections: [
    { id: 's1', title: 'Hook', body: '', threads: ['price', 'trust'] },
    { id: 's2', title: 'Proof', body: '' },
    { id: 's3', title: 'Close', body: '', threads: ['cost'] },
  ],
  materials: [{ id: 'm1', title: 'Interview 1', sources: [], body: INTERVIEW }],
  markedPassages: [mark('p1', 'the price', ['price']), mark('p2', 'trust', ['trust'])],
})

const email = makeDoc({
  id: 'email',
  title: 'Launch email',
  sections: [{ id: 's1', title: 'Subject', body: '', threads: ['price'] }],
})

const untouched = makeDoc({
  id: 'social',
  title: 'Social post',
  sections: [{ id: 's1', title: 'Post', body: '' }],
})

const job = [
  { document: message, title: 'Message' },
  { document: email, title: 'Launch email' },
  { document: untouched, title: 'Social post' },
]

describe('jobKeywordPlaces', () => {
  it('gathers one row per keyword, alphabetically, across every document', () => {
    expect(jobKeywordPlaces(job).map((row) => row.keyword)).toEqual(['cost', 'price', 'trust'])
  })

  it('counts the documents a keyword reaches, not the places', () => {
    const rows = jobKeywordPlaces(job)
    const price = rows.find((row) => row.keyword === 'price')
    expect(price?.places).toHaveLength(3)
    expect(price?.documentCount).toBe(2)
  })

  it('reads a section and a marked passage as places of the same keyword', () => {
    const price = jobKeywordPlaces(job).find((row) => row.keyword === 'price')
    expect(price?.places.map((place) => [place.documentId, place.kind])).toEqual([
      ['message', 'section'],
      ['message', 'passage'],
      ['email', 'section'],
    ])
  })

  it('names each place from the record, never from an id', () => {
    const price = jobKeywordPlaces(job).find((row) => row.keyword === 'price')
    expect(price?.places[0]).toMatchObject({
      documentTitle: 'Message',
      sectionId: 's1',
      sectionTitle: 'Hook',
    })
    expect(price?.places[1]).toMatchObject({
      materialId: 'm1',
      materialTitle: 'Interview 1',
      passageId: 'p1',
      quote: 'the price',
      at: { start: expect.any(Number), end: expect.any(Number) },
    })
  })

  it('holds the order: document order, then sections, then marked passages', () => {
    const doc = makeDoc({
      id: 'd',
      sections: [
        { id: 'b', title: 'B', body: '', threads: ['one'] },
        { id: 'a', title: 'A', body: '', threads: ['one'] },
      ],
      materials: [{ id: 'm1', title: 'M', sources: [], body: INTERVIEW }],
      markedPassages: [mark('p2', 'trust', ['one']), mark('p1', 'the price', ['one'])],
    })
    const places = jobKeywordPlaces([{ document: doc, title: 'D' }])[0]?.places ?? []
    expect(places.map((place) => place.sectionId ?? place.passageId)).toEqual(['b', 'a', 'p2', 'p1'])
  })

  it('answers with nothing for a job that has marked nothing', () => {
    expect(jobKeywordPlaces([{ document: untouched, title: 'Social post' }])).toEqual([])
    expect(jobKeywordPlaces([])).toEqual([])
  })
})

describe('renameKeywordInDocuments', () => {
  it('reports one row per document that changed, counting places', () => {
    const places = renameKeywordInDocuments(job, 'price', 'value')
    expect(places.map((place) => [place.id, place.title, place.count])).toEqual([
      ['message', 'Message', 2],
      ['email', 'Launch email', 1],
    ])
  })

  it('changes a section keyword and a passage keyword alike', () => {
    const [changed] = renameKeywordInDocuments(job, 'price', 'value')
    expect(changed?.document.sections[0]?.threads).toEqual(['value', 'trust'])
    expect(changed?.document.markedPassages?.[0]?.keywords).toEqual(['value'])
  })

  it('merges: renaming onto a keyword that is already here leaves one', () => {
    const [changed] = renameKeywordInDocuments(job, 'price', 'cost')
    // The section that carried "price" now carries "cost", and the section that already
    // carried "cost" is untouched — two groups on the board become one.
    expect(changed?.document.sections[0]?.threads).toEqual(['cost', 'trust'])
    expect(changed?.document.sections[2]?.threads).toEqual(['cost'])
    expect(jobKeywordPlaces([{ document: changed!.document, title: 'Message' }]).map((row) => row.keyword))
      .toEqual(['cost', 'trust'])
  })

  it('never leaves a place carrying the same keyword twice', () => {
    const both = makeDoc({
      id: 'both',
      sections: [{ id: 's1', title: 'Hook', body: '', threads: ['price', 'cost'] }],
      materials: [{ id: 'm1', title: 'Interview 1', sources: [], body: INTERVIEW }],
      markedPassages: [mark('p1', 'the price', ['cost', 'price'])],
    })
    const [changed] = renameKeywordInDocuments([{ document: both, title: 'Both' }], 'price', 'cost')
    expect(changed?.document.sections[0]?.threads).toEqual(['cost'])
    expect(changed?.document.markedPassages?.[0]?.keywords).toEqual(['cost'])
    // The archive's own integrity rule says the same thing, so a merged document is
    // still a document `.ktb` will accept.
    expect(markedPassageIntegrity(changed!.document)).toEqual([])
  })

  it('leaves out a document the keyword is not in', () => {
    expect(renameKeywordInDocuments(job, 'price', 'value').some((place) => place.id === 'social')).toBe(
      false,
    )
  })

  it('never touches the documents it was handed', () => {
    renameKeywordInDocuments(job, 'price', 'cost')
    expect(message.sections[0]?.threads).toEqual(['price', 'trust'])
    expect(message.markedPassages?.[0]?.keywords).toEqual(['price'])
  })

  it('matches the case exactly — a different spelling is a different keyword', () => {
    const doc = makeDoc({
      id: 'd',
      sections: [
        { id: 's1', title: 'A', body: '', threads: ['Price'] },
        { id: 's2', title: 'B', body: '', threads: ['price'] },
      ],
    })
    const [changed] = renameKeywordInDocuments([{ document: doc, title: 'D' }], 'price', 'cost')
    expect(changed?.count).toBe(1)
    expect(changed?.document.sections[0]?.threads).toEqual(['Price'])
    expect(changed?.document.sections[1]?.threads).toEqual(['cost'])
  })

  it('does nothing for a blank word, a blank new word, or the same word twice', () => {
    expect(renameKeywordInDocuments(job, '', 'cost')).toEqual([])
    expect(renameKeywordInDocuments(job, 'price', '')).toEqual([])
    expect(renameKeywordInDocuments(job, 'price', 'price')).toEqual([])
  })

  it('leaves the prose alone — a keyword is not a word in the writing', () => {
    const doc = makeDoc({
      id: 'd',
      sections: [{ id: 's1', title: 'price', body: 'The price is the objection.', threads: ['price'] }],
    })
    const [changed] = renameKeywordInDocuments([{ document: doc, title: 'D' }], 'price', 'cost')
    expect(changed?.document.sections[0]?.title).toBe('price')
    expect(changed?.document.sections[0]?.body).toBe('The price is the objection.')
    expect(changed?.document.sections[0]?.threads).toEqual(['cost'])
  })

  it('gives a document that held no marked passages none', () => {
    const [changed] = renameKeywordInDocuments([{ document: email, title: 'Launch email' }], 'price', 'cost')
    expect(changed?.document.markedPassages).toBeUndefined()
  })

  it('reads Arabic the same way it reads English', () => {
    const doc = makeDoc({
      id: 'ar',
      sections: [{ id: 's1', title: 'الوعد', body: '', threads: ['السعر'] }],
    })
    const [changed] = renameKeywordInDocuments([{ document: doc, title: 'النص' }], 'السعر', 'التكلفة')
    expect(changed?.document.sections[0]?.threads).toEqual(['التكلفة'])
  })
})
