/** Published, pressed on the sheet, onto the calendar (ADR 0258 point 14): once, whoever pressed and
 *  whatever the writer did meanwhile. */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Project, StudioDocument } from '@katib/core'
import type { PageAnswer } from '@katib/core/handoffPage'
import { allOf, sheetNews, sheetWaits, withDone } from '@katib/core/postingSheet'
import { publishLanguageFor } from '@katib/packs'
import type { Studio } from '../answers/answering'
import type { SentPage } from '../publish/sentPages'
import { postingSheetOf } from './postingSheet'
import { bringSheetHome } from './sheetHome'

const answers = vi.hoisted(() => ({ list: [] as PageAnswer[] | null }))
vi.mock('../publish/pagesClient', () => ({ readPageAnswers: () => Promise.resolve(answers.list) }))

const PROJECT = { id: 'cafe', title: 'Rawa', metadata: { timeZone: 'Asia/Riyadh' } } as unknown as Project
const WRITTEN = '2027-03-14T05:00:00.000Z'
const post = (id: string, stage: string, body = 'Words.') =>
  ({ id, projectId: 'cafe', title: `Post ${id}`, formatId: 'format.x-post', status: 'draft', createdAt: '', updatedAt: '', day: '2027-03-14', episodeStage: stage, sections: [{ id: 'w', role: 'words', title: '', body }] }) as unknown as StudioDocument

let counted = 0
const press = (on: string, said: PageAnswer['said'], minute = counted % 60): PageAnswer => ({ id: `press-${(counted += 1)}`, on, said, body: '', authorName: '', authorDir: 'ltr', createdAt: `2027-03-14T06:${String(minute).padStart(2, '0')}:00.000Z` })

function studioWith(docs: StudioDocument[], more: Partial<Studio> = {}) {
  const held = new Map(docs.map((doc) => [doc.id, doc]))
  const versions: { doc: StudioDocument; label: string }[] = []
  const unsaved = new Set<string>()
  const studio = {
    activeProject: PROJECT,
    activeDocument: null,
    liveRole: null,
    unsaved,
    readDocument: (id: string) => Promise.resolve(held.get(id)),
    keepVersion: (doc: StudioDocument, label: string) => void versions.push({ doc, label }),
    changeDocument: (id: string, change: (doc: StudioDocument) => StudioDocument) => {
      const doc = held.get(id)
      if (!doc) return Promise.resolve(false)
      const next = change(doc)
      if (next !== doc && (studio.activeDocument)?.id === id && studio.liveRole === null) unsaved.add(id)
      held.set(id, next)
      return Promise.resolve(true)
    },
    ...more,
  } as unknown as Studio
  return { studio: () => studio, held, versions, unsaved, stage: (id: string) => held.get(id)!.episodeStage }
}
const rowFor = (docs: StudioDocument[], id = `row-${(counted += 1)}`): SentPage => {
  const { memory } = sheetNews(postingSheetOf(docs, PROJECT, publishLanguageFor('en')).posts, null, WRITTEN)
  return { id, url: '', ownerKey: '', forWhom: 'Reem', createdAt: WRITTEN, expiresAt: '', broughtCommentIds: [], sheet: { projectId: 'cafe', platforms: ['x'], memory, before: {}, writtenAt: WRITTEN, seen: '', brought: {}, was: {} } }
}

beforeEach(() => {
  answers.list = []
})

