/**
 * WORDS THAT WAIT FOR SAVE STAY OPEN FROM PAGE TO PAGE (ADR 0258 point 7), in a writer's own
 * project: each page is found as it was left, with its Undo; everything that reads the job reads
 * those words; and Save saves every page that has changes.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createProject, type DocumentRepository, type DocumentSummary, type StudioDocument } from '@katib/core'
import { createBrowserStorage, useStudioStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
import { readBackup } from '@/shared/persistence/crashBackup'
import { StudioProvider, useStudio, type StudioValue } from './StudioProvider'

/** A project of the writer's own, where words wait for Save (the Notebook saves as it changes, ADR 0262). */
const OWN = createProject({ id: 'own', now: '2026-01-01T00:00:00.000Z' })

class Documents implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  /** The documents this store refuses to write. */
  refused = new Set<string>()
  list = (): Promise<DocumentSummary[]> => Promise.resolve([...this.docs.values()].map((doc) => ({ ...doc, wordCount: 0 })))
  /** Pages this store is slow to read, and what lets each go. */
  slow = new Map<string, Promise<void>>()
  get = async (id: string) => {
    await this.slow.get(id)
    return this.docs.get(id)
  }
  delete = (id: string) => Promise.resolve(void this.docs.delete(id))
  save = (doc: StudioDocument) => (this.refused.has(doc.id) ? Promise.reject(new Error('refused')) : Promise.resolve(void this.docs.set(doc.id, doc)))
}

const IDS = ['p1', 'p2', 'p3', 'p4', 'p5']
const TYPED: Record<string, string> = { p1: 'The boat leaves on Sunday.', p2: 'يغادر القارب يوم الأحد.', p3: 'Order by Tuesday.', p4: 'اطلب قبل ظهر الثلاثاء.', p5: 'From Khartum.' }
const page = (id: string): StudioDocument => ({
  id,
  title: `Page ${id}`,
  formatId: 'format.message',
  status: 'draft',
  projectId: OWN.id,
  sections: [{ id: 's1', title: 'Hook', body: 'Saved.' }],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
})

let root: Root
let documents: Documents
let studio: StudioValue
let door: StudioStorage
/** The account takes what is written to it, and what it was sent. */
let account = false
let sent: StudioDocument[] = []
const does = (act_: () => unknown) =>
  act(async () => {
    await act_()
    await vi.dynamicImportSettled()
    await new Promise((done) => setTimeout(done, 5))
  })
const open = (id: string) => does(() => studio.openDocument(id))
const typeIn = (body: string) => does(() => studio.editSection('s1', { body }))
const body = () => studio.activeDocument?.sections[0]?.body
const saved = (id: string) => documents.docs.get(id)?.sections[0]?.body

function mount() {
  function Probe() {
    studio = useStudio()
    door = useStudioStorage()
    return null
  }
  const storage = createBrowserStorage({ documents, projects: { list: () => Promise.resolve([OWN]), save: () => Promise.resolve(), delete: () => Promise.resolve() } })
  const write = (doc: StudioDocument) => {
    if (account) sent.push(doc)
    return account
  }
  root = createRoot(document.createElement('div'))
  act(() =>
    root.render(
      <StudioProvider storage={{ ...storage, live: { ...storage.live, write } }}>
        <Probe />
      </StudioProvider>,
    ),
  )
}
/** Words typed in the five pages, one after another, with no Save; the last one is open. */
async function writeInFive() {
  for (const id of IDS) {
    await open(id)
    await typeIn(TYPED[id]!)
  }
}

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  localStorage.clear()
  account = false
  sent = []
  documents = new Documents()
  for (const id of IDS) documents.docs.set(id, page(id))
  mount()
  await does(() => studio.refreshLibrary())
})
afterEach(() => {
  act(() => root.unmount())
  vi.unstubAllGlobals()
})

describe('two pages opened one after the other', () => {
  it('ends on the last one asked for, however long the first takes to read', async () => {
    let read = () => {}
    documents.slow.set('p1', new Promise((done) => (read = done)))
    await does(() => void studio.openDocument('p1'))
    await open('p2')
    expect(studio.activeDocument?.id).toBe('p2')
    await does(() => read())
    expect(studio.activeDocument?.id).toBe('p2')
    // One that is gone by then says nothing: nobody is waiting for it.
    documents.slow.set('p3', new Promise((done) => (read = done)))
    await does(() => void studio.openDocument('p3'))
    await open('p4')
    documents.docs.delete('p3')
    await does(() => read())
    expect(studio).toMatchObject({ activeDocument: { id: 'p4' }, notice: null })
  })
})

