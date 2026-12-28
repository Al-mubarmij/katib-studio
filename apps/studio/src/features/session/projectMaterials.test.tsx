/**
 * THE MATERIALS ARE THE PROJECT'S (ADR 0259 point 2), through the studio itself, on a project from before:
 * each act from a page that does not store the material, what it writes and where, Undo and Redo, a page
 * that is closed, in Trash or deleted for good, a version, and a project of a thousand pages.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { withProjectBrief, type DocumentRepository, type Project, type ProjectRepository, type StudioDocument } from '@katib/core'
import { BEFORE, projectFromBefore } from '../../../../../packages/core/src/testSupport/projectFromBefore'
import type { Cut } from '@/shared/persistence/cutsStore'
import { summarise } from '@/shared/persistence/librarySummaries'
import { createBrowserStorage, useStudioStorage, type LiveChange, type StudioStorage } from '@/shared/persistence/studioStorage'
import { StudioProvider, useStudio, type StudioValue } from './StudioProvider'

class Documents implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  reads: string[] = []
  list = () => Promise.resolve([...this.docs.values()].map(summarise))
  get = (id: string) => (this.reads.push(id), Promise.resolve(structuredClone(this.docs.get(id))))
  delete = (id: string) => Promise.resolve(void this.docs.delete(id))
  save = (doc: StudioDocument) => Promise.resolve(void this.docs.set(doc.id, structuredClone(doc)))
}
class Projects implements ProjectRepository {
  readonly held = new Map<string, Project>()
  list = () => Promise.resolve([...this.held.values()].map((one) => structuredClone(one)))
  save = (project: Project) => Promise.resolve(void this.held.set(project.id, structuredClone(project)))
  delete = (id: string) => Promise.resolve(void this.held.delete(id))
}

const words = BEFORE.ar
const before = projectFromBefore('ar', 'project.campaign', ['format.newsletter', 'format.newsletter', 'format.newsletter'])
const [ONE, TWO, THREE] = before.documents.map(({ id }) => id) as [string, string, string]
const ALL = [words.call, words.report, words.letter, words.call, words.shared]

let root: Root
let documents: Documents
let projects: Projects
let studio: StudioValue
let door: StudioStorage
const does = <T,>(run: () => T | Promise<T>): Promise<T> =>
  act(async () => {
    const value = await run()
    for (let turn = 0; turn < 3; turn += 1) {
      await vi.dynamicImportSettled()
      await new Promise((done) => setTimeout(done, 3))
    }
    return value
  })
const open = (id: string) => does(() => studio.openDocument(id))
const titles = () => studio.projectMaterials.map(({ title }) => title)
const kept = () => projects.held.get(before.project.id)!
const page = (id: string) => documents.docs.get(id)!
const quoteOf = (id: string) => page(id).passageLinks?.map(({ manuscript, material }) => [material.materialId, material.quote, material.state, manuscript.state])

/** What the page is told of somebody else's change, where the project is shared. */
let tell: (change: LiveChange) => void

const start = async (more: readonly StudioDocument[] = [], shared = false) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  localStorage.clear()
  documents = new Documents()
  projects = new Projects()
  const { project: as, documents: pages, versions, cuts } = structuredClone(before)
  const project = more.length > 0 ? withProjectBrief({ ...as, metadata: {} }, { fields: { goal: 'x' } }) : as
  for (const doc of [...pages, ...more]) documents.docs.set(doc.id, doc)
  projects.held.set(project.id, { ...project, documentIds: [...project.documentIds, ...more.map(({ id }) => id)] })
  function Probe() {
    studio = useStudio()
    door = useStudioStorage()
    return null
  }
  const own = createBrowserStorage({ documents, projects })
  const live = { ...own.live, readProject: (id: string) => structuredClone(projects.held.get(id)) ?? null, subscribe: (hear: typeof tell) => ((tell = hear), () => {}) }
  const storage = shared ? { ...own, live } : own
  for (const [id, list] of Object.entries(cuts)) storage.cuts.replaceCutsVerifiedAtomic(id, list as unknown as Cut[])
  for (const list of Object.values(versions)) for (const version of list) storage.versions.appendVersion(version)
  root = createRoot(document.createElement('div'))
  act(() =>
    root.render(
      <StudioProvider storage={storage}>
        <Probe />
      </StudioProvider>,
    ),
  )
  await does(() => studio.refreshLibrary())
}
beforeEach(() => start())
afterEach(() => {
  act(() => root.unmount())
  vi.unstubAllGlobals()
})

