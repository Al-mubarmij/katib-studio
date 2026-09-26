import { describe, expect, it } from 'vitest'
import type { StudioDocument } from '../document'
import type { Project } from '../project'
import { makeVersion, type DocumentVersion } from '../version'
import { mayWriteCollection, SHARED_COLLECTIONS } from './collections'
import { LIMITS_ON_USE } from './limits'
import { collectionsView, projectDocumentIds, readVersions } from './read'
import { buildProjectSeed, documentRecordId, projectRecords, versionsBrought, type LocalProjectContent } from './seed'

const AT = '2026-09-23T10:00:00.000Z'

function document(id: string, extra: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id,
    title: `Document ${id}`,
    formatId: 'video-script',
    status: 'draft',
    sections: [
      { id: 's1', title: 'Hook', body: 'The opening.', role: 'hook', reel: true, threads: ['A'] },
      { id: 's2', title: 'Body', body: 'The rest.' },
    ],
    projectId: 'p1',
    notes: 'Notes here',
    createdAt: AT,
    updatedAt: AT,
    ...extra,
  }
}

const PROJECT: Project = {
  id: 'p1',
  title: 'Episode 12',
  createdAt: AT,
  updatedAt: AT,
  documentIds: ['d1', 'd2'],
  sharedMaterials: [{ id: 'm1', title: 'Archive', sources: [], body: 'Notes on the archive' }],
  sharedId: 'server-id-kept-here',
}

function content(): LocalProjectContent {
  return {
    project: PROJECT,
    documents: [
      document('d1', {
        comments: [{ id: 'c1', anchor: { sectionId: 's2' } as never, body: 'Check this', state: 'open', createdAt: AT, updatedAt: AT }],
        constraints: [{ id: 'no-adverbs' } as never],
        dismissedFindings: [{ grain: 'passage', check: 'long-sentence', text: 'x' } as never],
      }),
      document('d2', { constraints: [{ id: 'no-adverbs' } as never] }),
    ],
    takes: {
      d1: {
        anchors: [{ id: 'a1', sectionId: 's1', text: 'The opening.', currentId: 't1' }],
        takes: [{ id: 't1', anchorId: 'a1', text: 'Another opening.', preview: 'Another opening.', name: '', note: '', createdAt: AT, state: 'kept' }],
      },
    },
    cuts: { d2: [{ id: 'cut1' }] },
    savedLines: [
      { id: 'l1', text: 'A line', docId: 'd1', docTitle: 'Document d1', sectionId: 's1', sectionTitle: 'Hook', savedAt: AT },
      { id: 'l2', text: 'Elsewhere', docId: 'other', docTitle: 'Other', sectionId: null, sectionTitle: '', savedAt: AT },
    ],
  }
}

describe('projectRecords', () => {
  const records = projectRecords(content())

  it('uses only the collections the server holds, each one an owner may write', () => {
    for (const name of Object.keys(records)) {
      expect(SHARED_COLLECTIONS).toContain(name)
      expect(mayWriteCollection('owner', name)).toBe(true)
    }
  })

  it('keeps the project record without its server link', () => {
    expect(records.project).toEqual({ p1: { title: 'Episode 12', createdAt: AT, updatedAt: AT } })
  })

  it('orders the documents and the shared materials by order keys that sort as the lists do', () => {
    const order = (id: string) => records.projectDocuments![id]!.order as string
    expect(order('d1') < order('d2')).toBe(true)
    expect(records.sharedMaterials!.m1).toMatchObject({ id: 'm1', title: 'Archive', body: 'Notes on the archive' })
  })

  it('gives each document a record of its record fields, and each section one only for what the manuscript does not hold', () => {
    expect(records.document!.d1).toMatchObject({ formatId: 'video-script', status: 'draft', notes: 'Notes here', projectId: 'p1' })
    expect(records.document!.d1).not.toHaveProperty('title')
    expect(records.document!.d1).not.toHaveProperty('sections')
    expect(records.sections).toEqual({ [documentRecordId('d1', 's1')]: { reel: true, threads: ['A'], documentId: 'd1' }, [documentRecordId('d2', 's1')]: { reel: true, threads: ['A'], documentId: 'd2' } })
  })

  it('keeps each element whole, keyed by its document, so the same id in two documents stays two records', () => {
    expect(records.comments![documentRecordId('d1', 'c1')]).toMatchObject({ id: 'c1', body: 'Check this', documentId: 'd1' })
    expect(Object.keys(records.constraints!)).toEqual([documentRecordId('d1', 'no-adverbs'), documentRecordId('d2', 'no-adverbs')])
    expect(records.dismissedFindings![documentRecordId('d1', '#0')]).toMatchObject({ check: 'long-sentence', documentId: 'd1' })
  })

  it('sends takes with their anchors, cuts, and only the saved lines of the project\'s documents', () => {
    expect(records.takes![documentRecordId('d1', 'a1')]).toMatchObject({ kind: 'anchor', currentId: 't1', documentId: 'd1' })
    expect(records.takes![documentRecordId('d1', 't1')]).toMatchObject({ kind: 'take', anchorId: 'a1', documentId: 'd1' })
    expect(records.cuts![documentRecordId('d2', 'cut1')]).toMatchObject({ id: 'cut1', documentId: 'd2' })
    expect(Object.keys(records.savedLines!)).toEqual([documentRecordId('d1', 'l1')])
  })
})

