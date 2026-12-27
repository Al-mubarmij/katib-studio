/**
 * THE SECTION ACTS, PRESSED THE WAY A WRITER PRESSES THEM (ADR 0242).
 *
 * The pure rules are proved in core (`sectionSplit.test.ts`, `takes.test.ts`) and the
 * provider's one-step edits in `SplitSection.integration.test.tsx`. What only the whole
 * shell can prove is what the writer meets after the key: where the caret stands, whether
 * the page moved, and that ⌘Z takes the act back as one step.
 *
 * Built on `wayBackAndMarking.integration.test.tsx`'s harness: a real project of a real
 * type over a real `StudioProvider`, the real menu bar and the real ProseMirror canvas.
 * The caret is placed the way a browser places one, a DOM Range and the
 * `selectionchange` it fires. A chord is a `keydown` carrying `key`, `code` and
 * `keyCode`, dispatched at the focused editor so it bubbles to the shell's one
 * dispatcher, which is where a real keypress goes.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type Section,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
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
let scrolls: ReturnType<typeof vi.fn>
/** Every element the page pulsed, in order (ADR 0054's one `animate` call). */
let pulsed: Element[] = []
const realAgent = navigator.userAgent

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
  scrolls = vi.fn()
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: scrolls })
  Object.defineProperty(document, 'fonts', { configurable: true, value: { ready: Promise.resolve() } })
  // The pulse is a Web Animation, which jsdom does not have; record who asks for one.
  // Reduced motion starts it at once instead of after the scroll settles.
  pulsed = []
  Object.defineProperty(Element.prototype, 'animate', {
    configurable: true,
    value(this: Element) {
      pulsed.push(this)
      return { addEventListener: () => undefined, cancel: () => undefined }
    },
  })
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('prefers-reduced-motion: reduce'),
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  }))
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
  delete (Element.prototype as { animate?: unknown }).animate
  Object.defineProperty(navigator, 'userAgent', { configurable: true, value: realAgent })
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function studio(): StudioValue {
  if (!latest) throw new Error('Studio did not mount')
  return latest
}

const sections = (): Section[] => studio().activeDocument!.sections

async function flush(): Promise<void> {
  await act(async () => {
    await Promise.resolve()
  })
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
  await flush()
  await act(async () => {
    await studio().createProjectOfType('project.long-video')
  })
  await flush()
  await lazyViewReady(() => host)
}

const editor = (): HTMLElement => host!.querySelector<HTMLElement>('.ProseMirror')!

/** Put the caret in the paragraph holding `text`, `at` characters in. */
function placeCaret(text: string, at: number): void {
  const paragraph = [...host!.querySelectorAll<HTMLElement>('.pc-para')].find((p) => p.textContent?.includes(text))
  if (!paragraph?.firstChild) throw new Error(`no manuscript paragraph holding "${text}"`)
  editor().focus()
  const range = document.createRange()
  range.setStart(paragraph.firstChild, at)
  range.collapse(true)
  const selection = document.getSelection()!
  selection.removeAllRanges()
  selection.addRange(range)
  act(() => {
    document.dispatchEvent(new Event('selectionchange'))
  })
}

/** Press a chord the way a browser sends it: a keydown with key, code and keyCode. */
function press(init: KeyboardEventInit & { keyCode: number }): void {
  const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init })
  // `keyCode` is not a KeyboardEventInit member in the DOM's own typing, and ProseMirror
  // reads it, so it is set the way a browser leaves it: on the event itself.
  Object.defineProperty(event, 'keyCode', { value: init.keyCode })
  Object.defineProperty(event, 'which', { value: init.keyCode })
  act(() => {
    ;(document.activeElement ?? editor()).dispatchEvent(event)
  })
}

/** Mod is Ctrl in jsdom: its user agent names no Mac (`shortcutLabel.ts`'s `onMac`). */
const K = { key: 'k', code: 'KeyK', keyCode: 75, ctrlKey: true, altKey: true }

/** Where the page's caret is, read off the DOM selection ProseMirror writes. */
function caret(): { sectionId: string | null; inHeading: boolean; paragraph: string | null; offset: number } {
  const selection = document.getSelection()!
  const node = selection.anchorNode
  const el = node instanceof Element ? node : node?.parentElement ?? null
  return {
    sectionId: el?.closest('[data-section-id]')?.getAttribute('data-section-id') ?? null,
    inHeading: el?.closest('.pc-heading-text') != null,
    paragraph: el?.closest('.pc-para')?.textContent ?? null,
    offset: selection.anchorOffset,
  }
}

const BODY = 'The first ten lines end here. And the rest begins now.'
const AT = BODY.indexOf('And')

