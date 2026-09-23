import { describe, expect, it } from 'vitest'
import {
  addRangeComment,
  duplicateDocument,
  openRangeComments,
  rangeCommentIntegrity,
  rangeCommentsForSection,
  removeRangeComment,
  reopenRangeComment,
  resolveRangeComment,
  updateRangeComment,
  updateSection,
  type StudioDocument,
} from './document'
import { toMarkdown, toPlainText } from './export'

const NOW = '2026-08-13T00:00:00.000Z'
const LATER = '2026-08-13T01:00:00.000Z'
const base = (body = 'Before مرحبًا 👩🏽‍💻 after.'): StudioDocument => ({
  id: 'doc', title: 'Title', formatId: 'long', status: 'draft',
  sections: [{ id: 'section', title: 'One', body }], createdAt: NOW, updatedAt: NOW,
})

function add(doc = base(), start = 7, end = 13) {
  return addRangeComment(doc, 'section', start, end, 'Check this', {
    commentId: 'comment', anchorId: 'anchor', now: NOW,
  })
}

describe('durable range comments', () => {
  it('adds, edits, resolves, reopens, queries, and removes without changing prose', () => {
    const source = base()
    const added = add(source)
    expect(added.sections).toEqual(source.sections)
    expect(added.comments?.[0]).toMatchObject({
      id: 'comment', body: 'Check this', state: 'open',
      anchor: { id: 'anchor', sectionId: 'section', start: 7, end: 13, quote: 'مرحبًا', state: 'attached' },
    })
    const edited = updateRangeComment(added, 'comment', 'راجع هذا', LATER)
    const resolved = resolveRangeComment(edited, 'comment', LATER)
    expect(openRangeComments(resolved)).toEqual([])
    expect(rangeCommentsForSection(resolved, 'section')).toHaveLength(1)
    expect(reopenRangeComment(resolved, 'comment', LATER).comments?.[0]?.state).toBe('open')
    expect(removeRangeComment(resolved, 'comment').comments).toBeUndefined()
  })

  it('carries its author in a shared project, and none on the writer\'s own (S-6b)', () => {
    expect(add().comments?.[0]?.author).toBeUndefined()
    const shared = addRangeComment(base(), 'section', 7, 13, 'Check this', {
      commentId: 'comment', anchorId: 'anchor', now: NOW, author: { id: 'ana', name: 'Ana' },
    })
    expect(shared.comments?.[0]?.author).toEqual({ id: 'ana', name: 'Ana' })
    expect(resolveRangeComment(shared, 'comment', LATER).comments?.[0]?.author).toEqual({ id: 'ana', name: 'Ana' })
    expect(rangeCommentIntegrity(shared)).toEqual([])
  })

  it('requires non-empty body-only ranges on grapheme boundaries', () => {
    const doc = base('a👩🏽‍💻b')
    expect(addRangeComment(doc, 'section', 1, 2, 'bad split', { commentId: 'c', anchorId: 'a', now: NOW })).toBe(doc)
    expect(addRangeComment(doc, 'section', 1, 8, 'whole emoji', { commentId: 'c', anchorId: 'a', now: NOW })).not.toBe(doc)
    expect(addRangeComment(doc, 'section', 1, 1, 'collapsed', { commentId: 'c', anchorId: 'a', now: NOW })).toBe(doc)
  })

  it('reanchors only the quote occurrence uniquely corroborated by stored context', () => {
    const original = add(base('Before مرحبًا after.'), 7, 13)
    const exact = updateSection(original, 'section', { body: 'Before مرحبًا after!' })
    expect(exact.comments?.[0]?.anchor).toMatchObject({ start: 7, end: 13, state: 'attached' })
    const shifted = updateSection(exact, 'section', { body: 'New. Before مرحبًا after!' })
    expect(shifted.comments?.[0]?.anchor).toMatchObject({ start: 12, end: 18, state: 'attached' })

    const firstFoo = addRangeComment(base('bar foo baz'), 'section', 4, 7, 'original', {
      commentId: 'foo-comment', anchorId: 'foo-anchor', now: NOW,
    })
    // A duplicate of the quote prepended at the FRONT (not at the anchor's edge, so the
    // ADR 0139 growth pre-step stays out of it): stored context still picks the
    // original occurrence, shifted, never the imposter.
    const duplicatePrepended = updateSection(firstFoo, 'section', { body: 'foo bar foo baz' })
    expect(duplicatePrepended.comments?.[0]?.anchor).toMatchObject({ start: 8, end: 11, quote: 'foo', state: 'attached' })
  })

  it('detaches a unique quote when no stored context corroborates it', () => {
    const original = add(base('مرحبًا'), 0, 6)
    const shifted = updateSection(original, 'section', { body: 'قبل مرحبًا بعد' })
    expect(shifted.comments?.[0]?.anchor).toMatchObject({ state: 'detached' })

    const contextual = add(base('Before مرحبًا after.'), 7, 13)
    const noMatch = updateSection(contextual, 'section', { body: 'Different:مرحبًا_elsewhere.' })
    expect(noMatch.comments?.[0]?.anchor).toMatchObject({ state: 'detached' })
  })

  it('captures and compares combining-mark and emoji context without splitting graphemes', () => {
    const family = '👩🏽‍💻'
    const combining = 'e\u0301'
    const body = `${'x'.repeat(30)}${family}${combining} target ${family}${combining}`
    const start = body.indexOf('target')
    const original = addRangeComment(base(body), 'section', start, start + 6, 'context', {
      commentId: 'safe-comment', anchorId: 'safe-anchor', now: NOW,
    })
    const anchor = original.comments?.[0]?.anchor
    expect(anchor?.prefix.length).toBeLessThanOrEqual(32)
    expect(anchor?.prefix.startsWith('\udc69')).toBe(false)
    expect(anchor?.prefix.startsWith('\udffd')).toBe(false)
    expect(anchor?.prefix.startsWith('\u0301')).toBe(false)
    const shifted = updateSection(original, 'section', { body: `new ${body}` })
    expect(shifted.comments?.[0]?.anchor).toMatchObject({ start: start + 4, state: 'attached' })
  })

  it('detaches rather than ambiguously retargeting, and keeps quote/context', () => {
    const original = add(base('x مرحبًا y'), 2, 8)
    const ambiguous = updateSection(original, 'section', { body: 'مرحبًا / مرحبًا' })
    expect(ambiguous.comments?.[0]?.anchor).toMatchObject({ quote: 'مرحبًا', state: 'detached' })
    expect(rangeCommentIntegrity(ambiguous)).toEqual([])
    const gone = updateSection(original, 'section', { body: 'completely rewritten' })
    expect(gone.comments?.[0]?.anchor.state).toBe('detached')
  })

  it('validates ownership, identity, timestamps, states, context, and attached ranges', () => {
    const good = add()
    expect(rangeCommentIntegrity(good)).toEqual([])
    const comment = good.comments![0]!
    const bad: StudioDocument = {
      ...good,
      comments: [comment, { ...comment, state: 'broken' as 'open', anchor: { ...comment.anchor, sectionId: 'gone', prefix: 'x'.repeat(33) }, updatedAt: 'later' }],
    }
    expect(rangeCommentIntegrity(bad).map((issue) => issue.reason)).toEqual(expect.arrayContaining([
      'duplicate-comment-id', 'duplicate-anchor-id', 'owner', 'state', 'context', 'timestamp',
    ]))
  })

  it('duplicates comments with fresh owned identities and remapped section ownership', () => {
    const source = add()
    let owned = 0
    const copy = duplicateDocument(source, {
      now: LATER, id: 'copy', sectionId: () => 'copy-section', ownedId: () => `owned-${++owned}`,
      commentId: () => 'copy-comment', rangeAnchorId: () => 'copy-anchor',
    })
    expect(copy.comments?.[0]).toMatchObject({ id: 'copy-comment', anchor: { id: 'copy-anchor', sectionId: 'copy-section' } })
    expect(copy.comments?.[0]?.body).toBe(source.comments?.[0]?.body)
  })

  it('keeps ordinary manuscript exports free of comment metadata', () => {
    const source = base('Before مرحبًا after.')
    const commented = add(source)
    expect(toPlainText(commented)).toBe(toPlainText(source))
    expect(toMarkdown(commented)).toBe(toMarkdown(source))
    expect(toPlainText(commented)).not.toContain('Check this')
  })
})

