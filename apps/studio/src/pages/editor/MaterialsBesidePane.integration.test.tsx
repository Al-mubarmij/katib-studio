/**
 * THE MATERIALS PANE, END TO END (ADR 0040; one material, by ADR 0244 §3): the tree row's
 * menu and View ▸ Read beside (`toggleReadBeside`), the status bar's Materials button
 * (`toggleBesidePane`), the pane kept per document, Edit and Remove on its ⋮, the
 * layout commands, and adding a material (ADR 0244 §2: the Navigator's one "+" and a
 * file dropped on its row or the pane, each added material opening here), driven the way
 * a writer reaches them, against the real `EditorPage` over a real `StudioProvider`.
 * `NavigatorSections.integration.test.tsx` is the harness this borrows. Every press is
 * sent the way a browser sends it (`testBrowserEvents.ts`).
 *
 * The pane shows ONE material, and it is a door of its own (the owner, 2026-09-26): the
 * chevron beside its title lists every material and the Navigator's own "Add material"
 * rows, and with nothing to read the Materials button opens it empty, its "Add material"
 * taking the keyboard. The Navigator is never opened for it; its branch is a second way in.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WAIT_MS } from '@/testWaits'
import { listFormats } from '@katib/packs'
import {
  createProject,
  type DocumentRepository,
  type DocumentSummary,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { EditorPage, type EditorCommandBridge } from './EditorPage'
import type { ContextMenuSeam } from './ContextMenu'
import { ADD_MATERIAL_ROW } from '@/pages/phone/localActs'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { browserClick, browserDoubleClick, dropFiles, pressKey } from '@/testBrowserEvents'
import { lazyViewReady } from '@/testLazyReady'
import { addFromFile } from '@/features/session/materialFileActs'
import { COMPACT_QUERY } from '@/shared/useCompactShell'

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

async function openAScript(contextMenu?: ContextMenuSeam): Promise<void> {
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
        <EditorPage onCommandBridge={(next) => { bridge = next }} contextMenu={contextMenu} />
      </StudioProvider>,
    )
  })
  const format = listFormats()[0]
  if (!format) throw new Error('A format is required')
  await act(async () => {
    await studio().refreshLibrary(); await studio().createDocument(format.id, OWN.id); await studio().refreshLibrary()
  })
}

const pane = (): HTMLElement | null => document.querySelector<HTMLElement>('.mr-pane')
/** The material the pane shows, by the heading on its header. */
const paneTitle = (): string | null | undefined => pane()?.querySelector('.mr-pane__title')?.textContent

function treeRow(label: string): HTMLElement {
  const row = [...document.querySelectorAll<HTMLElement>('.pt-row')].find(
    (element) => element.querySelector('.pt-label')?.textContent?.trim() === label,
  )
  if (!row) throw new Error(`No "${label}" row in the tree`)
  return row
}

