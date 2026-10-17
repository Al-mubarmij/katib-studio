/**
 * ONE WAY BACK FROM EVERY SURFACE, AND MARKING THAT STAYS PUT (F6; C-045, C-046).
 *
 * One job, not two. Opening a node view — Brief, Packaging, Deliverables, a
 * source's page, Hand off — swaps the manuscript for that surface, and the only
 * back-shaped control in the studio was the project bar's fixed "← Library", which leaves
 * the whole project. While the Navigator is up the tree is the way back; hide it and the
 * swap becomes a drill-down with no exit (C-045). C-046 only wounds because of that:
 * marking a passage for on-screen text or a quote card NAVIGATED to the deliverable's own
 * view, so a writer marking a line mid-sentence was taken out of the script and left
 * somewhere with no way home.
 *
 * These are behaviour tests through the REAL shell — a real project of a real TYPE over a
 * real `StudioProvider`, with the real menu bar, the real project tree and the real
 * ProseMirror canvas — because both defects are about what happens when a writer presses
 * something, not about what a function returns. `AppShell` rather than `EditorPage` on
 * purpose: the registry row (`View ▸ Back to …`) has to be provably the SAME action as
 * the button, and the only honest way to show that is to press both.
 *
 * The selection is made the way a writer makes one: a real DOM Range over the words in
 * the manuscript, followed by the `selectionchange` the browser fires — which ProseMirror
 * reads back into its own state. That works here (checked with a positive control: the
 * bridge's `canAddComment` only turns true once the engine has really taken it), unlike
 * synthetic key dispatch, which does not reach ProseMirror at all (HANDOFF constraint 7).
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { deliverablesOf } from '@katib/core'
import {
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { lazyViewReady } from '@/testLazyReady'
import { AppShell } from './AppShell'
import { PROJECT_VIEW_IDS } from '@/pages/editor/ProjectNodeView'
import { type ProjectViewId } from '@/pages/editor/projectTreeModel'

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
  vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: () => {} })
  Object.defineProperty(document, 'fonts', { configurable: true, value: { ready: Promise.resolve() } })
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function studio(): StudioValue {
  if (!latest) throw new Error('Studio did not mount')
  return latest
}

/** A real YouTube-video project, made through the real create route (ADR 0049). */
async function openProject(): Promise<void> {
  function Probe() {
    latest = useStudio()
    return null
  }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => {
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: new MemoryProjects() })}>
        <Probe />
        <AppShell />
      </StudioProvider>,
    )
  })
  await act(async () => {
    await Promise.resolve()
  })
  await act(async () => {
    await studio().createProjectOfType('project.long-video')
  })
  // One more flush: creating a project kicks off a library and a project refresh whose
  // promises settle a turn later, and a state update landing outside `act` is a warning
  // in every test in this file rather than a failure in one — the kind of noise that
  // trains a reader to ignore the console.
  await act(async () => {
    await Promise.resolve()
  })
  // The editor page is a lazy chunk (ADR 0130) — wait for it to really mount.
  await lazyViewReady(() => host)
}

function click(element: HTMLElement): void {
  act(() => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
}

function treeRow(label: string): HTMLElement {
  const rows = [...(host?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])]
  const row = rows.find((el) => el.querySelector('.pt-label')?.textContent === label)
  if (!row) {
    throw new Error(
      `tree row "${label}" not found — have: ${rows
        .map((el) => el.querySelector('.pt-label')?.textContent)
        .join(', ')}`,
    )
  }
  return row
}

/** The project bar's leading control — the one way back (F6, C-045). */
function backButton(): HTMLButtonElement {
  const button = host?.querySelector<HTMLButtonElement>('.ed-back')
  if (!button) throw new Error('the project bar has no back control')
  return button
}

const backLabel = (): string => backButton().querySelector('.ed-back__label')?.textContent ?? ''
const backName = (): string => backButton().getAttribute('aria-label') ?? ''

/** Is the writing what the middle is showing? `.ed-centre`'s own `hidden` IS that fact. */
const manuscriptShowing = (): boolean =>
  host!.querySelector('.ed-centre')!.hasAttribute('hidden') === false

