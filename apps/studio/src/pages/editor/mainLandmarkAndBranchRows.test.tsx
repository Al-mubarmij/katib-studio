/**
 * TWO RULES ABOUT THE MIDDLE AND THE TREE (F6; C-050, C-031c).
 *
 * **1. Whatever is SHOWING in the middle is the `main` landmark, and it says which one
 * it is.** The manuscript has always been the page's one `<main>`, and it stays mounted
 * behind a project view rather than being torn down (ADR 0003 — switching is navigation,
 * never a mode), so with Packaging or the Brief on screen the real `<main>` sat inside a
 * `hidden` wrapper and every project view was a plain `<div>`: the page had NO exposed
 * main landmark at all, and anything reading `<main>` read the hidden script instead of
 * what the writer was looking at. The rule is fixed at the one seam that owns the swap
 * (`EditorPage`), so a seventh view cannot be added without it.
 *
 * **2. A click on a branch row is never swallowed.** A `{ kind: 'branch' }` row's only
 * act is to expand, so a branch that cannot expand is a control that does nothing — and
 * "Shorts to cut" in a project with no short marked was exactly that. The rule is not
 * about that row: it is that a row whose only action is to expand must always have
 * something to expand to, which is checked here against the REAL model rather than
 * against the two or three rows that happen to be empty today.
 *
 * The harness is `OneJobManyDocuments.integration.test.tsx`'s — a real project of a real
 * TYPE over a real `StudioProvider`, so the tree and the project views are the ones a
 * writer actually meets, not fixtures.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LONG_VIDEO_PROJECT_TYPE } from '@katib/packs'
import {
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { computeAccessibleName } from '@/shared/accessibleName'
import { lazyViewReady } from '@/testLazyReady'
import { EditorPage } from './EditorPage'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { buildProjectTree, type ProjectTreeInput, type TreeRow } from './projectTreeModel'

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

async function openProject(): Promise<void> {
  function Probe() {
    latest = useStudio()
    return null
  }
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
  act(() => {
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: new MemoryProjects() })}>
        <Probe />
        <EditorPage />
      </StudioProvider>,
    )
  })
  await act(async () => {
    await Promise.resolve()
  })
  await act(async () => {
    await studio().createProjectOfType('project.long-video')
  })
}

function rows(): HTMLElement[] {
  return [...(host?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])]
}

function treeRow(label: string): HTMLElement {
  const row = rows().find((el) => el.querySelector('.pt-label')?.textContent === label)
  if (!row) throw new Error(`tree row "${label}" not found`)
  return row
}

/**
 * Every main landmark the accessibility tree would actually EXPOSE.
 *
 * A `hidden` ancestor takes its whole subtree out of that tree, which is the mechanism
 * this page relies on — and it is also the only one jsdom can answer, since jsdom has no
 * layout engine and every box it reports is 0×0 whether the CSS is right or wrong
 * (HANDOFF working constraint 7). So the question asked here is the structural one:
 * is this element inside a `[hidden]` subtree or not.
 */
function exposedMainLandmarks(): HTMLElement[] {
  return [...(host?.querySelectorAll<HTMLElement>('main, [role="main"]') ?? [])].filter(
    (element) => element.closest('[hidden]') === null,
  )
}

