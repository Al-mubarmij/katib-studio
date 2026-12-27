/** What readers said on one link, onto each document they said it of (ADR 0259 point 3). */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { StudioDocument } from '@katib/core'
import type { Asked } from '@katib/core/answers'
import type { PageAnswer } from '@katib/core/handoffPage'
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

function studioOf(liveRole: Studio['liveRole'], open = 'a') {
  const docs = new Map([idea('a'), idea('b')].map((doc) => [doc.id, doc]))
  const studio = {
    liveRole,
    get activeDocument() { return docs.get(open)! },
    activeProject: { id: 'p', documentIds: ['a', 'b'] },
    documents: [],
    changeDocument: vi.fn((id: string, change: (doc: StudioDocument) => StudioDocument) => {
      const doc = docs.get(id)
      if (doc) docs.set(id, change(doc))
      return Promise.resolve(doc !== undefined)
    }),
  }
  return { docs, studio: studio as unknown as Studio }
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
    const { docs, studio } = studioOf(null)
    const first = await bringHome(row, studio)
    expect(first!.row.broughtAnswerIds).toEqual(['two'])
    // Closed without saving: it comes again.
    docs.set('a', idea('a'))
    const second = await bringHome(first!.row, studio)
    expect(docs.get('a')!.comments).toHaveLength(1)
    // Seen there: home.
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

  it('says how many', () => {
    expect(saidHome({ answers: 1, comments: 0 })).toBe('1 new answer.')
    expect(saidHome({ answers: 2, comments: 1 })).toBe('2 new answers and 1 new comment.')
    expect(saidHome({ answers: 0, comments: 0 })).toBeNull()
  })
})
