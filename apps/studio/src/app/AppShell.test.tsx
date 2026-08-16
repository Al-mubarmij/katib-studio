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
import { AppShell } from './AppShell'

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
      // The real repositories carry membership into the summary; the tree filters by
      // it, so a stub that dropped it would hide every document in a project.
      projectId: doc.projectId,
    })))
  }
  get(id: string): Promise<StudioDocument | undefined> { return Promise.resolve(this.docs.get(id)) }
  save(doc: StudioDocument): Promise<void> { this.docs.set(doc.id, doc); return Promise.resolve() }
  delete(id: string): Promise<void> { this.docs.delete(id); return Promise.resolve() }
}

/** A real in-memory project store: a project you create must still be there on the
 *  next read, or nothing that depends on project identity can be exercised. */
class MemoryProjects implements ProjectRepository {
  readonly items = new Map<string, Project>()
  list(): Promise<Project[]> { return Promise.resolve([...this.items.values()]) }
  save(project: Project): Promise<void> { this.items.set(project.id, project); return Promise.resolve() }
  delete(id: string): Promise<void> { this.items.delete(id); return Promise.resolve() }
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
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

function mount() {
  function Probe() { latest = useStudio(); return null }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => root?.render(
    <StudioProvider repository={new MemoryDocuments()} projectRepository={new MemoryProjects()}>
      <Probe />
      <AppShell />
    </StudioProvider>,
  ))
}


/** Every visible tree row, in tree order. */
function treeRows(): HTMLElement[] {
  return [...(host?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])]
}

function treeRow(label: string): HTMLElement {
  const row = treeRows().find((el) => el.querySelector('.pt-label')?.textContent === label)
  if (!row) throw new Error(`tree row "${label}" not found — have: ${treeRows().map((el) => el.querySelector('.pt-label')?.textContent).join(', ')}`)
  return row
}

async function openDocument() {
  mount()
  await act(async () => { await studio().createDocument('format.long-video') })
}

