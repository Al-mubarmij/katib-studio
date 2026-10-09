/**
 * What another tab of this browser writes is read again here (`storeChanges.ts`): the library's
 * lists and the Trash, the projects, the saved lines, the versions and cuts, and the open page of
 * the writer's own document while nothing on it waits for Save. Before, each was read when this
 * tab acted and never again, so a second tab showed the library as it stood when it last looked.
 *
 * Two tabs are two doors over the same browser: one set of stores (the same repositories, the
 * same `localStorage`), each door with its own feed, as each tab has its own. The real provider
 * in a real (headless) React tree; the other tab writes through its own door.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { listFormats } from '@katib/packs'
import {
  DEFAULT_PROJECT_ID,
  makeSavedLine,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { useDeletedDocuments } from '@/pages/share/useDeletedDocuments'
import { createBrowserStorage, type DeletedDocument, type StudioStorage } from '@/shared/persistence/studioStorage'
import { makeCut } from '@/shared/persistence/cutsStore'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve(
      [...this.docs.values()].map((doc) => ({ id: doc.id, title: doc.title, formatId: doc.formatId, status: doc.status, updatedAt: doc.updatedAt, wordCount: 0, projectId: doc.projectId })),
    )
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
  save(doc: StudioDocument): Promise<void> {
    this.docs.set(doc.id, doc)
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
}

function memoryProjects(): ProjectRepository {
  const byId = new Map<string, Project>()
  return {
    list: () => Promise.resolve([...byId.values()]),
    save: (project) => {
      byId.set(project.id, project)
      return Promise.resolve()
    },
    delete: (id) => {
      byId.delete(id)
      return Promise.resolve()
    },
  }
}

let root: Root | null = null
let container: HTMLElement | null = null
let latest: StudioValue | null = null
let deletedHere: readonly DeletedDocument[] = []
const studio = (): StudioValue => {
  if (!latest) throw new Error('the studio never rendered')
  return latest
}

/** This tab, with the studio drawn, and the other tab's door over the same stores. */
async function twoTabs(): Promise<{ here: StudioStorage; there: StudioStorage }> {
  const documents = new MemoryDocuments()
  const projects = memoryProjects()
  const here = createBrowserStorage({ documents, projects })
  const there = createBrowserStorage({ documents, projects })
  function Probe() {
    latest = useStudio()
    // The window's list (`useDeletedDocuments`), as File ▸ Show deleted documents reads it.
    deletedHere = useDeletedDocuments(DEFAULT_PROJECT_ID, latest.deletedDocumentsOf)
    return null
  }
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => {
    root?.render(
      <StudioProvider storage={here}>
        <Probe />
      </StudioProvider>,
    )
  })
  await flush()
  return { here, there }
}

async function flush() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 10))
  })
}

async function until(done: () => boolean, what: string) {
  const deadline = Date.now() + 10_000
  while (!done() && Date.now() < deadline) await flush()
  if (!done()) throw new Error(`never happened: ${what}`)
}

const AT = '2026-09-28T10:00:00.000Z'
const LATER = '2026-09-28T11:00:00.000Z'

function aDocument(id: string, body: string, updatedAt = AT): StudioDocument {
  const format = listFormats()[0]!
  return {
    id,
    title: `Written ${id}`,
    formatId: format.id,
    status: 'draft',
    sections: [{ id: `${id}-s1`, title: 'Opening', body }],
    projectId: DEFAULT_PROJECT_ID,
    createdAt: AT,
    updatedAt,
  }
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
})

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  latest = null
  deletedHere = []
  localStorage.clear()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