/** A page scroll that takes a section to the top of the view: what the split must not do. */
const tookToTheTop = () => scrolls.mock.calls.some(([options]) => (options as ScrollIntoViewOptions | undefined)?.block === 'start')

describe('a split leaves the caret at the cut (ADR 0242 §4)', () => {
  it('divides at the caret on ⌥⌘K and puts the caret in the new part’s heading, without taking the page anywhere', async () => {
    await openProject()
    const target = sections()[1]!
    act(() => studio().editSection(target.id, { body: BODY }))
    await flush()
    placeCaret('And the rest', AT)
    scrolls.mockClear()

    press(K)
    await flush()

    const created = sections()[2]!
    expect(sections()[1]!.body).toBe(BODY.slice(0, AT))
    expect(created.body).toBe(BODY.slice(AT))
    expect(caret()).toMatchObject({ sectionId: created.id, inHeading: true })
    expect(tookToTheTop()).toBe(false)
  })
})

describe('a join leaves the caret where the two met (ADR 0242 §4)', () => {
  it('joins on ⌥⇧⌘K, a blank line between two bodies written apart, the caret at the start of the second’s words', async () => {
    await openProject()
    const [, first, second] = sections()
    act(() => studio().editSection(first!.id, { body: 'The opening words.' }))
    act(() => studio().editSection(second!.id, { body: 'Written apart.' }))
    await flush()
    placeCaret('The opening words.', 3)
    scrolls.mockClear()

    press({ ...K, key: 'K', shiftKey: true })
    // The act is fetched at the first press (`features/session/joinSections.ts`).
    await act(async () => {
      await vi.dynamicImportSettled()
    })
    await flush()

    expect(sections()[1]!.id).toBe(first!.id)
    expect(sections()[1]!.body).toBe('The opening words.\n\nWritten apart.')
    expect(sections().some((section) => section.id === second!.id)).toBe(false)
    expect(caret()).toMatchObject({ sectionId: first!.id, inHeading: false, paragraph: 'Written apart.', offset: 0 })
    expect(tookToTheTop()).toBe(false)
  })
})

/* ---- moving a section, and restoring one (ADR 0242 §5) ----------------------- */

/** The section's own box on the page. */
const onPage = (id: string): Element | null => host!.querySelector(`.pc-section[data-section-id="${id}"]`)
/** The section's row in the tree. */
const treeRow = (id: string): HTMLElement | null => host!.querySelector<HTMLElement>(`[data-tree-section-id="${id}"]`)
const order = (): string[] => sections().map((section) => section.id)

/** What the one drag in flight carries, from its dragstart to its drop. */
let carried = new Map<string, string>()

/** A native drag the way a browser sends one, with the data it carries. */
function drag(type: 'dragstart' | 'dragover' | 'drop' | 'dragend', target: Element): void {
  if (type === 'dragstart') carried = new Map()
  const store = carried
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 8, clientY: 8 })
  Object.defineProperty(event, 'dataTransfer', {
    value: {
      effectAllowed: 'all',
      dropEffect: 'none',
      setData: (kind: string, value: string) => store.set(kind, value),
      getData: (kind: string) => store.get(kind) ?? '',
    },
  })
  act(() => {
    target.dispatchEvent(event)
  })
}

/** A mouse press on a control: down, up and the click, at its place. */
function pressControl(target: Element): void {
  const at = { bubbles: true, cancelable: true, clientX: 6, clientY: 6, button: 0 }
  act(() => {
    target.dispatchEvent(new MouseEvent('mousedown', at))
    target.dispatchEvent(new MouseEvent('mouseup', at))
    target.dispatchEvent(new MouseEvent('click', at))
  })
}