describe('Published, onto the calendar', () => {
  it('sets the stage once, with one version of the post, however many times and by whomever it was pressed', async () => {
    const docs = [post('a', 'approved'), post('b', 'queued')]
    const at = studioWith(docs)
    answers.list = [press('a', 'published'), press('a', 'published')]
    const first = await bringSheetHome(rowFor(docs), at.studio)
    expect(first!.said).toBe('“\u2068Post a\u2069” is published.')
    expect([at.stage('a'), at.stage('b')]).toEqual(['published', 'queued'])
    expect(at.versions.map(({ doc, label }) => [doc.episodeStage, label.startsWith('Published, ')])).toEqual([['published', true]])
    expect(first!.row.sheet).toMatchObject({ seen: answers.list.at(-1)!.createdAt, was: { a: 'approved' }, memory: { a: { out: allOf({ w: 'Words.' }) } } })
    // Read again, and pressed by somebody else after: nothing more happens and nothing is said.
    answers.list = [...answers.list, press('a', 'published')]
    const second = await bringSheetHome(first!.row, at.studio)
    expect(second!.said).toBeNull()
    expect(at.versions).toHaveLength(1)
    // What the writer does with the stage after is the writer's: the same press is not put there again.
    at.held.set('a', post('a', 'approved'))
    expect((await bringSheetHome(second!.row, at.studio))!.said).toBeNull()
    expect(at.stage('a')).toBe('approved')
  })

  it('two who ask at once have one reading, and one of them says it', async () => {
    const docs = [post('a', 'approved')]
    const at = studioWith(docs)
    answers.list = [press('a', 'published')]
    const row = rowFor(docs)
    const both = await Promise.all([bringSheetHome(row, at.studio), bringSheetHome(row, at.studio)])
    expect(both.map((home) => home!.said === null)).toEqual([false, true])
    expect(both[1]!.row).toEqual(both[0]!.row)
    expect(at.versions).toHaveLength(1)
  })

  it('taken back, the post has the stage it had, and only where the sheet had made it Published', async () => {
    const docs = [post('a', 'queued'), post('b', 'published')]
    const at = studioWith(docs)
    answers.list = [press('a', 'published')]
    const out = await bringSheetHome(rowFor(docs), at.studio)
    answers.list = [...answers.list, press('a', 'not-published'), press('b', 'published'), press('b', 'not-published')]
    const back = await bringSheetHome(out!.row, at.studio)
    expect([at.stage('a'), at.stage('b')]).toEqual(['queued', 'published'])
    expect(back!.said).toBe('“\u2068Post a\u2069” is not published.')
    // Pressed by mistake and taken back before the studio looked: nothing at all.
    const late = studioWith(docs)
    answers.list = [press('a', 'published'), press('a', 'not-published')]
    expect((await bringSheetHome(rowFor(docs), late.studio))!.said).toBeNull()
    expect(late.stage('a')).toBe('queued')
  })

  it('stands over On hold, and says that it was on hold and that the words have changed', async () => {
    const docs = [post('a', 'approved')]
    const at = studioWith([post('a', 'hold', 'Other words.')])
    answers.list = [press('a', 'published')]
    const home = await bringSheetHome(rowFor(docs), at.studio)
    expect(at.stage('a')).toBe('published')
    expect(home!.said).toBe('“\u2068Post a\u2069” is published. It was on hold. Its words have changed since.')
    expect(home!.row.sheet!.memory.a!.out).toBe(allOf({ w: 'Words.' }))
  })

  it('says that a new bio is done, once, and keeps it done with the link when the sheet is sent again', async () => {
    const docs = [{ ...post('p', 'draft'), formatId: 'format.profile', sections: [{ id: 'b', role: 'bio-x', title: 'X', body: 'Riyadh.', from: '2027-03-14' }, { id: 'a', role: 'bio-x', title: 'X', body: 'Soon.' }] } as unknown as StudioDocument]
    const at = studioWith(docs)
    const row = rowFor(docs)
    expect(Object.keys(row.sheet!.memory)).toEqual(['do:b'])
    answers.list = [press('do:b', 'published')]
    const home = (await bringSheetHome(row, at.studio))!
    expect(home.said).toBe('The new \u2068X\u2069 bio is done.')
    expect(at.held.get('p')).toBe(docs[0])
    const again = withDone(postingSheetOf(docs, PROJECT, publishLanguageFor('en')), home.row.sheet!.memory)
    expect(again.posts[0]).toMatchObject({ state: 'published', title: 'New bio', place: 'X' })
    expect(sheetWaits(again.posts, home.row.sheet!.memory)).toBe(0)
    expect(sheetNews(again.posts, home.row.sheet!.memory, WRITTEN).memory['do:b']!.out).toBe(allOf({ b: 'Riyadh.' }))
    expect((await bringSheetHome(home.row, at.studio))!.said).toBeNull()
    // Taken back, there or here.
    answers.list = [...answers.list, press('do:b', 'not-published')]
    const back = (await bringSheetHome(home.row, at.studio))!
    expect(back.said).toBe('The new \u2068X\u2069 bio is not done.')
    expect(back.row.sheet!.memory['do:b']!.out).toBeUndefined()
  })

  it('knows by the hour which of two wordings went out', async () => {
    const docs = [post('a', 'approved', 'New.')]
    const row = rowFor(docs)
    const sheet = { ...row.sheet!, before: { a: allOf({ w: 'Old.' }) }, writtenAt: '2027-03-14T06:30:00.000Z' }
    answers.list = [press('a', 'published', 10)]
    expect((await bringSheetHome({ ...row, sheet }, studioWith(docs).studio))!.row.sheet!.memory.a!.out).toBe(allOf({ w: 'Old.' }))
    answers.list = [press('a', 'published', 40)]
    expect((await bringSheetHome({ ...row, id: 'other', sheet }, studioWith(docs).studio))!.row.sheet!.memory.a!.out).toBe(allOf({ w: 'New.' }))
  })

  it('a post open in the writer’s own project waits for Save, and what the writer then chooses stands', async () => {
    const docs = [post('a', 'approved')]
    const at = studioWith(docs)
    Object.assign(at.studio(), { activeDocument: docs[0] })
    answers.list = [press('a', 'published')]
    const once = await bringSheetHome(rowFor(docs), at.studio)
    expect(at.stage('a')).toBe('published')
    expect(at.versions).toEqual([])
    expect(once!.row.sheet!.brought).toEqual({})
    // Put back by the writer before a second look: it is not pressed on them again.
    at.held.set('a', post('a', 'review'))
    const twice = await bringSheetHome(once!.row, at.studio)
    expect([at.stage('a'), twice!.said]).toEqual(['review', null])
    expect(twice!.row.sheet!.brought).toEqual({})
    at.unsaved.clear()
    expect((await bringSheetHome(twice!.row, at.studio))!.row.sheet!.brought).toEqual({ a: answers.list[0]!.id })
  })

  it('a post that could not be saved is tried again, and until then her page is not told that it was read', async () => {
    const docs = [post('a', 'approved'), post('b', 'approved')]
    const at = studioWith([docs[1]!])
    answers.list = [press('a', 'published', 10), press('b', 'published', 20)]
    const home = await bringSheetHome(rowFor(docs), at.studio)
    expect(home!.row.sheet).toMatchObject({ seen: '', brought: { b: answers.list[1]!.id } })
    at.held.set('a', docs[0]!)
    const next = await bringSheetHome(home!.row, at.studio)
    expect(next!.row.sheet!.seen).toBe(answers.list[1]!.createdAt)
    expect(at.stage('a')).toBe('published')
  })

  it('no answer is no answer, and what is not of this sheet is left', async () => {
    const docs = [post('a', 'approved')]
    const at = studioWith([...docs, post('c', 'approved')])
    answers.list = null
    expect(await bringSheetHome(rowFor(docs), at.studio)).toBeNull()
    answers.list = [press('c', 'published'), { ...press('a', 'approved'), authorName: 'x' }]
    expect((await bringSheetHome(rowFor(docs), at.studio))!.said).toBeNull()
    expect([at.stage('a'), at.stage('c')]).toEqual(['approved', 'approved'])
  })
})
