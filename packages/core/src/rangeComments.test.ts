import { describe, expect, it } from 'vitest'
import {
  addCommentReply,
  addRangeComment,
  duplicateDocument,
  fillCommentAuthors,
  openRangeComments,
  rangeCommentIntegrity,
  rangeCommentsForSection,
  removeCommentReply,
  removeRangeComment,
  reopenRangeComment,
  resolveRangeComment,
  updateCommentReply,
  updateRangeComment,
  updateSection,
  type StudioDocument,
} from './document'
import { toMarkdown, toPlainText } from './textExports'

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

  it('takes replies, each with its text, author and time, and closes to them while resolved (S-9)', () => {
    const ana = { id: 'ana', name: 'Ana' }
    const ben = { id: 'ben', name: 'Ben' }
    const commented = addRangeComment(base(), 'section', 7, 13, 'Check @Ben', {
      commentId: 'comment', anchorId: 'anchor', now: NOW, author: ana, mentions: [ben, ben],
    })
    expect(commented.comments?.[0]?.mentions).toEqual([ben])
    const replied = addCommentReply(commented, 'comment', ' Done. ', { replyId: 'r1', now: LATER, author: ben, mentions: [ana] })
    expect(replied.comments?.[0]?.replies).toEqual([{ id: 'r1', body: 'Done.', createdAt: LATER, updatedAt: LATER, author: ben, mentions: [ana] }])
    // The comment's own fields are the comment author's: a reply leaves them as they are.
    expect(replied.comments?.[0]?.updatedAt).toBe(NOW)
    expect(rangeCommentIntegrity(replied)).toEqual([])
    // Refused: a blank text, the same id twice, a comment that is not there.
    expect(addCommentReply(replied, 'comment', '  ', { replyId: 'r2', now: LATER })).toBe(replied)
    expect(addCommentReply(replied, 'comment', 'Again', { replyId: 'r1', now: LATER })).toBe(replied)
    expect(addCommentReply(replied, 'nope', 'Hi', { replyId: 'r2', now: LATER })).toBe(replied)
    // Resolving closes it to replies until it is reopened; the replies stay.
    const resolved = resolveRangeComment(replied, 'comment', LATER)
    expect(addCommentReply(resolved, 'comment', 'Late', { replyId: 'r2', now: LATER })).toBe(resolved)
    expect(resolved.comments?.[0]?.replies).toHaveLength(1)
    const reopened = addCommentReply(reopenRangeComment(resolved, 'comment', LATER), 'comment', 'Late', { replyId: 'r2', now: LATER })
    expect(reopened.comments?.[0]?.replies?.map((reply) => reply.id)).toEqual(['r1', 'r2'])

    const edited = updateCommentReply(reopened, 'comment', 'r1', 'Done now.', '2026-08-13T02:00:00.000Z')
    expect(edited.comments?.[0]?.replies?.[0]).toMatchObject({ body: 'Done now.', createdAt: LATER, updatedAt: '2026-08-13T02:00:00.000Z' })
    expect(updateCommentReply(edited, 'comment', 'r1', 'Done now.', LATER)).toBe(edited)
    const removed = removeCommentReply(removeCommentReply(edited, 'comment', 'r1'), 'comment', 'r2')
    expect(removed.comments?.[0]).not.toHaveProperty('replies')
    expect(removed.comments?.[0]?.body).toBe('Check @Ben')
  })

  it('a comment saved before replies existed opens unchanged, and a broken reply is found (S-9)', () => {
    const old = add()
    expect(old.comments?.[0]).not.toHaveProperty('replies')
    expect(old.comments?.[0]).not.toHaveProperty('mentions')
    expect(rangeCommentIntegrity(old)).toEqual([])
    const comment = old.comments![0]!
    const broken: StudioDocument = { ...old, comments: [{ ...comment, replies: [{ id: 'r1', body: ' ', createdAt: NOW, updatedAt: NOW }] }] }
    expect(rangeCommentIntegrity(broken).map((issue) => issue.reason)).toEqual(['reply'])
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
    // edge step of ADR 0245 stays out of it): stored context still picks the original
    // occurrence, shifted, never the imposter.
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
 * ADR 0245 §2 — a comment never takes text typed at its edge. `updateSection` is the one
 * funnel holding both the old and the new body, so it is where an insertion landing exactly
 * at an attached anchor's start or end is kept outside, before the ordinary quote re-match
 * verifies uniqueness exactly as it always has. The pure rule is pinned in
 * `textRange.test.ts`; these pin the seam, one body write per keystroke as the canvas makes
 * them, so every anchored family gets the rule through the one funnel. (ADR 0139 §2 grew
 * the comment at its end; the first two tests here pinned that and are inverted.)
 */
describe('typed at the boundary, through the updateSection funnel (ADR 0245)', () => {
  /** One `updateSection` per keystroke, the way the canvas writes the body. */
  function typeAt(doc: StudioDocument, caret: number, typed: string): StudioDocument {
    let current = doc
    let at = caret
    for (const char of typed) {
      const body = current.sections[0]!.body
      current = updateSection(current, 'section', { body: body.slice(0, at) + char + body.slice(at) })
      at += char.length
    }
    return current
  }

  it('text typed at a comment\'s end stays outside it — English', () => {
    const original = add(base('Before مرحبًا after.'), 0, 6)
    expect(original.comments?.[0]?.anchor.quote).toBe('Before')
    const typed = updateSection(original, 'section', { body: 'Before more مرحبًا after.' })
    expect(typed.comments?.[0]?.anchor).toMatchObject({
      start: 0, end: 6, quote: 'Before', state: 'attached',
    })
    // Key by key, a whole sentence: the comment never moves and never detaches.
    const sentence = typeAt(add(base('The falcon dives'), 11, 16), 16, ' toward the river. Then')
    expect(sentence.sections[0]?.body).toBe('The falcon dives toward the river. Then')
    expect(sentence.comments?.[0]?.anchor).toMatchObject({
      start: 11, end: 16, quote: 'dives', state: 'attached',
    })
  })

  it('text typed at a comment\'s end stays outside it — Arabic', () => {
    const original = add(base('قبل مرحبا بعد'), 4, 9)
    expect(original.comments?.[0]?.anchor.quote).toBe('مرحبا')
    const typed = updateSection(original, 'section', { body: 'قبل مرحباين بعد' })
    expect(typed.comments?.[0]?.anchor).toMatchObject({
      start: 4, end: 9, quote: 'مرحبا', state: 'attached',
    })
    const sentence = typeAt(add(base('الصقر ينقض'), 6, 10), 10, ' على الفريسة')
    expect(sentence.sections[0]?.body).toBe('الصقر ينقض على الفريسة')
    expect(sentence.comments?.[0]?.anchor).toMatchObject({
      start: 6, end: 10, quote: 'ينقض', state: 'attached',
    })
  })

  it('Enter at a comment\'s end, or at the start of the next paragraph, starts a line outside it — English and Arabic', () => {
    // Paragraphs are joined by "\n\n" in the body (`sync.ts`), so Enter writes that pair.
    const english = add(base('The falcon dives\n\nNext para.'), 11, 16)
    const enteredAtEnd = typeAt(english, 16, '\n\nNew line')
    expect(enteredAtEnd.sections[0]?.body).toBe('The falcon dives\n\nNew line\n\nNext para.')
    expect(enteredAtEnd.comments?.[0]?.anchor).toMatchObject({ start: 11, end: 16, quote: 'dives', state: 'attached' })
    const atNext = updateSection(english, 'section', { body: 'The falcon dives\n\n\n\nNext para.' })
    expect(atNext.comments?.[0]?.anchor).toMatchObject({ start: 11, end: 16, quote: 'dives', state: 'attached' })
    const typedAtNext = typeAt(atNext, 18, 'Mid')
    expect(typedAtNext.sections[0]?.body).toBe('The falcon dives\n\nMid\n\nNext para.')
    expect(typedAtNext.comments?.[0]?.anchor).toMatchObject({ start: 11, end: 16, quote: 'dives', state: 'attached' })

    const arabic = add(base('الصقر ينقض\n\nالتالي'), 6, 10)
    const arabicAtEnd = typeAt(arabic, 10, '\n\nسطر')
    expect(arabicAtEnd.sections[0]?.body).toBe('الصقر ينقض\n\nسطر\n\nالتالي')
    expect(arabicAtEnd.comments?.[0]?.anchor).toMatchObject({ start: 6, end: 10, quote: 'ينقض', state: 'attached' })
    const arabicAtNext = updateSection(arabic, 'section', { body: 'الصقر ينقض\n\n\n\nالتالي' })
    expect(arabicAtNext.comments?.[0]?.anchor).toMatchObject({ start: 6, end: 10, quote: 'ينقض', state: 'attached' })
  })

  it('a paste at a comment\'s end stays outside it — English and Arabic', () => {
    const english = updateSection(add(base('The falcon dives'), 11, 16), 'section', {
      body: 'The falcon dives Pasted sentence here.',
    })
    expect(english.comments?.[0]?.anchor).toMatchObject({ start: 11, end: 16, quote: 'dives', state: 'attached' })
    const arabic = updateSection(add(base('الصقر ينقض'), 6, 10), 'section', { body: 'الصقر ينقض جملة ملصقة.' })
    expect(arabic.comments?.[0]?.anchor).toMatchObject({ start: 6, end: 10, quote: 'ينقض', state: 'attached' })
  })

  it('a comment on a section\'s last words stays attached while a word is typed before it — English and Arabic', () => {
    // It used to detach at the first letter: the re-match had no context after the words,
    // and the letter broke the context before them.
    const english = typeAt(add(base('The falcon dives'), 11, 16), 11, 'swiftly ')
    expect(english.comments?.[0]?.anchor).toMatchObject({ start: 19, end: 24, quote: 'dives', state: 'attached' })
    const oneLetter = typeAt(add(base('The falcon dives'), 11, 16), 11, 'x')
    expect(oneLetter.comments?.[0]?.anchor).toMatchObject({ start: 12, end: 17, quote: 'dives', state: 'attached' })
    const arabic = typeAt(add(base('الصقر ينقض'), 6, 10), 6, 'و')
    expect(arabic.comments?.[0]?.anchor).toMatchObject({ start: 7, end: 11, quote: 'ينقض', state: 'attached' })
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

describe('fillCommentAuthors — the sharer named on what was written signed out', () => {
  const ana = { id: 'ana', name: 'Ana' }
  const ben = { id: 'ben', name: 'Ben' }

  it('gives every comment and reply with no author the sharer, and leaves the signed ones as they are', () => {
    let doc = add()
    doc = addCommentReply(doc, 'comment', 'A reply, signed out', { replyId: 'r1', now: LATER })
    doc = addCommentReply(doc, 'comment', 'A reply by Ben', { replyId: 'r2', now: LATER, author: ben })
    doc = addRangeComment(doc, 'section', 0, 6, 'By Ben', { commentId: 'c2', anchorId: 'a2', now: LATER, author: ben })
    const filled = fillCommentAuthors(doc, ana)
    expect(filled.comments?.[0]?.author).toEqual(ana)
    expect(filled.comments?.[0]?.replies?.map((reply) => reply.author)).toEqual([ana, ben])
    expect(filled.comments?.[1]).toBe(doc.comments?.[1])
    expect(doc.comments?.[0]?.author).toBeUndefined()
  })

  it('is the same document when nothing lacked an author', () => {
    const doc = addRangeComment(base(), 'section', 0, 6, 'By Ben', { commentId: 'c2', anchorId: 'a2', now: NOW, author: ben })
    expect(fillCommentAuthors(doc, ana)).toBe(doc)
    const bare = base()
    expect(fillCommentAuthors(bare, ana)).toBe(bare)
  })
})
