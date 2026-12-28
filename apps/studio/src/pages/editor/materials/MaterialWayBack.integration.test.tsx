/**
 * THE WAY BACK, END TO END (ADR 0244 §5): a passage linked from a material opens in the
 * pane beside the writing, at its words, with one click, and the writing stays where it
 * is (Zotero's "Show on Page"; `linking-a-passage-to-the-writing.md` Differences row 3).
 *
 * The real `EditorPage` over a real `StudioProvider`. The click on the underline is the
 * follow-the-link chord (⌘ or Ctrl), sent the way a browser sends it, through the page's
 * own ProseMirror view, recorded as it is built (`CommentMargin.integration.test.tsx`'s
 * idiom): jsdom lays nothing out, so the view is told where the pointer is.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
// Fetched with a section's first link; read here so that the wait below is the page's own.
import '../sourcesGroup'
import type * as ProseMirrorView from 'prosemirror-view'
import type { EditorView } from 'prosemirror-view'
import { listFormats } from '@katib/packs'
import {
  createProject,
  type DocumentRepository,
  type DocumentSummary,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { EditorPage, type EditorCommandBridge } from '../EditorPage'
import { bodyPointPosition } from '../canvas/find'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { browserClick } from '@/testBrowserEvents'
import { lazyViewReady } from '@/testLazyReady'

const views = vi.hoisted(() => [] as EditorView[])
vi.mock('prosemirror-view', async (importOriginal) => {
  const actual = await importOriginal<typeof ProseMirrorView>()
  class RecordedView extends actual.EditorView {
    constructor(...args: ConstructorParameters<typeof actual.EditorView>) {
      super(...args)
      views.push(this)
    }
  }
  return { ...actual, EditorView: RecordedView }
})

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class Documents implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  save(document: StudioDocument): Promise<void> {
    this.docs.set(document.id, structuredClone(document))
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve(
      [...this.docs.values()].map((document) => ({
        id: document.id,
        title: document.title,
        formatId: document.formatId,
        status: document.status,
        updatedAt: document.updatedAt,
        wordCount: 0,
        projectId: document.projectId,
      })),
    )
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
}
/** A project of the writer's own: the Notebook has a page of its own (ADR 0262). */
const OWN = createProject({ id: 'own', now: '2026-01-01T00:00:00.000Z' })
const kept = new Map([[OWN.id, OWN]])
afterEach(() => void kept.set(OWN.id, OWN))
const oneProject: ProjectRepository = {
  list: () => Promise.resolve([...kept.values()]),
  save: (project) => Promise.resolve(void kept.set(project.id, project)),
  delete: () => Promise.resolve(),
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null
let bridge: EditorCommandBridge | null = null

function studio(): StudioValue {
  if (!latest) throw new Error('Studio was not mounted')
  return latest
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  views.length = 0
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0)
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', () => {})
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() })
})
afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  bridge = null
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

const SECTION_BODY = 'The reactor ran hot at low power.'
const SOURCE_BODY = 'The commission found a positive void coefficient at low power.'

/** A script whose first words, "reactor", are linked to "commission" in one material. */
async function openALinkedPassage(): Promise<{ sectionId: string; materialId: string }> {
  function Probe() {
    latest = useStudio()
    return null
  }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => {
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new Documents(), projects: oneProject })}>
        <Probe />
        <EditorPage onCommandBridge={(next) => { bridge = next }} />
      </StudioProvider>,
    )
  })
  const format = listFormats()[0]
  if (!format) throw new Error('A format is required')
  await act(async () => {
    await studio().refreshLibrary(); await studio().createDocument(format.id, OWN.id); await studio().refreshLibrary()
  })
  const sectionId = studio().activeDocument!.sections[0]!.id
  act(() => studio().editSection(sectionId, { body: SECTION_BODY }))
  act(() => void studio().addMaterial())
  const materialId = studio().activeDocument!.materials![0]!.id
  act(() => studio().editMaterial(materialId, { title: 'INSAG-7 report', body: SOURCE_BODY }))
  act(() => {
    studio().linkMaterialPassage(materialId, 4, 14, sectionId, 4, 11)
  })
  return { sectionId, materialId }
}

