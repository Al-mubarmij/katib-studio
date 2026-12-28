/**
 * PARTS OF THE PAGE FETCHED ON DEMAND (ADR 0129's budget; `apps/studio/.size-limit.json`).
 *
 * The comment's card and box (`comments/commentParts.ts`) and Find and replace
 * (`FindReplaceBar.tsx`) are chunks of their own: a writer who opens a script and writes
 * never loads them. Each is fetched the first time the page needs it, and the first opening
 * puts the caret where every later one does. Checked on a mounted page, with a count of the
 * times each module is first evaluated, so "not loaded" is a fact and not a guess.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as ProseMirrorView from 'prosemirror-view'
import type { EditorView } from 'prosemirror-view'
import { TextSelection } from 'prosemirror-state'
import { listFormats } from '@katib/packs'
import {
  createProject,
  type DocumentRepository,
  type DocumentSummary,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { EditorPage, type EditorCommandBridge } from './EditorPage'
import { matchRanges } from './canvas/find'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { PreferencesProvider } from '@/features/preferences/PreferencesProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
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
// How many times each on-demand module was first evaluated: the moment its chunk arrives.
const loads = vi.hoisted(() => ({ commentParts: 0, findBar: 0 }))
vi.mock('./comments/commentParts', async (importOriginal) => {
  loads.commentParts += 1
  return importOriginal()
})
vi.mock('./FindReplaceBar', async (importOriginal) => {
  loads.findBar += 1
  return importOriginal()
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
  vi.stubGlobal(
    'IntersectionObserver',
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

/** A page with one section of words and no comment, opened over a real provider. */
async function openAPage(): Promise<string> {
  function Probe() {
    latest = useStudio()
    return null
  }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  const storage = createBrowserStorage({ documents: new Documents(), projects: oneProject })
  act(() => {
    root?.render(
      <PreferencesProvider storage={storage}>
        <StudioProvider storage={storage}>
          <Probe />
          <EditorPage
            onCommandBridge={(next) => {
              bridge = next
            }}
          />
        </StudioProvider>
      </PreferencesProvider>,
    )
  })
  const format = listFormats()[0]
  if (!format) throw new Error('A format is required')
  await act(async () => {
    await studio().refreshLibrary(); await studio().createDocument(format.id, OWN.id); await studio().refreshLibrary()
  })
  const first = studio().activeDocument!.sections[0]!.id
  act(() => studio().editSection(first, { body: 'A line worth a note.' }))
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20))
  })
  return first
}

function selectWords(sectionId: string, start: number, end: number) {
  const view = views.filter((one) => !one.isDestroyed).at(-1)
  if (!view) throw new Error('the page built no view')
  const range = matchRanges(view.state.doc, { sectionId, field: 'body', start, end })[0]
  if (!range) throw new Error('no such words')
  act(() => {
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, range.from, range.to)))
  })
}

describe('parts of the page fetched on demand', () => {
  it('fetches the comment’s card and box only when a box opens, and the box takes the caret the first time', async () => {
    const first = await openAPage()
    // A page with no comment has fetched neither, and shows none.
    expect(loads.commentParts).toBe(0)
    expect(host?.querySelector('.ed-comment-margin .ed-comment')).toBeNull()

    selectWords(first, 2, 6)
    act(() => bridge?.addComment?.())
    await lazyViewReady(() => host, '.ed-comment-margin .ed-comment-compose textarea')
    expect(loads.commentParts).toBe(1)
    expect(document.activeElement).toBe(host?.querySelector('.ed-comment-margin .ed-comment-compose textarea[aria-label="Comment"]'))
  })

  it('fetches Find and replace the first time Find opens, with the caret in its field', async () => {
    await openAPage()
    expect(loads.findBar).toBe(0)
    expect(host?.querySelector('.ed-find')).toBeNull()

    act(() => bridge?.findReplace())
    await lazyViewReady(() => host, '.ed-find')
    expect(loads.findBar).toBe(1)
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Find in document')
  })
})
