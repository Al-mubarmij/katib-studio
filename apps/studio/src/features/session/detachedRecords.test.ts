import { describe, expect, it } from 'vitest'
import {
  addRangeComment,
  createScreenNote,
  updateSection,
  type StudioDocument,
} from '@katib/core'
import { listFormats } from '@katib/packs'
import { createDocument } from '@katib/core'
import { newlyDetachedMessage } from './detachedRecords'

/**
 * The pure contract behind C-018's fix: what `editSection` compares before and after its
 * funnel. Exercised directly against `@katib/core`'s own `updateSection` — the studio
 * layer adds nothing to the anchoring rules, only the notice that reads their result.
 */

function docWithSection(body: string): { doc: StudioDocument; sectionId: string } {
  const doc = createDocument(listFormats()[0]!, { now: '2026-08-19T00:00:00.000Z' })
  const sectionId = doc.sections[0]!.id
  const seeded = updateSection(doc, sectionId, { body })
  return { doc: seeded, sectionId }
}

describe('newlyDetachedMessage', () => {
  it('stays silent when the edit detaches nothing at all', () => {
    const { doc, sectionId } = docWithSection('Hello brave new world')
    const withComment = addRangeComment(doc, sectionId, 6, 11, 'nice word', {
      commentId: 'c1', anchorId: 'a1', now: '2026-08-19T00:00:01.000Z',
    })
    // An edit that keeps every captured phrase intact re-anchors clean.
    const after = updateSection(withComment, sectionId, { body: 'Hello brave new world!' })
    expect(newlyDetachedMessage(withComment, after)).toBeNull()
  })

  it('names one detached comment, singular', () => {
    const { doc, sectionId } = docWithSection('Hello brave new world')
    const before = addRangeComment(doc, sectionId, 6, 11, 'nice word', {
      commentId: 'c1', anchorId: 'a1', now: '2026-08-19T00:00:01.000Z',
    })
    const after = updateSection(before, sectionId, { body: 'Completely different words now' })
    expect(newlyDetachedMessage(before, after)).toBe('1 comment lost its place — see Comments')
  })

  it('aggregates several kinds into one sentence, plural where the count calls for it', () => {
    const { doc, sectionId } = docWithSection('Hello brave new world today')
    let before = addRangeComment(doc, sectionId, 6, 11, 'one comment', {
      commentId: 'c1', anchorId: 'a1', now: '2026-08-19T00:00:01.000Z',
    })
    before = createScreenNote(before, sectionId, 0, 5, 'lower-third', {
      noteId: 'n1', anchorId: 'a2', now: '2026-08-19T00:00:02.000Z',
    })
    before = createScreenNote(before, sectionId, 12, 21, 'quote-card', {
      noteId: 'n2', anchorId: 'a3', now: '2026-08-19T00:00:03.000Z',
    })
    // Every captured phrase — "brave", "Hello", "new world" — is gone from the new text.
    const after = updateSection(before, sectionId, { body: 'Totally rewritten line today' })
    const message = newlyDetachedMessage(before, after)
    expect(message).toContain('1 comment')
    expect(message).toContain('1 on-screen text')
    expect(message).toContain('1 quote card')
    expect(message).toMatch(/lost their place — see Comments and Findings$/)
  })

  it('does not count a record that reattaches in the very same edit', () => {
    const { doc, sectionId } = docWithSection('Hello brave new world')
    const before = addRangeComment(doc, sectionId, 6, 11, 'nice word', {
      commentId: 'c1', anchorId: 'a1', now: '2026-08-19T00:00:01.000Z',
    })
    // The captured phrase "brave" still occurs, uniquely, in the new text — a genuine
    // re-anchor, not a detach.
    const after = updateSection(before, sectionId, { body: 'Very brave new world indeed' })
    expect(after.comments?.[0]?.anchor.state).toBe('attached')
    expect(newlyDetachedMessage(before, after)).toBeNull()
  })

  it('is a no-op for a title-only or threads-only patch (never called on those, but stays inert if it were)', () => {
    const { doc } = docWithSection('Hello brave new world')
    expect(newlyDetachedMessage(doc, doc)).toBeNull()
  })
})