describe('the visible surface owns the `main` landmark, and names itself (C-050)', () => {
  it('is the manuscript, named, while the manuscript is what is showing', async () => {
    await openProject()
    const exposed = exposedMainLandmarks()
    expect(exposed).toHaveLength(1)
    expect(computeAccessibleName(exposed[0]!)).toBe('Manuscript')
    expect(exposed[0]!.classList.contains('ed-manuscript')).toBe(true)
  })

  it('becomes the project view, named for that view, the moment one fills the middle', async () => {
    await openProject()
    act(() => treeRow('Packaging').click())
    // Packaging is fetched on demand now (ADR 0188) — wait for it to really mount.
    await lazyViewReady(() => host, '.pk-view')

    const exposed = exposedMainLandmarks()
    expect(exposed).toHaveLength(1)
    expect(computeAccessibleName(exposed[0]!)).toBe('Packaging')
    // The one it is NOT: the manuscript is still mounted (the caret, the lens and the
    // undo history survive the trip) and still a `<main>` element — but it is inside the
    // hidden wrapper, so it is out of the accessibility tree rather than a second
    // landmark competing with this one.
    expect(host!.querySelector('main.ed-manuscript')!.closest('[hidden]')).not.toBeNull()
    expect(exposed[0]!.querySelector('.pk-view')).not.toBeNull()
  })

  it('names each view for itself, and hands the landmark straight back to the manuscript', async () => {
    await openProject()
    for (const [row, name] of [
      ['Brief', 'Brief'],
      ['Packaging', 'Packaging'],
      ['Deliverables', 'Deliverables'],
    ] as const) {
      act(() => treeRow(row).click())
      const exposed = exposedMainLandmarks()
      expect(exposed, `${row} exposes exactly one main landmark`).toHaveLength(1)
      expect(computeAccessibleName(exposed[0]!)).toBe(name)
    }

    // Back to the writing: the manuscript is the landmark again, and there is still
    // exactly one.
    act(() => treeRow('Script').click())
    const back = exposedMainLandmarks()
    expect(back).toHaveLength(1)
    expect(computeAccessibleName(back[0]!)).toBe('Manuscript')
  })

  it('names a deliverable CHILD page with its own name, not only its parent’s (P10, ADR 0096)', async () => {
    // Before this fix, a deliverable child's own page (its own `<h2>`, e.g. "Shot
    // list") exposed only "Deliverables" to the landmark — correct for the overview,
    // a step behind once a child is open, since the child has no `ProjectViewId` of
    // its own for `projectViewTitle` to look up.
    await openProject()
    // The group starts closed (the tablet navigation design, §4); its chevron opens it.
    act(() => treeRow('Deliverables').querySelector<HTMLElement>('.pt-twisty-hit')?.click())
    act(() => treeRow('Shot list').click())
    const exposed = exposedMainLandmarks()
    expect(exposed).toHaveLength(1)
    expect(computeAccessibleName(exposed[0]!)).toBe('Deliverables > Shot list')

    // Back to the overview: the landmark drops the child's name again.
    act(() => treeRow('Deliverables').click())
    const overview = exposedMainLandmarks()
    expect(overview).toHaveLength(1)
    expect(computeAccessibleName(overview[0]!)).toBe('Deliverables')
  })
})

