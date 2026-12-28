/**
 * ONE ACT ON SEVERAL PAGES (ADR 0258 point 13), through the studio itself: 89 becomes 109 in the page
 * that is open, in the others and in the Brief, each of the others with a version first; one Undo takes
 * all of it back and Redo makes it again; and what changed since stays.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createProject, projectBriefOf, type DocumentRepository, type DocumentSummary, type Project, type StudioDocument } from '@katib/core'
import { canReplace, changesAt, finderFor, placesIn, putAt, searchedBrief, searchedPage, type PageChange } from '@katib/core/projectPlaces'
import { createBrowserStorage, useStudioStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
import type { PagesActed } from './pagesAct'
import { StudioProvider, useStudio, type StudioValue } from './StudioProvider'

/** A project of the writer's own, where words wait for Save (the Notebook saves as it changes, ADR 0262). */
const OWN = createProject({ id: 'own', now: '2026-01-01T00:00:00.000Z' })

class Documents implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  refused = new Set<string>()
  lists = 0
  list = (): Promise<DocumentSummary[]> => {
    this.lists += 1
    return Promise.resolve([...this.docs.values()].map((doc) => ({ ...doc, wordCount: 0 })))
  }
  get = (id: string) => Promise.resolve(this.docs.get(id))
  delete = (id: string) => Promise.resolve(void this.docs.delete(id))
  save = (doc: StudioDocument) => (this.refused.has(doc.id) ? Promise.reject(new Error('refused')) : Promise.resolve(void this.docs.set(doc.id, doc)))
}

const WAS: Record<string, string> = { p1: 'الصندوق بـ89 ريالًا.', p2: '89 SAR a month', p3: 'بتسعة وثمانين ريالًا بس', p4: 'No price here.' }
const NOW: Record<string, string> = { p1: 'الصندوق بـ109 ريالات.', p2: '109 SAR a month', p3: 'بمئة وتسعة ريالات بس', p4: 'No price here.' }
const page = (id: string): StudioDocument => ({
  id,
  title: `Page ${id}`,
  formatId: 'format.message',
  status: 'draft',
  projectId: OWN.id,
  sections: [{ id: 's1', title: 'Hook', body: WAS[id]! }],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
})

let root: Root
let documents: Documents
let studio: StudioValue
let door: StudioStorage
const does = <T,>(run: () => T | Promise<T>): Promise<T> =>
  act(async () => {
    const value = await run()
    await vi.dynamicImportSettled()
    await new Promise((done) => setTimeout(done, 5))
    return value
  })
const open = (id: string) => does(() => studio.openDocument(id))
/** What each page says, the words of one left open among them. */
const wordsIn = async (id: string): Promise<string> => (studio.activeDocument?.id === id ? studio.activeDocument : (await studio.readDocument(id))!).sections[0]!.body
const all = async () => Object.fromEntries(await Promise.all(Object.keys(WAS).map(async (id): Promise<[string, string]> => [id, await wordsIn(id)])))
const price = () => briefOf(studio.activeProject)
const briefOf = (project: Project | null) => project && projectBriefOf(project)?.fields.price

/** The change the list makes of it, every place ticked. */
const changes = (): PageChange[] => {
  const finder = finderFor('89')!
  const put = (places: ReturnType<typeof placesIn>) => changesAt(places.filter(canReplace), (place) => putAt(place, finder, '109', {}))
  return [
    { id: 'the-brief', texts: put(placesIn(searchedBrief(projectBriefOf(studio.activeProject!)!.fields), finder, null)) },
    ...Object.keys(WAS).map((id) => ({ id, texts: put(placesIn(searchedPage(id === studio.activeDocument!.id ? studio.activeDocument! : documents.docs.get(id)!), finder, null)) })),
  ].filter(({ texts }) => texts.length > 0)
}
let acted: PagesActed
const replace = async () => {
  acted = await does(() => studio.actOnPages(changes()))
}

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  localStorage.clear()
  documents = new Documents()
  for (const id of Object.keys(WAS)) documents.docs.set(id, page(id))
  function Probe() {
    studio = useStudio()
    door = useStudioStorage()
    return null
  }
  const storage = createBrowserStorage({ documents, projects: { list: () => Promise.resolve([OWN]), save: () => Promise.resolve(), delete: () => Promise.resolve() } })
  root = createRoot(document.createElement('div'))
  act(() =>
    root.render(
      <StudioProvider storage={storage}>
        <Probe />
      </StudioProvider>,
    ),
  )
  await does(() => studio.refreshLibrary())
  await open('p1')
  await does(() => studio.editProjectBrief((brief) => ({ ...brief, fields: { price: '89 SAR' } })))
})
afterEach(() => {
  act(() => root.unmount())
  vi.unstubAllGlobals()
})

