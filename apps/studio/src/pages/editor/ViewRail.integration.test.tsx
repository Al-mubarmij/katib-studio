/**
 * THE STATUS BAR IS THE VIEW RAIL (ADR 0137) — go there from anywhere.
 *
 * Two behaviours under test, both extensions of a pattern the studio already shipped
 * (`toggleBesidePane` clears the project view on its way — the code's own "MATERIALS
 * DOES NOT GREY" comment), grounded in the view-switchers corpus's third addendum
 * (a real view rail's buttons never grey by the current view — Resolve's page bar,
 * Premiere's header tabs):
 *
 *  1. A lens press while a project view fills the centre GOES to the script and
 *     applies the lens — one press, not "go back first, then press again". Applied,
 *     not toggled: a lens left switched on behind a Brief must come back SHOWING, not
 *     flip silently off.
 *  2. Brief / Packaging / Deliverables are buttons on the bar — pressed when their
 *     view is the one showing, a second press goes home to the script (the tree's own
 *     active-document answer), never greyed by whichever view is up.
 *
 * Borrows `ReadAndRecord.integration.test.tsx`'s harness — the real `EditorPage` over
 * a real `StudioProvider`, then only the DOM and the published command bridge —
 * because acts, not pixels, is how this studio's integration tests prove a claim
 * (jsdom has no layout; where a view LANDS on a real screen is the e2e suite's job).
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
/** The editor's command bridge — how the View menu and the palette run these. */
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

/** A status-bar toggle by its accessible name — the cluster is icon-only (C-055). */
function railButton(label: string): HTMLButtonElement {
  const found = all<HTMLButtonElement>('.ed-statusbar-toggle--icon').find(
    (el) => el.getAttribute('aria-label') === label,
  )
  if (!found) throw new Error(`No "${label}" button in the status bar`)
  return found
}

/** Is the WRITING what the centre shows? `.ed-centre` carries `hidden` under a view. */
function manuscriptShowing(): boolean {
  const centre = host?.querySelector<HTMLElement>('.ed-centre')
  if (!centre) throw new Error('No centre column mounted')
  return !centre.hidden
}

describe('the project-view buttons (ADR 0137): Brief, Packaging, Deliverables', () => {
  it('press to go there, pressed while there, second press goes home', async () => {
    await openScript()
    expect(manuscriptShowing()).toBe(true)
    expect(railButton('Packaging').getAttribute('aria-pressed')).toBe('false')

    act(() => railButton('Packaging').click())
    expect(manuscriptShowing()).toBe(false)
    expect(railButton('Packaging').getAttribute('aria-pressed')).toBe('true')
    expect(editor().projectViewOnScreen).toBe('packaging')

    // Home is the script — the tree's own active-document answer, said by the
    // pressed state the whole time.
    act(() => railButton('Packaging').click())
    expect(manuscriptShowing()).toBe(true)
    expect(railButton('Packaging').getAttribute('aria-pressed')).toBe('false')
    expect(editor().projectViewOnScreen).toBeNull()
  })

  it('switches view-to-view directly — never greyed by the view currently showing', async () => {
    await openScript()
    act(() => railButton('Brief').click())
    expect(editor().projectViewOnScreen).toBe('brief')
    // From Brief, Deliverables is one press away — no control in the rail carries
    // aria-disabled while a sibling view is up (the retired F5 grey).
    for (const label of ['Brief', 'Packaging', 'Deliverables', 'Focus', 'Outline', 'Shorts', 'Teleprompter', 'Preview']) {
      expect(railButton(label).hasAttribute('aria-disabled'), `${label} must not grey`).toBe(false)
    }
    act(() => railButton('Deliverables').click())
    expect(editor().projectViewOnScreen).toBe('deliverables')
    expect(railButton('Deliverables').getAttribute('aria-pressed')).toBe('true')
    expect(railButton('Brief').getAttribute('aria-pressed')).toBe('false')
  })

  it('the registry seam drives the same state the buttons drive — one fact, one home', async () => {
    await openScript()
    // The way `view.brief` runs it (menu row, palette).
    act(() => editor().showProjectView?.('brief'))
    expect(manuscriptShowing()).toBe(false)
    expect(railButton('Brief').getAttribute('aria-pressed')).toBe('true')
    // And back out through the button — identical state, opposite surface.
    act(() => railButton('Brief').click())
    expect(editor().projectViewOnScreen).toBeNull()
    expect(manuscriptShowing()).toBe(true)
  })
})

