import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  documentIsSetAside,
  folderOf,
  liveDocumentRecordOf,
  withPageIn,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { withFolder } from '@katib/core/pageFolders'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { lazyViewReady } from '@/testLazyReady'
import { EditorPage } from './EditorPage'

/**
 * A CAMPAIGN HOLDS SEVERAL MESSAGES, AND HANDS ONE OVER (ADR 0231), driven the way a
 * writer drives it: mount the real editor page, make a real campaign, add a second
 * Message through the provider's own act, and then read the tree and the records.
 *
 * It sits beside `OneJobManyDocuments.integration.test.tsx` and takes its harness,
 * because the question is the same one at a different grain: what a job holds, and what
 * of it goes over. The page is mounted directly rather than through `AppShell` — this
 * file is in the `pages` layer and may not import from `app` (ADR 0002).
 */

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve(
      [...this.docs.values()].map((doc) => ({
        id: doc.id,
        title: doc.title,
        formatId: doc.formatId,
        status: doc.status,
        updatedAt: doc.updatedAt,
        wordCount: 0,
        projectId: doc.projectId,
      })),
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

class MemoryProjects implements ProjectRepository {
  readonly items = new Map<string, Project>()
  list(): Promise<Project[]> {
    return Promise.resolve([...this.items.values()])
  }
  save(project: Project): Promise<void> {
    this.items.set(project.id, project)
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.items.delete(id)
    return Promise.resolve()
  }
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function studio(): StudioValue {
  if (!latest) throw new Error('Studio did not mount')
  return latest
}

/** Every document row in the tree, with the words that follow its title. */
function documentRows(): { label: string; meta: string[] }[] {
  return [...(host?.querySelectorAll<HTMLElement>('[data-tree-document-id]') ?? [])].map((el) => ({
    label: el.querySelector('.pt-label')?.textContent ?? '',
    meta: [...el.querySelectorAll('.w-meta')].map((word) => word.textContent ?? ''),
  }))
}

/**
 * The Hand off view's own scope list — what the folder is about to hold, read off the
 * screen rather than off the memo, so the filter is proved where the writer meets it.
 */
async function handoffScope(): Promise<string[]> {
  // Opened the way a writer opens it: the project bar's own trailing control, the same
  // act `File ▸ Hand off` runs (one object, two surfaces — ADR 0027, C-044).
  const control = [...(host?.querySelectorAll<HTMLButtonElement>('button') ?? [])].find(
    (el) => el.textContent?.trim() === 'Hand off',
  )
  if (!control) throw new Error('the Hand off control is not on the project bar')
  act(() => control.click())
  await lazyViewReady(() => host, '.pb-scope')
  // The view loads each document in the scope to count it; let those land inside act so
  // the list is settled before it is read.
  await act(async () => {
    await Promise.resolve()
  })
  // Scoped to the SCOPE list: the view draws other `.pb-item` lists (the artifacts, the
  // writer's own material), and a bare selector would gather those too.
  return [
    ...(host?.querySelectorAll<HTMLElement>('.pb-scope .pb-item__label') ?? []),
  ].map((el) => (el.textContent ?? '').replace(/open$/, '').trim())
}

/** The project record the provider is writing through. */
function project(): Project {
  const record = studio().activeProject
  if (!record) throw new Error('no project is open')
  return record
}

async function openCampaign() {
  function Probe() {
    latest = useStudio()
    return null
  }
  const documents = new MemoryDocuments()
  const projects = new MemoryProjects()
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
  act(() => {
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: documents, projects: projects })}>
        <Probe />
        <EditorPage />
      </StudioProvider>,
    )
  })
  await act(async () => {
    await Promise.resolve()
  })
  await act(async () => {
    await studio().createProjectOfType('project.campaign')
  })
  return { documents, projects, firstId: studio().activeDocument!.id }
}

/** Add a second Message the way `File ▸ Add document ▸ Add a Message` adds one. */
async function addSecondMessage(): Promise<string> {
  const before = new Set(studio().documents.map((doc) => doc.id))
  const projectId = project().id
  await act(async () => {
    await studio().createDocument('format.message', projectId)
  })
  const added = studio().documents.find((doc) => !before.has(doc.id))
  if (!added) throw new Error('no second Message was made')
  return added.id
}

