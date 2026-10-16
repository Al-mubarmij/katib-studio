import { describe, expect, it } from 'vitest'
import { rangeCommentIntegrity, type StudioDocument } from './document'
import { captureCommentAnchor, type PageComment } from './handoffPage'
import { pageAuthorId, pageCommentId, pageCommentsOntoDocument } from './pageComments'

/**
 * The comments a reader leaves on a sent page come back as the document's own comments
 * (ADR 0235 L-3): on the same words while the section reads as the page did, found again when
 * the writer has changed it, detached when they cannot be found, never twice.
 */

const NOW = '2026-10-16T09:00:00.000Z'
const ORIGIN = { id: 'pg1', forWhom: 'Sam' }
const BODY = 'It was not the reactor that failed first. لم يكن المفاعل أول ما انهار.'

const doc = (body = BODY): StudioDocument => ({
  id: 'doc',
  title: 'Chernobyl',
  formatId: 'long',
  status: 'draft',
  sections: [
    { id: 's1', title: 'Hook', body },
    { id: 's2', title: 'Close', body: 'The end.' },
  ],
  createdAt: NOW,
  updatedAt: NOW,
})

/** A comment as the reader's page captures it, on `quote` in the section as the page showed it. */
function left(id: string, quote: string, extra: Partial<PageComment> = {}, text = BODY): PageComment {
  const start = text.indexOf(quote)
  const anchor = captureCommentAnchor(text, start, start + quote.length)!
  return {
    id,
    sectionId: 's1',
    ...anchor,
    body: 'Say who decided this.',
    authorName: 'مها',
    authorDir: 'rtl',
    createdAt: '2026-10-17T10:00:00.000Z',
    ...extra,
  }
}

describe('a sent page’s comments onto the document', () => {
  it('lands on the same words, with the name the reader typed and the page it came from', () => {
    const result = pageCommentsOntoDocument(doc(), ORIGIN, [left('c1', 'the reactor')])
    expect(result.added).toEqual(['c1'])
    const comment = result.document.comments![0]!
    expect(comment).toMatchObject({
      id: pageCommentId('pg1', 'c1'),
      body: 'Say who decided this.',
      state: 'open',
      createdAt: '2026-10-17T10:00:00.000Z',
      author: { id: pageAuthorId('pg1', 'مها'), name: 'مها' },
      fromSentPage: { id: 'pg1', forWhom: 'Sam' },
    })
    expect(comment.anchor).toMatchObject({ sectionId: 's1', quote: 'the reactor', state: 'attached', start: BODY.indexOf('the reactor') })
    expect(rangeCommentIntegrity(result.document)).toEqual([])
  })

  it('lands on Arabic words too', () => {
    const result = pageCommentsOntoDocument(doc(), ORIGIN, [left('c1', 'المفاعل')])
    expect(result.document.comments![0]!.anchor).toMatchObject({ quote: 'المفاعل', state: 'attached' })
  })

  it('finds the words again when the writer has changed the section since', () => {
    const edited = doc(`Nobody says it now. ${BODY}`)
    const result = pageCommentsOntoDocument(edited, ORIGIN, [left('c1', 'the reactor')])
    const anchor = result.document.comments![0]!.anchor
    expect(anchor.state).toBe('attached')
    expect(edited.sections[0]!.body.slice(anchor.start, anchor.end)).toBe('the reactor')
  })

  it('lands detached when the words are gone, and keeps them to show', () => {
    const result = pageCommentsOntoDocument(doc('Rewritten from the start.'), ORIGIN, [left('c1', 'the reactor')])
    expect(result.added).toEqual(['c1'])
    expect(result.document.comments![0]!.anchor).toMatchObject({ quote: 'the reactor', state: 'detached' })
    expect(rangeCommentIntegrity(result.document)).toEqual([])
  })

  it('does not place a comment whose section is gone, and places the rest', () => {
    const result = pageCommentsOntoDocument(doc(), ORIGIN, [left('c1', 'the reactor', { sectionId: 'gone' }), left('c2', 'failed')])
    expect(result.unplaced).toEqual(['c1'])
    expect(result.added).toEqual(['c2'])
    expect(result.document.comments).toHaveLength(1)
  })

  it('adds a comment once, however often it is brought', () => {
    const once = pageCommentsOntoDocument(doc(), ORIGIN, [left('c1', 'the reactor')])
    const twice = pageCommentsOntoDocument(once.document, ORIGIN, [left('c1', 'the reactor'), left('c2', 'failed')])
    expect(twice.already).toEqual(['c1'])
    expect(twice.added).toEqual(['c2'])
    expect(twice.document.comments!.map((comment) => comment.id)).toEqual([pageCommentId('pg1', 'c1'), pageCommentId('pg1', 'c2')])
  })

  it('leaves out context longer than the studio keeps, and still lands', () => {
    const long = 'x'.repeat(40)
    const result = pageCommentsOntoDocument(doc('Rewritten.'), ORIGIN, [left('c1', 'the reactor', { prefix: long })])
    expect(result.document.comments![0]!.anchor).toMatchObject({ prefix: '', state: 'detached' })
    expect(rangeCommentIntegrity(result.document)).toEqual([])
  })

  it('changes nothing when there is nothing to bring', () => {
    const before = doc()
    const result = pageCommentsOntoDocument(before, ORIGIN, [])
    expect(result.document).toBe(before)
  })
})
