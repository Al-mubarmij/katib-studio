/**
 * THE EXPORT STEP HAS A STANDING HOME, AND ITS ONE ACTION IS REACHABLE (F6; C-044, C-052).
 *
 * Two halves of one complaint. **C-044:** "Hand off" — this studio's export, one folder
 * of the finished work for somebody else (ADR 0027) — could only be reached through the
 * File menu, because it deliberately has no tree row. Step 2 of this phase made that a
 * plain asymmetry rather than a preference: it gave every swapped surface a way OUT, so
 * with `View ▸ Hide panels` the studio had an exit from everything and still no entrance
 * to this. **C-052:** once you were there, the button the page exists for sat 4.28 screens
 * below the fold of its own page at 720p.
 *
 * The first half is behaviour and is tested through the REAL shell — a real project of a
 * real type over a real `StudioProvider`, with the real menu bar and the real project bar
 * — because the point is not that a component renders a button. The point is that the
 * button and the `File ▸ Hand off` row are ONE registry action (ADR 0013), and the only
 * honest way to show that is to press both and watch the same thing happen.
 *
 * The second half is mostly LAYOUT, and jsdom has no layout engine (HANDOFF constraint 7,
 * blindness 6) — no test here can prove where a bar lands on a screen. So it is split into
 * the two things that CAN be proved: the structural fact the stickiness depends on (the
 * bar is a direct, last child of the scrolling surface — nested one section deeper, a
 * sticky element is held inside that section's box and appears only once the writer has
 * already scrolled to the very thing it exists to save them scrolling to), and the
 * stylesheet rule itself, read the way `panelDepth.test.ts` and `menubar.test.ts` read
 * theirs. The pixels were checked in a browser; these keep the rule from being undone.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { tooltipTextOf } from '@/testTooltip'
import {
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { HANDOFF_NO_RECIPE_WHY } from '@/shared/commandFacts'
import { PROJECT_VIEW_IDS } from '@/pages/editor/ProjectNodeView'
import { type ProjectViewId } from '@/pages/editor/projectTreeModel'
import { lazyViewReady } from '@/testLazyReady'
import { AppShell } from './AppShell'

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

async function mount(): Promise<void> {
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
  await settle()
}

async function settle(): Promise<void> {
  await act(async () => {
    await Promise.resolve()
  })
}

/** A real YouTube-video project, made through the real create route (ADR 0049). */
async function openProject(): Promise<void> {
  await mount()
  await act(async () => {
    await studio().createProjectOfType('project.long-video')
  })
  await settle()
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
  if (!row) throw new Error(`tree row "${label}" not found`)
  return row
}

function openMenu(title: string): HTMLElement[] {
  const trigger = [...(host?.querySelectorAll<HTMLButtonElement>('.ed-menu-top') ?? [])].find(
    (button) => button.textContent?.trim() === title,
  )
  if (!trigger) throw new Error(`no "${title}" menu in the bar`)
  click(trigger)
  return [...document.querySelectorAll<HTMLElement>('.ed-menu-drop .ed-menu-item')]
}

function menuRow(menu: string, startsWith: string): HTMLElement {
  const row = openMenu(menu).find((el) =>
    el.querySelector('.ed-menu-label')?.textContent?.startsWith(startsWith),
  )
  if (!row) throw new Error(`no "${startsWith}…" row in ${menu}`)
  return row
}

/** The project bar's trailing control — the way IN to the export step (F6, C-044). */
function handoffButton(): HTMLButtonElement {
  const button = host?.querySelector<HTMLButtonElement>('.ed-topbar .ed-handoff')
  if (!button) throw new Error('the project bar has no Hand off control')
  return button
}

/** Click the way in, then wait: Hand off is fetched on demand now (ADR 0188). */
async function openHandoff(via: () => void): Promise<void> {
  via()
  await lazyViewReady(() => host, '.pb-view')
}

/** Is the Hand off surface itself what the middle is showing? */
const handoffShowing = (): boolean => host?.querySelector('.pb-view') !== null

/** Is the writing what the middle is showing? `.ed-centre`'s own `hidden` IS that fact. */
const manuscriptShowing = (): boolean =>
  host!.querySelector('.ed-centre')!.hasAttribute('hidden') === false

/** Every way to reach a swapped surface, so the walk covers the model's whole list.
 *  Packaging, Deliverables and Hand off are fetched on demand now (ADR 0188), so each
 *  waits for its own surface to really mount before the loop below asserts on it. */
