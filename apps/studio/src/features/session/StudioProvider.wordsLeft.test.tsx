/**
 * Words typed in a page and never saved are kept beside it and offered when it is opened again
 * (ADR 0011). While another page is open, the studio may change that page itself: its title from
 * the tree, a fact of it from a table, a word in every document of the job. The words left there
 * take the change too, and are still offered.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createProject, type DocumentRepository, type DocumentSummary, type StudioDocument } from '@katib/core'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { writeBackup } from '@/shared/persistence/crashBackup'
import { StudioProvider, useStudio, type StudioValue } from './StudioProvider'

/** A project of the writer's own, where words wait for Save (the Notebook saves as it changes, ADR 0262). */
const OWN = createProject({ id: 'own', now: '2026-01-01T00:00:00.000Z' })

class Documents implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list = (): Promise<DocumentSummary[]> => Promise.resolve([...this.docs.values()].map((doc) => ({ ...doc, wordCount: 0 })))
  get = (id: string) => Promise.resolve(this.docs.get(id))
  delete = (id: string) => Promise.resolve(void this.docs.delete(id))
  save = (doc: StudioDocument) => Promise.resolve(void this.docs.set(doc.id, doc))
}

const page = (id: string, title: string, body: string): StudioDocument => ({
  id,
  title,
  formatId: 'format.message',
  status: 'draft',
  projectId: OWN.id,
  sections: [{ id: 's1', title: 'Hook', body }],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
})
const SAVED = 'Boxes leave Khartum on Sunday.'
const LEFT = 'Boxes leave Khartum on Sunday. اطلب قبل ظهر الثلاثاء.'

let root: Root
let documents: Documents
let latest: StudioValue
const does = (act_: () => unknown) =>
  act(async () => {
    await act_()
    await vi.dynamicImportSettled()
    await new Promise((done) => setTimeout(done, 5))
  })

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  localStorage.clear()
  documents = new Documents()
  documents.docs.set('open', page('open', 'Message', 'The Khartum station.'))
  documents.docs.set('left', page('left', 'Launch email', SAVED))
  writeBackup(page('left', 'Launch email', LEFT), '2026-01-01T00:05:00.000Z')
  function Probe() {
    latest = useStudio()
    return null
  }
  root = createRoot(document.createElement('div'))
  act(() =>
    root.render(
      <StudioProvider storage={createBrowserStorage({ documents, projects: { list: () => Promise.resolve([OWN]), save: () => Promise.resolve(), delete: () => Promise.resolve() } })}>
        <Probe />
      </StudioProvider>,
    ),
  )
  await does(() => latest.openDocument('open'))
})
afterEach(() => {
  act(() => root.unmount())
  vi.unstubAllGlobals()
})

/** Opens the page and takes the words it offers. */
async function taken(): Promise<StudioDocument> {
  await does(() => latest.openDocument('left'))
  expect(latest.activeDocument?.sections[0]?.body).not.toContain('الثلاثاء')
  expect(latest.crashRestore.available, 'the words left are offered').toBe(true)
  await does(() => latest.crashRestore.onRestore())
  return latest.activeDocument!
}

it('a page renamed from the tree still offers the words left in it, under the new name', async () => {
  await does(() => latest.renameDocument('left', 'Email 1'))
  expect(documents.docs.get('left')?.sections[0]?.body).toBe(SAVED)
  expect(await taken()).toMatchObject({ title: 'Email 1', sections: [{ body: LEFT }] })
})

it('a fact of a closed page changed from a table still leaves its words on offer', async () => {
  await does(() => latest.changeDocument('left', (doc) => ({ ...doc, status: 'final' })))
  expect(await taken()).toMatchObject({ status: 'final', sections: [{ body: LEFT }] })
})

it('a word changed in every document changes in the words left too', async () => {
  await does(() => latest.renameTermEverywhere('Khartum', 'Khartoum'))
  expect(documents.docs.get('left')?.sections[0]?.body).toBe(SAVED.replace('Khartum', 'Khartoum'))
  expect((await taken()).sections[0]?.body).toBe(LEFT.replace('Khartum', 'Khartoum'))
})

it('words saved since are not brought back by a rename', async () => {
  documents.docs.set('left', { ...page('left', 'Launch email', LEFT), updatedAt: '2026-01-01T00:06:00.000Z' })
  await does(() => latest.renameDocument('left', 'Email 1'))
  await does(() => latest.openDocument('left'))
  expect(latest.crashRestore.available).toBe(false)
})
