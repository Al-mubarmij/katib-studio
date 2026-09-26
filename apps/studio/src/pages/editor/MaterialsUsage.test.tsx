import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { browserClick } from '@/testBrowserEvents'
import { lazyViewReady } from '@/testLazyReady'
import { EditorPage, type EditorCommandBridge } from './EditorPage'

/**
 * USED and UNUSED research (ADR 0026), derived and never ticked.
 *
 * The mark states itself on each surface that names one material: the project tree's
 * material row, and the pane beside the writing, under its title (ADR 0244 §3). There is
 * no filter any more: the pane shows one material and the tree is the one list. This
 * file drives both the way a writer reaches them: mount the real editor page, make a
 * YouTube video project, and touch the DOM, with every press sent the way a browser
 * sends it (`testBrowserEvents.ts`).
 *
 * The page is mounted directly rather than through `AppShell` — this file sits in the
 * `pages` layer and may not import from `app` (the FSD boundary, ADR 0002).
 */

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve([...this.docs.values()].map((doc) => ({
      id: doc.id,
      title: doc.title,
      formatId: doc.formatId,
      status: doc.status,
      updatedAt: doc.updatedAt,
      wordCount: 0,
      projectId: doc.projectId,
    })))
  }
  get(id: string): Promise<StudioDocument | undefined> { return Promise.resolve(this.docs.get(id)) }
  save(doc: StudioDocument): Promise<void> { this.docs.set(doc.id, doc); return Promise.resolve() }
  delete(id: string): Promise<void> { this.docs.delete(id); return Promise.resolve() }
}

class MemoryProjects implements ProjectRepository {
  readonly items = new Map<string, Project>()
  list(): Promise<Project[]> { return Promise.resolve([...this.items.values()]) }
  save(project: Project): Promise<void> { this.items.set(project.id, project); return Promise.resolve() }
  delete(id: string): Promise<void> { this.items.delete(id); return Promise.resolve() }
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null
/** What the View menu's own rows call: the real registry runs exactly these. */
let bridge: EditorCommandBridge | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  // The read/edit surfaces' shared auto-grow observer, and the font-ready promise it
  // waits on: neither exists in jsdom.
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  Object.defineProperty(window.document, 'fonts', {
    configurable: true,
    value: { ready: Promise.resolve() },
  })
  // A material opened reveals itself by scrolling into view; jsdom has no layout engine
  // and implements no `scrollIntoView` at all.
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: vi.fn(),
  })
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

function studio(): StudioValue {
  if (!latest) throw new Error('Studio did not mount')
  return latest
}

function treeRow(label: string): HTMLElement {
  const rows = [...(host?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])]
  const row = rows.find((el) => el.querySelector('.pt-label')?.textContent === label)
  if (!row) throw new Error(`tree row "${label}" not found`)
  return row
}

function q<T extends Element>(selector: string): T {
  const el = host?.querySelector<T>(selector)
  if (!el) throw new Error(`no element for "${selector}"`)
  return el
}

function all<T extends Element>(selector: string): T[] {
  return [...(host?.querySelectorAll<T>(selector) ?? [])]
}

async function openScript() {
  function Probe() { latest = useStudio(); return null }
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
  act(() => root?.render(
    <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: new MemoryProjects() })}>
      <Probe />
      <EditorPage onCommandBridge={(next) => { bridge = next }} />
    </StudioProvider>,
  ))
  await act(async () => { await studio().createProjectOfType('project.long-video') })
}

describe('the tree\'s Materials row is a branch (ADR 0244 §3)', () => {
  it('expands and collapses on a click, and opens no pane and no dock section', async () => {
    await openScript()
    act(() => void studio().addMaterial())
    const before = treeRow('Materials').getAttribute('aria-expanded')
    browserClick(treeRow('Materials'))
    expect(treeRow('Materials').getAttribute('aria-expanded')).not.toBe(before)
    expect(host?.querySelector('.mr-pane')).toBeNull()
    expect(all('.ed-nav-section__toggle').some((el) => el.textContent?.trim() === 'Materials')).toBe(false)
  })
})

describe('Used or Unused is the tree row\'s note, not a second line in the pane (ADR 0244 §3)', () => {
  it('keeps the pane\'s header to the material\'s name and its acts, with no list and no filter', async () => {
    await openScript()
    act(() => void studio().addMaterial())
    const material = studio().activeDocument!.materials![0]!
    act(() => {
      bridge?.readBeside?.(material.id)
    })
    // The pane is fetched the first time it opens (ADR 0129's budget).
    await lazyViewReady(() => host, '.mr-pane')
    // Scrivener's copyholder header holds the title and its icons; the mark is the list's,
    // Final Cut's Used/Unused on its browser, which is the Navigator's branch here.
    expect(host?.querySelector('.mr-pane__usage')).toBeNull()
    expect(host?.querySelector('.mr-pane input[type="radio"]')).toBeNull()
  })
})

describe('the tree\'s material child rows carry the SAME mark (ADR 0040 second addendum)', () => {
  it('states used/unused as a plain note beside the title, derived, never ticked', async () => {
    await openScript()
    act(() => void studio().addMaterial())
    act(() => void studio().addMaterial())
    // The branch's own click reveals its child rows.
    browserClick(treeRow('Materials'))
    const material = studio().activeDocument!.materials![0]!
    act(() => studio().linkMaterial(material.id, studio().activeDocument!.sections[0]!.id))

    const notes = all('.pt-row .pt-note').map((el) => el.textContent)
    // The tree's own rows include OTHER notes too (a document's format, say), so check
    // that a "Used" and an "Unused" mark are both present rather than pinning the whole
    // list's order.
    expect(notes).toContain('Used')
    expect(notes).toContain('Unused')
  })
})

describe('the tree\'s Materials branch carries its own "+" (ADR 0040 second addendum; ADR 0244 §2)', () => {
  it('adds a material that opens in the pane beside the writing', async () => {
    await openScript()
    const addButton = q<HTMLButtonElement>('[data-add-material]')
    expect(addButton.getAttribute('aria-label')).toBe('Add material')
    browserClick(addButton)
    browserClick([...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((row) => row.textContent === 'Paste text'))
    // The pane is fetched the first time it opens (ADR 0129's budget).
    await lazyViewReady(() => host, '.mr-pane')
    expect(q('.mr-pane .mr-pane__title').textContent).toBe('Untitled material')
    expect(host?.querySelector('.mr-view')).toBeNull()
  })
})

// A4 (ADR 0077) cut the Material's "Direct quotation" and "Rights" fields — the
// describe block that used to live here ('what a source said, and what may be done
// with it (ADR 0026) — on its own page') tested exactly those two fields on the full
// page and has no re-pointed equivalent; Title/Source/body are covered elsewhere
// (`MaterialReader.test.tsx`).