describe('the lens buttons go there from anywhere (ADR 0137)', () => {
  it('one press from a project view returns to the script WITH the lens applied', async () => {
    await openScript()
    act(() => railButton('Packaging').click())
    expect(manuscriptShowing()).toBe(false)

    act(() => railButton('Teleprompter').click())
    // Both halves of the two-step, in one press — the `toggleBesidePane` shape,
    // extended to the lenses. (That the lens then really DRAWS the script is
    // `ReadAndRecord.integration.test.tsx`'s own standing claim, over typed content;
    // the invariant owned here is the navigate+apply pair.)
    expect(editor().projectViewOnScreen).toBeNull()
    expect(manuscriptShowing()).toBe(true)
    expect(editor().prompterLens).toBe(true)
    expect(railButton('Teleprompter').getAttribute('aria-pressed')).toBe('true')
  })

  it('a lens left on behind a view comes back SHOWING — applied, not silently toggled off', async () => {
    await openScript()
    act(() => railButton('Outline').click())
    expect(editor().outlineLens).toBe(true)
    // Leave for Packaging: the lens state survives behind the view (a view swap is
    // navigation, not a mode change — ADR 0003), but the button honestly un-presses,
    // because the lens is not what the writer is looking at.
    act(() => railButton('Packaging').click())
    expect(editor().outlineLens).toBe(true)
    expect(railButton('Outline').getAttribute('aria-pressed')).toBe('false')
    // The press means "show me the script through this lens" — NOT a blind toggle
    // that would flip the hidden state off and land on the plain manuscript.
    act(() => railButton('Outline').click())
    expect(editor().projectViewOnScreen).toBeNull()
    expect(editor().outlineLens).toBe(true)
    expect(railButton('Outline').getAttribute('aria-pressed')).toBe('true')
  })

  it('Focus takes the same go-there step, though it is not in the exclusive family', async () => {
    await openScript()
    act(() => railButton('Brief').click())
    act(() => railButton('Focus').click())
    expect(editor().projectViewOnScreen).toBeNull()
    expect(editor().focusLens).toBe(true)
    // And on the manuscript it is still the plain toggle it always was.
    act(() => railButton('Focus').click())
    expect(editor().focusLens).toBe(false)
  })

  it('the menu route lands identically — the bridge toggle IS the go-there seam', async () => {
    await openScript()
    act(() => railButton('Deliverables').click())
    expect(manuscriptShowing()).toBe(false)
    // The way `View ▸ Outline` and the palette run it.
    act(() => editor().toggleOutlineLens())
    expect(manuscriptShowing()).toBe(true)
    expect(editor().outlineLens).toBe(true)
  })

  it('on the manuscript the lenses stay the plain toggles they always were', async () => {
    await openScript()
    act(() => railButton('Outline').click())
    expect(editor().outlineLens).toBe(true)
    act(() => railButton('Outline').click())
    expect(editor().outlineLens).toBe(false)
  })
})