function setNativeValue(el: HTMLInputElement, value: string): void {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!
  act(() => {
    descriptor.set?.call(el, value)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

/**
 * The status bar's Materials toggle, the manuscript's own way in (ADR 0040 §4), named by
 * `aria-label` since F5 made it icon-only.
 */
function materialsChip(): HTMLButtonElement {
  const found = [...document.querySelectorAll<HTMLButtonElement>('.ed-statusbar-toggle--icon')].find(
    (button) => button.getAttribute('aria-label') === 'Materials',
  )
  if (!found) throw new Error('No Materials toggle in the status bar')
  return found
}

/**
 * A named material, made through the real provider: the tests of the pane start from one
 * that is there, and the ways a material is added (the "+", a drop) have their own tests
 * at the end of this file. Made, then named: two acts, as the writer's are.
 */
function addNamedMaterial(title: string): string {
  let id: string | null = null
  act(() => {
    id = studio().addMaterial()
  })
  if (!id) throw new Error('No material was added')
  const made: string = id
  act(() => studio().editMaterial(made, { title }))
  return made
}

function editor(): EditorCommandBridge {
  if (!bridge) throw new Error('EditorPage did not publish its command bridge')
  return bridge
}

/** View ▸ Read beside ▸ [material] and the tree row's menu: the real command bridge. */
function readBeside(materialId: string): void {
  act(() => {
    editor().readBeside?.(materialId)
  })
}

/** The same, when it opens the pane: the pane is fetched the first time it opens. */
async function openBeside(materialId: string): Promise<void> {
  readBeside(materialId)
  await lazyViewReady(() => document.body, '.mr-pane')
}

/** The status bar's Materials button, when it opens the pane. */
async function openWithChip(): Promise<void> {
  browserClick(materialsChip())
  await lazyViewReady(() => document.body, '.mr-pane')
}

/** Open the pane's ⋮ and pick a row by its words. */
function paneMenuRow(label: string): HTMLElement {
  browserClick(pane()!.querySelector('.mr-menu'))
  const row = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((r) => r.textContent === label)
  if (!row) throw new Error(`no "${label}" in the pane's ⋮`)
  return row
}

describe('read beside: one material in the pane (ADR 0244 §3)', () => {
  it('opens the pane on that material, from closed, and returns the middle to the writing', async () => {
    await openAScript()
    const id = addNamedMaterial('INSAG-7 report')
    act(() => editor().openMaterial?.(id))
    // The page is fetched the first time a material opens (ADR 0129's budget).
    await lazyViewReady(() => document.body, '.mr-view')
    expect(pane()).toBeNull()

    await openBeside(id)

    expect(paneTitle()).toBe('INSAG-7 report')
    expect(pane()!.getAttribute('aria-label')).toBe('INSAG-7 report')
    expect(document.querySelector('.mr-view')).toBeNull()
    expect(document.querySelector('.ed-centre')!.hasAttribute('hidden')).toBe(false)
    expect(materialsChip().getAttribute('aria-pressed')).toBe('true')
    // One material, never a list of them.
    expect(pane()!.querySelectorAll('.mr-page')).toHaveLength(1)
  })

  it('puts a second material in the first one\'s place', async () => {
    await openAScript()
    const firstId = addNamedMaterial('INSAG-7 report')
    await openBeside(firstId)
    const secondId = addNamedMaterial('Interview transcript')

    await openBeside(secondId)

    expect(paneTitle()).toBe('Interview transcript')
    expect(document.querySelectorAll('.mr-pane')).toHaveLength(1)
  })

  it('closes the pane when asked for the material it already shows', async () => {
    await openAScript()
    const id = addNamedMaterial('INSAG-7 report')
    await openBeside(id)
    readBeside(id)
    expect(pane()).toBeNull()
    expect(materialsChip().getAttribute('aria-pressed')).toBe('false')
  })

  it('ticks the View menu\'s row for the material it shows, and only that one', async () => {
    await openAScript()
    const firstId = addNamedMaterial('INSAG-7 report')
    const secondId = addNamedMaterial('Interview transcript')
    await openBeside(firstId)
    expect(editor().isBeside?.(firstId)).toBe(true)
    expect(editor().isBeside?.(secondId)).toBe(false)
    readBeside(firstId)
    expect(editor().isBeside?.(firstId)).toBe(false)
  })
})

describe('the Materials button in the status bar (ADR 0244 §3)', () => {
  it('opens the pane on the first material, and closes it again', async () => {
    await openAScript()
    addNamedMaterial('INSAG-7 report')
    addNamedMaterial('Interview transcript')

    await openWithChip()
    expect(paneTitle()).toBe('INSAG-7 report')
    expect(materialsChip().getAttribute('aria-pressed')).toBe('true')

    browserClick(materialsChip())
    expect(pane()).toBeNull()
    expect(materialsChip().getAttribute('aria-pressed')).toBe('false')
  })

  it('opens on the material read last', async () => {
    await openAScript()
    addNamedMaterial('INSAG-7 report')
    const secondId = addNamedMaterial('Interview transcript')
    await openBeside(secondId)
    browserClick(materialsChip())
    expect(pane()).toBeNull()

    await openWithChip()

    expect(paneTitle()).toBe('Interview transcript')
  })

  it('opens the pane empty when there is nothing to read yet, the keyboard on its "Add material"', async () => {
    await openAScript()
    await openWithChip()

    expect(pane()!.getAttribute('aria-label')).toBe('Materials')
    expect(pane()!.querySelector('.w-empty')?.textContent).toBe('No materials yet')
    expect(materialsChip().getAttribute('aria-pressed')).toBe('true')
    const add = pane()!.querySelector<HTMLButtonElement>('.mr-pane__add')!
    await vi.waitFor(() => expect(document.activeElement).toBe(add))
    // The same rows the Navigator's "+" opens.
    browserClick(add)
    const menu = document.querySelector('[role="menu"][aria-label="Add material"]')
    expect([...(menu?.querySelectorAll('[role="menuitem"]') ?? [])].map((row) => row.textContent)).toEqual([
      'From a file…',
      'From a web address…',
      'Paste text',
    ])
    const paste = [...menu!.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((row) => row.textContent === 'Paste text')!
    browserClick(paste)
    expect(studio().projectMaterials).toHaveLength(1)
    await lazyViewReady(() => document.body, '.mr-page')
    expect(paneTitle()).toBe('Untitled material')

    // Closed and opened again, it shows the material.
    browserClick(materialsChip())
    expect(pane()).toBeNull()
  })

  it('never opens the Navigator for it: a hidden Navigator stays hidden', async () => {
    await openAScript()
    act(() => editor().hidePanels())
    expect(document.querySelector('.ed-dock--left')).toBeNull()

    await openWithChip()

    expect(document.querySelector('.ed-dock--left')).toBeNull()
    expect(pane()!.querySelector('.mr-pane__add')).not.toBeNull()
  })

  it('lists every material from the chevron by its title and kind, ticks the one showing, and switches', async () => {
    await openAScript()
    addNamedMaterial('INSAG-7 report')
    const secondId = addNamedMaterial('Interview transcript')
    let webId: string | null = null
    act(() => {
      webId = studio().addMaterial({ address: '' })
    })
    act(() => studio().editMaterial(webId!, { title: 'Ministry page' }))
    await openBeside(secondId)

    browserClick(pane()!.querySelector('.mr-pane__switch'))
    const menu = document.querySelector('[role="menu"][aria-label="Materials"]')!
    const rows = [...menu.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]')]
    expect(rows.map((row) => row.querySelector('.ed-menu-label')?.textContent)).toEqual([
      'INSAG-7 report · Text',
      'Interview transcript · Text',
      'Ministry page · Web address',
    ])
    expect(rows.filter((row) => row.getAttribute('aria-checked') === 'true')).toHaveLength(1)
    expect(rows[1]!.getAttribute('aria-checked')).toBe('true')
    // Under them, the ways a material comes in.
    expect([...menu.querySelectorAll('[role="menuitem"]')].map((row) => row.textContent)).toEqual([
      'From a file…',
      'From a web address…',
      'Paste text',
    ])

    browserClick(rows[2])
    expect(paneTitle()).toBe('Ministry page')
    expect(document.querySelectorAll('.mr-pane')).toHaveLength(1)
  })
})

describe('the pane stays with its document (ADR 0244 §3)', () => {
  it('keeps each document\'s pane as it was left', async () => {
    await openAScript()
    addNamedMaterial('INSAG-7 report')
    await openWithChip()
    const firstDocId = studio().activeDocument!.id
    expect(paneTitle()).toBe('INSAG-7 report')
    // Saved, so the document opened again below still holds its material (ADR 0011).
    await act(async () => {
      await studio().save()
    })

    const format = listFormats()[0]!
    await act(async () => {
      await studio().refreshLibrary(); await studio().createDocument(format.id, OWN.id); await studio().refreshLibrary()
    })
    expect(studio().activeDocument!.id).not.toBe(firstDocId)
    // The new document has the project's materials, and no pane until one is opened there.
    expect(studio().projectMaterials.map(({ title }) => title)).toEqual(['INSAG-7 report'])
    expect(pane()).toBeNull()

    await act(async () => {
      await studio().openDocument(firstDocId)
    })
    expect(paneTitle()).toBe('INSAG-7 report')
  })
})

describe('the pane is read, and edited as an act (ADR 0244 §3)', () => {
  it('takes Edit from its ⋮, and what is typed reaches the real provider', async () => {
    await openAScript()
    const id = addNamedMaterial('INSAG-7 report')
    await openBeside(id)
    // A new, empty material opens ready for its text; Escape ends that, as in any text field.
    act(() => void pressKey(pane()!.querySelector('.mr-page--editing'), 'Escape'))
    expect(pane()!.querySelector('.mr-page--editing')).toBeNull()

    browserClick(paneMenuRow('Edit'))
    const page = pane()!.querySelector<HTMLElement>('.mr-page--editing')!
    act(() => {
      page.textContent = 'What the source actually said.'
      page.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' }))
    })

    expect(studio().projectMaterials.find((m) => m.id === id)?.body).toBe('What the source actually said.')
  })

  it('removes the material from its ⋮, closing the pane, and one undo brings both back', async () => {
    await openAScript()
    const id = addNamedMaterial('INSAG-7 report')
    await openBeside(id)

    // The removal is fetched with the first one (`materialRemoval.ts`, ADR 0129).
    const removeRow = paneMenuRow('Remove "INSAG-7 report"')
    act(() => browserClick(removeRow))
    await vi.waitFor(async () => {
      await act(() => new Promise((resolve) => setTimeout(resolve, 5)))
      expect(studio().projectMaterials.some((m) => m.id === id)).toBe(false)
    })
    expect(pane()).toBeNull()
    expect(materialsChip().getAttribute('aria-pressed')).toBe('false')

    act(() => studio().undo())
    expect(paneTitle()).toBe('INSAG-7 report')
  })
})

describe('a material that keeps its file, from the pane (ADR 0244 §1)', () => {
  it("opens the file in a new tab and saves it back, from the pane's ⋮, with no Edit", async () => {
    await openAScript()
    let id: string | null = null
    await act(async () => {
      id = await addFromFile(studio().materialSeam, new File([new Uint8Array([37, 80, 68, 70])], 'INSAG-7.pdf', { type: 'application/pdf' }))
    })
    await openBeside(id!)
    const made: Blob[] = []
    // A subclass, so `new URL(...)` still works wherever the stub is seen: under Vitest 4 a
    // stubbed global can outlive its test in this file.
    vi.stubGlobal('URL', class extends URL {
      static override createObjectURL(blob: Blob) {
        made.push(blob)
        return `blob:studio/${made.length}`
      }
      static override revokeObjectURL() {}
    })
    const tab = { opener: {} as unknown, location: { href: '' }, close: vi.fn() }
    const open = vi.spyOn(window, 'open').mockReturnValue(tab as unknown as Window)
    const names: string[] = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      names.push(this.download)
    })

    expect(pane()!.querySelector('.mr-page__file')?.textContent).toBe('PDF document · 4 bytes')
    browserClick(pane()!.querySelector('.mr-menu'))
    expect([...document.querySelectorAll('[role="menuitem"]')].map((row) => row.textContent)).toEqual([
      'Open "INSAG-7.pdf"',
      'Download',
      'Replace with a new version',
      'Remove "INSAG-7.pdf"',
      'Delete "INSAG-7.pdf" for good…',
    ])
    pressKey(document.querySelector<HTMLElement>('[role="menu"]'), 'Escape')
    expect(document.querySelector('[role="menu"]')).toBeNull()
    const openRow = paneMenuRow('Open "INSAG-7.pdf"')
    await act(async () => {
      browserClick(openRow)
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    // The tab opens inside the press, cut from the studio before it shows anything.
    expect(open).toHaveBeenCalledWith('', '_blank')
    expect(tab.opener).toBeNull()
    expect(tab.location.href).toBe('blob:studio/1')
    const downloadRow = paneMenuRow('Download')
    await act(async () => {
      browserClick(downloadRow)
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    expect(names).toEqual(['INSAG-7.pdf'])
    expect(made.map((blob) => blob.type)).toEqual(['application/pdf', 'application/pdf'])
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })
})

describe('the tree\'s Materials row is a branch, never a way to open the pane (ADR 0244 §3)', () => {
  it('expands and collapses its children on a click, and leaves the pane alone', async () => {
    await openAScript()
    addNamedMaterial('INSAG-7 report')
    const materials = treeRow('Materials')
    const expanded = materials.getAttribute('aria-expanded')

    browserClick(materials)

    expect(pane()).toBeNull()
    expect(treeRow('Materials').getAttribute('aria-expanded')).not.toBe(expanded)
  })
})

/**
 * THE PANE IS PART OF THE LAYOUT (F6, C-052). `View ▸ Hide panels` and `View ▸ Default
 * layout` arrange the containers around the writing, and the pane is the one in the
 * middle. Driven through the real command bridge, which the View menu, the palette and
 * the shortcut all call.
 */
describe('the layout commands include the companion pane (F6)', () => {
  it('closes the pane on Hide panels, along with every other container', async () => {
    await openAScript()
    addNamedMaterial('INSAG-7 report')
    await openWithChip()
    expect(pane()).not.toBeNull()

    act(() => editor().hidePanels())

    expect(pane()).toBeNull()
    expect(materialsChip().getAttribute('aria-pressed')).toBe('false')
    expect(document.querySelector('.ed-dock--left')).toBeNull()
    expect(document.querySelector('.ed-dock--right')).toBeNull()
  })

  it('opens again on the same material after Hide panels', async () => {
    await openAScript()
    addNamedMaterial('INSAG-7 report')
    await openWithChip()
    act(() => editor().hidePanels())
    await openWithChip()
    expect(paneTitle()).toBe('INSAG-7 report')
  })

  it('closes the pane on Default layout too', async () => {
    await openAScript()
    addNamedMaterial('INSAG-7 report')
    await openWithChip()
    expect(pane()).not.toBeNull()

    act(() => editor().defaultLayout())

    expect(pane()).toBeNull()
    expect(materialsChip().getAttribute('aria-pressed')).toBe('false')
    expect(document.querySelector('.ed-dock--left')).not.toBeNull()
    expect(document.querySelector('.ed-dock--right')).not.toBeNull()
  })
})

/**
 * EVERY PANE SCROLLS ONCE (ADR 0244 §4): each docked pane is a header that stays over one
 * scroll area, the docks' own `.ed-dock-head` over `.ed-ms-scroll`. jsdom lays nothing out,
 * so the stylesheets' half is pinned by `materialsPaneLayout.test.ts` and
 * `projectTreeLayout.test.ts`; this pins the markup's half, for every pane at once.
 */
describe('every docked pane keeps its header outside its one scroll area (ADR 0244 §4)', () => {
  it('holds for the Navigator, Properties, the shelf and the materials pane', async () => {
    await openAScript()
    const id = addNamedMaterial('INSAG-7 report')
    await openBeside(id)
    if (!document.querySelector('.ed-shelf')) act(() => editor().toggleShelf())
    // The shelf is fetched the first time it opens.
    await lazyViewReady(() => document.body, '.ed-shelf')

    const panes: [string, string, string][] = [
      ['.ed-dock--left', '.ed-dock-head', '.ed-nav-sections'],
      ['.ed-dock--right', '.ed-dock-head', '.ed-tabpanel'],
      ['.ed-shelf', '.ed-shelf-head', '.ed-tabpanel'],
      ['.mr-pane', '.mr-pane__head', '.mr-pane__body'],
    ]
    for (const [paneSelector, headSelector, scrollSelector] of panes) {
      const paneEl = document.querySelector(paneSelector)
      expect(paneEl, `${paneSelector} is showing`).not.toBeNull()
      const head = paneEl!.querySelector(headSelector)
      const scroll = paneEl!.querySelector(scrollSelector)
      expect(head, `${paneSelector} has its header`).not.toBeNull()
      expect(scroll, `${paneSelector} has its scroll area`).not.toBeNull()
      expect(scroll!.contains(head), `${paneSelector}'s header is outside its scroll area`).toBe(false)
      // The header comes first, and the scroll area is the pane's own, not nested in another.
      expect(head!.compareDocumentPosition(scroll!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
      expect(scroll!.parentElement?.closest(scrollSelector)).toBeNull()
    }
  })
})

/**
 * ADDING A MATERIAL (ADR 0244 §2): one "+", on the Navigator's Materials row, opens the
 * three ways in (`adding-a-material.md` Differences row "1, 2, 3"); a file dragged in from
 * the computer lands on that row or on the pane; and every added material opens in the
 * pane, the caret where the writer's next act is.
 */
describe('adding a material: one "+" and a drop, each opening in the pane (ADR 0244 §2)', () => {
  const addButton = (): HTMLButtonElement => document.querySelector<HTMLButtonElement>('[data-add-material]')!
  const menuRows = (): string[] => [...document.querySelectorAll('[role="menuitem"]')].map((row) => row.textContent ?? '')
  /** Press the "+" and pick one of its rows by its words. */
  function addMenuRow(label: string): HTMLElement {
    browserClick(addButton())
    const row = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((r) => r.textContent === label)
    if (!row) throw new Error(`no "${label}" on the "+"`)
    return row
  }
  const materials = () => studio().projectMaterials
  const lastMaterial = () => materials()[materials().length - 1]!
  const notes = () => new File(['What the source said.'], 'notes.txt', { type: 'text/plain' })
  /** The file work (reading it, keeping its bytes) runs on the task queue: wait for the pane. */
  async function paneShows(title: string): Promise<void> {
    const deadline = Date.now() + WAIT_MS
    while (paneTitle() !== title && Date.now() < deadline) {
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 5))
      })
    }
    expect(paneTitle()).toBe(title)
  }

  it('opens the three ways in from the "+", and Escape hands the keyboard back to it', async () => {
    await openAScript()
    expect(addButton().getAttribute('aria-haspopup')).toBe('menu')
    browserClick(addButton())
    expect(document.querySelector('[role="menu"]')?.getAttribute('aria-label')).toBe('Add material')
    expect(menuRows()).toEqual(['From a file…', 'From a web address…', 'Paste text'])
    expect(addButton().getAttribute('aria-expanded')).toBe('true')

    pressKey(document.querySelector<HTMLElement>('[role="menu"]'), 'Escape')

    expect(document.querySelector('[role="menu"]')).toBeNull()
    expect(document.activeElement).toBe(addButton())
    expect(materials()).toHaveLength(0)
  })

  it('Paste text: a blank material opens in the pane, its page ready for the text', async () => {
    await openAScript()
    browserClick(addMenuRow('Paste text'))
    await lazyViewReady(() => document.body, '.mr-pane')

    const added = lastMaterial()
    expect(materials()).toHaveLength(1)
    expect(paneTitle()).toBe('Untitled material')
    expect(document.querySelector('.mr-view')).toBeNull()
    expect(document.activeElement?.id).toBe(`mr-pane-${added.id}-body`)
    expect(pane()!.querySelector('.mr-page--editing')).not.toBeNull()
    expect(pane()!.querySelector('.mr-address')).toBeNull()
  })

  it('From a web address: the material is kept as a link, its address typed in the pane and opened in a new tab', async () => {
    await openAScript()
    browserClick(addMenuRow('From a web address…'))
    await lazyViewReady(() => document.body, '.mr-pane')

    const added = lastMaterial()
    expect(added.address).toBe('')
    const field = document.activeElement
    expect(field instanceof HTMLInputElement && field.id === `mr-pane-${added.id}-address`).toBe(true)
    expect((field as HTMLInputElement).getAttribute('aria-label')).toBe('Web address')
    // Nothing a browser can open yet, so the ⋮ offers no page to open.
    browserClick(pane()!.querySelector('.mr-menu'))
    expect(menuRows()).not.toContain('Open in new tab')
    pressKey(document.querySelector<HTMLElement>('[role="menu"]'), 'Escape')

    setNativeValue(field as HTMLInputElement, 'www.iaea.org/insag-7')
    expect(lastMaterial().address).toBe('www.iaea.org/insag-7')
    // Its title is the writer's to give, on the pane's header, as any material's is.
    browserDoubleClick(pane()!.querySelector('.mr-pane__title'))
    setNativeValue(pane()!.querySelector<HTMLInputElement>('.mr-pane__title-input')!, 'INSAG-7 online')
    pressKey(pane()!.querySelector<HTMLInputElement>('.mr-pane__title-input'), 'Enter')
    expect(lastMaterial().title).toBe('INSAG-7 online')

    const open = vi.spyOn(window, 'open').mockReturnValue(null)
    browserClick(pane()!.querySelector('.mr-menu'))
    expect(menuRows()[0]).toBe('Open in new tab')
    browserClick([...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((r) => r.textContent === 'Open in new tab'))
    expect(open).toHaveBeenCalledWith('https://www.iaea.org/insag-7', '_blank', 'noopener,noreferrer')
    vi.restoreAllMocks()
  })

  it('From a file…: the chosen file is kept as a material, named for it, and opens in the pane', async () => {
    await openAScript()
    const file = notes()
    // The computer's own dialog: the file the writer picks in it.
    vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(function (this: HTMLInputElement) {
      Object.defineProperty(this, 'files', { configurable: true, value: [file] })
      this.dispatchEvent(new Event('change'))
    })

    browserClick(addMenuRow('From a file…'))
    await paneShows('notes.txt')

    expect(lastMaterial().body).toBe('What the source said.')
    expect(lastMaterial().file?.name).toBe('notes.txt')
    vi.restoreAllMocks()
  })

  it('a file dropped on the Materials row is added and opens in the pane; the row shows where it will land', async () => {
    await openAScript()
    const branch = treeRow('Materials')

    const over = dropFiles(branch, [notes()], 'dragover')
    expect(over.defaultPrevented).toBe(true)
    expect(document.querySelector('.ed-root')?.getAttribute('data-file-over')).toBe('materials')
    dropFiles(branch, [notes()], 'drop')
    await paneShows('notes.txt')

    expect(materials()).toHaveLength(1)
    expect(document.querySelector('.ed-root')?.hasAttribute('data-file-over')).toBe(false)
  })

  it('every file of a drop and of the dialog is added, and the last shows', async () => {
    await openAScript()
    const two = () => ['one.txt', 'two.txt'].map((name) => new File([name], name, { type: 'text/plain' }))
    dropFiles(treeRow('Materials'), two(), 'drop')
    await paneShows('two.txt')
    expect(materials().map(({ title, body }) => [title, body])).toEqual([['one.txt', 'one.txt'], ['two.txt', 'two.txt']])

    vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(function (this: HTMLInputElement) {
      expect(this.multiple).toBe(true)
      Object.defineProperty(this, 'files', { configurable: true, value: [notes(), new File(['b'], 'b.txt', { type: 'text/plain' })] })
      this.dispatchEvent(new Event('change'))
    })
    browserClick(addMenuRow('From a file…'))
    await paneShows('b.txt')
    expect(materials().map(({ title }) => title)).toEqual(['one.txt', 'two.txt', 'notes.txt', 'b.txt'])
    vi.restoreAllMocks()
  })

  it('a file dropped on the pane is added and takes the pane', async () => {
    await openAScript()
    const first = addNamedMaterial('INSAG-7 report')
    await openBeside(first)

    const over = dropFiles(pane()!.querySelector('.mr-pane__body'), [notes()], 'dragover')
    expect(over.defaultPrevented).toBe(true)
    expect(document.querySelector('.ed-root')?.getAttribute('data-file-over')).toBe('pane')
    dropFiles(pane()!.querySelector('.mr-pane__body'), [notes()], 'drop')
    await paneShows('notes.txt')

    expect(materials().map((material) => material.title)).toEqual(['INSAG-7 report', 'notes.txt'])
  })

  it('takes no drop anywhere else, and no drag that carries no file', async () => {
    await openAScript()
    const writing = document.querySelector('.ed-centre')!
    expect(dropFiles(writing, [notes()], 'dragover').defaultPrevented).toBe(false)
    expect(dropFiles(writing, [notes()], 'drop').defaultPrevented).toBe(false)
    // The tree's own reorder drag carries text, never files.
    expect(dropFiles(treeRow('Materials'), [], 'dragover', ['text/plain']).defaultPrevented).toBe(false)
    expect(document.querySelector('.ed-root')?.hasAttribute('data-file-over')).toBe(false)
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20))
    })
    expect(materials()).toHaveLength(0)
  })

  it('stops outlining the row when the file leaves the page', async () => {
    await openAScript()
    const branch = treeRow('Materials')
    dropFiles(branch, [notes()], 'dragover')
    expect(document.querySelector('.ed-root')?.getAttribute('data-file-over')).toBe('materials')

    dropFiles(branch, [notes()], 'dragleave')

    expect(document.querySelector('.ed-root')?.hasAttribute('data-file-over')).toBe(false)
  })

  it('on a phone, takes the writer from the project screen to the new material\'s own page (ADR 0247 P2G)', async () => {
    // A phone's width: the stack shows the project's screen or a document's (ADR 0247).
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === COMPACT_QUERY,
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }))
    // The shell's seam, with only the project screen's "Add a material" in its Add menu: the
    // page's own ways a material comes in (the registry's rows are the shell's own test).
    const none = { label: 'Menu', items: [] }
    await openAScript({
      build: () => none,
      buildToolbarOverflow: () => none,
      buildAtMenu: () => none,
      buildSlashMenu: () => none,
      entryActIds: [],
      selectedSectionId: null,
      selectedMaterialId: null,
      buildProjectMenu: (menu, materials = []) =>
        menu === 'add' ? [{ kind: 'submenu', id: ADD_MATERIAL_ROW, label: 'Add a material', items: [...materials] }] : [],
    })
    const screen = () => document.querySelector('[data-phone-screen]')?.getAttribute('data-phone-screen')
    // A project opens on its own screen (the phone design's §1.4), its Add button at the foot.
    expect(screen()).toBe('project')
    await lazyViewReady(() => document.body, '.phone-create')
    const menuItem = (label: string) =>
      [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((row) => row.querySelector('.ed-menu-label')?.textContent === label)
    browserClick(document.querySelector<HTMLElement>('.phone-create'))
    await lazyViewReady(() => document.body, '[role="menuitem"]')
    browserClick(menuItem('Add a material'))
    browserClick(menuItem('Paste text'))
    // Each new material opens its own page on a phone, not the sheet beside the writing (the
    // phone design's §7.14): the page over the document, named in its bar.
    await lazyViewReady(() => document.body, '.phone-material')

    expect(screen()).toBe('document')
    expect(document.querySelector('.phone-material .phone-bar__title-line')?.textContent).toBe('Untitled material')
    expect(document.querySelector('.phone-material-beside')).toBeNull()
  })
})