describe('a page left with words that wait for Save', () => {
  it('opens again as it was left, unsaved, with no offer to restore, and its Undo works', async () => {
    await writeInFive()
    expect([...studio.unsaved].sort()).toEqual(IDS)
    for (const id of IDS) {
      await open(id)
      expect(body()).toBe(TYPED[id])
      expect(studio).toMatchObject({ dirty: true, canUndo: true, crashRestore: { available: false }, notice: null, banner: null })
      expect(saved(id), 'nothing saved itself').toBe('Saved.')
    }
    await open('p2')
    await does(() => studio.undo())
    expect(body()).toBe('Saved.')
    await does(() => studio.redo())
    expect(body()).toBe(TYPED.p2)
  })

  it('stays open behind the Library, and the tab asks before it closes', async () => {
    await open('p1')
    await typeIn(TYPED.p1!)
    await does(() => studio.closeDocument())
    const leaving = new Event('beforeunload', { cancelable: true })
    window.dispatchEvent(leaving)
    expect(leaving.defaultPrevented).toBe(true)
    await open('p1')
    expect(body()).toBe(TYPED.p1)
    expect(studio).toMatchObject({ dirty: true, crashRestore: { available: false } })
  })

  it('is offered back by the bar after a crash, each page its own', async () => {
    await writeInFive()
    act(() => root.unmount())
    mount()
    for (const id of ['p1', 'p4']) {
      await open(id)
      expect(body()).toBe('Saved.')
      expect(studio.crashRestore.available).toBe(true)
      await does(() => studio.crashRestore.onRestore())
      expect(body()).toBe(TYPED[id])
    }
  })

  it('is read with its words by whatever reads the job, and by a copy of the project', async () => {
    await writeInFive()
    expect((await studio.readDocument('p1'))?.sections[0]?.body).toBe(TYPED.p1)
    expect((await door.documents.get('p2'))?.sections[0]?.body).toBe(TYPED.p2)
    const row = studio.documents.find(({ id }) => id === 'p3')
    expect(row?.wordCount).toBe(3)
    await does(() => studio.deleteDocument('p4'))
    expect([...studio.unsaved].sort()).toEqual(['p1', 'p2', 'p3', 'p5'])
    await does(() => studio.restoreDocument('p4'))
    expect(saved('p4'), 'the Trash held what the writer wrote last').toBe(TYPED.p4)
  })

  it('goes to the account with its words when the project does', async () => {
    await writeInFive()
    await does(() => studio.closeDocument())
    account = true
    await does(() => studio.pageToAccount(OWN.id, 'shared'))
    expect(sent.map(({ id, sections }) => [id, sections[0]!.body]).sort()).toEqual(IDS.map((id) => [id, TYPED[id]]))
    for (const id of IDS) expect(readBackup(id)).toBeNull()
    await open('p1')
    expect(studio.dirty).toBe(false)
  })

  it('takes a change made to it from outside as a step of its Undo, and waits for Save with it', async () => {
    await writeInFive()
    await open('p1')
    await does(() => studio.renameTermEverywhere('Khartum', 'Khartoum'))
    await does(() => studio.renameDocument('p3', 'Orders'))
    await does(() => studio.changeDocument('p3', (doc) => ({ ...doc, status: 'final' })))
    expect(saved('p5')).toBe('Saved.')
    expect(documents.docs.get('p3')).toMatchObject({ title: 'Page p3', status: 'draft' })
    expect(studio.versions('p5')).toHaveLength(0)
    await open('p5')
    expect(body()).toBe('From Khartoum.')
    await does(() => studio.undo())
    expect(body()).toBe('From Khartum.')
    await open('p3')
    expect(studio.activeDocument).toMatchObject({ title: 'Orders', status: 'final', sections: [{ body: TYPED.p3 }] })
  })
})

describe('Save', () => {
  it('saves every page that has changes, each with its version, and nothing waits after', async () => {
    await writeInFive()
    await does(() => studio.save())
    for (const id of IDS) {
      expect(saved(id)).toBe(TYPED[id])
      expect(studio.versions(id)).toHaveLength(1)
      expect(readBackup(id)).toBeNull()
    }
    expect(studio.unsaved.size).toBe(0)
    await open('p1')
    expect(body()).toBe(TYPED.p1)
    expect(studio.dirty).toBe(false)
  })

  it('names a page that could not be saved, keeps its words, and saves the others', async () => {
    await writeInFive()
    documents.refused.add('p2')
    await does(() => studio.save())
    expect(studio.banner?.text).toBe('Sorry, “\u2068Page p2\u2069” could not be saved.')
    expect([...studio.unsaved]).toEqual(['p2'])
    expect(saved('p5')).toBe(TYPED.p5)
    expect(saved('p1')).toBe(TYPED.p1)
    documents.refused.clear()
    await does(() => studio.banner!.action!.run())
    expect(saved('p2')).toBe(TYPED.p2)
    expect(studio).toMatchObject({ banner: null, unsaved: new Set() })
  })

  it('writes over no page another tab has saved since, and leads to it', async () => {
    await writeInFive()
    const theirs = { ...page('p3'), sections: [{ id: 's1', title: 'Hook', body: 'From the other tab.' }], updatedAt: '2026-01-02T00:00:00.000Z' }
    documents.docs.set('p3', theirs)
    await does(() => studio.save())
    expect(documents.docs.get('p3')).toBe(theirs)
    expect(studio.banner?.text).toBe('“\u2068Page p3\u2069” has been changed in another tab since you opened or saved it.')
    expect([...studio.unsaved]).toEqual(['p3'])
    await does(() => studio.banner!.action!.run())
    expect(studio.activeDocument?.id).toBe('p3')
    expect(body()).toBe(TYPED.p3)
  })

  it('leaves the pages of another project waiting', async () => {
    documents.docs.set('other', { ...page('other'), projectId: 'another' })
    await open('other')
    await typeIn('Not this one.')
    await open('p1')
    await typeIn(TYPED.p1!)
    expect([...studio.unsaved]).toEqual(['p1'])
    await does(() => studio.save())
    expect(saved('p1')).toBe(TYPED.p1)
    expect(saved('other')).toBe('Saved.')
    await open('other')
    expect(body()).toBe('Not this one.')
  })
})
