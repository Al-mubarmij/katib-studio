/** What readers said on one link, onto each document they said it of (ADR 0259 point 3). */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { StudioDocument } from '@katib/core'
import type { Asked } from '@katib/core/answers'
import { stageOf } from '@katib/core/episodes'
import type { PageAnswer } from '@katib/core/handoffPage'
import { POST_STAGES } from '@katib/packs/posts'
import { createMemoryStorage } from '@/shared/persistence/studioStorage'
import { readPageAnswers } from '../publish/pagesClient'
import { readSentPages, writeSentPages, type SentPage } from '../publish/sentPages'
import type { Studio } from './answering'
import { bringHome, bringProjectHome, saidHome } from './bringHome'

vi.mock('../publish/pagesClient', () => ({ readPageAnswers: vi.fn(), readPageComments: vi.fn(() => Promise.resolve([])) }))

const idea = (id: string, body = `Words of ${id}`): StudioDocument => ({ id, title: id, formatId: 'format.article', status: 'draft', notes: '', createdAt: '', updatedAt: '', sections: [{ id: `s-${id}`, title: '', body }] })
const asked = (doc: StudioDocument): Asked => ({ on: doc.id, documentId: doc.id, covers: doc.sections.map(({ id, title, body }) => ({ id, title, body })) })
const answer = (id: string, on: string, said: PageAnswer['said'] = 'approved'): PageAnswer => ({ id, on, said, authorName: 'Tareq', authorDir: 'ltr', body: said === 'change' ? 'Shorter.' : '', createdAt: '2026-12-26T10:00:00.000Z' })

const row: SentPage = {
  id: 'link', url: 'https://share.katibstudio.com/p/x', ownerKey: 'key', forWhom: 'Tareq', createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 86_400_000).toISOString(), broughtCommentIds: [],
  asks: [asked(idea('a')), asked(idea('b'))],
}

function studioOf(liveRole: Studio['liveRole'], open = 'a', pages = [idea('a'), idea('b')]) {
  const docs = new Map(pages.map((doc) => [doc.id, doc]))
  const unsaved = new Set<string>()
  const versions: { doc: StudioDocument; label: string }[] = []
  const studio = {
    unsaved,
    readDocument: (id: string) => Promise.resolve(docs.get(id)),
    keepVersion: (doc: StudioDocument, label: string) => void versions.push({ doc, label }),
    liveRole,
    get activeDocument() { return docs.get(open)! },
    activeProject: { id: 'p', documentIds: ['a', 'b'] },
    documents: [],
    changeDocument: vi.fn((id: string, change: (doc: StudioDocument) => StudioDocument) => {
      const doc = docs.get(id)
      const next = doc && change(doc)
      if (next && next !== doc && id === open && liveRole === null) unsaved.add(id)
      if (next) docs.set(id, next)
      return Promise.resolve(doc !== undefined)
    }),
  }
  return { docs, unsaved, versions, studio: studio as unknown as Studio }
}

beforeEach(() => vi.mocked(readPageAnswers).mockResolvedValue([answer('one', 'a'), answer('two', 'b', 'change')]))