describe('buildProjectSeed', () => {
  it('is the name, each document\'s manuscript in order, and the records', () => {
    const seed = buildProjectSeed(content(), (doc) => ({ type: 'doc', title: doc.title }))
    expect(seed.name).toBe('Episode 12')
    expect(seed.documents).toEqual([
      { documentId: 'd1', doc: { type: 'doc', title: 'Document d1' } },
      { documentId: 'd2', doc: { type: 'doc', title: 'Document d2' } },
    ])
    expect(Object.keys(seed)).toEqual(['name', 'documents', 'collections'])
    expect(JSON.stringify(seed)).not.toContain('server-id-kept-here')
  })
})

// ACCT-1 (ADR 0248 point 4): a project moving to the account brings everything it has.
describe('a project moving to the account', () => {
  const NOW = Date.parse('2026-09-26T12:00:00.000Z')
  const DAY = 86_400_000
  const version = (id: string, daysAgo: number, label?: string): DocumentVersion => {
    const createdAt = new Date(NOW - daysAgo * DAY).toISOString()
    return { ...makeVersion(document('d1'), createdAt, label), id }
  }

  it('brings every named version, then the unnamed ones from the last 30 days, newest first', () => {
    const versions = [version('old-plain', 40), version('named-old', 90, 'First draft'), version('recent', 2), version('newest', 1), version('named', 10, 'Before the edit')]
    expect(versionsBrought(versions, NOW).map((kept) => kept.id)).toEqual(['named', 'named-old', 'newest', 'recent'])
  })

  it('brings no more than the named cap, named versions first', () => {
    const many = Array.from({ length: LIMITS_ON_USE.versionsBroughtPerDocument + 5 }, (_, index) => version(`v${index}`, index / 100))
    const named = version('named', 20, 'Kept')
    const brought = versionsBrought([...many, named], NOW)
    expect(brought).toHaveLength(LIMITS_ON_USE.versionsBroughtPerDocument)
    expect(brought[0]!.id).toBe('named')
    expect(brought[1]!.id).toBe('v0')
  })

  it('keeps each version whole in its document\'s versions, where Version history reads it', () => {
    const kept = [version('named', 10, 'Before the edit'), version('recent', 2)]
    kept[0]!.note = 'Cut the second act.'
    const collections = projectRecords({ ...content(), versions: { d1: kept } })
    expect(collections.versions?.[documentRecordId('d1', 'named')]).toEqual({ ...kept[0], documentId: 'd1' })
    const read = readVersions<DocumentVersion>(collectionsView(collections), 'd1')
    expect(read.map((each) => [each.id, each.label, each.note])).toEqual([
      ['recent', kept[1]!.createdAt, ''],
      ['named', 'Before the edit', 'Cut the second act.'],
    ])
  })

  it('brings a document in the browser\'s Trash as a deleted document: its manuscript and records, out of the project', () => {
    const gone = document('d3', { title: 'Cut scene' })
    const moving: LocalProjectContent = { ...content(), deletedDocuments: [{ document: gone, deletedAt: AT }], cuts: { ...content().cuts, d3: [{ id: 'cut3' }] } }
    const seed = buildProjectSeed(moving, (doc) => ({ type: 'doc', title: doc.title }))
    expect(seed.documents.map((each) => each.documentId)).toEqual(['d1', 'd2', 'd3'])
    const view = collectionsView(seed.collections)
    expect(projectDocumentIds(view)).toEqual(['d1', 'd2'])
    expect(seed.collections.document?.d3).toMatchObject({ formatId: 'video-script', deletedAt: AT })
    expect(seed.collections.document?.d1).not.toHaveProperty('deletedAt')
    expect(seed.collections.cuts?.[documentRecordId('d3', 'cut3')]).toMatchObject({ id: 'cut3', documentId: 'd3' })
  })

  it('says when a project in the browser\'s Trash went there, and says nothing for one that is not', () => {
    const seed = buildProjectSeed({ ...content(), trashedAt: AT }, (doc) => ({ type: 'doc', title: doc.title }))
    expect(seed.trashedAt).toBe(AT)
    expect(buildProjectSeed(content(), (doc) => doc.title)).not.toHaveProperty('trashedAt')
  })
})
