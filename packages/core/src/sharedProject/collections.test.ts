import { describe, expect, it } from 'vitest'
import { answerText, commentAuthorId, commentFromRecord, commentToRecord, mayWriteCollection, mayWriteRecord } from './collections'
import type { RecordOp } from './records'

/**
 * Who may write what in a shared project (S-3, S-6b): the collections by role, and a comment
 * by its author. A commenter adds comments in their own name and changes or deletes only
 * those; an editor and the owner change any, as in Google Docs.
 */
describe('writing a shared project\'s records', () => {
  const ana = { id: 'ana', name: 'Ana' }
  const cam = { id: 'cam', name: 'Cam' }
  const ben = { id: 'ben', name: 'Ben' }
  const create = (properties: Record<string, unknown>): RecordOp => ({ op: 'create', collection: 'comments', id: 'c1', properties })
  const set = (properties: Record<string, unknown>): RecordOp => ({ op: 'set', collection: 'comments', id: 'c1', properties })
  const remove: RecordOp = { op: 'delete', collection: 'comments', id: 'c1' }

  it('keeps versions for an editor and the owner, never a commenter or a viewer', () => {
    expect(mayWriteCollection('editor', 'versions')).toBe(true)
    expect(mayWriteCollection('owner', 'versions')).toBe(true)
    expect(mayWriteCollection('commenter', 'versions')).toBe(false)
    expect(mayWriteCollection('viewer', 'versions')).toBe(false)
  })

  it('reads a comment\'s author, and nothing from a record without one', () => {
    expect(commentAuthorId({ author: ana })).toBe('ana')
    expect(commentAuthorId({ author: 'ana' })).toBeNull()
    expect(commentAuthorId({})).toBeNull()
    expect(commentAuthorId(undefined)).toBeNull()
  })

  it('lets a commenter add a comment only in their own name', () => {
    expect(mayWriteRecord('commenter', 'cam', create({ body: 'Hi', author: cam }), undefined)).toBe(true)
    expect(mayWriteRecord('commenter', 'cam', create({ body: 'Hi', author: ana }), undefined)).toBe(false)
    expect(mayWriteRecord('commenter', 'cam', create({ body: 'Hi' }), undefined)).toBe(false)
    expect(mayWriteRecord('commenter', 'cam', set({ body: 'Hi' }), undefined)).toBe(false)
  })

  it('lets a commenter change and delete their own comments, and no one else\'s', () => {
    const theirs = { body: 'Mine', author: cam }
    const hers = { body: 'Hers', author: ana }
    expect(mayWriteRecord('commenter', 'cam', set({ state: 'resolved' }), theirs)).toBe(true)
    expect(mayWriteRecord('commenter', 'cam', remove, theirs)).toBe(true)
    expect(mayWriteRecord('commenter', 'cam', set({ author: ana }), theirs)).toBe(false)
    expect(mayWriteRecord('commenter', 'cam', set({ state: 'resolved' }), hers)).toBe(false)
    expect(mayWriteRecord('commenter', 'cam', remove, hers)).toBe(false)
    expect(mayWriteRecord('commenter', 'cam', create({ body: 'Over it', author: cam }), hers)).toBe(false)
    expect(mayWriteRecord('commenter', 'cam', remove, { body: 'No author' })).toBe(false)
  })

  it('lets a commenter reply to anyone\'s comment in their own name, and change only their own replies (S-9)', () => {
    const hers = { body: 'Hers', author: ana }
    const theirs = { body: 'Mine', author: cam }
    const camReply = { id: 'r1', body: 'Yes', author: cam }
    const anaReply = { id: 'r2', body: 'No', author: ana }
    // A reply of theirs on her comment: yes; in her name, or with a change to her comment: no.
    expect(mayWriteRecord('commenter', 'cam', set({ 'reply:r1': camReply }), hers)).toBe(true)
    expect(mayWriteRecord('commenter', 'cam', set({ 'reply:r1': { ...camReply, author: ana } }), hers)).toBe(false)
    expect(mayWriteRecord('commenter', 'cam', set({ 'reply:r1': camReply, state: 'resolved' }), hers)).toBe(false)
    // Changing and removing a reply of theirs: yes; someone else's: no, on any comment.
    const withBoth = { ...hers, 'reply:r1': camReply, 'reply:r2': anaReply }
    expect(mayWriteRecord('commenter', 'cam', set({ 'reply:r1': { ...camReply, body: 'Yes!' } }), withBoth)).toBe(true)
    expect(mayWriteRecord('commenter', 'cam', set({ 'reply:r1': null }), withBoth)).toBe(true)
    expect(mayWriteRecord('commenter', 'cam', set({ 'reply:r2': null }), withBoth)).toBe(false)
    expect(mayWriteRecord('commenter', 'cam', set({ 'reply:r2': null }), { ...theirs, 'reply:r2': anaReply })).toBe(false)
    // Their own comment with its replies goes whole, as a thread does.
    expect(mayWriteRecord('commenter', 'cam', remove, { ...theirs, 'reply:r2': anaReply })).toBe(true)
    // An editor changes any reply.
    expect(mayWriteRecord('editor', 'ben', set({ 'reply:r2': null }), withBoth)).toBe(true)
  })

  it('keeps an answer as it was given, whoever asks (ADR 0259 point 3)', () => {
    const verdict = { said: 'approved', whole: true, covers: [{ id: 's1', title: 'Headline', body: 'ما نحمّصها' }] }
    const yes = { body: 'Approved', author: cam, state: 'resolved', createdAt: '2026-03-04T10:00:00.000Z', verdict }
    expect(mayWriteRecord('commenter', 'cam', create(yes), undefined)).toBe(true)
    expect(mayWriteRecord('viewer', 'vic', create({ ...yes, author: { id: 'vic', name: 'Vic' } }), undefined)).toBe(false)
    for (const role of ['commenter', 'editor', 'owner'] as const) {
      expect(mayWriteRecord(role, 'cam', set({ verdict: { ...verdict, covers: [] } }), yes)).toBe(false)
      expect(mayWriteRecord(role, 'cam', set({ body: 'Not approved' }), yes)).toBe(false)
      expect(mayWriteRecord(role, 'cam', set({ author: ana }), yes)).toBe(false)
      expect(mayWriteRecord(role, 'cam', set({ createdAt: '2026-03-05T10:00:00.000Z' }), yes)).toBe(false)
      expect(mayWriteRecord(role, 'cam', set({ verdict: structuredClone(verdict) }), yes)).toBe(true)
      expect(mayWriteRecord(role, 'cam', remove, yes)).toBe(true)
    }
    expect(mayWriteRecord('commenter', 'cam', remove, { ...yes, author: ana })).toBe(false)
  })

  it('takes an answer only in the name of who sends it, whatever their role (ADR 0259 point 3)', () => {
    const verdict = { said: 'approved', whole: true, covers: [{ id: 's1', title: 'Headline', body: 'ما نحمّصها' }] }
    const hers = { id: 'c1', body: 'Approved', author: ana, createdAt: '2026-03-04T10:00:00.000Z', verdict }
    const given = (text: string) => text === answerText(hers)
    for (const role of ['editor', 'owner'] as const) {
      const may = (op: Parameters<typeof mayWriteRecord>[2], stored?: object, known = given) => mayWriteRecord(role, 'ben', op, stored as never, false, known)
      expect(may(create({ ...hers, author: ben }))).toBe(true)
      expect(may(create(hers), undefined, () => false)).toBe(false)
      expect(may(create({ ...hers, author: undefined }))).toBe(false)
      // In two steps: a comment first, then the yes on it, or the yes first and then her name.
      expect(may(set({ verdict }), { body: 'Hers', author: ana })).toBe(false)
      expect(may(set({ verdict, author: ana }), { body: 'His', author: ben })).toBe(false)
      expect(may(create({ verdict, author: ana }), { body: 'His', author: ben })).toBe(false)
      expect(may(create({ author: ana }), { ...hers, author: ben })).toBe(false)
      expect(may(set({ verdict }), { body: 'His', author: ben })).toBe(true)

      // One given here before comes back as it was, in a new record, or on a copy of its page.
      expect(may(create(hers))).toBe(true)
      expect(may(create({ ...hers, id: 'c2', verdict: { ...verdict, covers: [{ ...verdict.covers[0], id: 'copy-1' }] } }))).toBe(true)
      for (const other of [{ createdAt: '2026-03-05T10:00:00.000Z' }, { body: 'Yes' }, { author: { ...ana, name: 'Ben' } }, { verdict: { ...verdict, said: 'change' } }, { verdict: { ...verdict, whole: undefined } }, { verdict: { ...verdict, covers: [{ ...verdict.covers[0], body: 'Other words' }] } }])
        expect(may(create({ ...hers, ...other }))).toBe(false)

      // By link: in the name typed on that page, never an account's.
      const fromSentPage = { id: 'p1', forWhom: '' }
      expect(may(create({ ...hers, author: { id: 'page-p1-reader-Tareq', name: 'Tareq' }, fromSentPage }))).toBe(true)
      expect(may(create({ ...hers, author: ana, fromSentPage }))).toBe(false)
      expect(may(create({ ...hers, author: ben, fromSentPage }))).toBe(false)
      expect(may(create({ ...hers, author: { id: 'page-p1-reader-Tareq', name: 'Ana' }, fromSentPage }))).toBe(false)
      expect(may(create({ ...hers, author: { id: 'page-p1-reader-Tareq', name: 'Tareq' } }))).toBe(false)
    }
    expect(mayWriteRecord('commenter', 'cam', create(hers), undefined, false, given)).toBe(false)
    expect(answerText({ body: 'A comment', author: ana })).toBeNull()
  })

  it('refuses a new reply on a resolved comment, for a commenter and an editor alike (the remains brief)', () => {
    const resolved = { body: 'Done', author: ana, state: 'resolved' }
    const late = { id: 'r3', body: 'Too late', author: cam }
    expect(mayWriteRecord('commenter', 'cam', set({ 'reply:r3': late }), resolved)).toBe(false)
    expect(mayWriteRecord('editor', 'ben', set({ 'reply:r3': { ...late, author: { id: 'ben', name: 'Ben' } } }), resolved)).toBe(false)
    expect(mayWriteRecord('owner', 'ben', set({ 'reply:r3': { ...late, author: { id: 'ben', name: 'Ben' } } }), resolved)).toBe(false)
    // Reopening it in the same change still lets the reply in; removing one is never blocked.
    expect(mayWriteRecord('editor', 'ben', set({ state: 'open', 'reply:r3': { ...late, author: { id: 'ben', name: 'Ben' } } }), resolved)).toBe(true)
    expect(mayWriteRecord('editor', 'ben', set({ 'reply:r3': null }), { ...resolved, 'reply:r3': late })).toBe(true)
    // Changing something else on a resolved comment is unaffected by this rule.
    expect(mayWriteRecord('editor', 'ben', set({ body: 'Done!' }), resolved)).toBe(true)
  })

  it('keeps each reply in a property of the comment\'s record, and reads them back in order (S-9)', () => {
    const early = { id: 'r2', body: 'First', createdAt: '2026-09-24T10:00:00.000Z', updatedAt: '2026-09-24T10:00:00.000Z' }
    const late = { id: 'r1', body: 'Second', createdAt: '2026-09-24T11:00:00.000Z', updatedAt: '2026-09-24T11:00:00.000Z' }
    const comment = { id: 'c1', body: 'Hi', replies: [late, early] }
    const record = commentToRecord(comment)
    expect(record).toEqual({ id: 'c1', body: 'Hi', 'reply:r1': late, 'reply:r2': early })
    expect(commentFromRecord(record)).toEqual({ id: 'c1', body: 'Hi', replies: [early, late] })
    // A removed reply (its property null, or gone) is not read back; a comment with none has no list.
    expect(commentFromRecord({ id: 'c1', body: 'Hi', 'reply:r1': null })).toEqual({ id: 'c1', body: 'Hi' })
    expect(commentToRecord({ id: 'c1', body: 'Hi' })).toEqual({ id: 'c1', body: 'Hi' })
  })

  it('lets an editor and the owner change any comment, and a viewer none', () => {
    const hers = { body: 'Hers', author: ana }
    for (const role of ['editor', 'owner'] as const) {
      expect(mayWriteRecord(role, 'ben', set({ state: 'resolved' }), hers)).toBe(true)
      expect(mayWriteRecord(role, 'ben', remove, hers)).toBe(true)
      expect(mayWriteRecord(role, 'ben', create({ body: 'Put back', author: ana }), undefined)).toBe(true)
    }
    expect(mayWriteRecord('viewer', 'vic', create({ body: 'Hi', author: { id: 'vic', name: 'Vic' } }), undefined)).toBe(false)
    expect(mayWriteRecord('commenter', 'cam', { op: 'create', collection: 'takes', id: 't1', properties: {} }, undefined)).toBe(false)
  })
})
