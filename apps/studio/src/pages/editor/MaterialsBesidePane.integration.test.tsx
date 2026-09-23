/**
 * THE MATERIALS PANE, END TO END (ADR 0040, both addenda) — `toggleReadBeside`,
 * `toggleBesidePane`, the masthead chip, the empty state, and — since the second
 * addendum — the pane's own editable fields, its usage filter and its "Add material"
 * action, driven the way a writer actually reaches them: through the project tree, a
 * material's own full page and the manuscript's chip row, against the real `EditorPage`
 * mounted over a real `StudioProvider`. `NavigatorSections.integration.test.tsx` is the
 * harness this borrows — the same reason: acts, not pixels.
 *
 * The dock's own per-material button is gone (the second addendum removed the dock's
 * Materials section outright), so a specific material's read-beside state is now
 * reached the way the pane's own accordion IS the per-material toggle surface once it
 * is open — its own chevron already calls `toggleReadBeside`, the very function the old
 * dock button called.
 *
 * The material's own full page no longer carries a "Read beside the script" button of
 * its own (the 2026-08-21 audit's (k): it was a second, look-alike control for the
 * exact fact the masthead's Materials chip already tracks — `MaterialReader.test.tsx`
 * pins its removal). `toggleReadBeside` keeps its OTHER routes — the masthead chip
 * (`materialsChip()` below), `View ▸ Read beside` and the tree row's context menu — so
 * tests below that used to click that button now call it through the real command
 * bridge instead (`readBeside()`, the same route the View menu and the context menu
 * both resolve to; see `EditorCommandBridge.readBeside` and `app/commands.ts`'s
 * `view.readBesideMaterial`), which is the SAME function the removed button called.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import {
  DEFAULT_PROJECT_ID,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { EditorPage, type EditorCommandBridge } from './EditorPage'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class Documents implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  readonly save = vi.fn((document: StudioDocument) => {
    this.docs.set(document.id, structuredClone(document))
    return Promise.resolve()
  })
  readonly delete = vi.fn((id: string) => {
    this.docs.delete(id)
    return Promise.resolve()
  })
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve(
      [...this.docs.values()].map((document) => ({
        id: document.id,
        title: document.title,
        formatId: document.formatId,
        status: document.status,
        updatedAt: document.updatedAt,
        wordCount: 0,
      })),
    )
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
}

const noProjects: ProjectRepository = {
  list: () => Promise.resolve([] as Project[]),
  save: () => Promise.resolve(),
  delete: () => Promise.resolve(),
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null
/** What the View menu's own rows call — the real registry runs exactly these (F6). */
let bridge: EditorCommandBridge | null = null
// A plain variable, not a live `HTMLElement.prototype.scrollIntoView` property read, so
// asserting on it never trips `@typescript-eslint/unbound-method` — the stub still sits
// on the prototype for every element created below.
let scrollIntoViewSpy: ReturnType<typeof vi.fn>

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
  scrollIntoViewSpy = vi.fn()
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: scrollIntoViewSpy,
  })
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

async function openAScript(): Promise<void> {
  function Probe() {
    latest = useStudio()
    return null
  }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => {
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new Documents(), projects: noProjects })}>
        <Probe />
        <EditorPage onCommandBridge={(next) => { bridge = next }} />
      </StudioProvider>,
    )
  })
  const format = listFormats()[0]
  if (!format) throw new Error('A format is required')
  await act(async () => {
    await studio().createDocument(format.id, DEFAULT_PROJECT_ID)
  })
}

