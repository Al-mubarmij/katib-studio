/**
 * The project's first move to the server (S-5), what its seed says of each comment: one written
 * signed out, and its replies, are given the sharer's name here, once (the owner, 2026-09-25:
 * "we should know who put the comment, just like Google Docs"); one that already says who wrote
 * it keeps that. The local documents are left as they are: they become the shared project's
 * copy on this device next (`live.adopt`).
 */
import { describe, expect, it } from 'vitest'
import type { Project, RangeComment, StudioDocument } from '@katib/core'
import { createMemoryStorage } from '@/shared/persistence/studioStorage'
import { buildSeedFor } from './moveProjectToServer'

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
    const seed = await buildSeedFor(PROJECT, ['d1'], storage, ANA)
    const comments = seed.collections.comments ?? {}
    expect(comments['d1:c1']).toMatchObject({ author: ANA, 'reply:r1': { author: ANA }, 'reply:r2': { author: BEN } })
    expect(comments['d1:c2']).toMatchObject({ author: BEN })
    expect((await storage.documents.get('d1'))?.comments?.[0]?.author).toBeUndefined()
  })

  it('with no sharer known, leaves the comments as they were', async () => {
    const storage = createMemoryStorage()
    await storage.documents.save(DOCUMENT)
    const seed = await buildSeedFor(PROJECT, ['d1'], storage)
    const first = seed.collections.comments?.['d1:c1'] ?? {}
    expect(first.author).toBeUndefined()
    expect((first['reply:r1'] as { author?: unknown }).author).toBeUndefined()
  })
})