describe('a moved section shows itself where it now stands (ADR 0242 §5)', () => {
  it('moves the section the caret is in on ⌃⌘↓, keeps the caret at its place in the words, and pulses it once', async () => {
    Object.defineProperty(navigator, 'userAgent', { configurable: true, value: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)' })
    await openProject()
    const moving = sections()[1]!
    act(() => studio().editSection(moving.id, { body: 'Words of the second.' }))
    await flush()
    placeCaret('Words of the second.', 5)
    scrolls.mockClear()
    pulsed = []

    press({ key: 'ArrowDown', code: 'ArrowDown', keyCode: 40, ctrlKey: true, metaKey: true })
    await flush()

    expect(order().indexOf(moving.id)).toBe(2)
    expect(caret()).toMatchObject({ sectionId: moving.id, paragraph: 'Words of the second.', offset: 5 })
    expect(pulsed).toEqual([onPage(moving.id)])
    expect(tookToTheTop()).toBe(false)
  })

  it('moves the row the tree is on with Alt+↑, keeps the tree’s focus on it, and pulses the section on the page', async () => {
    await openProject()
    const moving = sections()[2]!
    const row = treeRow(moving.id)
    if (!row) throw new Error('no tree row for the section')
    act(() => row.focus())
    pulsed = []

    const chord = new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp', altKey: true, bubbles: true, cancelable: true })
    Object.defineProperty(chord, 'keyCode', { value: 38 })
    act(() => {
      row.dispatchEvent(chord)
    })
    await flush()

    expect(order().indexOf(moving.id)).toBe(1)
    expect(document.activeElement?.getAttribute('data-tree-section-id')).toBe(moving.id)
    expect(document.activeElement?.closest('.ProseMirror')).toBeNull()
    expect(pulsed).toEqual([onPage(moving.id)])
    expect(scrolls).toHaveBeenCalledWith(expect.objectContaining({ block: 'nearest' }))
  })

  it('pulses the section a drag dropped, in its new place', async () => {
    await openProject()
    const [, target, , moving] = sections()
    pulsed = []
    drag('dragstart', treeRow(moving!.id)!)
    drag('dragover', treeRow(target!.id)!)
    drag('drop', treeRow(target!.id)!)
    drag('dragend', treeRow(moving!.id)!)
    await flush()

    expect(order().indexOf(moving!.id)).toBe(1)
    expect(pulsed).toEqual([onPage(moving!.id)])
  })

  it('pulses a section restored from Cuts, in its old place, without taking the caret', async () => {
    await openProject()
    const [, removed, writing] = sections()
    act(() => studio().editSection(writing!.id, { body: 'Still writing here.' }))
    await flush()
    act(() => studio().removeSection(removed!.id))
    await flush()
    placeCaret('Still writing here.', 6)
    const cutsRow = [...host!.querySelectorAll<HTMLElement>('[role="treeitem"]')].find(
      (el) => el.querySelector('.pt-label')?.textContent === 'Cuts',
    )
    if (!cutsRow) throw new Error('no Cuts row in the tree')
    pressControl(cutsRow)
    // The panel is fetched when it is shown (ADR 0129).
    await act(async () => { await import('@/pages/editor/CutsTab') })
    await flush()
    const restore = host!.querySelector<HTMLElement>('.ed-cuts-restore')
    if (!restore) throw new Error('no Restore in the Cuts tray')
    pulsed = []
    scrolls.mockClear()

    pressControl(restore)
    await flush()

    expect(order().indexOf(removed!.id)).toBe(1)
    expect(pulsed).toEqual([onPage(removed!.id)])
    expect(caret()).toMatchObject({ sectionId: writing!.id, paragraph: 'Still writing here.', offset: 6 })
    expect(tookToTheTop()).toBe(false)
  })
})

/* ---- ⌘Z takes each act back as one step (ADR 0242 §7) ----------------------------- */

/**
 * THE PATH A ⌘Z TAKES, traced. The keydown bubbles from wherever focus is to AppShell's
 * one window listener, which asks `commandForEvent` for the row printing that key:
 * `edit.undo`, whose `run` is the provider's `undo`. That asks `routeUndo` which ledger
 * holds the newest step. Every act below lands through `commitSnapshot`, with no
 * coalescing key, as one studio step stamped with where the canvas stood before it and after;
 * the canvas takes the words as one step of its own history. So the newest step is the act's, the
 * route is the provider's, and one step back is the whole act, the Cuts tray included.
 *
 * Each test edits a section first, as its own step, and ends equal to the state after
 * that edit: one ⌘Z took the act back and nothing before it.
 */
describe('⌘Z takes each section act back as one step (ADR 0242 §7)', () => {
  const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)'
  // On a Mac, ⌥ changes the character a letter types; the studio matches the key's place.
  const SPLIT = { key: '\u02DA', code: 'KeyK', keyCode: 75, metaKey: true, altKey: true }
  const JOIN = { ...SPLIT, key: '\uF8FF', shiftKey: true }
  const UNDO = { key: 'z', code: 'KeyZ', keyCode: 90, metaKey: true }
  const DOWN = { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40, ctrlKey: true, metaKey: true }

  /** What the writer sees of the piece: each section's words, in order. */
  const shape = () => sections().map(({ id, title, role, body }) => ({ id, title, role, body }))
  const cutCount = () => studio().cuts(studio().activeDocument!.id).length

  async function openOnAMac(): Promise<void> {
    Object.defineProperty(navigator, 'userAgent', { configurable: true, value: MAC })
    await openProject()
  }

  async function undoOnce(): Promise<void> {
    press(UNDO)
    await flush()
  }

  it('takes back a split', async () => {
    await openOnAMac()
    const target = sections()[1]!
    act(() => studio().editSection(target.id, { body: BODY }))
    await flush()
    const before = shape()
    placeCaret('And the rest', AT)
    press(SPLIT)
    await flush()
    expect(sections()).toHaveLength(before.length + 1)

    await undoOnce()

    expect(shape()).toEqual(before)
    expect(onPage(target.id)?.querySelector('.pc-para')?.textContent).toBe(BODY)
  })

  it('takes back a join, and the second section is there again with its own title', async () => {
    await openOnAMac()
    const [, first, second] = sections()
    act(() => studio().editSection(first!.id, { body: 'The opening words.' }))
    act(() => studio().editSection(second!.id, { body: 'Written apart.' }))
    await flush()
    const before = shape()
    placeCaret('The opening words.', 3)
    press(JOIN)
    await flush()
    expect(sections()).toHaveLength(before.length - 1)

    await undoOnce()

    expect(shape()).toEqual(before)
    expect(onPage(second!.id)).not.toBeNull()
  })

  it('takes back a move', async () => {
    await openOnAMac()
    const moving = sections()[1]!
    act(() => studio().editSection(moving.id, { body: 'Words of the second.' }))
    await flush()
    const before = shape()
    placeCaret('Words of the second.', 5)
    press(DOWN)
    await flush()
    expect(order().indexOf(moving.id)).toBe(2)

    await undoOnce()

    expect(shape()).toEqual(before)
  })

  it('takes back a move made from the tree, pressed from the tree', async () => {
    await openOnAMac()
    const moving = sections()[2]!
    act(() => studio().editSection(moving.id, { body: 'Words of the third.' }))
    await flush()
    const before = shape()
    const row = treeRow(moving.id)
    if (!row) throw new Error('no tree row for the section')
    act(() => row.focus())
    press({ ...DOWN, key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 })
    await flush()
    expect(order().indexOf(moving.id)).toBe(1)
    expect(document.activeElement?.getAttribute('data-tree-section-id')).toBe(moving.id)

    await undoOnce()

    expect(shape()).toEqual(before)
  })

  it('takes back a remove, and the Cut leaves the tray with it', async () => {
    await openOnAMac()
    const removing = sections()[1]!
    act(() => studio().editSection(removing.id, { body: 'Kept words.' }))
    await flush()
    const before = shape()
    const cutsBefore = cutCount()
    const remove = host!.querySelector<HTMLElement>(`[aria-label="Remove ${removing.title}"]`)
    if (!remove) throw new Error('no Remove on the section')
    pressControl(remove)
    await flush()
    expect(order()).not.toContain(removing.id)
    expect(cutCount()).toBe(cutsBefore + 1)

    await undoOnce()

    expect(shape()).toEqual(before)
    expect(cutCount()).toBe(cutsBefore)
  })

  it('takes back a restore from Cuts, and the Cut is in the tray again', async () => {
    await openOnAMac()
    const removed = sections()[1]!
    act(() => studio().removeSection(removed.id))
    await flush()
    act(() => studio().editSection(sections()[1]!.id, { body: 'Written after the cut.' }))
    await flush()
    const before = shape()
    const cutsBefore = cutCount()
    const cutsRow = [...host!.querySelectorAll<HTMLElement>('[role="treeitem"]')].find(
      (el) => el.querySelector('.pt-label')?.textContent === 'Cuts',
    )
    if (!cutsRow) throw new Error('no Cuts row in the tree')
    pressControl(cutsRow)
    // The panel is fetched when it is shown (ADR 0129).
    await act(async () => { await import('@/pages/editor/CutsTab') })
    await flush()
    const restore = host!.querySelector<HTMLElement>('.ed-cuts-restore')
    if (!restore) throw new Error('no Restore in the Cuts tray')
    pressControl(restore)
    await flush()
    expect(order()).toContain(removed.id)
    expect(cutCount()).toBe(cutsBefore - 1)

    await undoOnce()

    expect(shape()).toEqual(before)
    expect(cutCount()).toBe(cutsBefore)
  })

  it('takes back an added section', async () => {
    await openOnAMac()
    const after = sections()[1]!
    act(() => studio().editSection(after.id, { body: 'Before the new one.' }))
    await flush()
    const before = shape()
    const add = host!.querySelector<HTMLElement>(`[aria-label="Add section after ${after.title}"]`)
    if (!add) throw new Error('no Add section after on the section')
    pressControl(add)
    await flush()
    expect(sections()).toHaveLength(before.length + 1)

    await undoOnce()

    expect(shape()).toEqual(before)
  })
})