describe('what another tab wrote is read again here (storeChanges.ts)', () => {
  it('the library, the Trash, the deleted documents and the projects', async () => {
    const { there } = await twoTabs()
    const written = aDocument('d-there', 'Written in the other tab.')
    await there.documents.save(written)
    await until(() => studio().documents.some((summary) => summary.id === 'd-there'), 'the document in the library')

    await there.trash.moveToTrash(written, there.documents, LATER)
    await until(() => studio().trashedDocuments.some((summary) => summary.id === 'd-there'), 'the document in the Trash')
    expect(studio().documents.some((summary) => summary.id === 'd-there')).toBe(false)
    // The project's deleted documents, as the window shows them, read again with it.
    await until(() => deletedHere.some((deleted) => deleted.id === 'd-there'), 'the document among the deleted ones')

    await there.trash.restoreFromTrash('d-there', there.documents)
    await until(() => studio().documents.some((summary) => summary.id === 'd-there'), 'the document back')
    await until(() => !deletedHere.some((deleted) => deleted.id === 'd-there'), 'the document no longer deleted')

    await there.projects.save({ id: 'p-there', title: 'Made in the other tab', createdAt: AT, updatedAt: AT, documentIds: [], sharedMaterials: [] })
    await until(() => studio().projects.some((project) => project.id === 'p-there'), 'the project')
  }, 30_000)

  it('the saved lines, and the versions and cuts, whose readers are bound again', async () => {
    const { there } = await twoTabs()
    there.savedLines.writeSavedLines([makeSavedLine({ text: 'A line kept in the other tab.', docId: 'd1', docTitle: 'Script' }, AT)])
    await until(() => studio().savedLines.some((line) => line.text === 'A line kept in the other tab.'), 'the saved line')

    const versionsBefore = studio().versions
    there.versions.appendVersion({ id: 'v-there', docId: 'd1', savedAt: AT, snapshot: aDocument('d1', 'Then.') } as never)
    await until(() => studio().versions !== versionsBefore, 'the versions read again')
    expect(studio().versions('d1').map((version) => version.id)).toEqual(['v-there'])

    const cutsBefore = studio().cuts
    there.cuts.appendCut(makeCut('d1', { id: 's1', title: 'Cut', body: 'Cut words.' }, AT, 0))
    await until(() => studio().cuts !== cutsBefore, 'the cuts read again')
    expect(studio().cuts('d1')).toHaveLength(1)
  }, 30_000)

  it('the open page of the writer’s own document when nothing on it waits for Save, and never while something does', async () => {
    const { there } = await twoTabs()
    const format = listFormats()[0]!
    await act(async () => {
      await studio().createDocument(format.id, DEFAULT_PROJECT_ID)
    })
    const open = studio().activeDocument!
    await act(async () => {
      await studio().save()
    })
    expect(studio().dirty).toBe(false)
    const saved = (await there.documents.get(open.id))!
    const sectionId = saved.sections[0]!.id

    // Saved in the other tab: the page here shows it.
    await there.documents.save({ ...saved, updatedAt: LATER, sections: saved.sections.map((section, at) => (at === 0 ? { ...section, body: 'Written there.' } : section)) })
    await until(() => studio().activeDocument?.sections[0]?.body === 'Written there.', 'the page read again')
    expect(studio().dirty).toBe(false)

    // Words here wait for Save: the other tab's save leaves them where they are.
    act(() => studio().editSection(sectionId, { body: 'Written here.' }))
    expect(studio().dirty).toBe(true)
    const again = (await there.documents.get(open.id))!
    await there.documents.save({ ...again, updatedAt: '2026-09-28T12:00:00.000Z', sections: again.sections.map((section, at) => (at === 0 ? { ...section, body: 'Written there again.' } : section)) })
    await flush()
    await flush()
    expect(studio().activeDocument?.sections[0]?.body).toBe('Written here.')
  }, 30_000)

  it('the open document moved to the Trash in the other tab: the project’s next one opens', async () => {
    const { there } = await twoTabs()
    const first = aDocument('d-first', 'The first.', LATER)
    const second = aDocument('d-second', 'The second.')
    await there.documents.save(second)
    await there.documents.save(first)
    await until(() => studio().documents.length === 2, 'both in the library')
    await act(async () => {
      await studio().openDocument('d-first')
    })
    await there.trash.moveToTrash(first, there.documents, LATER)
    await until(() => studio().activeDocument?.id === 'd-second', 'the next document open')
  }, 30_000)
})
