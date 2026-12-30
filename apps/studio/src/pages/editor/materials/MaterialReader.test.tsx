/**
 * The material's own page and the pane beside the writing (ADR 0031, ADR 0040, rebuilt by
 * ADR 0244 §3).
 *
 * What these pin is the records' promises, not the pixels:
 *
 *  - the body is a PAGE that is read, not a text box: nothing typed changes it, words in
 *    it are selected, and "Edit" on its ⋮ makes it editable until a click away or Escape, with no
 *    button of its own, and text pasted into an empty material is the page at once;
 *  - the pane shows ONE material, named by its header, with Used or Unused under the
 *    name; no accordion, no filter, no "+", no empty state (the Navigator's Materials
 *    branch is the one list);
 *  - the header and the bar under it (the linking banner, the acts on the words in hand)
 *    sit outside the pane's one scroll area, which holds the page and what follows it;
 *  - a link is completed from a selection in either place through the same code.
 *
 * Every press is sent the way a browser sends it (`testBrowserEvents.ts`).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { type MarkedPassage, type MaterialItem, type MaterialPassageLink } from '@katib/core'
import { expectAxeClean } from '@/testA11y'
import { tooltipTextOf } from '@/testTooltip'
import { browserClick, browserDoubleClick, pressKey } from '@/testBrowserEvents'
import { lazyViewReady } from '@/testLazyReady'
import { MaterialView, materialName } from './MaterialReader'
import { ReadBesidePane, type ReadBesidePaneProps } from './ReadBesidePane'
import { selectInPage } from './pageText'

const MATERIAL: MaterialItem = {
  id: 'm1',
  title: 'INSAG-7 report',
  sources: [{ id: 's1', text: 'IAEA, 1992' }],
  body: 'The commission found a positive void coefficient at low power.',
}

const MATERIAL_B: MaterialItem = {
  id: 'm2',
  title: 'Interview transcript',
  sources: [],
  body: 'Operators described a warning that came too late.',
}

const LINK: MaterialPassageLink = {
  id: 'l1',
  material: { id: 'ma', materialId: 'm1', start: 4, end: 14, quote: 'commission', prefix: '', suffix: '', state: 'attached' },
  manuscript: { id: 'mb', sectionId: 's1', start: 0, end: 8, quote: 'reactor', prefix: '', suffix: '', state: 'attached' },
  createdAt: '2026-08-17T00:00:00.000Z',
}

let host: HTMLDivElement
let root: Root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() })
  host = document.createElement('div')
  document.body.appendChild(host)
  act(() => {
    root = createRoot(host)
  })
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  document.body.replaceChildren()
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

const NOOP = () => undefined
const shared = {
  material: MATERIAL,
  documentWord: 'script',
  onEdit: NOOP,
  passageLinks: [] as MaterialPassageLink[],
  markedPassages: [] as MarkedPassage[],
  keywordSuggestions: [] as string[],
  onMarkPassage: NOOP,
  onUnmarkPassage: NOOP,
  onInsertPassage: NOOP,
  insertUnavailableReason: null,
  passageTarget: null,
  onCancelPassageTarget: NOOP,
  onLinkPassage: () => null,
  onJumpPassage: NOOP,
  onUnlinkPassage: NOOP,
  onAddSource: NOOP,
  onEditSource: NOOP,
  onRemoveSource: NOOP,
  onMoveSource: NOOP,
  onRemove: NOOP,
  fileActs: { open: NOOP, download: NOOP, replace: NOOP },
  focusToken: 0,
}

type ViewProps = Parameters<typeof MaterialView>[0]
const renderView = (overrides: Partial<ViewProps> = {}) => {
  act(() => {
    root.render(<MaterialView {...shared} {...overrides} />)
  })
}

function paneProps(overrides: Partial<ReadBesidePaneProps> = {}): ReadBesidePaneProps {
  return {
    ...shared,
    onClose: NOOP,
    onOpenFull: NOOP,
    onResizeStart: NOOP,
    resizerValue: 416,
    resizerMin: 288,
    resizerMax: 640,
    resizerDefault: 416,
    onResizerChange: NOOP,
    materials: [MATERIAL],
    onShow: NOOP,
    addRows: [],
    ...overrides,
  }
}
const renderPane = (overrides: Partial<ReadBesidePaneProps> = {}) => {
  act(() => {
    root.render(<ReadBesidePane {...paneProps(overrides)} />)
  })
}

/** The body, read or being edited. */
const page = (): HTMLElement => host.querySelector<HTMLElement>('.mr-page')!
const buttonNamed = (text: string): HTMLButtonElement | undefined =>
  [...host.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent === text)
/** Select words in the page as a mouse or the keyboard does: a DOM range, then the event. */
function select(start: number, end: number): void {
  act(() => {
    selectInPage(page(), start, end)
    document.dispatchEvent(new Event('selectionchange'))
  })
}
/**
 * Wait for what the reader fetches the first time it shows (`actsOnWords.tsx`): the acts
 * at the words (`.mr-selection-acts`) or the band a waiting link takes them in (`.mr-target`).
 */
const shown = (selector: '.mr-selection-acts' | '.mr-target') => lazyViewReady(() => host, selector)
/** Open the material's ⋮ and pick a row by its words. */
function menuRow(label: string): HTMLElement {
  browserClick(host.querySelector('.mr-menu'))
  const row = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((r) => r.textContent === label)
  if (!row) throw new Error(`no "${label}" in the ⋮`)
  return row
}
/** Type into the edited page: the browser changes the text, then tells React. */
function typeInto(target: HTMLElement, text: string): void {
  act(() => {
    target.textContent = text
    target.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }))
  })
}