describe('the project workspace — a project you are inside (ADR 0023)', () => {
  it('shows no project tree in the library, and one once a document is open', async () => {
    mount()
    // The library is the shelf you pick FROM; the tree belongs to an open project.
    expect(host?.querySelector('[role="tree"]')).toBeNull()
    // The retired room bar is gone for good.
    expect(host?.querySelector('.room-bar')).toBeNull()

    await act(async () => { await studio().createDocument('format.long-video') })

    expect(host?.querySelector('[role="tree"]')).not.toBeNull()
    expect(host?.querySelector('.ed-root')).not.toBeNull()
    // The promise strip survived the retirement and is pinned in the project bar.
    expect(host?.querySelector('.promise-strip')).not.toBeNull()
  })

  it('the promise strip is an honest, empty placeholder (no invented title)', async () => {
    await openDocument()
    const strip = host?.querySelector('.promise-strip')
    expect(strip?.querySelector('.promise-strip__label')?.textContent).toBe('Promise')
    expect(strip?.querySelector('.promise-strip__placeholder')?.textContent).toMatch(/Packaging/)
  })

  it('names the project you are inside, not the document, and offers the way out', async () => {
    await openDocument()
    // An unfiled document belongs to the default project, so there is always a real
    // project name in the chrome rather than a blank.
    expect(host?.querySelector('.ed-project-name')?.textContent).toBe('Writing')
    expect(host?.querySelector('.ed-back')?.textContent).toBe('← Library')
    // Save/Publish/Export are File-menu items now — no action buttons in the chrome.
    expect(host?.querySelector('.ed-save')).toBeNull()
  })

  it('lands on the script, with the document current and its outline showing', async () => {
    await openDocument()
    const current = host?.querySelector('[aria-current="page"]')
    expect(current).not.toBeNull()
    // The Video script format label — renamed from "Long video", which is now the
    // PROJECT type's name (ADR 0023).
    expect(current?.querySelector('.pt-note')?.textContent).toBe('Video script')
    expect(treeRow('Sections')).not.toBeNull()
    expect(treeRow('Shorts to cut')).not.toBeNull()
  })

  it('opening a project view swaps the middle but NEVER unmounts the editor', async () => {
    mount()
    await act(async () => { await studio().createProjectOfType('project.long-video') })

    const centre = host?.querySelector<HTMLElement>('.ed-centre')
    expect(centre?.hasAttribute('hidden')).toBe(false)

    act(() => treeRow('Packaging').click())

    // The view is shown and honestly labelled…
    expect(host?.querySelector('.pk-head__title')?.textContent).toBe('Packaging')
    // …the manuscript is hidden (navigation, not a mode)…
    expect(host?.querySelector<HTMLElement>('.ed-centre')?.hasAttribute('hidden')).toBe(true)
    // …and the live editor is STILL mounted, so nothing is lost on the switch.
    expect(host?.querySelector('.ed-root')).not.toBeNull()
    expect(host?.querySelector('.pc-mount')).not.toBeNull()

    // Back to the script: the manuscript returns, the view is gone.
    act(() => treeRow('Script').click())
    expect(host?.querySelector<HTMLElement>('.ed-centre')?.hasAttribute('hidden')).toBe(false)
    expect(host?.querySelector('.pk-view')).toBeNull()
  })

  it('a Deliverable child opens its own view from the tree, editor still mounted (ADR 0025)', async () => {
    mount()
    await act(async () => { await studio().createProjectOfType('project.long-video') })

    // The children are visible without hunting for a chevron.
    act(() => treeRow('Shot list').click())
    expect(host?.querySelector('.dl-head__title')?.textContent).toContain('Shot list')
    expect(host?.querySelector<HTMLElement>('.ed-centre')?.hasAttribute('hidden')).toBe(true)
    expect(host?.querySelector('.pc-mount')).not.toBeNull()
    // Exactly one row is current, and it is the child rather than its parent.
    expect(host?.querySelectorAll('[aria-current="page"]').length).toBe(1)
    expect(treeRow('Shot list').getAttribute('aria-current')).toBe('page')

    // The caption node says what it is before it says anything else.
    act(() => treeRow('Captions').click())
    expect(host?.querySelector('.dl-head__stamp')?.textContent).toBe('Untimed draft')

    // The parent opens the overview, which lists every output.
    act(() => treeRow('Deliverables').click())
    expect(host?.querySelectorAll('.dl-overview__row').length).toBe(7)

    // Back to the script and the manuscript returns.
    act(() => treeRow('Script').click())
    expect(host?.querySelector<HTMLElement>('.ed-centre')?.hasAttribute('hidden')).toBe(false)
    expect(host?.querySelector('.dl-view')).toBeNull()
  })

  it('the selection bar does not float over a project view (found in the ADR 0025 walkthrough)', async () => {
    mount()
    await act(async () => { await studio().createProjectOfType('project.long-video') })

    // Raise the bar over a real body selection in the manuscript.
    const body = host?.querySelector('.pc-editor p')
    if (body?.firstChild) {
      const range = document.createRange()
      range.setStart(body.firstChild, 0)
      range.setEnd(body.firstChild, Math.min(3, body.textContent?.length ?? 0))
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      act(() => { document.dispatchEvent(new Event('selectionchange')) })
    }

    // Whatever the bar's state, leaving the manuscript must take it with it. It renders
    // through a PORTAL onto document.body, so hiding `.ed-centre` does not hide it —
    // it would otherwise hover over Packaging pointing at writing nobody can see.
    act(() => treeRow('Shot list').click())
    expect(document.querySelector('.pc-comment-bar')).toBeNull()
  })

  it('a locator row is a treeitem that never takes currency from the document', async () => {
    await openDocument()
    const sections = treeRow('Sections')
    expect(sections.getAttribute('aria-expanded')).toBe('true')
    const leaves = treeRows().filter((el) => el.className.includes('is-locator'))
    expect(leaves.length).toBeGreaterThan(0)
    for (const leaf of leaves) {
      // A jump moves you WITHIN the current view, so it never claims the page.
      expect(leaf.getAttribute('aria-current')).toBeNull()
      // An end node declares no expanded state at all (the APG rule).
      expect(leaf.hasAttribute('aria-expanded')).toBe(false)
    }
  })

  it('declares tree position explicitly — level, set size and position in set', async () => {
    await openDocument()
    const root = treeRows()[0]
    expect(root?.getAttribute('aria-level')).toBe('1')
    expect(root?.getAttribute('aria-setsize')).toBe('1')
    expect(root?.getAttribute('aria-posinset')).toBe('1')
    for (const row of treeRows()) {
      expect(row.getAttribute('aria-level')).not.toBeNull()
      expect(row.getAttribute('aria-setsize')).not.toBeNull()
      expect(row.getAttribute('aria-posinset')).not.toBeNull()
    }
  })

  it('is one tab stop with roving focus (the APG tree keyboard model)', async () => {
    await openDocument()
    const stops = treeRows().filter((el) => el.getAttribute('tabindex') === '0')
    expect(stops).toHaveLength(1)
    expect(stops[0]).toBe(treeRows()[0])
  })

  it('a "Long video" project seeds a Script and lands you in it writing', async () => {
    mount()
    await act(async () => { await studio().createProjectOfType('project.long-video') })

    // You are inside the new project, in its Script, in the existing editor.
    expect(studio().view).toBe('editor')
    expect(host?.querySelector('.ed-root')).not.toBeNull()
    expect(host?.querySelector('.ed-project-name')?.textContent).toBe('Long video')
    expect(treeRow('Script').getAttribute('aria-current')).toBe('page')
    // Seeded from the format's own structure template (Hook · Context · Payoff · CTA).
    const titles = studio().activeDocument?.sections.map((s) => s.title) ?? []
    expect(titles).toEqual(['Hook', 'Context', 'Payoff beat', 'CTA'])
    // Its declared root nodes are all reachable.
    for (const label of ['Brief', 'Documents', 'Materials', 'Packaging', 'Deliverables']) {
      expect(treeRow(label)).not.toBeNull()
    }
  })

  it('a plain project shows only the nodes it really has (lossless migration)', async () => {
    await openDocument()
    // An untyped project — every project written before types existed — resolves to
    // the plain type, so it grows no Brief/Packaging/Deliverables node with nothing
    // behind it. Nothing on disk was rewritten to make that true.
    const labels = treeRows().map((el) => el.querySelector('.pt-label')?.textContent)
    expect(labels).toContain('Documents')
    expect(labels).toContain('Materials')
    expect(labels).not.toContain('Packaging')
    expect(labels).not.toContain('Brief')
  })

  it('keeps the height chain one hop — no second scrollbar', async () => {
    await openDocument()
    // The editor is the shell view's DIRECT child again, so `.app-shell__view >
    // .ed-root { block-size: 100% }` still matches and nothing falls back to 100dvh.
    expect(host?.querySelector('.app-shell__view > .ed-root')).not.toBeNull()
  })
})