/** Open one top-level menu and return its rows, by the real click a writer makes. */
function openMenu(title: string): HTMLElement[] {
  const trigger = [...(host?.querySelectorAll<HTMLButtonElement>('.ed-menu-top') ?? [])].find(
    (button) => button.textContent?.trim() === title,
  )
  if (!trigger) throw new Error(`no "${title}" menu in the bar`)
  click(trigger)
  return [...document.querySelectorAll<HTMLElement>('.ed-menu-drop .ed-menu-item')]
}

function menuRow(menu: string, startsWith: string): HTMLElement {
  const rows = openMenu(menu)
  const row = rows.find((el) => el.querySelector('.ed-menu-label')?.textContent?.startsWith(startsWith))
  if (!row) {
    throw new Error(
      `no "${startsWith}…" row in ${menu} — have: ${rows
        .map((el) => el.querySelector('.ed-menu-label')?.textContent)
        .join(' · ')}`,
    )
  }
  return row
}

/**
 * ONE OPENER PER VIEW, and the walk below asserts there is one for every id the model
 * declares — so adding a seventh `ProjectViewId` fails this file until somebody has said
 * how a writer reaches it and proved they can get back out.
 */
const OPEN_VIEW: Record<ProjectViewId, { open: () => void | Promise<void>; backTo?: string }> = {
  brief: { open: () => click(treeRow('Brief')) },
  terms: { open: () => click(treeRow('Names and terms')) },
  keywords: { open: () => click(treeRow('Keywords')) },
  packaging: { open: () => click(treeRow('Packaging')) },
  deliverables: { open: () => click(treeRow('Deliverables')) },
  // A source has to exist before its page can be a place. The tree's own "+" makes one,
  // which opens in the pane beside the writing (ADR 0244 §2), and the pane's "Open in
  // full" takes it to its own page.
  material: {
    open: async () => {
      click(host!.querySelector<HTMLElement>('.pt-add-btn')!)
      click([...host!.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((row) => row.textContent === 'Paste text')!)
      await lazyViewReady(() => host, '.mr-pane')
      click(host!.querySelector<HTMLElement>('.mr-pane__open')!)
      await lazyViewReady(() => host, '.mr-view')
    },
  },
  // Hand off has no tree row on purpose (ADR 0027): it is an action in the File menu,
  // and what it opens is an ordinary project view.
  publish: { open: () => click(menuRow('File', 'Hand off')) },
  // The one view that belongs to a different KIND of project (ADR 0205): only a type
  // that declares a sequence profile has the node, and the video type declares none. So
  // this opener makes a campaign and walks it there, and the way back leads to the
  // document that project opens on. `PROJECT_VIEW_IDS` puts it last for that reason.
  sequence: {
    open: async () => {
      await act(async () => {
        await studio().createProjectOfType('project.campaign')
      })
      await act(async () => {
        await Promise.resolve()
      })
      click(treeRow('Sequence'))
    },
    backTo: 'Message',
  },
}

describe('a way back from every swapped surface (C-045)', () => {
  it('goes to the Library from the writing, and says the whole sentence', async () => {
    await openProject()
    expect(manuscriptShowing()).toBe(true)
    expect(backLabel()).toBe('Library')
    // The visible word is a substring of the accessible name (WCAG 2.5.3), and the arrow
    // is out of the name entirely rather than being read as "leftwards arrow".
    expect(backName()).toBe('Back to the Library')
    expect(backButton().querySelector('[aria-hidden="true"]')?.textContent).toBe('←')

    click(backButton())
    expect(studio().view).toBe('library')
    // Leaving a project reloads the library behind it; let that settle inside `act`.
    await act(async () => {
      await Promise.resolve()
    })
  })

  it('names the open document and returns to it from EVERY view the model declares', async () => {
    await openProject()
    // The list is the model's own, not a list written here: a seventh view joins it by
    // existing (see `PROJECT_VIEW_IDS`).
    expect(PROJECT_VIEW_IDS.length).toBeGreaterThan(0)
    for (const view of PROJECT_VIEW_IDS) {
      const entry = OPEN_VIEW[view]
      expect(entry, `no way to open the "${view}" view — every view needs one`).toBeDefined()
      // Not wrapped in a further `act` — each opener's own clicks are, and a nested
      // `act` defers the flush to the OUTER one, so the DOM a two-step opener reads
      // (open the File menu, then press its row) would still be the pre-click one.
      await entry.open()

      const backTo = entry.backTo ?? 'Script'
      expect(manuscriptShowing(), `"${view}" really replaced the manuscript`).toBe(false)
      expect(backLabel(), `"${view}" offers the way back to the open document`).toBe(backTo)
      expect(backName()).toBe(`Back to “${backTo}”`)

      click(backButton())
      expect(manuscriptShowing(), `the way back out of "${view}" really works`).toBe(true)
      expect(backLabel()).toBe('Library')
    }
  })

  it('still offers it once the panels are hidden — the state the defect is about', async () => {
    await openProject()
    click(treeRow('Packaging'))
    expect(manuscriptShowing()).toBe(false)

    // `View ▸ Hide panels`, through the real menu. This is the exact move that turns a
    // rail swap into a drill-down: the tree that WAS the way back is gone.
    click(menuRow('View', 'Hide panels'))
    expect(host!.querySelector('[role="tree"]')).toBeNull()

    // …and the way back is not, because it never lived in the tree.
    expect(backLabel()).toBe('Script')
    click(backButton())
    expect(manuscriptShowing()).toBe(true)
  })

  it('goes up ONE level from a deliverable’s own page: its overview, then the script', async () => {
    await openProject()
    click(treeRow('Deliverables'))
    // The group starts closed (the tablet navigation design, §4); its chevron opens it.
    click(treeRow('Deliverables').querySelector<HTMLElement>('.pt-twisty-hit')!)
    click(treeRow('Shot list'))
    // Deliverables is fetched on demand now (ADR 0188) — wait for it to really mount.
    await lazyViewReady(() => host, '.dl-view')
    expect(host!.querySelector('.dl-overview')).toBeNull()

    expect(backLabel()).toBe('Deliverables')
    expect(backName()).toBe('Back to Deliverables')
    click(backButton())

    // The overview, not the script: the tree's own hierarchy, one step at a time.
    expect(host!.querySelector('.dl-overview')).not.toBeNull()
    expect(manuscriptShowing()).toBe(false)
    expect(backLabel()).toBe('Script')
    click(backButton())
    expect(manuscriptShowing()).toBe(true)
  })

  it('is the SAME action in the View menu, saying the same sentence (ADR 0013)', async () => {
    await openProject()
    click(treeRow('Brief'))
    const row = menuRow('View', 'Back to')
    // One sentence, two surfaces — the row's label IS the button's accessible name.
    expect(row.querySelector('.ed-menu-label')?.textContent).toBe(backName())

    click(row)
    expect(manuscriptShowing()).toBe(true)
    // And from the writing it says the next level up, so the row can never state a
    // destination it would not actually go to.
    expect(menuRow('View', 'Back to').querySelector('.ed-menu-label')?.textContent).toBe(
      'Back to the Library',
    )
  })
})

/* ---- C-046: the mark lands, the writer stays put ---------------------------- */

/**
 * Select real words in the manuscript the way a writer does — a DOM Range plus the
 * `selectionchange` the browser fires — and let ProseMirror read it back.
 */
function selectInTheScript(text: string, from: number, to: number): void {
  const paragraph = [...host!.querySelectorAll<HTMLElement>('.pc-para')].find((p) =>
    p.textContent?.includes(text),
  )
  if (!paragraph?.firstChild) throw new Error(`no manuscript paragraph holding "${text}"`)
  host!.querySelector<HTMLElement>('.ProseMirror')!.focus()
  const range = document.createRange()
  range.setStart(paragraph.firstChild, from)
  range.setEnd(paragraph.firstChild, to)
  const selection = document.getSelection()!
  selection.removeAllRanges()
  selection.addRange(range)
  act(() => {
    document.dispatchEvent(new Event('selectionchange'))
  })
}

const BODY = 'The reactor was already unstable that night.'

async function writeAndSelect(): Promise<void> {
  await openProject()
  const sectionId = studio().activeDocument!.sections[0]!.id
  act(() => studio().editSection(sectionId, { body: BODY }))
  await act(async () => {
    await Promise.resolve()
  })
  selectInTheScript('reactor', 4, 11)
}

/**
 * The Insert menu's own row — one of the two standing routes now that the floating
 * selection bar is gone (ADR 0055); the right-click menu's fenced group is the other.
 * This suite presses the menu because it is already driving the real menu bar for C-045
 * above, through the same `menuRow` helper.
 */
function insertMenuRow(label: string): HTMLElement {
  return menuRow('Insert', label)
}

const notes = () => deliverablesOf(studio().activeDocument!).screenNotes ?? []

describe('marking a passage leaves the writer in the script (C-046)', () => {
  it('is a real selection first — the positive control this whole section rests on', async () => {
    await writeAndSelect()
    // If this were false the marks below would be refusals, and every "did not navigate"
    // assertion would pass for the wrong reason.
    expect(insertMenuRow('Add on-screen text').getAttribute('aria-disabled')).toBeNull()
  })

  for (const [insertLabel, kind, where] of [
    ['Add on-screen text', 'lower-third', 'On-screen text'],
    ['Add quote card', 'quote-card', 'Quote cards'],
  ] as const) {
    it(`lands a ${kind} and does not move the writer`, async () => {
      await writeAndSelect()
      click(insertMenuRow(insertLabel))

      // 1. The mark landed, over exactly the words that were in hand.
      expect(notes()).toHaveLength(1)
      expect(notes()[0]!.kind).toBe(kind)
      expect(notes()[0]!.anchor.quote).toBe('reactor')

      // 2. The writer is still in the script — this is the whole of C-046.
      expect(manuscriptShowing()).toBe(true)
      expect(backLabel()).toBe('Library')

      // 3. The words themselves say so: the manuscript draws the note's own decoration
      //    over the marked range, in place, under the caret.
      expect(host!.querySelector('.pc-screen-note')?.textContent).toBe('reactor')

      // 4. And one notice names where it went and carries the way to it — the shape
      //    `promoteShort` already uses for an act that must not throw you into what it
      //    made, with the record's "View [item]" (`notices-that-pass.md` row 5).
      expect(studio().notice?.text).toBe(`Added under Deliverables > ${where}.`)
      expect(studio().notice?.action?.label).toBe(`View ${where}`)
      // It passes on the common clock: the project tree reaches the same place, so the
      // offer is never the only way there (record step 4, WCAG 2.2.1).
      expect(studio().notice?.sticky).toBeFalsy()
    })
  }

  it('opens the card, revealed and ready, only when the writer asks', async () => {
    await writeAndSelect()
    click(insertMenuRow('Add quote card'))
    expect(manuscriptShowing()).toBe(true)

    click(document.querySelector<HTMLElement>('.toast__action')!)

    // Everything the old automatic navigation did is still here — it is a choice now.
    expect(manuscriptShowing()).toBe(false)
    expect(host!.querySelector(`[data-note-id="${notes()[0]!.id}"]`)).not.toBeNull()
    // Taking the offer ends it: pressing the action closes the toast (record step 5).
    expect(studio().notice).toBeNull()
    // …and, because C-045 is closed, there is a way back out of where it took them.
    expect(backLabel()).toBe('Deliverables')
  })

  it('refuses a mark with no selection in its own words, and still goes nowhere', async () => {
    await openProject()
    // No selection at all: greyed, never hidden (ADR 0047) — the row stays reachable and
    // says why, and a click on it does nothing rather than an error notice pretending to
    // have tried.
    act(() => click(treeRow('Script')))
    const row = insertMenuRow('Add on-screen text')
    expect(row.getAttribute('aria-disabled'), 'no selection means the row stays disabled').toBe(
      'true',
    )
    click(row)
    expect(notes()).toHaveLength(0)
    expect(manuscriptShowing()).toBe(true)
  })
})