const pageView = (): EditorView => views.filter((one) => !one.isDestroyed).at(-1)!
const pane = (): HTMLElement | null => document.querySelector<HTMLElement>('.mr-pane')

/** The pane, once it has arrived: it is fetched the first time it opens (ADR 0129's budget). */
const paneShown = (): Promise<void> => lazyViewReady(() => document.body, '.mr-pane')

/** ⌘-click on the linked words: the engine is told where the pointer is, as a layout would. */
function followTheLink(sectionId: string, offset: number, clientX = 120): void {
  const view = pageView()
  const pos = bodyPointPosition(view.state.doc, sectionId, offset)
  if (pos === null) throw new Error('no position for those words')
  const posAtCoords = view.posAtCoords.bind(view)
  view.posAtCoords = () => ({ pos, inside: -1 })
  const underline = document.querySelector('.pc-source-passage')
  if (!underline) throw new Error('the linked words carry no underline')
  browserClick(underline, { metaKey: true, clientX })
  view.posAtCoords = posAtCoords
}

describe('the way back: the underline opens the source beside the writing, at its words (ADR 0244 §5)', () => {
  it('opens the pane on the material, shows the linked words and keeps the writing on screen', async () => {
    const { sectionId } = await openALinkedPassage()
    expect(pane()).toBeNull()

    followTheLink(sectionId, 6)
    await paneShown()

    expect(pane()?.querySelector('.mr-pane__title')?.textContent).toBe('INSAG-7 report')
    expect(pane()?.querySelector('.mr-page__found')?.textContent).toBe('commission')
    expect(document.getSelection()?.toString()).toBe('commission')
    // The writing stays: no page replaces it, and the middle still shows the manuscript.
    expect(document.querySelector('.mr-view')).toBeNull()
    expect(document.querySelector('.ed-centre')!.hasAttribute('hidden')).toBe(false)
    expect(document.querySelector('.pc-source-passage')).not.toBeNull()
  })

  it('shows the words again on the next click, with the pane already open', async () => {
    const { sectionId } = await openALinkedPassage()
    followTheLink(sectionId, 6)
    await paneShown()
    act(() => {
      document.getSelection()?.removeAllRanges()
    })
    // Somewhere else on the words, so the engine does not read the two presses as a
    // double-click, which is its own gesture.
    followTheLink(sectionId, 8, 300)
    expect(document.getSelection()?.toString()).toBe('commission')
    expect(document.querySelectorAll('.mr-pane')).toHaveLength(1)
  })

  it('lights the Inspector row instead when the source\'s words are gone, since there is nothing to show', async () => {
    const { sectionId, materialId } = await openALinkedPassage()
    act(() => studio().editMaterial(materialId, { body: 'Nothing of what it said is here any more.' }))
    expect(studio().activeDocument!.passageLinks![0]!.material.state).toBe('detached')

    followTheLink(sectionId, 6)

    expect(pane()).toBeNull()
    expect(document.querySelector('.mr-view')).toBeNull()
  })
})

describe('the Inspector\'s "Go to source" takes the same way back (ADR 0244 §5)', () => {
  it('opens the source beside the writing at its words, not as a page in its place', async () => {
    await openALinkedPassage()
    // The Inspector shows the section the caret is in: the writer's click on its tree row.
    const title = studio().activeDocument!.sections[0]!.title
    const row = [...document.querySelectorAll<HTMLElement>('.pt-row')].find(
      (element) => element.querySelector('.pt-label')?.textContent?.trim() === title,
    )
    browserClick(row)
    if (!document.querySelector('[aria-label="Sources"]')) act(() => bridge?.toggleProperties())
    // The Sources card is fetched with a section's first link (ADR 0129).
    const goToSource = await vi.waitFor(async () => {
      await act(async () => {})
      const button = document.querySelector<HTMLButtonElement>('[aria-label^="Go to source for"]')
      if (!button) throw new Error('the Inspector shows no "Go to source"')
      return button
    })

    browserClick(goToSource)
    await paneShown()

    expect(pane()?.querySelector('.mr-page__found')?.textContent).toBe('commission')
    expect(document.querySelector('.mr-view')).toBeNull()
  })
})
