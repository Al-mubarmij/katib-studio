/**
 * NAVIGATOR AND PROPERTIES JOIN THE STATUS-BAR CLUSTER (ADR 0033 §3 addendum).
 *
 * Before this, both docks had a way IN — a View-menu row (`view.toggleSections`,
 * `view.toggleProperties`) and, once open, an in-panel collapse chevron
 * (`NavigatorDock`'s "Hide navigator", `PropertiesPanel`'s "Hide properties") — but no
 * way BACK once collapsed short of the menu. Every other dock/lens in the studio's
 * chrome (the five read lenses, Materials, Shelf) already has a persistent
 * status-bar toggle; these two did not. The fix, and its precedent survey, is recorded
 * in `docs/studio/research/view-switchers-and-window-chrome.md`, "Where dock and panel
 * toggles live — checked 2026-08-21": VS Code, Xcode and Ulysses all cluster every
 * panel toggle into ONE group, ordered by each panel's own screen position, so Navigator
 * (the left dock) leads the cluster and Properties (the right dock) trails it.
 *
 * This file borrows `ReadAndRecord.integration.test.tsx`'s own harness — mount the real
 * `EditorPage` over a real `StudioProvider`, make a project, then only touch the DOM —
 * because acts, not pixels, is how this studio's integration tests prove a claim.
 */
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
import { EditorPage, type EditorCommandBridge } from './EditorPage'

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
/** The editor's command bridge, so a View-menu row can be run the way the menu runs it. */
let bridge: EditorCommandBridge | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  Object.defineProperty(window.document, 'fonts', {
    configurable: true,
    value: { ready: Promise.resolve() },
  })
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  bridge = null
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function studio(): StudioValue {
  if (!latest) throw new Error('Studio did not mount')
  return latest
}

function editor(): EditorCommandBridge {
  if (!bridge) throw new Error('EditorPage did not publish its command bridge')
  return bridge
}

function all<T extends Element>(selector: string): T[] {
  return [...(host?.querySelectorAll<T>(selector) ?? [])]
}

function treeRow(label: string): HTMLElement {
  const rows = [...(host?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])]
  const row = rows.find((el) => el.querySelector('.pt-label')?.textContent === label)
  if (!row) throw new Error(`tree row "${label}" not found`)
  return row
}

async function openScript() {
  function Probe() { latest = useStudio(); return null }
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
  act(() => root?.render(
    <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: new MemoryProjects() })}>
      <Probe />
      <EditorPage onCommandBridge={(value) => { bridge = value }} />
    </StudioProvider>,
  ))
  await act(async () => { await studio().createProjectOfType('project.long-video') })
}

/** The status bar's Navigator/Properties toggles, found the same way the neighbouring
 *  cluster's own tests find Materials — by `aria-label`, since both are icon-only
 *  (`ed-statusbar-toggle--icon`, C-055's own convention, extended by the ADR 0033 §3
 *  addendum). */
function navigatorToggle(): HTMLButtonElement {
  const found = all<HTMLButtonElement>('.ed-statusbar-toggle--icon').find(
    (el) => el.getAttribute('aria-label') === 'Navigator',
  )
  if (!found) throw new Error('No Navigator toggle in the status bar')
  return found
}

function propertiesToggle(): HTMLButtonElement {
  const found = all<HTMLButtonElement>('.ed-statusbar-toggle--icon').find(
    (el) => el.getAttribute('aria-label') === 'Properties',
  )
  if (!found) throw new Error('No Properties toggle in the status bar')
  return found
}

const navigatorDock = (): HTMLElement | null => host?.querySelector('.ed-dock--left') ?? null
const propertiesPanel = (): HTMLElement | null => host?.querySelector('.ed-dock--right') ?? null

describe('the Navigator status-bar toggle (ADR 0033 §3 addendum)', () => {
  it('is pressed while the dock is showing, which is the default', async () => {
    await openScript()
    expect(navigatorToggle().getAttribute('aria-pressed')).toBe('true')
    expect(navigatorDock()).not.toBeNull()
  })

  it('hides the dock and un-presses on click, then reverses on a second click', async () => {
    await openScript()

    act(() => navigatorToggle().click())
    expect(navigatorToggle().getAttribute('aria-pressed')).toBe('false')
    expect(navigatorDock()).toBeNull()

    act(() => navigatorToggle().click())
    expect(navigatorToggle().getAttribute('aria-pressed')).toBe('true')
    expect(navigatorDock()).not.toBeNull()
  })

  it('runs the SAME state the View ▸ Show navigator command runs — one fact, one home', async () => {
    await openScript()

    // The registry command, run the way the View menu runs it.
    act(() => editor().toggleSections())
    expect(navigatorToggle().getAttribute('aria-pressed')).toBe('false')
    expect(navigatorDock()).toBeNull()

    // The status-bar button, reaching the identical state from the other side.
    act(() => navigatorToggle().click())
    expect(editor().showSections).toBe(true)
    expect(navigatorDock()).not.toBeNull()
  })

  it('never greys, on any screen — the dock exists on every view', async () => {
    await openScript()
    // Navigate into a project view (Packaging) — the state that used to grey the read
    // lenses beside this button until ADR 0137 retired that grey (the whole cluster is
    // never-greyed-by-view now) — Navigator carries no such attribute regardless.
    act(() => treeRow('Packaging').click())
    expect(navigatorToggle().hasAttribute('aria-disabled')).toBe(false)
    expect(navigatorToggle().getAttribute('aria-pressed')).toBe('true')
  })
})

describe('the Properties status-bar toggle (ADR 0033 §3 addendum)', () => {
  it('is pressed while the dock is showing, which is the default', async () => {
    await openScript()
    expect(propertiesToggle().getAttribute('aria-pressed')).toBe('true')
    expect(propertiesPanel()).not.toBeNull()
  })

  it('hides the dock and un-presses on click, then reverses on a second click', async () => {
    await openScript()

    act(() => propertiesToggle().click())
    expect(propertiesToggle().getAttribute('aria-pressed')).toBe('false')
    expect(propertiesPanel()).toBeNull()

    act(() => propertiesToggle().click())
    expect(propertiesToggle().getAttribute('aria-pressed')).toBe('true')
    expect(propertiesPanel()).not.toBeNull()
  })

  it('runs the SAME state the View ▸ Show properties command runs — one fact, one home', async () => {
    await openScript()

    act(() => editor().toggleProperties())
    expect(propertiesToggle().getAttribute('aria-pressed')).toBe('false')
    expect(propertiesPanel()).toBeNull()

    act(() => propertiesToggle().click())
    expect(editor().showProperties).toBe(true)
    expect(propertiesPanel()).not.toBeNull()
  })

  it('never greys, on any screen — the dock exists on every view', async () => {
    await openScript()
    act(() => treeRow('Packaging').click())
    expect(propertiesToggle().hasAttribute('aria-disabled')).toBe(false)
    expect(propertiesToggle().getAttribute('aria-pressed')).toBe('true')
  })
})