describe('a second Message, and the one that goes in the hand-off', () => {
  it('adds one from scratch, into the same job', async () => {
    const { documents, firstId } = await openCampaign()
    const secondId = await addSecondMessage()
    expect(secondId).not.toBe(firstId)
    const made = documents.docs.get(secondId)!
    expect(made.formatId).toBe('format.message')
    expect(made.projectId).toBe(project().id)
    // Born blank on the Format's own named sequence, not seeded from the first — a
    // route is an alternative to those words, never a copy of them.
    expect(made.sections.map((section) => section.title)).toEqual(['Proposition', 'Pillar'])
  })

  it('says which one is in the hand-off, and only once there are two', async () => {
    const { firstId } = await openCampaign()
    // One Message: nothing to tell apart, so no word at all.
    expect(documentRows().map((row) => row.meta)).toEqual([[]])
    const secondId = await addSecondMessage()
    const rows = documentRows()
    expect(rows).toHaveLength(2)
    expect(rows[0]?.meta).toContain('In the hand-off')
    expect(rows[1]?.meta).not.toContain('In the hand-off')
    expect(studio().liveDocument.id).toBe(firstId)
    expect(studio().liveDocument.formatId).toBe('format.message')
    expect(secondId).not.toBe(firstId)
  })

  it('leaves the one that was in the hand-off there, wherever the new one stands', async () => {
    const { firstId } = await openCampaign()
    // A page in a folder: what is made from it joins the folder, and folders stand before the pages in none.
    await act(async () => {
      await studio().createDocument('format.landing-page', project().id)
    })
    const pageId = studio().documents.find(({ formatId }) => formatId === 'format.landing-page')!.id
    act(() => studio().changeProject((held) => withPageIn(withFolder(held, 'site', 'The site'), pageId, 'site')))
    await act(async () => {
      await studio().openDocument(pageId)
    })
    const secondId = await addSecondMessage()
    expect(folderOf(project(), secondId)).toBe('site')
    expect(studio().liveDocument.id).toBe(firstId)
    act(() => studio().useDocumentInHandoff(secondId))
    expect(studio().liveDocument.id).toBe(secondId)
  })

  it('moves the word, the record and the findings’ source when the writer picks the other', async () => {
    const { firstId } = await openCampaign()
    const secondId = await addSecondMessage()
    act(() => studio().useDocumentInHandoff(secondId))
    expect(studio().liveDocument.id).toBe(secondId)
    expect(liveDocumentRecordOf(project())).toEqual({ liveId: secondId })
    const rows = documentRows()
    expect(rows.find((row) => row.meta.includes('In the hand-off'))?.label).toBe(
      studio().documents.find((doc) => doc.id === secondId)?.title,
    )
    expect(rows.filter((row) => row.meta.includes('In the hand-off'))).toHaveLength(1)
    // ⌘Z takes the choice back, the way it takes back a typed line.
    act(() => studio().undo())
    expect(studio().liveDocument.id).toBe(firstId)
    expect(liveDocumentRecordOf(project())).toEqual({ liveId: firstId })
  })

  it('sets one aside in words, and brings it back', async () => {
    const { firstId } = await openCampaign()
    const secondId = await addSecondMessage()
    act(() => studio().setDocumentAside(secondId, true))
    expect(documentIsSetAside(project(), secondId)).toBe(true)
    const aside = documentRows().find((row) => row.meta.includes('Set aside'))
    expect(aside).toBeDefined()
    act(() => studio().setDocumentAside(secondId, false))
    expect(documentIsSetAside(project(), secondId)).toBe(false)
    expect(documentRows().some((row) => row.meta.includes('Set aside'))).toBe(false)
    // And the one in the hand-off cannot be set aside at all — the pure refusal, seen
    // from the provider's own door.
    act(() => studio().setDocumentAside(firstId, true))
    expect(documentIsSetAside(project(), firstId)).toBe(false)
  })

  it('hands off one Message, and the folder follows the writer’s choice', async () => {
    const { firstId } = await openCampaign()
    const secondId = await addSecondMessage()
    // An asset as well, so the scope list has more than one row and really draws.
    await act(async () => {
      await studio().createDocument('format.newsletter', project().id)
    })
    const emailId = studio().documents.find(
      (doc) => doc.formatId === 'format.newsletter',
    )!.id
    const titleOf = (id: string) => studio().documents.find((doc) => doc.id === id)?.title ?? ''

    await act(async () => {
      await studio().openDocument(firstId)
    })
    expect(await handoffScope()).toEqual([titleOf(firstId), titleOf(emailId)])

    act(() => studio().useDocumentInHandoff(secondId))
    expect(await handoffScope()).toEqual([titleOf(secondId), titleOf(emailId)])

    // And a set-aside alternative is out of the folder without being deleted.
    act(() => studio().setDocumentAside(firstId, true))
    expect(await handoffScope()).toEqual([titleOf(secondId), titleOf(emailId)])
    expect(studio().documents.some((doc) => doc.id === firstId)).toBe(true)
  })

  it('takes a set-aside document back with ⌘Z, and survives a reload', async () => {
    const { projects } = await openCampaign()
    const secondId = await addSecondMessage()
    act(() => studio().setDocumentAside(secondId, true))
    act(() => studio().undo())
    expect(documentIsSetAside(project(), secondId)).toBe(false)
    act(() => studio().setDocumentAside(secondId, true))
    // Written through to the store the moment it is made, like every project fact —
    // there is no unsaved manuscript behind it (ADR 0011 is about the writing).
    await act(async () => {
      await Promise.resolve()
    })
    const stored = projects.items.get(project().id)!
    expect(documentIsSetAside(stored, secondId)).toBe(true)
  })
})
