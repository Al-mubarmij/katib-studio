import { describe, expect, it } from 'vitest'
import { commentAuthorId, commentFromRecord, commentToRecord, mayWriteCollection, mayWriteRecord } from './collections'
import type { RecordOp } from './records'

/**
 * Who may write what in a shared project (S-3, S-6b): the collections by role, and a comment
 * by its author. A commenter adds comments in their own name and changes or deletes only
 * those; an editor and the owner change any, as in Google Docs.
 */
describe('writing a shared project\'s records', () => {
  const ana = { id: 'ana', name: 'Ana' }
  const cam = { id: 'cam', name: 'Cam' }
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