describe('no branch row swallows a click (C-031c)', () => {
  /**
   * The rule, at the model, over every branch the model can build — not over the two or
   * three rows that happen to be empty in today's packs. `expandable: reelSections.length
   * > 0` was how the defect was spelled, and the same spelling sat on Sections and
   * Comments waiting for the same day.
   */
  function inputWith(overrides: Partial<ProjectTreeInput>): ProjectTreeInput {
    return {
      projectType: LONG_VIDEO_PROJECT_TYPE,
      documents: [],
      activeDocumentId: null,
      sections: [],
      roleLabels: {},
      cuts: [],
      versionCount: 0,
      materials: [],
      activeMaterialId: null,
      materialUsage: { materials: [], used: 0, unused: 0 },
      expanded: new Set<string>(),
      activeView: null,
      visibleSectionId: null,
      deliverableNodes: [{ id: 'deliverable.shot-list', label: 'Shot list' }],
      activeDeliverableId: null,
      showsPackaging: true,
      showsReels: true,
      activeDocumentNodeId: null,
      ...overrides,
    }
  }

  /** Build the tree with EVERYTHING open, so no branch can hide behind a collapsed one. */
  function allRowsExpanded(overrides: Partial<ProjectTreeInput> = {}): TreeRow[] {
    let out: TreeRow[] = []
    const open = new Set<string>()
    for (let pass = 0; pass < 12; pass += 1) {
      out = buildProjectTree(inputWith({ ...overrides, expanded: open }))
      const before = open.size
      for (const row of out) if (row.expandable) open.add(row.id)
      if (open.size === before) break
    }
    return out
  }

  it('gives every branch row something to expand to, with nothing yet written', () => {
    // A project with a document open but nothing in it — the state a writer is in for
    // the first ten minutes of every job, and the one the document's own group branches
    // ("Sections", "Shorts to cut") were silent in.
    for (const rowsOut of [
      allRowsExpanded(),
      allRowsExpanded({
        documents: [{ id: 'doc-1', title: 'Script', formatLabel: 'Video script' }],
        activeDocumentId: 'doc-1',
      }),
    ]) {
      const branches = rowsOut.filter((row) => row.action.kind === 'branch')
      expect(branches.length).toBeGreaterThan(0)
      for (const row of branches) {
        expect(row.expandable, `"${row.label}" is a branch, so it must expand`).toBe(true)
      }
    }
  })

  it('opens an empty branch onto ONE line saying what would be here and how to put it there', () => {
    const rowsOut = allRowsExpanded({
      documents: [{ id: 'doc-1', title: 'Script', formatLabel: 'Video script' }],
      activeDocumentId: 'doc-1',
    })
    const empties = rowsOut.filter((row) => row.action.kind === 'empty')
    // Documents has one; the open document's Sections and "Shorts to cut" have none of
    // their own in this fixture, so each opens onto its own sentence, and so does
    // Materials, whose way in is the "+" on its own row (ADR 0244 §3).
    expect(empties.map((row) => row.label)).toEqual([
      'No sections yet — “Add section” at the end of the page starts one.',
      'Nothing marked as a Short yet — mark a moment from the Inspector.',
      'No materials yet',
    ])
    // Each sits UNDER the branch it belongs to, one level deeper — a child, not a peer.
    for (const empty of empties) {
      const parentId = empty.id.replace(/\/--empty$/, '')
      const parent = rowsOut.find((row) => row.id === parentId)
      expect(parent, `${empty.id} has a parent row`).toBeDefined()
      expect(empty.depth).toBe(parent!.depth + 1)
    }
  })

  it('every disclosure in the rendered tree really discloses, and no row click is a no-op', async () => {
    await openProject()
    const seen = new Set<string>()
    // Expanding reveals more rows, so this walks until it runs out rather than over a
    // snapshot taken once. The bound is a guard against a toggle that never settles.
    for (let guard = 0; guard < 60; guard += 1) {
      const next = rows().find(
        (element) => element.hasAttribute('aria-expanded') && !seen.has(labelOf(element)),
      )
      if (!next) break
      const key = labelOf(next)
      seen.add(key)

      // 1. The twisty is the disclosure, on every expandable row — a document row's own
      //    click opens the document instead, which is why the twisty is a separate hit
      //    target in the first place.
      const twisty = next.querySelector<HTMLElement>('.pt-twisty-hit')!
      const before = next.getAttribute('aria-expanded')
      act(() => twisty.click())
      expect(
        next.getAttribute('aria-expanded'),
        `the twisty on "${key}" changed nothing — a disclosure that does not disclose`,
      ).not.toBe(before)
      // Put it back, which is also the other half of the promise: a disclosure closes as
      // well as it opens, and the walk needs the subtree back to reach the rows inside it.
      act(() => twisty.click())
      expect(next.getAttribute('aria-expanded')).toBe(before)

      // 2. The ROW's own click has to do SOMETHING. This is the shape C-031c was: a real
      //    row, a real click, and nothing observable at either end of it.
      const state = () => ({
        expanded: next.getAttribute('aria-expanded'),
        selected: next.getAttribute('aria-selected'),
        current: next.getAttribute('aria-current'),
        middle: host!.querySelector('.ed-centre')!.hasAttribute('hidden'),
      })
      const was = JSON.stringify(state())
      act(() => next.click())
      expect(JSON.stringify(state()), `clicking the row "${key}" did nothing at all`).not.toBe(was)
      // Leave the tree as it was found, so the next row in the walk is reached from the
      // same starting arrangement rather than from whatever this click left behind.
      if (state().expanded !== before) act(() => next.click())
    }
    // Documents, the open document, its Sections, "Shorts to cut" and Deliverables —
    // every disclosure a writer meets in a fresh project of this type.
    expect(seen.size).toBeGreaterThan(3)
  })

  it('renders the empty-state line as a row that is honestly not a destination', async () => {
    await openProject()
    // Materials: the one branch a fresh project shows with nothing in it. ("Shorts to cut"
    // opens the Shorts list since ADR 0247; it is a destination, not a branch.)
    const materials = treeRow('Materials')
    if (materials.getAttribute('aria-expanded') !== 'true') act(() => materials.click())
    const line = rows().find((element) => element.classList.contains('is-empty'))
    expect(line, 'expanding "Materials" with nothing added shows its one line').toBeDefined()
    expect(line!.getAttribute('aria-disabled')).toBe('true')
    expect(computeAccessibleName(line!)).toBe('No materials yet')
    // Clicking it changes nothing, and that is honest rather than silent: the row says
    // it is disabled, and its own words are the reason (ADR 0047 §2).
    const middleBefore = host!.querySelector('.ed-centre')!.hasAttribute('hidden')
    act(() => line!.click())
    expect(line!.getAttribute('aria-selected')).toBe('false')
    expect(host!.querySelector('.ed-centre')!.hasAttribute('hidden')).toBe(middleBefore)
  })
})

function labelOf(element: HTMLElement): string {
  return element.querySelector('.pt-label')?.textContent ?? ''
}
