/** The Notebook's pages are not read for what waits on them (ADR 0259 point 7, ADR 0262). */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createProject, HOME_TYPE_ID, type DocumentRepository, type Project, type StudioDocument } from '@katib/core'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import type { CatchUpInTree } from '../projectTreeModel'
import { TypeContext, type TypeActs } from '../typeParts'
import { AnswersOver } from './AnswersOver'
import { bringProjectHome } from './bringHome'

vi.mock('./bringHome', () => ({ bringProjectHome: vi.fn(() => Promise.resolve(null)) }))

const NOW = '2026-01-01T00:00:00.000Z'
/** Three pages, each with a question that waits. */
const PAGES = ['one', 'two', 'three'].map(
  (id) =>
    ({
      id, title: id, formatId: 'format.message', status: 'draft', projectId: 'p1', createdAt: NOW, updatedAt: NOW,
      sections: [{ id: `${id}-1`, title: '', body: 'We roast it after you order.' }],
      comments: [{ id: `${id}-q`, body: 'Is it 89?', state: 'open', createdAt: NOW, updatedAt: NOW, for: { name: 'Tareq' }, anchor: { sectionId: `${id}-1` } }],
    }) as unknown as StudioDocument,
)

let root: Root
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  localStorage.clear()
})
afterEach(() => {
  act(() => root.unmount())
  vi.unstubAllGlobals()
})

/** The first page opened in a project of this type: the other pages read, and what the tree was told. */
async function openedIn(projectTypeId: string) {
  const project: Project = { ...createProject({ id: 'p1', now: NOW, title: 'Rawa' }), documentIds: PAGES.map(({ id }) => id), metadata: { projectTypeId } }
  const get = vi.fn((id: string) => Promise.resolve(PAGES.find((page) => page.id === id)))
  const documents: DocumentRepository = {
    list: () => Promise.resolve(PAGES.map((page) => ({ ...page, wordCount: 6, asks: true }))),
    get, save: () => Promise.resolve(), delete: () => Promise.resolve(),
  }
  const storage = createBrowserStorage({ documents, projects: { list: () => Promise.resolve([project]), save: () => Promise.resolve(), delete: () => Promise.resolve() } })
  const told: (CatchUpInTree | null)[] = []
  const acts = { view: null, over: null, showOver: () => {}, tellTree: (waiting: CatchUpInTree | null) => void told.push(waiting) } as unknown as TypeActs
  let studio!: StudioValue
  function Shown() {
    studio = useStudio()
    return studio.activeDocument ? <TypeContext value={{ parts: {}, acts }}><AnswersOver page={false} /></TypeContext> : null
  }
  root = createRoot(document.createElement('div'))
  act(() => root.render(<StudioProvider storage={storage}><Shown /></StudioProvider>))
  await act(async () => {
    await studio.openDocument('one')
    await vi.dynamicImportSettled()
    await new Promise((done) => setTimeout(done, 50))
  })
  return { read: [...new Set(get.mock.calls.map(([id]) => id))].filter((id) => id !== 'one'), row: told.some((waiting) => waiting !== null) }
}

it('reads every page that asks something in a project, and gives Catch up its row', async () => {
  expect(await openedIn('project.campaign')).toEqual({ read: ['two', 'three'], row: true })
})
it('reads no other note in the Notebook, which has no Catch up', async () => {
  expect(await openedIn(HOME_TYPE_ID)).toEqual({ read: [], row: false })
})

it('tells what came although the type arrived meanwhile, and asks one at a time', async () => {
  let arrive!: (said: string | null) => void
  vi.mocked(bringProjectHome).mockClear()
  vi.mocked(bringProjectHome).mockImplementationOnce(() => new Promise((done) => (arrive = done)))
  const storage = createBrowserStorage({
    documents: { list: () => Promise.resolve([]), get: () => Promise.resolve(PAGES[0]), save: () => Promise.resolve(), delete: () => Promise.resolve() },
    projects: { list: () => Promise.resolve([{ ...createProject({ id: 'p1', now: NOW, title: 'Rawa' }), documentIds: ['one'] }]), save: () => Promise.resolve(), delete: () => Promise.resolve() },
  })
  const acts = { view: null, over: null, showOver: () => {}, tellTree: () => {} } as unknown as TypeActs
  let studio!: StudioValue
  function Shown({ sends }: { sends?: [] }) {
    studio = useStudio()
    return studio.activeDocument ? <TypeContext value={{ parts: { sends }, acts }}><AnswersOver page={false} /></TypeContext> : null
  }
  const settle = () => act(async () => {
    await vi.dynamicImportSettled()
    await new Promise((done) => setTimeout(done, 20))
  })
  root = createRoot(document.createElement('div'))
  act(() => root.render(<StudioProvider storage={storage}><Shown /></StudioProvider>))
  await act(() => studio.openDocument('one').then(() => {}))
  await settle()
  act(() => root.render(<StudioProvider storage={storage}><Shown sends={[]} /></StudioProvider>))
  await settle()
  expect(bringProjectHome).toHaveBeenCalledTimes(1)
  arrive('3 posts are approved.')
  await settle()
  expect(studio.notice?.text).toBe('3 posts are approved.')
  expect(bringProjectHome).toHaveBeenCalledTimes(2)
})
