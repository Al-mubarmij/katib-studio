import { describe, expect, it } from 'vitest'
import { commentAuthorId, mayWriteCollection, mayWriteRecord } from './collections'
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