describe('one list, from any page', () => {
  it('is the same on each of them, and nothing is written to read it', async () => {
    const was = structuredClone([...documents.docs.values()])
    for (const id of [THREE, ONE, TWO]) {
      await open(id)
      expect(titles()).toEqual(ALL)
    }
    expect([...documents.docs.values()]).toEqual(was)
    expect(kept()).toEqual(before.project)
  })
  // One whose brief is its own, of a type that carries no promise from page to page: those read every page.
  it('opens a project of a thousand pages without reading them', async () => {
    act(() => root.unmount())
    await start(Array.from({ length: 1000 }, (_, at): StudioDocument => ({ ...structuredClone(before.documents[2]!), id: `note-${at}` })))
    documents.reads = []
    await open(THREE)
    expect(titles()).toEqual(ALL)
    expect([...new Set(documents.reads)].sort()).toEqual([ONE, TWO, THREE].sort())
    documents.reads = []
    await does(() => studio.editSection(studio.activeDocument!.sections[0]!.id, { body: 'x' }))
    expect(documents.reads).toEqual([])
  })
})

describe('an act from a page that does not store the material', () => {
  const letter = before.documents[1]!.materials![0]!

  it('a new one is the project’s at once, on no page; Undo and Redo', async () => {
    await open(THREE)
    const id = await does(() => studio.addMaterial())
    await does(() => studio.editMaterial(id!, { title: 'مراجعات العملاء' }))
    expect(kept().sharedMaterials.map(({ title }) => title)).toEqual([words.shared, 'مراجعات العملاء'])
    await does(() => studio.save())
    expect(page(THREE).materials).toEqual([])
    await open(ONE)
    expect(titles()).toEqual([...ALL, 'مراجعات العملاء'])
    await open(THREE)
    await does(() => studio.editMaterial(id!, { title: 'مراجعات' }))
    await does(() => studio.undo())
    expect(titles().at(-1)).toBe('مراجعات العملاء')
    await does(() => studio.redo())
    expect(kept().sharedMaterials.at(-1)!.title).toBe('مراجعات')
  })

  it('new words are written on the page that stores it, the links there find theirs again, and Undo takes both back', async () => {
    await open(THREE)
    await does(() => studio.editMaterial(letter.id, { body: `أهلًا. ${letter.body}` }))
    expect(page(TWO).materials![0]!.body).toBe(`أهلًا. ${letter.body}`)
    expect(kept().sharedMaterials).toHaveLength(1)
    await does(() => studio.undo())
    expect(page(TWO).materials![0]!.body).toBe(letter.body)
    await does(() => studio.redo())
    expect(page(TWO).materials![0]!.body).toBe(`أهلًا. ${letter.body}`)
    await open(TWO)
    expect(studio.activeDocument!.passageLinks!.map(({ material }) => [material.state, studio.projectMaterials.find(({ id }) => id === letter.id)!.body.slice(material.start, material.end)])).toEqual([['attached', words.letterQuote]])
  })

  it('a link across pages waits for Save with the words, and is read again when both are opened', async () => {
    await open(THREE)
    const from = letter.body.indexOf(words.letterQuote)
    await does(() => studio.linkMaterialPassage(letter.id, from, from + words.letterQuote.length, studio.activeDocument!.sections[0]!.id, 0, 8))
    expect(page(THREE).passageLinks).toBeUndefined()
    await does(() => studio.save())
    expect(quoteOf(THREE)).toEqual([[letter.id, words.letterQuote, 'attached', 'attached']])
    expect(page(THREE).materials).toEqual([])
    await open(ONE)
    await open(THREE)
    expect(studio.activeDocument!.passageLinks).toHaveLength(1)
    expect(studio.activeDocument!.materials!.map(({ id }) => id)).toEqual([letter.id])
  })

  it('removed from another page it is gone from the list and its mark with it, and a link to it lets go; Undo has all of it back', async () => {
    await open(THREE)
    await does(() => studio.removeMaterial(letter.id))
    expect(titles()).toEqual([words.call, words.report, words.call, words.shared])
    const read = () => studio.readDocument(TWO)
    expect((await read())!.passageLinks!.map(({ material }) => material.state)).toEqual(['detached'])
    expect((await read())!.markedPassages ?? []).toEqual([])
    expect((await read())!.sections[0]!.body).toContain(words.letterQuote)
    await does(() => studio.undo())
    expect(titles()).toEqual(ALL)
    await open(TWO)
    expect(studio.activeDocument!.passageLinks!.map(({ material }) => material.state)).toEqual(['attached'])
    expect(studio.activeDocument!.markedPassages).toHaveLength(1)
  })
})