/**
 * ADR 0139 — annotated text edits like text. `updateSection` is the one funnel holding
 * both the old and the new body, so it is where text typed exactly at an attached
 * anchor's END grows the range (the `inclusive: true` behaviour real marks have),
 * before the ordinary quote re-match verifies uniqueness exactly as it always has.
 * The pure rule is pinned in `textRange.test.ts`; these pin the seam — so every
 * anchored family gets the behaviour through the one funnel, never per-kind patches.
 */
describe('typed at the boundary, through the updateSection funnel (ADR 0139)', () => {
  it('text typed at a comment\'s end joins it — English', () => {
    const original = add(base('Before مرحبًا after.'), 0, 6)
    expect(original.comments?.[0]?.anchor.quote).toBe('Before')
    const grown = updateSection(original, 'section', { body: 'Before more مرحبًا after.' })
    expect(grown.comments?.[0]?.anchor).toMatchObject({
      start: 0, end: 11, quote: 'Before more', state: 'attached',
    })
  })

  it('text typed at a comment\'s end joins it — Arabic', () => {
    const original = add(base('قبل مرحبا بعد'), 4, 9)
    expect(original.comments?.[0]?.anchor.quote).toBe('مرحبا')
    const grown = updateSection(original, 'section', { body: 'قبل مرحباين بعد' })
    expect(grown.comments?.[0]?.anchor).toMatchObject({
      start: 4, end: 11, quote: 'مرحباين', state: 'attached',
    })
  })

  it('text typed just BEFORE a comment stays outside — the start edge does not grow', () => {
    const original = add(base('قبل مرحبا بعد'), 4, 9)
    const shifted = updateSection(original, 'section', { body: 'قبل ينمرحبا بعد' })
    expect(shifted.comments?.[0]?.anchor).toMatchObject({
      start: 6, end: 11, quote: 'مرحبا', state: 'attached',
    })
  })

  it('an edit elsewhere in the section leaves an unrelated anchor\'s bounds alone', () => {
    const original = add(base('Before مرحبًا after.'), 7, 13)
    const elsewhere = updateSection(original, 'section', { body: 'Before مرحبًا after all.' })
    expect(elsewhere.comments?.[0]?.anchor).toMatchObject({
      start: 7, end: 13, quote: 'مرحبًا', state: 'attached',
    })
  })

  it('an edit that makes the quote ambiguous still detaches, exactly as before', () => {
    const original = add(base('x مرحبًا y'), 2, 8)
    const ambiguous = updateSection(original, 'section', { body: 'مرحبًا / مرحبًا' })
    expect(ambiguous.comments?.[0]?.anchor).toMatchObject({ quote: 'مرحبًا', state: 'detached' })
  })

  // ADR 0139 addendum (owner register row 29): an edit made strictly INSIDE the
  // commented range remaps the range through the same funnel instead of detaching —
  // the Word/Docs standard. Destroying the whole quoted run still detaches.
  it('an edit INSIDE the comment keeps it attached over the edited run — English', () => {
    const original = add(base('Before مرحبًا after.'), 0, 6)
    expect(original.comments?.[0]?.anchor.quote).toBe('Before')
    const edited = updateSection(original, 'section', { body: 'Befxore مرحبًا after.' })
    expect(edited.comments?.[0]?.anchor).toMatchObject({
      start: 0, end: 7, quote: 'Befxore', state: 'attached',
    })
  })

  it('an edit INSIDE the comment keeps it attached over the edited run — Arabic', () => {
    const original = add(base('قبل مرحبا بعد'), 4, 9)
    const edited = updateSection(original, 'section', { body: 'قبل مركبا بعد' })
    expect(edited.comments?.[0]?.anchor).toMatchObject({
      start: 4, end: 9, quote: 'مركبا', state: 'attached',
    })
  })

  it('rewriting the whole commented run still detaches, through the same funnel', () => {
    const original = add(base('قبل مرحبا بعد'), 4, 9)
    const destroyed = updateSection(original, 'section', { body: 'قبل سلام بعد' })
    expect(destroyed.comments?.[0]?.anchor).toMatchObject({ quote: 'مرحبا', state: 'detached' })
  })
})
