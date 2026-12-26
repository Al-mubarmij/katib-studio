/**
 * Removing a section keeps it in Cuts at once and takes it off the page at the next save (ADR 0011).
 * When the tab closes without that save and the writer dismisses what was left, the section is on the
 * page again: it is no longer in Cuts, and the project can be copied, duplicated and backed up.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createProject, type DocumentRepository, type DocumentSummary, type StudioDocument } from '@katib/core'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { exportProjectToKtb } from '@/shared/persistence/ktbArchive'
import { StudioProvider, useStudio, type StudioValue } from './StudioProvider'

const PROJECT = createProject({ id: 'p1', now: '2026-01-01T00:00:00.000Z', title: 'Rawa in Riyadh' })

class Documents implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list = (): Promise<DocumentSummary[]> => Promise.resolve([...this.docs.values()].map((doc) => ({ ...doc, wordCount: 0 })))
  get = (id: string) => Promise.resolve(this.docs.get(id))
  delete = (id: string) => Promise.resolve(void this.docs.delete(id))
  save = (doc: StudioDocument) => Promise.resolve(void this.docs.set(doc.id, doc))
}

const page = (id: string, sections: StudioDocument['sections']): StudioDocument => ({
  id,
  title: id,
  formatId: 'format.message',
  status: 'draft',
  projectId: PROJECT.id,
  sections,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
})

let root: Root
let documents: Documents
let latest: StudioValue
let storage: ReturnType<typeof createBrowserStorage>
const does = (act_: () => unknown) =>
  act(async () => {
    await act_()
    await vi.dynamicImportSettled()
    await new Promise((done) => setTimeout(done, 5))
  })
const copied = () => exportProjectToKtb(documents, { now: '2026-01-02T00:00:00.000Z', appVersion: '1', project: { ...PROJECT, documentIds: ['message', 'landing'] }, visibleDocument: latest.activeDocument, store: storage })

const opened = () => {
  function Probe() {
    latest = useStudio()
    return null
  }
  root = createRoot(document.createElement('div'))
  act(() => root.render(<StudioProvider storage={storage}><Probe /></StudioProvider>))
}

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  localStorage.clear()
  documents = new Documents()
  documents.docs.set('message', page('message', [{ id: 'm1', title: 'Promise', body: 'We roast it after you order.' }]))
  documents.docs.set('landing', page('landing', [{ id: 'l1', title: 'Hero', body: 'ما نحمّصها إلا إذا طلبتها.' }, { id: 'l2', title: 'Proof', body: 'Three deliveries in Amman.' }]))
  storage = createBrowserStorage({ documents, projects: { list: () => Promise.resolve([PROJECT]), save: () => Promise.resolve(), delete: () => Promise.resolve() } })
  opened()
  await does(() => latest.openDocument('landing'))
  await does(() => latest.removeSection('l2'))
  await does(() => vi.waitFor(() => expect(localStorage.length).toBeGreaterThan(1)))
  await does(() => latest.openDocument('message'))
})
afterEach(() => {
  act(() => root.unmount())
  vi.unstubAllGlobals()
})

it('copies the project while a removed section waits for a save, with the section in one place', async () => {
  expect(storage.cuts.listCuts('landing')).toHaveLength(1)
  // `documents` is what is saved: the page itself, left open, no longer has the section.
  const file = await copied()
  expect(file.documents[1]?.sections.map(({ id }) => id)).toEqual(['l1', 'l2'])
  expect(file.cuts?.landing ?? []).toEqual([])
})

it('Dismiss, after the tab was closed, puts the section back on the page and takes it out of Cuts', async () => {
  act(() => root.unmount())
  opened()
  await does(() => latest.openDocument('landing'))
  expect(latest.crashRestore).not.toBeNull()
  await does(() => latest.crashRestore.onDismiss())
  expect(latest.activeDocument?.sections.map(({ id }) => id)).toEqual(['l1', 'l2'])
  expect(storage.cuts.listCuts('landing')).toEqual([])
  expect((await copied()).documents[1]?.sections).toHaveLength(2)
})

it('copies a project whose section is in Cuts twice: the same words once, and other words kept beside them', async () => {
  const [cut] = storage.cuts.listCuts('landing')
  const earlier = (id: string, body: string) => ({ ...structuredClone(cut!), id, section: { ...cut!.section, body } })
  storage.cuts.replaceCutsVerifiedAtomic('landing', [cut!, earlier('again', cut!.section.body), earlier('before', 'Two deliveries in Amman.')])
  await does(() => latest.openDocument('landing'))
  const file = await copied()
  expect(file.cuts?.landing?.map(({ section }) => section.body)).toEqual(['Three deliveries in Amman.', 'Two deliveries in Amman.'])
  expect(new Set(file.cuts?.landing?.map(({ section }) => section.id)).size).toBe(2)
  expect(storage.cuts.listCuts('landing')).toHaveLength(3)
})