/** Type into a field: React reads the value through the prototype's own setter. */
function typeValue(input: HTMLInputElement, text: string): void {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!
  act(() => {
    descriptor.set?.call(input, text)
    input.dispatchEvent(new InputEvent('input', { bubbles: true, data: text }))
  })
}

describe('the body is a page that is read, not a text box (ADR 0244 §3)', () => {
  it('renders the document as the page, with no text box anywhere on it', () => {
    renderView()
    expect(host.querySelector('textarea')).toBeNull()
    expect(page().textContent).toBe(MATERIAL.body)
    expect(page().getAttribute('role')).toBe('textbox')
    expect(page().getAttribute('aria-readonly')).toBe('true')
    expect(page().getAttribute('aria-label')).toBe('INSAG-7 report — the source’s text')
    // It takes a caret, so the keyboard selects words in it the way a mouse does.
    expect(page().tabIndex).toBe(0)
  })

  it('refuses every change typed, pasted or dropped into the page being read', () => {
    const onEdit = vi.fn()
    renderView({ onEdit })
    for (const inputType of ['insertText', 'insertFromPaste', 'insertFromDrop', 'deleteContentBackward']) {
      const typed = new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType, data: 'x' })
      act(() => {
        page().dispatchEvent(typed)
      })
      expect(typed.defaultPrevented).toBe(true)
    }
    expect(onEdit).not.toHaveBeenCalled()
  })

  it('puts the words back if anything typed got past the guard', () => {
    const onEdit = vi.fn()
    renderView({ onEdit })
    act(() => {
      page().textContent = 'overwritten'
      page().dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: 'x' }))
    })
    expect(page().textContent).toBe(MATERIAL.body)
    expect(onEdit).not.toHaveBeenCalled()
  })

  it('names the page by the heading the writer renames in place, and "Title" is its field', () => {
    const onEdit = vi.fn()
    renderView({ onEdit })
    const title = host.querySelector<HTMLInputElement>('#mv-m1-title')!
    expect(title.closest('h2')).not.toBeNull()
    expect(title.value).toBe('INSAG-7 report')
    expect(title.getAttribute('aria-label')).toBe('Title')
    expect(title.placeholder).toBe('e.g. a report or interview')
    typeValue(title, 'A renamed report')
    expect(onEdit).toHaveBeenCalledWith('m1', { title: 'A renamed report' })
  })

  it('puts where it came from below the document, never above it', () => {
    renderView()
    const sources = host.querySelector('.mr-sources')!
    expect(host.querySelector('.mr-sources__title')?.textContent).toBe('Sources')
    expect(page().compareDocumentPosition(sources) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  // The 2026-08-21 audit's (k): no "Read beside" control of its own. The pane opens from
  // the status bar, View ▸ Read beside and the material's row in the tree.
  it('carries no "Read beside" control of its own', () => {
    renderView()
    expect([...host.querySelectorAll('button')].some((b) => /read beside/i.test(b.textContent ?? ''))).toBe(false)
  })
})

describe('Edit, and its end: changing the text is an act, from the ⋮ (ADR 0244 §3)', () => {
  it('offers Edit, then Remove after a separator, on the page\'s ⋮', () => {
    renderView()
    const kebab = host.querySelector<HTMLButtonElement>('.mr-menu')!
    expect(kebab.getAttribute('aria-label')).toBe('More actions for INSAG-7 report')
    expect(tooltipTextOf(kebab)).toBe('More actions')
    browserClick(kebab)
    const menu = document.querySelector('[role="menu"]')!
    expect([...menu.children].map((row) => row.getAttribute('role') === 'separator' ? '—' : row.textContent)).toEqual([
      'Edit',
      'Compare with the script',
      '—',
      'Remove "INSAG-7 report"',
    ])
  })

  it('makes the page editable on Edit, takes typing to the record, and ends on Escape', () => {
    const onEdit = vi.fn()
    renderView({ onEdit })
    expect(buttonNamed('Done')).toBeUndefined()
    browserClick(menuRow('Edit'))

    const editing = page()
    expect(editing.classList.contains('mr-page--editing')).toBe(true)
    expect(editing.getAttribute('contenteditable')).toBe('plaintext-only')
    expect(editing.hasAttribute('aria-readonly')).toBe(false)
    expect(editing.textContent).toBe(MATERIAL.body)
    expect(document.activeElement).toBe(editing)

    typeInto(editing, 'The commission found it.')
    expect(onEdit).toHaveBeenCalledWith('m1', { body: 'The commission found it.' })
    expect(buttonNamed('Done')).toBeUndefined()

    act(() => void pressKey(page(), 'Escape'))
    expect(page().classList.contains('mr-page--editing')).toBe(false)
    expect(page().getAttribute('aria-readonly')).toBe('true')
  })

  it('shows the acts at words selected while the text is typed, as in the page being read, and once the drag ends', async () => {
    renderView()
    browserClick(menuRow('Edit'))
    act(() => void page().dispatchEvent(new MouseEvent('pointerdown', { bubbles: true })))
    select(4, 14)
    expect(host.querySelector('.mr-selection-acts')).toBeNull()
    act(() => void document.dispatchEvent(new MouseEvent('pointerup', { bubbles: true })))
    await shown('.mr-selection-acts')
    expect(page().classList.contains('mr-page--editing')).toBe(true)
  })

  it('ends the edit when the writer clicks away, as a text field does', () => {
    renderView()
    browserClick(menuRow('Edit'))
    expect(page().classList.contains('mr-page--editing')).toBe(true)
    act(() => page().blur())
    expect(page().classList.contains('mr-page--editing')).toBe(false)
  })

  it('makes text pasted into an empty material the page at once, so its words can be taken', () => {
    const onEdit = vi.fn()
    renderView({ material: { ...MATERIAL, body: '' }, onEdit })
    const editing = page()
    act(() => {
      editing.textContent = 'Pasted from the report.'
      editing.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste' }))
    })
    expect(onEdit).toHaveBeenCalledWith('m1', { body: 'Pasted from the report.' })
    renderView({ material: { ...MATERIAL, body: 'Pasted from the report.' }, onEdit })
    expect(page().classList.contains('mr-page--editing')).toBe(false)
    expect(page().textContent).toBe('Pasted from the report.')
  })

  it('keeps the writer\'s own typing, and takes a change from outside the page (⌘Z)', () => {
    renderView()
    browserClick(menuRow('Edit'))
    typeInto(page(), 'Typed here.')
    // The record comes back with what was typed: the page is left alone.
    const typed = page()
    renderView({ material: { ...MATERIAL, body: 'Typed here.' } })
    expect(page()).toBe(typed)
    expect(page().textContent).toBe('Typed here.')
    // An undo from outside: the page takes the body again.
    renderView({ material: MATERIAL })
    expect(page().textContent).toBe(MATERIAL.body)
  })

  it('ends the edit when the writer goes to its ⋮, a click away like any other', () => {
    renderView()
    browserClick(menuRow('Edit'))
    browserClick(host.querySelector('.mr-menu'))
    expect(page().classList.contains('mr-page--editing')).toBe(false)
    const rows = [...document.querySelectorAll('[role="menuitem"]')].map((row) => row.textContent)
    expect(rows).toEqual(['Edit', 'Remove "INSAG-7 report"'])
  })

  it('removes the material from its ⋮', () => {
    const onRemove = vi.fn()
    renderView({ onRemove })
    browserClick(menuRow('Remove "INSAG-7 report"'))
    expect(onRemove).toHaveBeenCalledWith('m1')
  })

  it('opens a new, empty material ready for its text, with the hint and no button of its own', () => {
    renderView({ material: { ...MATERIAL, body: '' } })
    expect(page().classList.contains('mr-page--editing')).toBe(true)
    expect(page().getAttribute('aria-placeholder')).toBe('Paste the research document here.')
    expect(buttonNamed('Done')).toBeUndefined()
  })

  it('says the page is empty, in the same words, once an empty material is not being edited', () => {
    renderView({ material: { ...MATERIAL, body: '' } })
    act(() => void pressKey(page(), 'Escape'))
    expect(host.querySelector('.mr-page__empty')?.textContent).toBe('Paste the research document here.')
  })

  it('carries no hint once the body holds text', () => {
    renderView()
    expect(page().hasAttribute('aria-placeholder')).toBe(false)
    expect(host.querySelector('.mr-page__empty')).toBeNull()
  })
})

describe('what the page also carries (ADR 0040 Addendum)', () => {
  it('lists which sections this source feeds, jumps to one and unlinks it', () => {
    const jump = vi.fn()
    const unlink = vi.fn()
    renderView({
      sectionLinks: [{ linkId: 'l1', sectionId: 's1', title: 'Cold open' }],
      onJumpSection: jump,
      onUnlinkSection: unlink,
    })
    expect(host.querySelector('.mr-section-links__title')?.textContent).toBe('Linked to 1 section')
    const open = host.querySelector<HTMLButtonElement>('.mr-section-link__open')!
    const remove = host.querySelector<HTMLButtonElement>('.mr-section-link__remove')!
    expect(open.textContent).toBe('Cold open')
    expect(remove.getAttribute('aria-label')).toBe('Unlink INSAG-7 report from Cold open')
    browserClick(open)
    expect(jump).toHaveBeenCalledWith('s1')
    browserClick(remove)
    expect(unlink).toHaveBeenCalledWith('l1')
  })

  it('says nothing when the source feeds no section yet', () => {
    renderView()
    expect(host.querySelector('.mr-section-links')).toBeNull()
  })

  it('re-pins a DETACHED source end to words selected in the page ("Reattach source")', () => {
    const repin = vi.fn()
    const detached: MaterialPassageLink = { ...LINK, material: { ...LINK.material, state: 'detached' } }
    renderView({ passageLinks: [detached], onRepinPassage: repin })
    const reattach = buttonNamed('Reattach source')!
    expect(reattach.disabled).toBe(true)
    select(4, 14)
    expect(reattach.disabled).toBe(false)
    browserClick(reattach)
    expect(repin).toHaveBeenCalledWith('l1', 'm1', 4, 14)
  })
})

describe('the pane shows ONE material (ADR 0244 §3)', () => {
  it('is named for the material, with its title as the heading of a dock\'s header', () => {
    renderPane()
    const pane = host.querySelector<HTMLElement>('.mr-pane')!
    expect(pane.tagName).toBe('ASIDE')
    expect(pane.getAttribute('aria-label')).toBe('INSAG-7 report')
    // The header is a dock's header (`.ed-dock-head`), one line: Scrivener's header bar
    // holds the document's title and its icons, and nothing under the title. Used or
    // Unused is the tree row's note, where the list is (ADR 0026).
    expect(host.querySelector('.mr-pane__head')?.classList.contains('ed-dock-head')).toBe(true)
    const heading = host.querySelector('.mr-pane__head h2')!
    expect(heading.textContent).toBe('INSAG-7 report')
    expect(heading.matches('[dir]') || heading.querySelector('[dir]') !== null).toBe(true)
    expect(host.querySelector('.mr-pane__usage')).toBeNull()
  })

  it('shows one material: no accordion, no filter, the list behind the chevron beside its title', () => {
    renderPane()
    expect(host.querySelectorAll('.mr-page')).toHaveLength(1)
    expect(
      host.querySelector('[aria-expanded="true"], [aria-expanded="false"]:not(.mr-menu):not(.mr-pane__switch)'),
    ).toBeNull()
    expect(host.querySelector('input[type="radio"], [role="radiogroup"]')).toBeNull()
    expect(host.querySelector('.mr-pane__add')).toBeNull()
    expect(host.textContent).not.toContain('No materials yet')
    const chevron = host.querySelector<HTMLButtonElement>('.mr-pane__switch')!
    expect(chevron.getAttribute('aria-label')).toBe('Materials')
    expect(chevron.getAttribute('aria-haspopup')).toBe('menu')
    expect(tooltipTextOf(chevron)).toBe('Materials')
  })

  it('switches from the chevron: every material by its title and kind, the one showing ticked, then the ways in', () => {
    const onShow = vi.fn()
    const addPaste = vi.fn()
    const second = { ...MATERIAL, id: 'm2', title: 'Ministry page', address: 'https://example.org' }
    renderPane({
      materials: [MATERIAL, second],
      onShow,
      addRows: [{ kind: 'action', id: 'material.add-paste', label: 'Paste text', run: addPaste }],
    })
    browserClick(host.querySelector('.mr-pane__switch'))
    const menu = document.querySelector('[role="menu"][aria-label="Materials"]')!
    const rows = [...menu.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]')]
    expect(rows.map((row) => row.querySelector('.ed-menu-label')?.textContent)).toEqual([
      'INSAG-7 report · Text',
      'Ministry page · Web address',
    ])
    expect(rows.map((row) => row.getAttribute('aria-checked'))).toEqual(['true', 'false'])
    expect([...menu.querySelectorAll('[role="menuitem"]')].map((row) => row.textContent)).toEqual(['Paste text'])
    browserClick(rows[1])
    expect(onShow).toHaveBeenCalledWith('m2')
  })

  it('with no material, opens empty: its name, the empty line, and "Add material" with the ways in', async () => {
    const addPaste = vi.fn()
    renderPane({
      material: null,
      materials: [],
      addRows: [{ kind: 'action', id: 'material.add-paste', label: 'Paste text', run: addPaste }],
      takeFocus: 'add',
    })
    expect(host.querySelector('.mr-pane')?.getAttribute('aria-label')).toBe('Materials')
    expect(host.querySelector('.mr-pane__title')?.textContent).toBe('Materials')
    expect(host.querySelector('.w-empty')?.textContent).toBe('No materials yet')
    const add = host.querySelector<HTMLButtonElement>('.mr-pane__add')!
    expect(add.textContent).toBe('Add material')
    expect(document.activeElement).toBe(add)
    // Nothing to open in full and no ⋮ with nothing shown; the close stays.
    expect(host.querySelector('.mr-pane__open, .mr-menu, .mr-pane__switch')).toBeNull()
    expect(host.querySelector('.mr-pane__close')).not.toBeNull()
    browserClick(add)
    const row = document.querySelector<HTMLElement>('[role="menu"][aria-label="Add material"] [role="menuitem"]')!
    expect(row.textContent).toBe('Paste text')
    browserClick(row)
    expect(addPaste).toHaveBeenCalledOnce()
    await expectAxeClean(host)
  })

  it('shows the FULL body, however long', () => {
    const long = Array.from({ length: 5000 }, (_, i) => 'abcdefghij'[i % 10]).join('')
    renderPane({ material: { ...MATERIAL, body: long } })
    expect(page().textContent).toHaveLength(5000)
  })

  it('names an untitled material in the writer\'s own words', () => {
    renderPane({ material: { ...MATERIAL, title: '   ' } })
    expect(host.querySelector('.mr-pane__title')?.textContent).toBe('Untitled material')
    expect(host.querySelector('.mr-pane')?.getAttribute('aria-label')).toBe('Untitled material')
  })

  it('opens in full from an icon on its header, named on hover', () => {
    const openFull = vi.fn()
    renderPane({ onOpenFull: openFull })
    const open = host.querySelector<HTMLButtonElement>('.mr-pane__open')!
    expect(open.getAttribute('aria-label')).toBe('Open in full')
    expect(open.textContent).toBe('')
    expect(tooltipTextOf(open)).toBe('Open in full')
    browserClick(open)
    expect(openFull).toHaveBeenCalledWith('m1')
  })

  it('closes from its header', () => {
    const close = vi.fn()
    renderPane({ onClose: close })
    const closeButton = host.querySelector<HTMLButtonElement>('.mr-pane__close')!
    expect(closeButton.getAttribute('aria-label')).toBe('Close the materials pane')
    browserClick(closeButton)
    expect(close).toHaveBeenCalled()
  })

  it('keeps its header acts in one order, editing or not: the list, Open in full, the ⋮, Close', () => {
    renderPane()
    browserClick(menuRow('Edit'))
    const acts = [...host.querySelectorAll<HTMLButtonElement>('.mr-pane__head button')].map(
      (b) => b.getAttribute('aria-label') ?? b.textContent,
    )
    expect(acts).toEqual(['Materials', 'Open in full', 'More actions for INSAG-7 report', 'Close the materials pane'])
  })

  it('is edited the same way the page is: Edit on its ⋮, ended by Escape', () => {
    const onEdit = vi.fn()
    renderPane({ onEdit })
    browserClick(menuRow('Edit'))
    expect(page().getAttribute('contenteditable')).toBe('plaintext-only')
    typeInto(page(), 'Updated reading')
    expect(onEdit).toHaveBeenCalledWith('m1', { body: 'Updated reading' })
    act(() => void pressKey(page(), 'Escape'))
    expect(page().getAttribute('aria-readonly')).toBe('true')
  })

  it('removes the material from its ⋮', () => {
    const onRemove = vi.fn()
    renderPane({ onRemove })
    browserClick(menuRow('Remove "INSAG-7 report"'))
    expect(onRemove).toHaveBeenCalledWith('m1')
  })

  it('renames through the heading\'s double-click, the studio\'s inline rename', () => {
    const onEdit = vi.fn()
    renderPane({ onEdit })
    browserDoubleClick(host.querySelector('.mr-pane__title'))
    const input = host.querySelector<HTMLInputElement>('.mr-pane__title-input')!
    expect(input.value).toBe('INSAG-7 report')
    expect(input.getAttribute('aria-label')).toBe('Title')
    expect(document.activeElement).toBe(input)
    typeValue(input, 'A renamed source')
    pressKey(input, 'Enter')
    expect(onEdit).toHaveBeenCalledWith('m1', { title: 'A renamed source' })
  })

  it('opens the rename EMPTY for an untitled material, and a click away commits nothing', () => {
    const onEdit = vi.fn()
    renderPane({ material: { ...MATERIAL, title: '' }, onEdit })
    browserDoubleClick(host.querySelector('.mr-pane__title'))
    const input = host.querySelector<HTMLInputElement>('.mr-pane__title-input')!
    expect(input.value).toBe('')
    act(() => input.blur())
    expect(onEdit).not.toHaveBeenCalled()
  })

  it('starts afresh with the next material, and keeps its divider', () => {
    renderPane()
    const divider = host.querySelector('[role="separator"]')
    browserClick(menuRow('Edit'))
    expect(page().classList.contains('mr-page--editing')).toBe(true)
    renderPane({ material: MATERIAL_B })
    expect(host.querySelector('.mr-pane__title')?.textContent).toBe('Interview transcript')
    expect(page().textContent).toBe(MATERIAL_B.body)
    expect(page().classList.contains('mr-page--editing')).toBe(false)
    expect(host.querySelector('[role="separator"]')).toBe(divider)
  })

  it('keeps its own DOM ids apart from the page\'s, so a lookup never focuses the wrong mount', () => {
    renderPane()
    expect(host.querySelector('#mr-pane-m1-body')).toBe(page())
    expect(host.querySelector('#mr-pane-m1-source-s1')).not.toBeNull()
    expect(host.querySelector('#mv-m1-source-s1')).toBeNull()
  })
})

describe('the pane scrolls once, under a header that stays (ADR 0244 §4)', () => {
  it('puts the divider, the header and a waiting link outside the one scroll area, and no bar otherwise', async () => {
    renderPane({ passageTarget: { sectionId: 's1', start: 0, end: 8, quote: 'reactor' } })
    await shown('.mr-target')
    const pane = host.querySelector('.mr-pane')!
    const body = host.querySelector('.mr-pane__body')!
    const partsOf = () => [...pane.children].map((child) => [...child.classList].find((name) => name.startsWith('mr-') || name === 'ed-resizer'))
    expect(partsOf()).toEqual(['ed-resizer', 'mr-pane__head', 'mr-pane__link', 'mr-pane__body'])
    expect(body.contains(host.querySelector('.mr-pane__head'))).toBe(false)
    expect(body.contains(host.querySelector('.mr-target'))).toBe(false)
    expect(body.contains(page())).toBe(true)
    expect(body.contains(host.querySelector('.mr-sources'))).toBe(true)
    // With no link waiting, nothing stands between the header and the text: the acts on
    // words appear at the words, inside the body, only once words are selected.
    renderPane()
    expect(partsOf()).toEqual(['ed-resizer', 'mr-pane__head', 'mr-pane__body'])
    expect(host.querySelector('.mr-selection-acts')).toBeNull()
    select(4, 14)
    await shown('.mr-selection-acts')
    expect(body.contains(host.querySelector('.mr-selection-acts'))).toBe(true)
  })
})

describe('sources: a list below the body (ADR 0170)', () => {
  const MANY: MaterialItem = {
    ...MATERIAL,
    sources: [
      { id: 's1', text: 'IAEA, INSAG-7, 1992' },
      { id: 's2', text: 'https://example.org/report' },
      { id: 's3', text: 'مقابلة، ١٢ مايو' },
    ],
  }
  const sourceInputs = (): HTMLInputElement[] => [...host.querySelectorAll<HTMLInputElement>('.mr-source__input')]
  const actNamed = (label: string): HTMLButtonElement =>
    host.querySelector<HTMLButtonElement>(`.mr-source__actions [aria-label="${label}"]`)!

  it('renders every source in its own order, each named by its position', () => {
    renderPane({ material: MANY })
    expect(sourceInputs().map((input) => input.value)).toEqual([
      'IAEA, INSAG-7, 1992',
      'https://example.org/report',
      'مقابلة، ١٢ مايو',
    ])
    expect(sourceInputs().map((input) => input.getAttribute('aria-label'))).toEqual([
      'Source 1 of 3',
      'Source 2 of 3',
      'Source 3 of 3',
    ])
    expect(sourceInputs()[0]!.placeholder).toBe('Link or citation')
  })

  it('types into one row, and only that row\'s id reaches onEditSource', () => {
    const onEditSource = vi.fn()
    renderPane({ material: MANY, onEditSource })
    typeValue(sourceInputs()[1]!, 'A new citation')
    expect(onEditSource).toHaveBeenCalledWith('m1', 's2', 'A new citation')
  })

  it('adds another source from the one button after the last row, or from Shift-Enter in a row', () => {
    const onAddSource = vi.fn()
    renderPane({ material: MANY, onAddSource })
    const add = host.querySelector<HTMLButtonElement>('.mr-sources__add')!
    expect(add.textContent).toBe('Add another source')
    browserClick(add)
    expect(onAddSource).toHaveBeenCalledWith('m1')
    pressKey(sourceInputs()[2], 'Enter', { shiftKey: true })
    expect(onAddSource).toHaveBeenCalledTimes(2)
  })

  it('offers Add another source even when the material records none yet', () => {
    renderPane({ material: MATERIAL_B })
    expect(host.querySelector('.mr-sources__add')).not.toBeNull()
    expect(sourceInputs()).toHaveLength(0)
  })

  it('removes one row, and moves rows up and down without falling off either end', () => {
    const onRemoveSource = vi.fn()
    const onMoveSource = vi.fn()
    renderPane({ material: MANY, onRemoveSource, onMoveSource })
    browserClick(actNamed('Remove source 2 of 3'))
    expect(onRemoveSource).toHaveBeenCalledWith('m1', 's2')
    browserClick(actNamed('Move source 2 of 3 up'))
    expect(onMoveSource).toHaveBeenCalledWith('m1', 's2', -1)
    browserClick(actNamed('Move source 2 of 3 down'))
    expect(onMoveSource).toHaveBeenCalledWith('m1', 's2', 1)
    expect(actNamed('Move source 1 of 3 up').disabled).toBe(true)
    expect(actNamed('Move source 3 of 3 down').disabled).toBe(true)
  })

  // ADR 0170 retired ADR 0080's six Sourcing/Rights fields; nothing brings them back.
  it('renders no Sourcing or Rights fields', () => {
    renderPane({ material: MANY })
    for (const id of ['acquisition', 'access-limits', 'unknowns', 'licence-source', 'licence-note', 'expires-on']) {
      expect(host.querySelector(`#mr-pane-m1-${id}`)).toBeNull()
    }
    expect(host.textContent).not.toContain('Rights')
  })
})

describe('linking stays ADR 0020, completed from the pane', () => {
  const target = { sectionId: 's1', start: 0, end: 8, quote: 'reactor' }

  it('states the pending target once, in the band under the header', async () => {
    renderPane({ passageTarget: target })
    await shown('.mr-target')
    expect(host.querySelectorAll('.mr-target')).toHaveLength(1)
    expect(host.querySelector('.mr-pane__link .mr-target__label')?.textContent).toBe('Linking from the script')
    expect(host.querySelector('.mr-target__quote')?.textContent).toContain('reactor')
    expect(host.querySelector('.mr-target__how')?.textContent).toBe(
      'Select the words in this source that those words rest on, then link them.',
    )
  })

  it('enables Link selection only for words selected in the page, and passes them on', async () => {
    const link = vi.fn(() => 'new-link')
    renderPane({ passageTarget: target, onLinkPassage: link })
    await shown('.mr-target')
    const button = buttonNamed('Link selection')!
    expect(button.disabled).toBe(true)
    select(4, 14)
    expect(button.disabled).toBe(false)
    browserClick(button)
    expect(link).toHaveBeenCalledWith('m1', 4, 14)
  })

  it('refuses a caret: a link needs words', async () => {
    renderPane({ passageTarget: target })
    await shown('.mr-target')
    select(6, 6)
    expect(buttonNamed('Link selection')!.disabled).toBe(true)
  })

  it('keeps the words in hand when the press on Link selection moves the selection', async () => {
    const link = vi.fn(() => null)
    renderPane({ passageTarget: target, onLinkPassage: link })
    await shown('.mr-target')
    select(4, 14)
    // A press on a button takes the document's selection out of the page; the words the
    // writer picked are still the ones linked.
    act(() => {
      document.getSelection()?.removeAllRanges()
      document.dispatchEvent(new Event('selectionchange'))
    })
    browserClick(buttonNamed('Link selection'))
    expect(link).toHaveBeenCalledWith('m1', 4, 14)
  })

  it('cancels from the banner and puts the caret back in the page', async () => {
    const cancel = vi.fn()
    renderPane({ passageTarget: target, onCancelPassageTarget: cancel })
    await shown('.mr-target')
    browserClick(buttonNamed('Cancel'))
    expect(cancel).toHaveBeenCalled()
    expect(document.activeElement).toBe(page())
  })

  it('takes the caret when a link starts', () => {
    renderPane({ passageTarget: target, focusToken: 0 })
    expect(document.activeElement).not.toBe(page())
    renderPane({ passageTarget: target, focusToken: 1 })
    expect(document.activeElement).toBe(page())
  })

  it('shows each link with both quotes and both ends\' states, and offers no Reattach in the pane', () => {
    renderPane({ passageLinks: [{ ...LINK, material: { ...LINK.material, state: 'detached' } }] })
    const row = host.querySelector('.mr-link')!
    expect(row.textContent).toContain('commission')
    expect(row.textContent).toContain('reactor')
    expect(host.querySelector('.mr-link__state')?.textContent).toBe('Source detached · Script attached')
    expect(buttonNamed('Reattach source')).toBeUndefined()
  })
})

describe('words shown from outside the page: the way back (ADR 0244 §5)', () => {
  it('shows the words, selects them and gives the page the caret', async () => {
    renderPane({ reveal: { start: 4, end: 14, token: 1 } })
    expect(host.querySelector('.mr-page__found')?.textContent).toBe('commission')
    expect(document.getSelection()?.toString()).toBe('commission')
    expect(document.activeElement).toBe(page())
    // The words shown are the words in hand: Link selection would take them.
    renderPane({
      reveal: { start: 4, end: 14, token: 1 },
      passageTarget: { sectionId: 's1', start: 0, end: 8, quote: 'reactor' },
    })
    await shown('.mr-target')
    expect(buttonNamed('Link selection')!.disabled).toBe(false)
  })

  it('ends editing to show them', () => {
    renderPane()
    browserClick(menuRow('Edit'))
    renderPane({ reveal: { start: 4, end: 14, token: 1 } })
    expect(page().classList.contains('mr-page--editing')).toBe(false)
    expect(host.querySelector('.mr-page__found')?.textContent).toBe('commission')
  })

  it('shows the same words again on the next ask', () => {
    renderPane({ reveal: { start: 4, end: 14, token: 1 } })
    act(() => {
      document.getSelection()?.removeAllRanges()
      ;(document.activeElement as HTMLElement | null)?.blur()
    })
    renderPane({ reveal: { start: 4, end: 14, token: 2 } })
    expect(document.getSelection()?.toString()).toBe('commission')
    expect(document.activeElement).toBe(page())
  })
})

describe('a source is never shown by its id', () => {
  it('names an untitled material in the writer\'s own words', () => {
    expect(materialName({ ...MATERIAL, title: '   ' })).toBe('Untitled material')
    expect(materialName(MATERIAL)).toBe('INSAG-7 report')
  })
})

describe('a material that keeps its file (ADR 0244 §1)', () => {
  const PDF: MaterialItem = {
    id: 'm3',
    title: 'INSAG-7.pdf',
    sources: [],
    body: '',
    file: { name: 'INSAG-7.pdf', type: 'application/pdf', size: 3, key: 'file-1' },
  }
  const WORD: MaterialItem = {
    ...MATERIAL,
    file: { name: 'INSAG-7.docx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 9, key: 'file-2' },
  }
  const menuWords = (): (string | null)[] => {
    browserClick(host.querySelector('.mr-menu'))
    const menu = document.querySelector('[role="menu"]')!
    return [...menu.children].map((row) => (row.getAttribute('role') === 'separator' ? '—' : row.textContent))
  }
  const acts = () => ({ open: vi.fn(), download: vi.fn(), replace: vi.fn() })

  it("offers the file's own acts, then Remove, and never Edit: it is kept as received", () => {
    renderView({ material: PDF })
    expect(menuWords()).toEqual(['Open "INSAG-7.pdf"', 'Download', 'Replace with a new version', '—', 'Remove "INSAG-7.pdf"'])
  })

  it('offers the same rows in the pane beside the writing', () => {
    act(() => {
      root.render(<ReadBesidePane {...paneProps({ material: PDF })} />)
    })
    expect(menuWords()).toEqual(['Open "INSAG-7.pdf"', 'Download', 'Replace with a new version', '—', 'Remove "INSAG-7.pdf"'])
  })

  it('opens and downloads the file through its acts', () => {
    const fileActs = acts()
    renderView({ material: PDF, fileActs })
    browserClick(menuRow('Open "INSAG-7.pdf"'))
    expect(fileActs.open).toHaveBeenCalledWith('m3')
    browserClick(menuRow('Download'))
    expect(fileActs.download).toHaveBeenCalledWith('m3')
  })

  it("replaces it with the file picked in the computer's own dialog, and with nothing when none is", async () => {
    const fileActs = acts()
    renderView({ material: PDF, fileActs })
    const picked = new File(['%PDF'], 'INSAG-7 revised.pdf', { type: 'application/pdf' })
    const click = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(function (this: HTMLInputElement) {
      Object.defineProperty(this, 'files', { configurable: true, value: [picked] })
      this.dispatchEvent(new Event('change'))
    })
    browserClick(menuRow('Replace with a new version'))
    await act(async () => {
      await Promise.resolve()
    })
    expect(fileActs.replace).toHaveBeenCalledWith('m3', picked)
    // The dialog's input is used once and gone.
    expect(document.querySelector('input[type="file"]')).toBeNull()

    click.mockImplementation(function (this: HTMLInputElement) {
      this.dispatchEvent(new Event('cancel'))
    })
    browserClick(menuRow('Replace with a new version'))
    await act(async () => {
      await Promise.resolve()
    })
    expect(fileActs.replace).toHaveBeenCalledTimes(1)
    expect(document.querySelector('input[type="file"]')).toBeNull()
    click.mockRestore()
  })

  it('says what a file it reads no text from is, and does not open it for typing', () => {
    renderView({ material: PDF })
    // Its kind and size, as Files and Drive say them; its name is the page's own title.
    expect(host.querySelector('.mr-page__file')?.textContent).toBe('PDF document · 3 bytes')
    expect(host.querySelector('.mr-page--editing')).toBeNull()
    expect(host.textContent).not.toContain('Paste the research document here.')
    expect(buttonNamed('Done')).toBeUndefined()
  })

  it('reads the text it took from a Word file as a page that is read and never edited', () => {
    renderView({ material: WORD })
    expect(page().textContent).toBe(MATERIAL.body)
    expect(page().getAttribute('aria-readonly')).toBe('true')
    expect(menuWords()).not.toContain('Edit')
  })
})

describe('a material kept as a link to a web page (ADR 0244 §2)', () => {
  const LINKED: MaterialItem = {
    id: 'm4',
    title: 'INSAG-7 online',
    sources: [],
    body: '',
    address: 'www.iaea.org/insag-7',
  }
  const rowsOfMenu = (): (string | null)[] => {
    browserClick(host.querySelector('.mr-menu'))
    return [...document.querySelectorAll('[role="menuitem"]')].map((row) => row.textContent)
  }
  function type(field: HTMLInputElement, value: string): void {
    const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!
    act(() => {
      descriptor.set?.call(field, value)
      field.dispatchEvent(new Event('input', { bubbles: true }))
    })
  }

  it('shows its address above the page, in both places, read left to right', () => {
    renderView({ material: LINKED })
    const onPage = host.querySelector<HTMLInputElement>('#mv-m4-address')!
    expect(onPage.value).toBe('www.iaea.org/insag-7')
    expect(onPage.getAttribute('aria-label')).toBe('Web address')
    expect(onPage.dir).toBe('ltr')
    expect(onPage.compareDocumentPosition(page()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    renderPane({ material: LINKED })
    const inPane = host.querySelector<HTMLInputElement>('#mr-pane-m4-address')!
    expect(inPane.value).toBe('www.iaea.org/insag-7')
    // In the pane it scrolls with the page, under the header that stays.
    expect(host.querySelector('.mr-pane__body')!.contains(inPane)).toBe(true)
  })

  it('takes a new address as typed, as the material\'s own edit', () => {
    const onEdit = vi.fn()
    renderPane({ material: LINKED, onEdit })
    type(host.querySelector<HTMLInputElement>('#mr-pane-m4-address')!, 'https://www.iaea.org')
    expect(onEdit).toHaveBeenCalledWith('m4', { address: 'https://www.iaea.org' })
  })

  it('opens its page in a new tab from the ⋮, cut from the studio', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null)
    renderView({ material: LINKED })
    expect(rowsOfMenu()[0]).toBe('Open in new tab')
    const row = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((r) => r.textContent === 'Open in new tab')
    browserClick(row)
    expect(open).toHaveBeenCalledWith('https://www.iaea.org/insag-7', '_blank', 'noopener,noreferrer')
    open.mockRestore()
  })

  it('is named by its address until it is given a name; Enter ends the address, and Escape takes a blank one away', () => {
    expect(materialName({ title: ' ', address: 'https://www.iaea.org/insag-7/' })).toBe('www.iaea.org/insag-7')
    expect(materialName({ title: '', address: ' ' })).toBe('Untitled material')
    const onRemove = vi.fn()
    const field = () => host.querySelector<HTMLInputElement>('#mr-pane-m4-address')!
    renderPane({ material: LINKED, onRemove })
    act(() => field().focus())
    pressKey(field(), 'Escape')
    expect(onRemove).not.toHaveBeenCalled()
    pressKey(field(), 'Enter')
    expect(document.activeElement).not.toBe(field())
    renderPane({ material: { ...LINKED, title: '', address: '' }, onRemove })
    pressKey(field(), 'Escape')
    expect(onRemove).toHaveBeenCalledWith('m4')
  })

  it('offers no page to open for an address a browser cannot open as one', () => {
    for (const address of ['', '   ', 'javascript:alert(1)', 'file:///etc/hosts']) {
      renderView({ material: { ...LINKED, address } })
      expect(rowsOfMenu()).not.toContain('Open in new tab')
      pressKey(document.querySelector<HTMLElement>('[role="menu"]'), 'Escape')
    }
  })

  it('shows no address on a material that was not added from one', () => {
    renderView()
    expect(host.querySelector('.mr-address')).toBeNull()
    expect(rowsOfMenu()).not.toContain('Open in new tab')
  })

  it('puts the caret in the address when the pane is asked to, once', () => {
    const onFocusTaken = vi.fn()
    renderPane({ material: LINKED, takeFocus: 'address', onFocusTaken })
    expect(document.activeElement?.id).toBe('mr-pane-m4-address')
    expect(onFocusTaken).toHaveBeenCalledTimes(1)
  })
})

describe('a linked passage is marked in its source too, and leads to the script (ADR 0247 P2G)', () => {
  const linkedWords = (): HTMLElement | null => page().querySelector<HTMLElement>('.pc-source-passage')

  it('underlines the source end as the writing underlines the script end, in the page and the pane', () => {
    renderView({ passageLinks: [LINK] })
    expect(linkedWords()?.textContent).toBe('commission')
    expect(page().textContent).toBe(MATERIAL.body)
    renderPane({ passageLinks: [LINK] })
    expect(linkedWords()?.textContent).toBe('commission')
  })

  it('draws no mark for a link whose source end let go of its words', () => {
    renderView({ passageLinks: [{ ...LINK, material: { ...LINK.material, state: 'detached' } }] })
    expect(linkedWords()).toBeNull()
  })

  it('goes to the script on ⌘-click or Ctrl+click, as the writing opens a mark; a plain click puts the caret', () => {
    const jump = vi.fn()
    renderView({ passageLinks: [LINK], onJumpPassage: jump })
    browserClick(linkedWords())
    expect(jump).not.toHaveBeenCalled()
    act(() => {
      linkedWords()!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: true }))
    })
    expect(jump).toHaveBeenCalledWith(LINK)
    act(() => {
      linkedWords()!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }))
    })
    expect(jump).toHaveBeenCalledTimes(2)
  })

  it('keeps one mark of the words shown when the way back lands on the linked words', () => {
    renderView({ passageLinks: [LINK], reveal: { start: 4, end: 14, token: 1 } })
    expect(page().querySelector('.mr-page__found')?.textContent).toBe('commission')
    expect(page().querySelector('.mr-page__found .pc-source-passage')?.textContent).toBe('commission')
  })
})