describe('words replaced in every page', () => {
  it('the open page waits for Save, the others are saved with a version of what they were and of what they are', async () => {
    const lists = documents.lists
    await replace()
    expect(await all()).toEqual(NOW)
    expect(price()).toBe('109 SAR')
    expect(studio.dirty).toBe(true)
    expect(documents.docs.get('p1')!.sections[0]!.body).toBe(WAS.p1)
    expect(door.versions.listVersions('p2').map(({ snapshot }) => snapshot.sections[0]!.body).sort()).toEqual([NOW.p2, WAS.p2])
    expect(door.versions.listVersions('p4')).toEqual([])
    expect(acted).toMatchObject({ failed: [] })
    expect(acted.missed.size).toBe(0)
    expect(documents.lists - lists, 'the library is read once for all of them').toBe(1)
  })

  it('one Undo takes all of it back, and Redo makes it again', async () => {
    await replace()
    await does(() => studio.undo())
    expect(await all()).toEqual(WAS)
    expect(price()).toBe('89 SAR')
    await does(() => studio.redo())
    expect(await all()).toEqual(NOW)
    expect(price()).toBe('109 SAR')
    await does(() => studio.undo())
    expect(await all()).toEqual(WAS)
    // The step before it is the Brief's own, as it was.
    await does(() => studio.undo())
    expect(price()).toBeUndefined()
  })

  it('is a step of Undo where the open page has none of it', async () => {
    await open('p4')
    await replace()
    expect(studio.dirty).toBe(false)
    await does(() => studio.undo())
    expect(await all()).toEqual(WAS)
    expect(studio.canRedo).toBe(true)
    await does(() => studio.redo())
    expect(await all()).toEqual(NOW)
  })

  it('is taken back from another page too, and is not taken back twice', async () => {
    await replace()
    await open('p2')
    await does(() => acted.travel(true))
    expect(await all()).toEqual(WAS)
    expect(acted.travel(true)).toBe(false)
    await does(() => acted.travel(false))
    expect(await all()).toEqual(NOW)
    await does(() => acted.travel(true))
    expect(await all()).toEqual(WAS)
    expect(price()).toBe('89 SAR')
  })

  it('leaves what somebody wrote since: in the list\'s place, and after it', async () => {
    const made = changes()
    documents.docs.set('p2', { ...documents.docs.get('p2')!, sections: [{ id: 's1', title: 'Hook', body: '95 SAR a month' }] })
    documents.docs.set('p3', { ...documents.docs.get('p3')!, sections: [{ id: 's1', title: 'Hook', body: `اليوم ${WAS.p3!}` }] })
    acted = await does(() => studio.actOnPages(made))
    expect(await all()).toEqual({ ...NOW, p2: '95 SAR a month', p3: `اليوم ${NOW.p3!}` })
    expect([...acted.missed]).toEqual([['p2', 1]])
    documents.docs.set('p3', { ...documents.docs.get('p3')!, sections: [{ id: 's1', title: 'Hook', body: `اليوم ${NOW.p3!}، والتوصيل` }] })
    await does(() => studio.undo())
    expect(await all()).toEqual({ ...WAS, p2: '95 SAR a month', p3: `اليوم ${WAS.p3!}، والتوصيل` })
  })

  it('names a page that could not be saved, and changes the rest', async () => {
    documents.refused.add('p2')
    await replace()
    expect(acted.failed).toEqual(['p2'])
    expect(await all()).toEqual({ ...NOW, p2: WAS.p2 })
    await does(() => studio.undo())
    expect(await all()).toEqual(WAS)
  })

  it('a page left open with words of its own takes the change into them, and waits for Save', async () => {
    await open('p2')
    await does(() => studio.editSection('s1', { body: '89 SAR a month, delivered' }))
    await open('p1')
    const finder = finderFor('89')!
    const left = (await studio.readDocument('p2'))!
    acted = await does(() => studio.actOnPages([{ id: 'p2', texts: changesAt(placesIn(searchedPage(left), finder, null), (place) => putAt(place, finder, '109', {})) }]))
    expect((await studio.readDocument('p2'))!.sections[0]!.body).toBe('109 SAR a month, delivered')
    expect(documents.docs.get('p2')!.sections[0]!.body).toBe(WAS.p2)
    expect(door.versions.listVersions('p2')).toEqual([])
    await does(() => studio.undo())
    expect((await studio.readDocument('p2'))!.sections[0]!.body).toBe('89 SAR a month, delivered')
  })
})

it('pages are held together and go back together, with no version of it', async () => {
  documents.docs.set('p2', { ...documents.docs.get('p2')!, episodeStage: 'queued' })
  await does(() => studio.refreshLibrary())
  acted = await does(() => studio.actOnPages([{ id: 'p1', texts: [], stage: { from: undefined, to: 'hold' } }, { id: 'p2', texts: [], stage: { from: 'queued', to: 'hold' } }]))
  expect([studio.activeDocument!.episodeStage, documents.docs.get('p2')!.episodeStage]).toEqual(['hold', 'hold'])
  expect(door.versions.listVersions('p2')).toEqual([])
  await does(() => studio.undo())
  expect([studio.activeDocument!.episodeStage, documents.docs.get('p2')!.episodeStage]).toEqual([undefined, 'queued'])
})