describe('the cluster overflows into the kebab instead of clipping (ADR 0137 addendum)', () => {
  const CLUSTER_ORDER = [
    'Focus',
    // The Outline (ADR 0250) takes Skim's place, and Coverage's goes with it.
    'Outline',
    'Shorts',
    'Teleprompter',
    'Preview',
    // The seventh lens (ADR 0232) — last of the lens run, ahead of the views' separator.
    'Side by side',
    'Brief',
    'Packaging',
    'Deliverables',
    'Materials',
    'Shelf',
    'Properties',
  ]

  it('an overflowing bar tucks every cluster toggle into "More actions" — labels, checked states and a working run intact', async () => {
    // A DRIVING observer stub in place of the suite's no-op one, tracking which
    // element each instance observes so only the status bar's own observer fires —
    // `autoGrow`'s shared observer reads its entries argument and must not be poked.
    const fires: { cb: () => void; targets: Element[] }[] = []
    vi.stubGlobal(
      'ResizeObserver',
      class {
        targets: Element[] = []
        constructor(cb: () => void) {
          fires.push({ cb, targets: this.targets })
        }
        observe(el: Element) {
          this.targets.push(el)
        }
        unobserve() {}
        disconnect() {}
      },
    )
    await openScript()
    const bar = host!.querySelector<HTMLElement>('.ed-statusbar')!
    // The seam the shared collapse measures through (jsdom has no layout): a bar that
    // never fits, so the loop converges at the jsdom-stable endpoint — everything
    // tucked away. Partial tucks are geometry, the e2e suite's claim (statusBar.spec.ts).
    Object.defineProperty(bar, 'scrollWidth', { configurable: true, get: () => 2000 })
    Object.defineProperty(bar, 'clientWidth', { configurable: true, get: () => 100 })
    act(() => fires.filter((f) => f.targets.includes(bar)).forEach((f) => f.cb()))

    // The cluster's own span holds ONLY the kebab now; Navigator, outside the
    // cluster at the bar's leading corner, never collapses (ADR 0137).
    const clusterButtons = all<HTMLButtonElement>('.ed-statusbar-toggles button')
    expect(clusterButtons).toHaveLength(1)
    const more = clusterButtons[0]!
    expect(more.getAttribute('aria-label')).toBe('More actions')
    expect(more.getAttribute('aria-haspopup')).toBe('menu')
    expect(railButton('Navigator')).toBeTruthy()

    act(() => more.click())
    const menu = host!.querySelector<HTMLElement>('[role="menu"][aria-label="More actions"]')!
    expect(menu).toBeTruthy()
    // Every collapsed toggle is a CHECKABLE row in its on-bar order, ticked while its
    // surface shows (Properties' dock is open on a fresh project).
    const rows = [...menu.querySelectorAll<HTMLButtonElement>('[role="menuitemcheckbox"]')]
    expect(rows.map((r) => r.querySelector('.ed-menu-label')?.textContent)).toEqual(CLUSTER_ORDER)
    expect(menu.querySelectorAll('[role="separator"]')).toHaveLength(2)
    const rowNamed = (label: string) =>
      rows.find((r) => r.querySelector('.ed-menu-label')?.textContent === label)!
    expect(rowNamed('Properties').getAttribute('aria-checked')).toBe('true')
    expect(rowNamed('Focus').getAttribute('aria-checked')).toBe('false')
    // The never-grey-by-current-view contract holds inside the kebab too: nothing here
    // greys because another view is showing. The one row that does grey is Side by side,
    // and its condition is the PROJECT's own — a video job names no document as the one
    // it hands off (ADR 0231), so it has no alternatives to read against each other. It
    // greys with that reason rather than vanishing from the kebab, which is the same
    // greyed-not-hidden rule the bar itself keeps (ADR 0013, ADR 0232).
    for (const row of rows) {
      if (row === rowNamed('Side by side')) continue
      expect(row.getAttribute('aria-disabled')).toBeNull()
    }
    expect(rowNamed('Side by side').getAttribute('aria-disabled')).toBe('true')

    // A collapsed row still RUNS its own press: Brief goes there, and the menu closes.
    act(() => rowNamed('Brief').click())
    expect(editor().projectViewOnScreen).toBe('brief')
    expect(host!.querySelector('[role="menu"][aria-label="More actions"]')).toBeNull()
  })
})