describe('answers on a link come home', () => {
  it('each to its own document, with the words it was asked about, and once', async () => {
    const { docs, studio } = studioOf('editor')
    // Changed since the link was made: the answer is to the words that were sent.
    docs.set('b', idea('b', 'Other words'))
    const home = await bringHome(row, studio)
    expect(home).toMatchObject({ answers: 2, comments: 0, row: { broughtAnswerIds: ['one', 'two'], answerCount: 2 } })
    expect(docs.get('a')!.comments).toMatchObject([{ author: { name: 'Tareq' }, verdict: { said: 'approved', covers: [{ body: 'Words of a' }] }, fromSentPage: { id: 'link' } }])
    expect(docs.get('b')!.comments).toMatchObject([{ body: 'Shorter.', verdict: { said: 'change', covers: [{ body: 'Words of b' }] } }])
    const again = await bringHome(home!.row, studio)
    expect(again).toMatchObject({ answers: 0 })
    expect(docs.get('a')!.comments).toHaveLength(1)
  })

  it('does not count one home on an open page that is not saved, and does not add it twice', async () => {
    const { docs, unsaved, studio } = studioOf(null)
    const first = await bringHome(row, studio)
    expect(first!.row.broughtAnswerIds).toEqual(['two'])
    // Closed without saving: it comes again.
    docs.set('a', idea('a'))
    const second = await bringHome(first!.row, studio)
    expect(docs.get('a')!.comments).toHaveLength(1)
    // Seen there and not saved yet: it is not home, and is not put there twice.
    const seen = await bringHome(second!.row, studio)
    expect(seen).toMatchObject({ answers: 0, row: { broughtAnswerIds: ['two'] } })
    unsaved.clear()
    const third = await bringHome(second!.row, studio)
    expect(third).toMatchObject({ answers: 0, row: { broughtAnswerIds: ['two', 'one'] } })
  })

  it('waits when the server is away, for a document it cannot write, and asks nothing of a link long ended', async () => {
    const { docs, studio } = studioOf('editor')
    vi.mocked(readPageAnswers).mockResolvedValueOnce(null)
    expect(await bringHome(row, studio)).toBeNull()
    docs.delete('b')
    expect((await bringHome(row, studio))!.row.broughtAnswerIds).toEqual(['one'])
    vi.mocked(readPageAnswers).mockClear()
    const store = createMemoryStorage().viewState
    writeSentPages(store, 'a', [{ ...row, expiresAt: '2020-01-01T00:00:00.000Z' }])
    expect(await bringProjectHome(store, () => studio)).toBeNull()
    expect(readPageAnswers).not.toHaveBeenCalled()
  })

  it('from any page of the project, and keeps what it brought', async () => {
    const { studio } = studioOf('editor', 'b')
    const store = createMemoryStorage().viewState
    writeSentPages(store, 'a', [row])
    expect(await bringProjectHome(store, () => studio)).toBe('2 new answers.')
    expect(readSentPages(store, 'a')[0]).toMatchObject({ broughtAnswerIds: ['one', 'two'], answerCount: 2 })
    expect(await bringProjectHome(store, () => studio)).toBeNull()
  })

  describe('onto a post, whose stage it moves', () => {
    const post = (id: string, stage: string, more: Partial<StudioDocument> = {}): StudioDocument => ({ ...idea(id), title: `Post ${id}`, formatId: 'format.x-post', episodeStage: stage, sections: [{ id: `s-${id}`, role: 'words', title: 'Words', body: `Words of ${id}` }], ...more })
    const at = (docs: Map<string, StudioDocument>, id: string) => stageOf(docs.get(id)!, POST_STAGES).id
    const rowOf = (docs: readonly StudioDocument[]): SentPage => ({ ...row, asks: docs.map(asked) })

    it('a yes to Approved and a change to In review, each once, with a version of the words answered', async () => {
      const pages = [post('a', 'review'), post('b', 'approved')]
      const { docs, versions, studio } = studioOf('editor', 'x', pages)
      const home = await bringHome(rowOf(pages), studio)
      expect([at(docs, 'a'), at(docs, 'b')]).toEqual(['approved', 'review'])
      expect(home).toMatchObject({ answers: 0, moved: [{ title: 'Post a', said: 'approved' }, { title: 'Post b', said: 'change' }] })
      expect(versions.map(({ label }) => label.replace(/, .*/, ''))).toEqual(['Approved by Tareq', 'Change requested by Tareq'])
      expect(saidHome(home!)).toBe('“\u2068Post a\u2069” is approved. A change is requested on “\u2068Post b\u2069”.')
      // What the writer does with it after stands.
      docs.set('a', { ...docs.get('a')!, episodeStage: 'queued' })
      const again = await bringHome(rowOf(pages), studio)
      expect([at(docs, 'a'), again!.moved, versions.length]).toEqual(['queued', [], 2])
    })

    it('leaves one that is out where it is, and one on hold waiting, and says so', async () => {
      const pages = [post('a', 'hold'), post('b', 'published')]
      const { docs, studio } = studioOf('editor', 'x', pages)
      const home = await bringHome(rowOf(pages), studio)
      expect([at(docs, 'a'), at(docs, 'b')]).toEqual(['hold', 'published'])
      expect(docs.get('b')!.comments).toMatchObject([{ body: 'Shorter.', state: 'open' }])
      expect(saidHome(home!)).toBe('“\u2068Post a\u2069” is approved. A change is requested on “\u2068Post b\u2069”. 1 is on hold still. 1 is published already.')
    })

    it('a yes to other words than the ones it has now is told, and the post reads In review, with a version of the ones approved', async () => {
      const [a, b] = [post('a', 'review'), post('b', 'review')]
      const changed = { ...a, sections: [{ ...a.sections[0]!, body: 'Other words' }] }
      const { docs, versions, studio } = studioOf('editor', 'x', [changed, b])
      vi.mocked(readPageAnswers).mockResolvedValue([answer('one', 'a')])
      const home = await bringHome(rowOf([a, b]), studio)
      expect(at(docs, 'a')).toBe('review')
      expect(docs.get('a')!.episodeStage).toBe('approved')
      expect(versions[0]!.doc.sections[0]!.body).toBe('Words of a')
      expect(saidHome(home!)).toBe('“\u2068Post a\u2069” is approved. Its words have changed since.')
      expect(docs.get('b')!.comments).toBeUndefined()
    })

    it('of two people the last says it, and an older one that comes later moves nothing', async () => {
      const pages = [post('a', 'review')]
      const { docs, studio } = studioOf('editor', 'x', pages)
      const later = { ...answer('late', 'a', 'change'), authorName: 'Omar', createdAt: '2026-12-26T11:00:00.000Z' }
      vi.mocked(readPageAnswers).mockResolvedValue([answer('one', 'a'), later])
      const home = await bringHome(rowOf(pages), studio)
      expect(at(docs, 'a')).toBe('review')
      expect(docs.get('a')!.comments).toHaveLength(2)
      vi.mocked(readPageAnswers).mockResolvedValue([{ ...answer('older', 'a'), createdAt: '2026-12-26T09:00:00.000Z' }])
      expect((await bringHome({ ...home!.row, id: 'other' }, studio))!.moved).toEqual([])
      expect(at(docs, 'a')).toBe('review')
    })

    it('on the open page of a writer’s own waits for Save, with no version', async () => {
      const pages = [post('a', 'review')]
      const { docs, versions, studio } = studioOf(null, 'a', pages)
      vi.mocked(readPageAnswers).mockResolvedValue([answer('one', 'a')])
      const home = await bringHome(rowOf(pages), studio)
      expect([at(docs, 'a'), home!.row.broughtAnswerIds, versions.length]).toEqual(['approved', [], 0])
    })
  })

  it('says how many', () => {
    expect(saidHome({ answers: 1, comments: 0, moved: [] })).toBe('1 new answer.')
    expect(saidHome({ answers: 2, comments: 1, moved: [] })).toBe('2 new answers and 1 new comment.')
    expect(saidHome({ answers: 0, comments: 0, moved: [] })).toBeNull()
  })
})
