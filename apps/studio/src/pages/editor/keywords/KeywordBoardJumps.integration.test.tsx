import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createProject,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { lazyViewReady } from '@/testLazyReady'
import { summarise } from '@/shared/persistence/librarySummaries'
import { EditorPage } from '../EditorPage'

/**
 * ADR 0229 — THE BOARD'S ROWS REACH INTO A DOCUMENT NOBODY HAS OPEN.
 *
 * This is the one claim no view test can make. `KeywordBoardView.test.tsx` proves the
 * row calls the right handler with the right ids; what has to be proved on the real page
 * is the ORDER: `openDocument` is a promise, and the section it is going to does not
 * exist on the page until the provider has the new document, React has rendered it and
 * the canvas has patched it in. If the jump ran before that, the writer would land in
 * the right document at the wrong place, silently.
 *
 * The page is mounted directly rather than through `AppShell` — this file sits in the
 * `pages` layer and may not import from `app` (the FSD boundary, ADR 0002), the same
 * reason `OneJobManyDocuments.integration.test.tsx` gives.
 */

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve([...this.docs.values()].map(summarise))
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

/** A project of the writer's own: the Notebook has a page of its own (ADR 0262). */
const OWN = createProject({ id: 'own', now: '2026-01-01T00:00:00.000Z' })

class MemoryProjects implements ProjectRepository {
  readonly items = new Map<string, Project>([[OWN.id, OWN]])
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

const INTERVIEW = 'They said the price is what stopped them.'

function doc(over: Partial<StudioDocument> & Pick<StudioDocument, 'id' | 'title'>): StudioDocument {
  return {
    formatId: 'format.message',
    status: 'draft',
    projectId: OWN.id,
    sections: [],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    ...over,
  }
}

const MESSAGE = doc({
  id: 'message',
  title: 'Message',
  sections: [{ id: 'm-s1', title: 'Hook', body: 'The objection.', threads: ['price'] }],
})

/** The closed one: a section keyword AND a marked passage, so both jumps are covered. */
const EMAIL = doc({
  id: 'email',
  title: 'Launch email',
  sections: [{ id: 'e-s1', title: 'Subject', body: 'Ships today.', threads: ['price'] }],
  materials: [{ id: 'e-m1', title: 'Interview 1', sources: [], body: INTERVIEW }],
  markedPassages: [
    {
      id: 'e-p1',
      material: {
        id: 'e-a1',
        materialId: 'e-m1',
        start: 14,
        end: 19,
        quote: 'price',
        prefix: 'They said the ',
        suffix: ' is what stopped them.',
        state: 'attached',
      },
      keywords: ['price'],
      createdAt: '2026-01-01T00:00:00Z',
    },
  ],
})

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
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: () => {},
  })
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
  localStorage.clear()
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function studio(): StudioValue {
  if (!latest) throw new Error('Studio did not mount')
  return latest
}

async function settle(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

/** Open the Message, which makes the Launch email the job's other, closed document. */
async function openTheJob(): Promise<void> {
  function Probe() {
    latest = useStudio()
    return null
  }
  const documents = new MemoryDocuments()
  documents.docs.set(MESSAGE.id, structuredClone(MESSAGE))
  documents.docs.set(EMAIL.id, structuredClone(EMAIL))
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
  act(() => {
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: documents, projects: new MemoryProjects() })}>
        <Probe />
        <EditorPage />
      </StudioProvider>,
    )
  })
  await settle()
  await act(async () => {
    await studio().openDocument('message')
  })
  await settle()
}

/** Press the Keywords row in the project tree and let the job's reading land. */
async function openTheBoard(): Promise<void> {
  const row = [...(host?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])].find(
    (element) => element.querySelector('.pt-label')?.textContent === 'Keywords',
  )
  if (!row) throw new Error('the tree has no Keywords row')
  act(() => row.click())
  // The project views are fetched the first time one opens (ADR 0129); wait for the board
  // to mount, then for the reading it asks for on mount, whose code is fetched then too
  // (`jobWideActs.ts`).
  await lazyViewReady(() => host, '.kb-group')
}

/** One row of the board, by the accessible name it publishes. */
function placeRow(name: string): HTMLButtonElement {
  const found = [...(host?.querySelectorAll<HTMLButtonElement>('.kb-places button') ?? [])].find(
    (element) => element.getAttribute('aria-label') === name,
  )
  if (!found) throw new Error(`no board row named "${name}"`)
  return found
}

/** Is the writing what the middle is showing? `.ed-centre`'s own `hidden` IS that fact. */
const manuscriptShowing = (): boolean =>
  host!.querySelector('.ed-centre')!.hasAttribute('hidden') === false

describe('the Keywords board on the real page (ADR 0229)', () => {
  it('gathers the job, the open document and the closed one together', async () => {
    await openTheJob()
    await openTheBoard()
    expect(host?.querySelectorAll('.kb-group')).toHaveLength(1)
    expect(host?.querySelector('.kb-count')?.textContent).toBe('3 places in 2 documents')
    expect(placeRow('Go to this section: Message · Hook')).toBeTruthy()
    expect(placeRow('Go to this section: Launch email · Subject')).toBeTruthy()
    expect(placeRow('Go to this passage: Launch email · Interview 1 · “price”')).toBeTruthy()
  })

  it('opens the other document FIRST and only then goes to the section in it', async () => {
    await openTheJob()
    await openTheBoard()
    expect(studio().activeDocument?.id).toBe('message')

    act(() => placeRow('Go to this section: Launch email · Subject').click())
    await settle()

    // The document really changed, the board stood down, and the writing is what the
    // writer is looking at — the three moves in the order the promise allows.
    expect(studio().activeDocument?.id).toBe('email')
    expect(manuscriptShowing()).toBe(true)
    // And the section it went to is the one the row named, which is the half that would
    // silently be wrong if the jump had run before the document arrived. The tree marks
    // it with ARIA's own value for "the place you are within a page".
    const located = host?.querySelector('[aria-current="location"] .pt-label')
    expect(located?.textContent).toBe('Subject')
  })

  it('takes a passage row to that source’s own page, from the document that is open', async () => {
    await openTheJob()
    await openTheBoard()

    act(() => placeRow('Go to this passage: Launch email · Interview 1 · “price”').click())
    await settle()

    // The materials are the project's, so no other document is opened for one (ADR 0259).
    expect(studio().activeDocument?.id).toBe('message')
    // The source's own page is what the middle is showing, with its own list of the
    // words on it (ADR 0228) — the board hands over rather than repeating that reading.
    expect(manuscriptShowing()).toBe(false)
    // The page is fetched the first time a material opens (ADR 0129's budget).
    await lazyViewReady(() => host, '.mr-view')
    expect(host?.querySelector('.mr-view')).toBeTruthy()
    // The mark is the closed document's, read a moment after the page opens.
    await vi.waitFor(() => expect(host?.textContent).toContain('1 keyword in this source'))
  })

  it('stays put for a row in the document already open', async () => {
    await openTheJob()
    await openTheBoard()

    act(() => placeRow('Go to this section: Message · Hook').click())
    await settle()

    expect(studio().activeDocument?.id).toBe('message')
    expect(manuscriptShowing()).toBe(true)
  })
})