describe('the page that stores it', () => {
  it('what a file says of itself is kept in the project over the page’s own, once; edits, removal and Undo take the two as one (C9-3)', async () => {
    const { id } = page(TWO).materials![0]!
    documents.docs.set(TWO, { ...page(TWO), materials: page(TWO).materials!.map((one) => (one.id === id ? { ...one, file: { key: 'k', name: 'old.csv', type: 'text/csv', size: 4 } } : one)) })
    await open(THREE)
    const read = () => studio.projectMaterials.filter((one) => one.id === id)
    const body = read()[0]!.body
    const rows = `${body}\n\nStars\n1`
    await does(() => studio.materialSeam.keepOfFile(id, 'k', (one) => ({ ...one, body: rows, file: { ...one.file!, table: body.length + 2 } })))
    expect(read()).toMatchObject([{ body: rows, file: { table: body.length + 2 } }])
    expect(studio.canUndo).toBe(false)
    // The page that stores it is not written, and the links to it stand.
    expect(page(TWO).materials!.find((one) => one.id === id)!.body).toBe(body)
    expect((await studio.readDocument(TWO))!.passageLinks!.map(({ material }) => material.state)).toEqual(['attached'])
    await does(() => studio.editMaterial(id, { title: 'ريان' }))
    expect(read()).toMatchObject([{ title: 'ريان', body: rows, file: { table: body.length + 2 } }])
    await does(() => studio.removeMaterial(id))
    expect(read()).toEqual([])
    await open(TWO)
    expect(read()).toEqual([])
  })
  it('in Trash its materials are still listed, and an edit to one stands when the page is back', async () => {
    await open(THREE)
    await does(() => studio.deleteDocument(TWO))
    expect(titles().sort()).toEqual([...ALL].sort())
    await does(() => studio.editMaterial(`old-letter`, { title: 'ريان' }))
    expect(titles()).toContain('ريان')
    await does(() => studio.restoreDocument(TWO))
    expect(titles().sort()).toEqual([words.call, words.report, 'ريان', words.call, words.shared].sort())
  })
  it('deleted for good, they go to the project first', async () => {
    await open(THREE)
    await does(() => studio.deleteDocument(TWO))
    await does(() => studio.eraseDocumentPermanently(TWO))
    expect(door.trash.listTrash()).toEqual([])
    expect(kept().sharedMaterials.map(({ title }) => title)).toEqual([words.shared, words.letter, words.call])
    expect(titles().sort()).toEqual([...ALL].sort())
  })
  it('a page put into another project brings what it names to that one', async () => {
    projects.held.set('other', { ...before.project, id: 'other', title: 'أخرى', documentIds: [], sharedMaterials: [] })
    await does(() => studio.refreshProjects())
    await open(TWO)
    const doc = studio.activeDocument!
    const brings = studio.projectMaterials.filter(({ title }) => title === words.letter)
    await does(() => studio.createDocument(doc.formatId, 'other', undefined, () => ({ ...doc, projectId: 'other', materials: brings })))
    expect(page(TWO).materials).toEqual([])
    expect(projects.held.get('other')!.sharedMaterials.map(({ title }) => title)).toEqual([words.letter])
    expect(titles()).toEqual([words.letter])
    expect(studio.activeDocument!.passageLinks!.map(({ material }) => material.state)).toEqual(['attached'])
  })
  it('an older version put back brings its words and never its materials', async () => {
    await open(ONE)
    const version = door.versions.listVersions(ONE)[0]!
    await does(() => studio.editMaterial('old-call', { title: 'مكالمة هالة' }))
    await does(() => studio.restoreVersion(version.id))
    expect(studio.activeDocument!.sections.map(({ body }) => body)).toEqual([version.snapshot.sections[0]!.body])
    expect(titles()).toEqual(['مكالمة هالة', words.report, words.letter, words.call, words.shared])
    expect(studio.activeDocument!.passageLinks!.map(({ material, manuscript }) => [material.state, manuscript.state])).toEqual([['attached', 'attached']])
    await does(() => studio.save())
    expect(page(ONE).materials!.map(({ title }) => title)).toEqual(['مكالمة هالة', words.report])
  })
})

describe('two people in a shared project', () => {
  it('a material somebody else just added stands beside the letters typed that moment, and what is read late takes neither', async () => {
    act(() => root.unmount())
    await start([], true)
    await open(THREE)
    const mine = (await does(() => studio.addMaterial()))!
    let late: (() => void) | undefined
    const list = projects.list
    await does(() => {
      // Read before what follows, and answered after it.
      projects.list = async () => {
        const read = await list()
        await new Promise<void>((done) => (late = done))
        projects.list = list
        return read
      }
      void studio.refreshProjects()
    })
    await does(() => {
      projects.held.set(kept().id, { ...kept(), sharedMaterials: [...kept().sharedMaterials, { id: 'theirs', title: 'Dana', sources: [], body: '' }] })
      tell({ kind: 'projects' })
      studio.editMaterial(mine, { title: 'مراجعات' })
    })
    await does(() => late?.())
    expect(kept().sharedMaterials.map(({ title }) => title)).toEqual([words.shared, 'مراجعات', 'Dana'])
    expect(titles().slice(-3)).toEqual([words.shared, 'مراجعات', 'Dana'])
  })
})
