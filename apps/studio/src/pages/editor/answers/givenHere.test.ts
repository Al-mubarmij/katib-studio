/** An answer given in the studio moves a post's stage as one by link does (ADR 0258 point 15). */
import { describe, expect, it } from 'vitest'
import type { StudioDocument } from '@katib/core'
import { withAnswer } from '@katib/core/answers'
import { stageOf } from '@katib/core/episodes'
import { POST_STAGES } from '@katib/packs/posts'
import { giveAnswer, type Studio } from './answering'
import { takeAnswersGivenHere } from './givenHere'

const post = (id: string, stage: string, formatId = 'format.x-post'): StudioDocument => ({
  id, projectId: 'p', title: `Post ${id}`, formatId, status: 'draft', notes: '', createdAt: '', updatedAt: '', episodeStage: stage, sections: [{ id: `s-${id}`, role: 'words', title: 'Words', body: `Words of ${id}` }],
})
const at = (doc: StudioDocument) => stageOf(doc, POST_STAGES).id
const PEOPLE = { editor: { id: 'noura', name: 'Noura' }, commenter: { id: 'lina', name: 'Lina' } }

function project(pages: StudioDocument[], open = pages[0]!.id) {
  const docs = new Map(pages.map((doc) => [doc.id, doc]))
  const versions = new Map<string, { doc: StudioDocument; label: string }>()
  const recorded: boolean[] = []
  /** One person's studio over the same project. */
  const studio = (liveRole: 'editor' | 'commenter') =>
    ({
      liveRole,
      liveMe: PEOPLE[liveRole],
      activeProject: { id: 'p' },
      documents: pages,
      get activeDocument() { return docs.get(open)! },
      readDocument: (id: string) => Promise.resolve(docs.get(id)),
      changeDocument: (id: string, change: (doc: StudioDocument) => StudioDocument) => Promise.resolve(!!docs.set(id, change(docs.get(id)!))),
      applyDocumentOperation: (run: (doc: StudioDocument) => StudioDocument, options?: { record?: boolean }) => {
        recorded.push(options?.record !== false)
        docs.set(open, run(docs.get(open)!))
      },
      keepVersion: (doc: StudioDocument, label: string, id?: string) => void versions.set(id ?? crypto.randomUUID(), { doc, label }),
    }) as unknown as Studio
  return { docs, versions, recorded, studio, lina: () => studio('commenter'), noura: () => studio('editor') }
}
const yes = { said: 'approved', on: { page: true } } as const
const change = { said: 'change', on: { page: true }, note: 'Shorter.' } as const

describe('an editor’s own answer', () => {
  it('moves the stage in the same change, with a version of the words, and a commenter’s waits', () => {
    const { docs, versions, noura, lina } = project([post('a', 'review')])
    expect(giveAnswer(noura(), yes)).toMatchObject({ title: 'Post a', said: 'approved' })
    expect([at(docs.get('a')!), docs.get('a')!.comments![0]!.awaitsStage]).toEqual(['approved', undefined])
    expect([...versions.values()].map(({ label }) => label.replace(/, .*/, ''))).toEqual(['Approved by Noura'])
    expect(giveAnswer(lina(), change)).toBeNull()
    expect([at(docs.get('a')!), docs.get('a')!.comments![1]!.awaitsStage, versions.size]).toEqual(['approved', true, 1])
  })
  it('leaves one that is out, one on hold, a part of it alone, and a page with no such stage', () => {
    for (const stage of ['published', 'hold']) {
      const { docs, noura } = project([post('a', stage)])
      expect(giveAnswer(noura(), yes)?.stays).toBe(stage === 'hold' ? 'held' : 'out')
      expect(at(docs.get('a')!)).toBe(stage)
    }
    const { docs, noura } = project([post('a', 'review')])
    expect(giveAnswer(noura(), { said: 'approved', on: { sectionIds: ['s-a'] } })).toBeNull()
    expect(at(docs.get('a')!)).toBe('review')
    const other = project([post('b', '', 'format.article')])
    expect(giveAnswer(other.lina(), yes)).toBeNull()
    expect(other.docs.get('b')!.comments![0]!.awaitsStage).toBeUndefined()
  })
})

describe('a commenter’s answer', () => {
  it('is brought home by an editor’s studio once, with one version, however many studios there are', async () => {
    const { docs, versions, recorded, noura, lina } = project([post('a', 'review'), post('b', 'approved'), post('c', '', 'format.article')])
    giveAnswer(lina(), yes)
    docs.set('b', withAnswer(docs.get('b')!, change, { commentId: 'b1', anchorId: 'b2', now: '2026-12-28T10:00:00.000Z', author: PEOPLE.commenter }))
    docs.set('b', { ...docs.get('b')!, comments: docs.get('b')!.comments!.map((one) => ({ ...one, awaitsStage: true })) })
    const said = await Promise.all([takeAnswersGivenHere(noura), takeAnswersGivenHere(noura)])
    expect(said).toEqual(['“\u2068Post a\u2069” is approved. A change is requested on “\u2068Post b\u2069”.', null])
    expect([at(docs.get('a')!), at(docs.get('b')!), versions.size]).toEqual(['approved', 'review', 2])
    expect([...docs.values()].flatMap(({ comments = [] }) => comments).some(({ awaitsStage }) => awaitsStage)).toBe(false)
    // Lina's own is a step of her Undo, and the stage that follows is no step of Noura's.
    expect(recorded).toEqual([true, false])
    // What the writer does with it after stands.
    docs.set('a', { ...docs.get('a')!, episodeStage: 'queued' })
    expect(await takeAnswersGivenHere(noura)).toBeNull()
    expect(at(docs.get('a')!)).toBe('queued')
  })
  it('given before the stage moved by one moves nothing', async () => {
    const { docs, noura } = project([withAnswer(post('a', 'draft'), yes, { commentId: '1', anchorId: '2', now: '2026-12-20T10:00:00.000Z', author: PEOPLE.commenter })])
    expect(await takeAnswersGivenHere(noura)).toBeNull()
    expect(at(docs.get('a')!)).toBe('draft')
  })
})
