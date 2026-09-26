/**
 * The project's first move to the server (S-5), what its seed says of each comment: one written
 * signed out, and its replies, are given the sharer's name here, once (the owner, 2026-09-25:
 * "we should know who put the comment, just like Google Docs"); one that already says who wrote
 * it keeps that. The local documents are left as they are: they become the shared project's
 * copy on this device next (`live.adopt`). And the project goes whole (ACCT-1's seed, ACCT-2's
 * one mover): its saved versions and its documents in this browser's Trash come with it.
 */
import { describe, expect, it } from 'vitest'
import { makeVersion, type Project, type RangeComment, type StudioDocument } from '@katib/core'
import { collectionsView, projectDocumentIds, readVersions } from '@katib/core/sharedProject'
import { createMemoryStorage } from '@/shared/persistence/studioStorage'
import { buildSeedFor, projectDocumentIdsHere } from './moveProjectToServer'

/** The manuscript a test seed carries: the document's title, enough to tell them apart. */
const toManuscript = (document: StudioDocument) => ({ type: 'doc', title: document.title })

const AT = '2026-09-25T10:00:00.000Z'
const ANA = { id: 'ana', name: 'Ana' }
const BEN = { id: 'ben', name: 'Ben' }
const PROJECT: Project = { id: 'p1', title: 'Episode 12', createdAt: AT, updatedAt: AT, documentIds: ['d1'], sharedMaterials: [] }

function comment(id: string, over: Partial<RangeComment>): RangeComment {
  return {
    id,
    anchor: { id: `${id}-anchor`, sectionId: 's1', start: 4, end: 9, quote: 'first', prefix: 'The ', suffix: ' words.', state: 'attached' },
    body: id,
    state: 'open',
    createdAt: AT,
    updatedAt: AT,
    ...over,
  }
}

const DOCUMENT: StudioDocument = {
  id: 'd1',
  title: 'Document',
  formatId: 'format.long-video',
  status: 'draft',
  projectId: 'p1',
  sections: [{ id: 's1', title: 'Opening', body: 'The first words.' }],
  comments: [
    comment('c1', {
      replies: [
        { id: 'r1', body: 'A reply, signed out', createdAt: AT, updatedAt: AT },
        { id: 'r2', body: 'A reply by Ben', createdAt: AT, updatedAt: AT, author: BEN },
      ],
    }),
    comment('c2', { author: BEN }),
  ],
  createdAt: AT,
  updatedAt: AT,
}

describe('the seed says who wrote each comment (S-5)', () => {
  it("gives the sharer's name to every comment and reply written signed out, and keeps the others'", async () => {
    const storage = createMemoryStorage()
    await storage.documents.save(DOCUMENT)
    const seed = await buildSeedFor(PROJECT, ['d1'], storage, { toManuscript, sharer: ANA })
    const comments = seed.collections.comments ?? {}
    expect(comments['d1:c1']).toMatchObject({ author: ANA, 'reply:r1': { author: ANA }, 'reply:r2': { author: BEN } })
    expect(comments['d1:c2']).toMatchObject({ author: BEN })
    expect((await storage.documents.get('d1'))?.comments?.[0]?.author).toBeUndefined()
  })

  it('with no sharer known, leaves the comments as they were', async () => {
    const storage = createMemoryStorage()
    await storage.documents.save(DOCUMENT)
    const seed = await buildSeedFor(PROJECT, ['d1'], storage, { toManuscript })
    const first = seed.collections.comments?.['d1:c1'] ?? {}
    expect(first.author).toBeUndefined()
    expect((first['reply:r1'] as { author?: unknown }).author).toBeUndefined()
  })
})

describe('the project goes whole (ACCT-1, ACCT-2)', () => {
  const NOW = Date.parse('2026-09-26T12:00:00.000Z')

  it("brings each document's saved versions, the named first, and the project's documents in this browser's Trash", async () => {
    const storage = createMemoryStorage()
    const project: Project = { ...PROJECT, documentIds: ['d1', 'd2'] }
    await storage.projects.save(project)
    await storage.documents.save(DOCUMENT)
    const gone: StudioDocument = { ...DOCUMENT, id: 'd2', title: 'Cut scene', comments: [] }
    await storage.documents.save(gone)
    storage.versions.appendVersion({ ...makeVersion(DOCUMENT, '2026-09-25T09:00:00.000Z'), id: 'v-plain' })
    storage.versions.appendVersion({ ...makeVersion(DOCUMENT, '2026-08-01T09:00:00.000Z', 'First draft'), id: 'v-named' })
    storage.versions.appendVersion({ ...makeVersion(DOCUMENT, '2026-08-01T09:00:00.000Z'), id: 'v-old' })
    await storage.trash.moveToTrash(gone, storage.documents, '2026-09-26T08:00:00.000Z')
    // Another project's document in the Trash stays out.
    const elsewhere: StudioDocument = { ...DOCUMENT, id: 'd9', projectId: 'p9', comments: [] }
    await storage.documents.save(elsewhere)
    await storage.trash.moveToTrash(elsewhere, storage.documents, '2026-09-26T08:00:00.000Z')

    const ids = await projectDocumentIdsHere(project, storage)
    expect(ids).toEqual(['d1'])
    const seed = await buildSeedFor(project, ids, storage, { toManuscript, now: NOW })
    expect(seed.documents.map((document) => [document.documentId, document.doc])).toEqual([
      ['d1', { type: 'doc', title: 'Document' }],
      ['d2', { type: 'doc', title: 'Cut scene' }],
    ])
    const view = collectionsView(seed.collections)
    expect(projectDocumentIds(view)).toEqual(['d1'])
    expect(seed.collections.document?.d2).toMatchObject({ deletedAt: '2026-09-26T08:00:00.000Z' })
    expect(readVersions<{ id: string; createdAt: string }>(view, 'd1').map((version) => version.id)).toEqual(['v-plain', 'v-named'])
  })
})