function click(element: HTMLElement): void {
  act(() => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
}

/** The tree's Materials branch row's own chevron — expands it to reveal the child rows,
 *  without triggering the row's OWN click (which opens the pane, ADR 0040 second
 *  addendum), the same distinction `ProjectTree`'s twisty hit target exists to make. */
function expandMaterialsBranch(): void {
  const row = [...document.querySelectorAll<HTMLElement>('.pt-row')].find(
    (element) => element.querySelector('.pt-label')?.textContent?.trim() === 'Materials',
  )
  if (!row) throw new Error('No "Materials" row in the tree')
  click(row.querySelector<HTMLElement>('.pt-twisty-hit')!)
}

function clickTreeRow(label: string): void {
  const row = [...document.querySelectorAll<HTMLElement>('.pt-row')].find(
    (element) => element.querySelector('.pt-label')?.textContent?.trim() === label,
  )
  if (!row) throw new Error(`No "${label}" row in the tree`)
  click(row)
}

function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const proto = Object.getPrototypeOf(el) as object
  const descriptor = Object.getOwnPropertyDescriptor(proto, 'value')!
  descriptor.set!.call(el, value)
  act(() => {
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

/**
 * The status bar's Materials toggle — the manuscript's own way in (ADR 0040 §4).
 * Relocated out of the masthead by F5 (C-055) as an icon-only control, named by
 * `aria-label` rather than by visible text.
 */
function materialsChip(): HTMLButtonElement {
  const found = [...document.querySelectorAll<HTMLButtonElement>('.ed-statusbar-toggle--icon')].find(
    (button) => button.getAttribute('aria-label') === 'Materials',
  )
  if (!found) throw new Error('No Materials toggle in the status bar')
  return found
}

/**
 * Create a material through the tree's own "+" (ADR 0040 second addendum: the dock's
 * Materials section is gone, so this is the tree's own row-level add action now — the
 * `addSectionAndReveal` precedent, applied to a material). This lands on the new
 * material's OWN full page, Title focused (C-011, the 2026-08-18 run's own finding),
 * which is also the simplest way for a test to find the fresh id and name it.
 */
function addMaterialViaTree(title: string): string {
  const addButton = document.querySelector<HTMLButtonElement>('.pt-add-btn')!
  click(addButton)
  const active = document.activeElement
  if (!(active instanceof HTMLInputElement) || !/^mv-.+-title$/.test(active.id)) {
    throw new Error("Add material did not open the new material's own page and focus its Title (C-011)")
  }
  setNativeValue(active, title)
  return active.id.replace(/^mv-/, '').replace(/-title$/, '')
}

function editor(): EditorCommandBridge {
  if (!bridge) throw new Error('EditorPage did not publish its command bridge')
  return bridge
}

/** Toggle one material's read-beside state through the real command bridge — the SAME
 *  function the masthead chip, `View ▸ Read beside` and the tree row's context menu all
 *  call (`EditorCommandBridge.readBeside`), and the same one the material's own page
 *  used to call from its now-removed button. */
function readBeside(materialId: string): void {
  act(() => {
    editor().readBeside?.(materialId)
  })
}

const pane = (): HTMLElement | null => document.querySelector<HTMLElement>('.mr-pane')
/** One accordion section's own toggle button, found via its name (the toggle itself
 *  went icon-only once the name became an inline-renameable sibling — `MaterialReader
 *  .tsx`'s `PaneSection`). */
const paneToggleFor = (title: string): HTMLButtonElement | undefined => {
  const name = [...document.querySelectorAll<HTMLElement>('.mr-pane-section__name')].find(
    (el) => el.textContent === title,
  )
  return name?.closest('.mr-pane-section')?.querySelector<HTMLButtonElement>('.mr-pane-section__toggle') ?? undefined
}

describe('toggleReadBeside: closed → open+expand → collapse (ADR 0040)', () => {
  it('opens the pane WITH that material expanded and revealed, from closed', async () => {
    await openAScript()
    const id = addMaterialViaTree('INSAG-7 report')
    expect(pane()).toBeNull()

    readBeside(id)

    expect(pane()).not.toBeNull()
    const toggle = paneToggleFor('INSAG-7 report')!
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    // The reveal — a real scrollIntoView call on the section, not a timer.
    expect(scrollIntoViewSpy).toHaveBeenCalled()
  })

  it('expands (and reveals) a second material, leaving the first exactly as it was', async () => {
    await openAScript()
    const firstId = addMaterialViaTree('INSAG-7 report')
    readBeside(firstId)
    const secondId = addMaterialViaTree('Interview transcript')

    readBeside(secondId)

    expect(paneToggleFor('INSAG-7 report')!.getAttribute('aria-expanded')).toBe('true')
    expect(paneToggleFor('Interview transcript')!.getAttribute('aria-expanded')).toBe('true')
  })

  it('collapses one material without closing the pane, through the pane\'s own accordion toggle', async () => {
    await openAScript()
    const firstId = addMaterialViaTree('INSAG-7 report')
    readBeside(firstId)
    const secondId = addMaterialViaTree('Interview transcript')
    readBeside(secondId)

    // The pane's own chevron IS `toggleReadBeside` for that row — the exact function
    // the bridge call above uses too, now reached the way the pane itself already offers.
    click(paneToggleFor('INSAG-7 report')!)

    expect(pane()).not.toBeNull()
    expect(paneToggleFor('INSAG-7 report')!.getAttribute('aria-expanded')).toBe('false')
    expect(paneToggleFor('Interview transcript')!.getAttribute('aria-expanded')).toBe('true')
  })

  it('does not navigate away from the full page on collapse, only on expand', async () => {
    await openAScript()
    const id = addMaterialViaTree('INSAG-7 report')

    // Expanding it returns the Centre to the manuscript (the pane is beside the
    // SCRIPT), so the full page itself closes — the same "no visible change otherwise"
    // fix the reborn D42/D43 test above covers from the other material's side.
    readBeside(id)
    expect(document.querySelector('.mr-view')).toBeNull()
    expect(paneToggleFor('INSAG-7 report')!.getAttribute('aria-expanded')).toBe('true')

    // Reopen the SAME material's own page — a writer's own tree click, unrelated to
    // read-beside — then collapse it (as the tree row's context menu or View menu
    // would): unlike expanding, this must NOT navigate away.
    expandMaterialsBranch()
    clickTreeRow('INSAG-7 report')
    expect(document.querySelector('.mr-view')).not.toBeNull()

    readBeside(id)
    expect(document.querySelector('.mr-view')).not.toBeNull()
    expect(paneToggleFor('INSAG-7 report')!.getAttribute('aria-expanded')).toBe('false')
  })

  it('returns the Centre to the manuscript when a project view was showing (the reborn D42/D43 complaint)', async () => {
    // The walkthrough: pressing a material's read-beside button while a DIFFERENT
    // material's full page fills the Centre updated the hidden pane and visibly did
    // nothing, because the pane is a child of `.ed-centre`, which stays `hidden` for as
    // long as a project view is open — the same shape as the original production-run
    // complaint ("the screen did not visibly change"). `.ed-centre`'s own `hidden`
    // attribute IS `projectView !== null`, so it doubles as the assertion.
    await openAScript()
    const firstId = addMaterialViaTree('INSAG-7 report')
    readBeside(firstId) // first is now expanded, pane open
    const secondId = addMaterialViaTree('Interview transcript')
    expect(document.querySelector('.mr-view')).not.toBeNull() // the full page is showing
    expect(document.querySelector('.ed-centre')!.hasAttribute('hidden')).toBe(true)

    readBeside(secondId) // toggles the SECOND material's own row

    expect(document.querySelector('.mr-view')).toBeNull() // the full page is gone
    expect(document.querySelector('.ed-centre')!.hasAttribute('hidden')).toBe(false)
    expect(pane()).not.toBeNull()
    expect(paneToggleFor('Interview transcript')!.getAttribute('aria-expanded')).toBe('true')
  })
})

describe('the Materials chip and View ▸ Materials beside the script (ADR 0040 §4)', () => {
  it('opens and closes the pane wholesale, and its aria-pressed follows the pane', async () => {
    await openAScript()
    expect(materialsChip().getAttribute('aria-pressed')).toBe('false')
    expect(pane()).toBeNull()

    click(materialsChip())
    expect(materialsChip().getAttribute('aria-pressed')).toBe('true')
    expect(pane()).not.toBeNull()

    click(materialsChip())
    expect(materialsChip().getAttribute('aria-pressed')).toBe('false')
    expect(pane()).toBeNull()
  })

  it('opens with the first material expanded when nothing was expanded before', async () => {
    await openAScript()
    addMaterialViaTree('INSAG-7 report')
    addMaterialViaTree('Interview transcript')

    click(materialsChip())

    expect(paneToggleFor('INSAG-7 report')!.getAttribute('aria-expanded')).toBe('true')
  })

  it('restores whatever was expanded before, on re-opening', async () => {
    await openAScript()
    addMaterialViaTree('INSAG-7 report')
    const secondId = addMaterialViaTree('Interview transcript')
    readBeside(secondId) // expands "Interview transcript" — its own page is open
    click(materialsChip()) // close
    expect(pane()).toBeNull()

    click(materialsChip()) // re-open

    expect(paneToggleFor('Interview transcript')!.getAttribute('aria-expanded')).toBe('true')
    expect(paneToggleFor('INSAG-7 report')!.getAttribute('aria-expanded')).toBe('false')
  })
})

describe('the tree\'s Materials branch row: click opens the pane, chevron only expands (ADR 0040 second addendum)', () => {
  it('opens the pane on a plain click, never a dock section — there is none any more', async () => {
    await openAScript()
    clickTreeRow('Materials')
    expect(pane()).not.toBeNull()
    expect(
      [...document.querySelectorAll('.ed-nav-section__toggle')].some(
        (el) => el.textContent?.trim() === 'Materials',
      ),
    ).toBe(false)
  })
})

describe('the empty pane (ADR 0040 §5, its Add action from the second addendum)', () => {
  it('says so, with an Add material action, never "Open Materials"', async () => {
    await openAScript()

    click(materialsChip())

    expect(pane()).not.toBeNull()
    expect(pane()!.textContent).toContain(
      'No materials yet — research you add appears here to read beside the script.',
    )
    expect([...pane()!.querySelectorAll('button')].some((b) => b.textContent === 'Open Materials')).toBe(
      false,
    )
    const addButton = [...pane()!.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.getAttribute('aria-label') === 'Add material',
    )!
    expect(addButton).toBeTruthy()
  })

  // The 2026-08-21 audit's (c) moved the pane's own title into the accordion header
  // itself (`showTitle={false}` on the field stack mounted in the pane), so there is no
  // Title input left at `mr-pane-{id}-title` to focus — Source, the field stack's own
  // first field, is what "Add material" focuses in the pane now.
  it('creates a material, expands it IN the pane and focuses its body', async () => {
    await openAScript()
    click(materialsChip())
    const addButton = [...pane()!.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.getAttribute('aria-label') === 'Add material',
    )!

    click(addButton)

    // ADR 0170: a new material has no sources yet, and the studio does not mint a blank
    // row just to have somewhere to put the caret — the body is what the pane is for.
    const active = document.activeElement
    if (!(active instanceof HTMLTextAreaElement) || !/^mr-pane-.+-body$/.test(active.id)) {
      throw new Error("Add material from the pane did not focus the pane's OWN body")
    }
    // The pane never left — the full page never opened.
    expect(document.querySelector('.mr-view')).toBeNull()
    const materialId = active.id.replace(/^mr-pane-/, '').replace(/-body$/, '')
    expect(paneToggleFor('Untitled material')?.getAttribute('aria-controls')).toBe(
      `mr-pane-${materialId}-region`,
    )
  })
})

describe('the pane\'s own fields are editable (ADR 0040 second addendum)', () => {
  it('typing in the pane\'s body reaches the real provider, the same as the full page would', async () => {
    await openAScript()
    click(materialsChip())
    const addButton = [...pane()!.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.getAttribute('aria-label') === 'Add material',
    )!
    click(addButton)
    const id = studio().activeDocument!.materials![0]!.id

    const body = document.querySelector<HTMLTextAreaElement>('.mr-pane .mr-text')!
    setNativeValue(body, 'What the source actually said.')

    expect(studio().activeDocument!.materials!.find((m) => m.id === id)?.body).toBe(
      'What the source actually said.',
    )
  })
})

describe('the pane\'s usage filter (ADR 0040 second addendum, moved off the dock\'s own rows)', () => {
  it('filters the accordion All · Used · Unused, against the real linked-section state', async () => {
    await openAScript()
    const firstId = addMaterialViaTree('INSAG-7 report')
    const secondId = addMaterialViaTree('Interview transcript')
    click(materialsChip())
    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => studio().linkMaterial(firstId, sectionId))
    void secondId

    const radios = [...document.querySelectorAll<HTMLInputElement>('.mr-pane input[type="radio"]')]
    click(radios.find((r) => r.value === 'used')!)
    expect(
      [...document.querySelectorAll('.mr-pane-section__name')].map((b) => b.textContent),
    ).toEqual(['INSAG-7 report'])

    click(radios.find((r) => r.value === 'unused')!)
    expect(
      [...document.querySelectorAll('.mr-pane-section__name')].map((b) => b.textContent),
    ).toEqual(['Interview transcript'])
  })
})

/**
 * THE PANE IS PART OF THE LAYOUT (F6, C-052).
 *
 * `View ▸ Hide panels` and `View ▸ Default layout` both arrange the containers around
 * the writing, and both used to walk straight past the one container in the MIDDLE:
 * after "Hide panels" — the distraction-free row — the pane kept about a third of the
 * stage while every other container went away, and "Default layout" reset the pane's
 * WIDTH while leaving a pane the writer had not asked for open at its default size.
 *
 * Driven through the real command bridge, which is what the View menu, the palette and
 * the shortcut all call — there is one implementation, not three.
 */
describe('the layout commands include the companion pane (F6)', () => {
  it('closes the pane on Hide panels, along with every other container', async () => {
    await openAScript()
    click(materialsChip())
    expect(pane()).not.toBeNull()

    act(() => editor().hidePanels())

    expect(pane()).toBeNull()
    expect(materialsChip().getAttribute('aria-pressed')).toBe('false')
    expect(document.querySelector('.ed-dock--left')).toBeNull()
    expect(document.querySelector('.ed-dock--right')).toBeNull()
  })

  it('leaves the writer\'s own split alone, so re-opening restores it', async () => {
    await openAScript()
    click(materialsChip())
    act(() => editor().hidePanels())
    // The same promise the two docks make: hidden, not resized.
    click(materialsChip())
    expect(pane()).not.toBeNull()
  })

  it('closes the pane on Default layout too — the arrangement a writer should land in', async () => {
    await openAScript()
    click(materialsChip())
    expect(pane()).not.toBeNull()

    act(() => editor().defaultLayout())

    expect(pane()).toBeNull()
    expect(materialsChip().getAttribute('aria-pressed')).toBe('false')
    // And the rest of the default arrangement really is applied around it.
    expect(document.querySelector('.ed-dock--left')).not.toBeNull()
    expect(document.querySelector('.ed-dock--right')).not.toBeNull()
  })
})
