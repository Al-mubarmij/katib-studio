/** A SECOND ROUND OF A PROJECT (ADR 0259 point 13): what is asked, what comes, and that the first one is as it was. */
import { describe, expect, it, vi } from 'vitest'
import { captureDurableTextRange, DEFAULT_PROJECT_ID, type Project, type StudioDocument } from '@katib/core'
import { cameFromOf, pageCameFrom } from '@katib/core/cameFrom'
import type { CopyChoice, ToChoose } from '@katib/core/copyChoice'
import { newFact, setFactField } from '@katib/core/projectFacts'
import { createMemoryStorage } from '@/shared/persistence/studioStorage'
import { duplicateProject, nameOfCopy } from './duplicateProject'

const T = '2026-10-01T09:00:00.000Z'
const NOW = '2026-12-30T09:00:00.000Z'
const WORDS = 'Coffee roasted this week'
const comment = (id: string, more: object = {}) => ({ id, body: id, state: 'open', createdAt: T, updatedAt: T, author: { id: 'noura', name: 'Noura' }, anchor: { ...captureDurableTextRange(WORDS, 0, 6, `${id}-a`)!, sectionId: 'home-1' }, ...more })
const page = (id: string, more: object = {}) =>
  ({ id, projectId: 'first', title: id, formatId: 'format.landing-page', status: 'draft', notes: '', createdAt: T, updatedAt: T, sections: [{ id: `${id}-1`, title: 'Headline', body: WORDS }], ...more }) as unknown as StudioDocument
const project = (pages: readonly StudioDocument[], more: object = {}) =>
  ({ id: 'first', title: 'روا في الرياض', createdAt: T, updatedAt: T, documentIds: pages.map(({ id }) => id), sharedMaterials: [], metadata: { projectTypeId: 'project.campaign', language: ['ar'] }, ...more }) as unknown as Project

async function held(one: Project, pages: readonly StudioDocument[]) {
  const store = createMemoryStorage()
  await store.projects.save(one)
  for (const each of pages) await store.documents.save(each)
  const all = async () => {
    const projects = (await store.projects.list()).filter(({ id }) => id !== DEFAULT_PROJECT_ID)
    return { projects, pages: await Promise.all((await store.documents.list()).map(({ id }) => store.documents.get(id))) }
  }
  return { store, all }
}

describe('a copy of a project', () => {
  const pages = [page('home', { day: '2027-03-14', comments: [comment('ask', { for: { name: 'لينا' } }), comment('said')] }), page('ad'), page('sent', { day: '2026-11-01' })]
  const round = project(pages, {
    facts: [newFact('109 riyals', 'en', { id: 'price', now: T, wordingId: 'price-1' }), setFactField(newFact('69 ريالًا حتى 31 أكتوبر', 'ar', { id: 'offer', now: T, wordingId: 'offer-1' }), 'name', 'The offer')],
    metadata: { projectTypeId: 'project.campaign', language: ['ar'], folders: { ads: 'الإعلانات' }, folderOrder: { ads: 'a' }, inFolder: { ad: 'ads' } },
  })

  it('asks what comes along, and brings that', async () => {
    const { store, all } = await held(round, pages)
    const before = await all()
    const ask = vi.fn((there: ToChoose): Promise<CopyChoice> => Promise.resolve({ ...there.first, title: 'The second round', pages: new Set(['home', 'sent']), questions: false }))
    const made = await duplicateProject(round, store.documents, store.projects, store, NOW, ask)
    expect(ask.mock.calls[0]![0]).toMatchObject({ questions: 1, comments: 1, days: 2, versions: 0, first: { title: nameOfCopy(round.title), days: true, versions: false } })
    expect([...ask.mock.calls[0]![0].first.facts]).toEqual(['price'])
    const after = await all()
    const copy = after.projects.find(({ id }) => id === made!.projectId)!
    expect(copy).toMatchObject({ title: 'The second round', facts: [{ id: 'price' }], metadata: { folders: {} } })
    expect(cameFromOf(copy)).toMatchObject({ id: 'first', title: round.title, at: NOW })
    const its = after.pages.filter((one) => one!.projectId === copy.id)
    expect(its.map((one) => [one!.title, (one!.comments ?? []).map(({ body }) => body), pageCameFrom(copy, one!.id)]).sort()).toEqual([['home', ['said'], 'home'], ['sent', [], 'sent']])
    // The first one is as it was.
    expect(after.projects.find(({ id }) => id === 'first')).toEqual(before.projects[0])
    expect(after.pages.filter((one) => one!.projectId === 'first')).toEqual(before.pages)
  })
  it('makes nothing where the writer does not go on', async () => {
    const { store, all } = await held(round, pages)
    expect(await duplicateProject(round, store.documents, store.projects, store, NOW, () => Promise.resolve(null))).toBeNull()
    expect((await all()).projects).toHaveLength(1)
  })
  it('asks nothing of a project with one page and nothing said about it', async () => {
    const alone = [page('home', { day: '2026-11-01' })]
    const { store, all } = await held(project(alone), alone)
    const ask = vi.fn()
    const made = await duplicateProject(project(alone), store.documents, store.projects, store, NOW, ask)
    expect(ask).not.toHaveBeenCalled()
    const after = await all()
    expect(after.projects.find(({ id }) => id === made!.projectId)!.title).toBe(nameOfCopy('روا في الرياض'))
    expect(after.pages.find((one) => one!.projectId === made!.projectId)).toMatchObject({ day: '2026-11-01' })
  })
})