const OPEN_VIEW: Record<ProjectViewId, () => void | Promise<void>> = {
  brief: () => click(treeRow('Brief')),
  terms: () => click(treeRow('Names and terms')),
  keywords: () => click(treeRow('Keywords')),
  packaging: async () => {
    click(treeRow('Packaging'))
    await lazyViewReady(() => host, '.pk-view')
  },
  deliverables: async () => {
    click(treeRow('Deliverables'))
    await lazyViewReady(() => host, '.dl-view')
  },
  // A source is made by the tree's "+", opens in the pane (ADR 0244 §2), and its own page
  // is the pane's "Open in full".
  material: async () => {
    click(host!.querySelector<HTMLElement>('.pt-add-btn')!)
    click([...host!.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((row) => row.textContent === 'Paste text')!)
    await lazyViewReady(() => host, '.mr-pane')
    click(host!.querySelector<HTMLElement>('.mr-pane__open')!)
    await lazyViewReady(() => host, '.mr-view')
  },
  publish: () => openHandoff(() => click(menuRow('File', 'Hand off'))),
  // The one view that belongs to a different KIND of project (ADR 0205): only a type
  // that declares a sequence profile has the node, and the video type declares none.
  // `PROJECT_VIEW_IDS` puts it last, so the walk switches project once, at the end.
  sequence: async () => {
    await act(async () => {
      await studio().createProjectOfType('project.campaign')
    })
    await act(async () => {
      await Promise.resolve()
    })
    click(treeRow('Sequence'))
  },
}

describe('the export step has a standing, named home (C-044)', () => {
  it('names itself in the chrome from the writing, before any menu is opened', async () => {
    await openProject()
    expect(manuscriptShowing()).toBe(true)
    const button = handoffButton()
    // One word, naming the outcome — the shape every surveyed tool's primary action
    // uses (Descript, Docs, Figma, Canva, Premiere), and this studio's own settled
    // name for the act (ADR 0027). The visible text IS the accessible name.
    expect(button.textContent).toBe('Hand off')
    expect(button.getAttribute('aria-disabled')).toBeNull()
    // A place, not a switch: it says nothing about currency until you are there.
    expect(button.getAttribute('aria-current')).toBeNull()
  })

  it('opens the Hand off surface, says you are there, and lets you leave', async () => {
    await openProject()
    await openHandoff(() => click(handoffButton()))
    expect(handoffShowing()).toBe(true)
    expect(manuscriptShowing()).toBe(false)
    // The rail's own answer to "where am I" — the same currency the project tree marks
    // its open row with, rather than a pressed state, because this is a destination.
    expect(handoffButton().getAttribute('aria-current')).toBe('page')

    click(host!.querySelector<HTMLElement>('.ed-back')!)
    expect(manuscriptShowing()).toBe(true)
    expect(handoffButton().getAttribute('aria-current')).toBeNull()
  })

  it('is the SAME action as File ▸ Hand off, not a second implementation (ADR 0013)', async () => {
    await openProject()
    await openHandoff(() => click(menuRow('File', 'Hand off')))
    expect(handoffShowing()).toBe(true)
    // The menu row put the writer exactly where the bar control would have, and the bar
    // control knows it: one object feeds both (`handoff` in EditorPage), so the two can
    // never disagree about where they lead or whether they are available.
    expect(handoffButton().getAttribute('aria-current')).toBe('page')
  })

  it('is still there on EVERY swapped surface the model declares', async () => {
    await openProject()
    expect(PROJECT_VIEW_IDS.length).toBeGreaterThan(0)
    for (const view of PROJECT_VIEW_IDS) {
      // Packaging, Deliverables and Hand off are fetched on demand now (ADR 0188), so
      // this waits for whichever surface `view` opens before the assertion below reads it.
      await OPEN_VIEW[view]()
      expect(handoffButton().textContent, `"${view}" still names the export step`).toBe('Hand off')
      click(host!.querySelector<HTMLElement>('.ed-back')!)
    }
  })

  it('survives View ▸ Hide panels — the state the defect is actually about', async () => {
    await openProject()
    click(treeRow('Packaging'))
    click(menuRow('View', 'Hide panels'))
    // The tree is gone. Before this step that left a studio with a way out of every
    // surface and no way in to this one except a menu.
    expect(host!.querySelector('[role="tree"]')).toBeNull()

    await openHandoff(() => click(handoffButton()))
    expect(handoffShowing()).toBe(true)
    expect(handoffButton().getAttribute('aria-current')).toBe('page')
  })

  it('greys with a true reason when the project type has no hand-off folder (ADR 0047)', async () => {
    await openProject()
    // A project of the type that declares no publish recipe, with a real document in it
    // so the editor is open on it — the one state in which this control can be greyed.
    await act(async () => {
      await studio().createProjectOfType('project.blank')
    })
    await settle()
    const blankId = studio().justCreatedProjectId
    expect(blankId).not.toBeNull()
    await act(async () => {
      await studio().createDocument('format.long-video', blankId!)
    })
    await settle()

    const button = handoffButton()
    // Greyed, never hidden — and by ARIA, so the reason in the tooltip can still be
    // reached (a natively disabled button takes no pointer events at all).
    expect(button.getAttribute('aria-disabled')).toBe('true')
    expect(tooltipTextOf(button)).toBe(HANDOFF_NO_RECIPE_WHY)
    // The sentence names the project TYPE, which is the real condition. It used to say
    // "Write something first — a hand-off needs a script.", which a writer could have
    // obeyed forever without anything changing.
    expect(HANDOFF_NO_RECIPE_WHY).not.toMatch(/write/i)

    // And it refuses: ARIA-greyed still receives the click.
    click(button)
    expect(handoffShowing()).toBe(false)
    expect(manuscriptShowing()).toBe(true)

    // The File menu says the identical sentence, because there is only one of it.
    const row = menuRow('File', 'Hand off')
    expect(row.getAttribute('aria-disabled')).toBe('true')
    expect(tooltipTextOf(row)).toBe(HANDOFF_NO_RECIPE_WHY)
  })

  it('drops the Navigator’s stale selection once Hand off is showing (P10, ADR 0096)', async () => {
    // Hand off deliberately has no tree row of its own (C-044, this file's own header
    // comment) — opened from the bar or the File menu, never from the tree, so nothing
    // ever clears whichever row the writer clicked last.
    await openProject()
    click(treeRow('Packaging'))
    expect(treeRow('Packaging').getAttribute('aria-selected')).toBe('true')

    await openHandoff(() => click(handoffButton()))
    expect(handoffShowing()).toBe(true)
    // Before this fix, "Packaging" kept reading `aria-selected="true"` here — a stale
    // answer to "where is the tree's cursor" for a page the tree no longer names.
    expect(treeRow('Packaging').getAttribute('aria-selected')).toBe('false')

    // And it comes back once the writer returns to a row the tree DOES have.
    click(host!.querySelector<HTMLElement>('.ed-back')!)
    click(treeRow('Deliverables'))
    expect(treeRow('Deliverables').getAttribute('aria-selected')).toBe('true')
  })
})

/* ---- C-052: the one action is reachable without a four-screen scroll -------- */

const PUBLISH_CSS = readFileSync(
  join(__dirname, '../pages/editor/publish/publish.css'),
  'utf8',
)

/** Every declaration a selector carries anywhere in the sheet, joined (panelDepth's helper). */
function block(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const rules = [...css.matchAll(new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`, 'g'))]
  if (rules.length === 0) throw new Error(`no rule for "${selector}"`)
  return rules.map((rule) => rule[1] ?? '').join('\n')
}

describe('the page’s one action is pinned to the foot of it (C-052)', () => {
  it('is the LAST direct child of the scrolling surface, which is what makes it stick', async () => {
    await openProject()
    await openHandoff(() => click(menuRow('File', 'Hand off')))
    const view = host!.querySelector('.pb-view')!
    const bar = host!.querySelector('.pb-run')!

    // A sticky element is held inside its own PARENT's box. One section deeper and the
    // bar would only appear once the writer had scrolled to where it already was —
    // which is the defect, not the fix. So: a direct child, and the last one.
    expect(bar.parentElement).toBe(view)
    expect(view.lastElementChild).toBe(bar)
  })

  it('keeps the action and its outcome together, where the writer is looking', async () => {
    await openProject()
    await openHandoff(() => click(menuRow('File', 'Hand off')))
    const bar = host!.querySelector('.pb-run')!
    // An action pinned to the foot of the page whose result renders four screens up is
    // F4's "silent outcome" defect wearing a different hat.
    expect(bar.querySelector('.pb-run__go')).not.toBeNull()
    expect(bar.querySelector('.pb-outcome')).not.toBeNull()
    // The `role="status"` still belongs to the outcome, so the sentence is announced.
    expect(bar.querySelector('.pb-outcome')?.getAttribute('role')).toBe('status')
  })

  it('sticks to the block-end edge, with an opaque ground and no shadow', () => {
    const rule = block(PUBLISH_CSS, '.pb-run')
    // The mechanism `deliverables.css` already ships for `.dl-preview`, turned to the
    // other edge — one pattern, one implementation (ADR 0046).
    expect(rule).toContain('position: sticky')
    expect(rule).toContain('inset-block-end: 0')
    // The list scrolls underneath it, so it cannot be see-through…
    expect(rule).toContain('background: var(--w-surface-bar)')
    expect(rule).toContain('border-block-start: 1px solid var(--w-line-hairline)')
    // …and it says so with a line and its own material, never a shadow: a shadow in this
    // studio means "floating" and nothing else (ADR 0045; `panelDepth.test.ts`).
    expect(rule).not.toContain('box-shadow')
    // Physical `bottom`/`left` would strand the bar in an Arabic layout.
    expect(rule).not.toMatch(/\b(bottom|left|right):/)
  })

  it('covers nothing the keyboard can reach, and nothing at the end of the scroll', () => {
    const view = block(PUBLISH_CSS, '.pb-view')
    // A browser scrolls a newly focused control just inside the scrollport, and the
    // scrollport's bottom edge is behind the bar. The container reserves its height.
    expect(view).toMatch(/scroll-padding-block-end:\s*[^;]+/)
    // The page's own bottom padding is handed to the bar, or the bar would hover a gap
    // above the surface and then drop into it at the very end of the scroll.
    expect(view).toContain('padding-block-end: 0')
    // Sticky rather than fixed is what keeps the promise: the bar is still the last
    // thing in the flow, so it comes to rest and covers nothing permanently.
    expect(block(PUBLISH_CSS, '.pb-run')).not.toContain('position: fixed')
  })
})
