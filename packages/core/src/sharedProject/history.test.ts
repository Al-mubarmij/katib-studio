import { describe, expect, it } from 'vitest'
import { isVersionRecordOf, restoreChanges, versionRecords } from './history'
import { collectionsView } from './read'

/**
 * A shared document's versions (S-7): which records a version of one document holds, and the
 * record changes that make a document hold a version's again.
 */

const collections = {
  project: { p1: { title: 'Episode 12' } },
  projectDocuments: { d1: { order: 'a0' } },
  document: { d1: { formatId: 'format.video', status: 'draft' }, d2: { formatId: 'format.video' } },
  sections: { 'd1:s1': { documentId: 'd1', intention: 'Open cold' } },
  comments: {
    'd1:c1': { id: 'c1', documentId: 'd1', order: 'a0', body: 'Check this' },
    'd2:c1': { id: 'c1', documentId: 'd2', order: 'a0', body: 'Not this one' },
  },
  takes: { 'd1:t1': { id: 't1', documentId: 'd1', order: 'a0', kind: 'take' } },
  versions: { 'd1:v1': { id: 'v1', documentId: 'd1', order: 'a0' } },
}

describe('a version of one document', () => {
  it('holds the document\'s own record, its sections\' and its lists\', and nothing beside it', () => {
    expect(versionRecords(collections, 'd1')).toEqual({
      document: { d1: collections.document.d1 },
      sections: collections.sections,
      comments: { 'd1:c1': collections.comments['d1:c1'] },
    })
    // A change that names no document reads its document off the record's id.
    expect(isVersionRecordOf('d1', 'comments', 'd1:c9')).toBe(true)
    expect(isVersionRecordOf('d1', 'comments', 'd10:c9')).toBe(false)
    expect(isVersionRecordOf('d1', 'takes', 'd1:t1', { documentId: 'd1' })).toBe(false)
    expect(isVersionRecordOf('d1', 'projectDocuments', 'd1')).toBe(false)
  })

  it('is restored by the changes that make the records hold it again, a deleted comment under a new record', () => {
    const version = collectionsView(collections)
    // Since the version: the comment was deleted, the status changed, a section note added.
    const current = collectionsView({
      ...collections,
      document: { d1: { formatId: 'format.video', status: 'final', notes: 'Later' } },
      sections: { 'd1:s1': { documentId: 'd1', intention: 'Open warm' } },
      comments: { 'd2:c1': collections.comments['d2:c1'] },
    })
    let key = 0
    const ops = restoreChanges(current, version, 'd1', ['s1'], '2026-09-24T10:00:00.000Z', () => `k${(key += 1)}`)
    expect(ops).toContainEqual({ op: 'set', collection: 'document', id: 'd1', properties: { status: 'draft', notes: null, updatedAt: '2026-09-24T10:00:00.000Z' } })
    expect(ops).toContainEqual({ op: 'set', collection: 'sections', id: 'd1:s1', properties: { intention: 'Open cold' } })
    expect(ops).toContainEqual({ op: 'create', collection: 'comments', id: 'd1:k1', properties: { id: 'c1', body: 'Check this', documentId: 'd1', order: expect.any(String) } })
    // Nothing of another document, and nothing kept beside this one, is touched.
    expect(ops.every((op) => op.id.startsWith('d1'))).toBe(true)
    expect(ops.some((op) => op.collection === 'takes' || op.collection === 'versions')).toBe(false)
  })

  it('leaves the answers as they are: one given since stays, one taken back stays taken back (ADR 0259 point 3)', () => {
    const answer = (id: string) => ({ id, documentId: 'd1', order: 'a1', body: 'Approved', verdict: { said: 'approved', whole: true, covers: [] } })
    const then = collectionsView({ ...collections, comments: { ...collections.comments, 'd1:back': answer('back') } })
    const now = collectionsView({ ...collections, comments: { ...collections.comments, 'd1:since': answer('since') } })
    const ops = restoreChanges(now, then, 'd1', ['s1'], '2026-09-24T10:00:00.000Z', () => 'k')
    expect(ops.filter(({ collection }) => collection === 'comments')).toEqual([])
  })

  it('changes nothing for a document the version holds no record of', () => {
    expect(restoreChanges(collectionsView(collections), collectionsView({}), 'd1', ['s1'], '2026-09-24T10:00:00.000Z', () => 'k')).toEqual([])
  })
})
