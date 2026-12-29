import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { type KebabMenu } from '@/shared/overflowCollapse'
import { browserClick } from '@/testBrowserEvents'
import { ProjectTree } from './ProjectTree'
import { type TreeRow } from './projectTreeModel'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

/** Two reorderable rows — enough for the second to render its Move-up button. */
const ROWS: TreeRow[] = [
  { id: 'first', label: 'First section', depth: 1, action: { kind: 'locate-section', sectionId: 'first' }, reorder: { group: 'sections', id: 'first' } },
  { id: 'second', label: 'Second section', depth: 1, action: { kind: 'locate-section', sectionId: 'second' }, reorder: { group: 'sections', id: 'second' } },
]

/** A menu button's contract (`useKebabMenu`) that only counts what it is asked. */
function menuStub(at: KebabMenu['at'] = null) {
  const onKebabMouseDown = vi.fn((event: { preventDefault(): void }) => event.preventDefault())
  const onKebabClick = vi.fn()
  const menu: KebabMenu = { at, buttonRef: { current: null }, onKebabMouseDown, onKebabClick, close: vi.fn() }
  return { menu, onKebabMouseDown, onKebabClick }
}

function renderTree(overrides: Partial<Parameters<typeof ProjectTree>[0]> = {}) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  const onActivate = vi.fn()
  const onReorder = vi.fn()
  const onArrange = vi.fn()
  const onToggle = vi.fn()
  const onFocusedIdChange = vi.fn()
  act(() => {
    root?.render(
      <ProjectTree
        rows={ROWS}
        focusedId="second"
        onFocusedIdChange={onFocusedIdChange}
        selectedId={null}
        expanded={new Set()}
        onToggle={onToggle}
        onActivate={onActivate}
        onReorder={onReorder}
        onArrange={onArrange}
        addMaterialMenu={menuStub().menu}
        {...overrides}
      />,
    )
  })
  return { onActivate, onReorder, onArrange, onToggle, onFocusedIdChange }
}

describe('ProjectTree row keydown guards its own nested buttons', () => {
  /**
   * Accessibility audit finding — the row's onKeyDown had no guard against events
   * bubbling up from its OWN nested buttons (the twisty, the Move-up/Move-down pair),
   * unlike the binder's identical layout (`Binder.tsx`). A real keyboard user pressing
   * Enter on the "Move up" button would both activate the row (wrong destination) and
   * suppress the button's own native Enter activation via an unconditional
   * `preventDefault()` — a DOM-level test, not the in-app browser harness, is the right
   * tool here: this repo's browser automation does not fire native button activation
   * from a synthetic Enter (see the studio-browser-key-events note), so the only way to
   * prove the bubbled-event path is a real `dispatchEvent` against a real EventTarget.
   */
  it('does not activate the row when Enter bubbles up from its own Move-up button', () => {
    const { onActivate } = renderTree()
    const moveUp = container!.querySelector<HTMLButtonElement>(
      '[aria-label="Move Second section up"]',
    )
    expect(moveUp).not.toBeNull()
    moveUp!.focus()
    expect(document.activeElement).toBe(moveUp)

    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    act(() => {
      moveUp!.dispatchEvent(event)
    })

    // The row's own Enter handling (onActivate) must NOT fire from a bubbled button
    // press, and the button's native activation must not be suppressed either.
    expect(onActivate).not.toHaveBeenCalled()
    expect(event.defaultPrevented).toBe(false)
  })

  it('does not toggle or move focus when Space bubbles up from a nested button', () => {
    const { onActivate, onToggle } = renderTree()
    const moveDown = container!.querySelector<HTMLButtonElement>(
      '[aria-label="Move First section down"]',
    )
    expect(moveDown).not.toBeNull()
    moveDown!.focus()

    const event = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true })
    act(() => {
      moveDown!.dispatchEvent(event)
    })

    expect(onActivate).not.toHaveBeenCalled()
    expect(onToggle).not.toHaveBeenCalled()
    expect(event.defaultPrevented).toBe(false)
  })

  it('still activates the row on Enter when the ROW itself has focus', () => {
    const { onActivate } = renderTree()
    const row = container!.querySelector<HTMLDivElement>('[data-tree-section-id="second"]')
    expect(row).not.toBeNull()
    row!.focus()

    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    act(() => {
      row!.dispatchEvent(event)
    })

    expect(onActivate).toHaveBeenCalledTimes(1)
  })
})

describe('the Materials row\'s "+" opens the ways in (ADR 0244 §2)', () => {
  const MATERIALS: TreeRow = {
    id: 'materials',
    label: 'Materials',
    depth: 0,
    action: { kind: 'branch' },
    expandable: false,
    addAction: 'material',
  }

  it('is a menu button that opens its menu and leaves the row alone', () => {
    const { menu, onKebabMouseDown, onKebabClick } = menuStub()
    const { onActivate, onToggle } = renderTree({ rows: [MATERIALS], addMaterialMenu: menu })
    const add = container!.querySelector<HTMLButtonElement>('[data-add-material]')!
    expect(add.getAttribute('aria-label')).toBe('Add material')
    expect(add.getAttribute('aria-haspopup')).toBe('menu')
    expect(add.getAttribute('aria-expanded')).toBe('false')

    browserClick(add)

    expect(onKebabMouseDown).toHaveBeenCalledTimes(1)
    expect(onKebabClick).toHaveBeenCalledTimes(1)
    // The press is the button's: the branch neither toggles nor opens.
    expect(onToggle).not.toHaveBeenCalled()
    expect(onActivate).not.toHaveBeenCalled()
  })

  it('says its menu is open, and stays in view while it is', () => {
    renderTree({ rows: [MATERIALS], addMaterialMenu: menuStub({ x: 10, y: 20 }).menu })
    const add = container!.querySelector<HTMLButtonElement>('[data-add-material]')!
    expect(add.getAttribute('aria-expanded')).toBe('true')
    expect(add.closest('.pt-add')?.classList.contains('is-open')).toBe(true)
  })

  it('names the Materials row as the place a dragged-in file lands, and no other row', () => {
    const [section] = ROWS as [TreeRow]
    renderTree({ rows: [section, MATERIALS] })
    const branches = container!.querySelectorAll('[data-materials-branch]')
    expect(branches).toHaveLength(1)
    expect(branches[0]?.querySelector('.pt-label')?.textContent).toBe('Materials')
  })
})

describe('the writer\'s LOCATION on a section row (the scroll-spy wire, restored)', () => {
  /**
   * The pre-refactor Binder highlighted the scrolled-to section; f477e6f's split of
   * selection from scroll-spy dropped that wire by accident, not by decision
   * (research: tracking-position-in-long-documents). The restored fact renders as
   * ARIA's own distinct currency value — `aria-current="location"` — so it can never
   * collide with the `aria-current="page"` a view row carries, and as the
   * `.is-location` class the stylesheet gives a leading-bar shape (never colour
   * alone).
   */
  it('renders aria-current="location" and .is-location on the located row only', () => {
    const [firstRow, secondRow] = ROWS as [TreeRow, TreeRow]
    renderTree({
      rows: [{ ...firstRow, location: true }, secondRow],
    })
    const first = container!.querySelector('[data-tree-section-id="first"]')
    const second = container!.querySelector('[data-tree-section-id="second"]')
    expect(first?.getAttribute('aria-current')).toBe('location')
    expect(first?.classList.contains('is-location')).toBe(true)
    expect(second?.getAttribute('aria-current')).toBeNull()
    expect(second?.classList.contains('is-location')).toBe(false)
  })
})

describe('a section row’s title reads in its own direction, and whole on hover when cut (ADR 0242 §6)', () => {
  const ARABIC = 'المصب عبر سبع قرى على ضفاف النهر'
  const withArabic = (): TreeRow[] => [{ ...ROWS[0]!, label: ARABIC }, ROWS[1]!]
  const label = (id: string) =>
    container!.querySelector<HTMLElement>(`[data-tree-section-id="${id}"] .pt-label`)!
  /** A pointer coming to rest on the label, the way a mouse does, then the tooltip's wait. */
  function pointer(el: Element, type: 'pointerover' | 'pointerout'): void {
    // jsdom has no PointerEvent; React makes its enter and leave from the `pointerover`
    // and `pointerout` a browser sends, read off a mouse event carrying `pointerType`.
    const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 4, clientY: 4, relatedTarget: document.body })
    Object.defineProperty(event, 'pointerType', { value: 'mouse' })
    act(() => {
      el.dispatchEvent(event)
    })
  }
  function hover(el: HTMLElement): void {
    pointer(el, 'pointerover')
    act(() => {
      vi.advanceTimersByTime(1000)
    })
  }
  /** jsdom lays nothing out; give the label the widths a browser would measure. */
  function measure(el: HTMLElement, content: number, box: number): void {
    Object.defineProperty(el, 'scrollWidth', { configurable: true, value: content })
    Object.defineProperty(el, 'clientWidth', { configurable: true, value: box })
  }

  it('gives the truncating box the title’s direction, so an Arabic title keeps its beginning', () => {
    renderTree({ rows: withArabic() })
    expect(label('first').getAttribute('dir')).toBe('auto')
    expect(label('first').getAttribute('lang')).toBe('ar')
    expect(label('second').getAttribute('dir')).toBe('auto')
    expect(label('second').hasAttribute('lang')).toBe(false)
  })

  it('holds the title as its own text, not inside a <bdi>, which `dir="auto"` passes over', () => {
    // Found on screen (SX-1, `e2e/sections.spec.ts`): the HTML rule for `dir="auto"` skips
    // a `<bdi>` descendant, so a label holding only one resolved left to right in every
    // engine, and an Arabic title began at the left and was cut at its start.
    renderTree({ rows: withArabic() })
    expect(label('first').querySelector('bdi')).toBeNull()
    expect(label('first').firstChild?.nodeType).toBe(Node.TEXT_NODE)
    expect(label('first').textContent).toBe(ARABIC)
  })

  it('shows the whole title in the studio’s tooltip when the row had to cut it, and nothing when it did not', () => {
    vi.useFakeTimers()
    try {
      renderTree({ rows: withArabic() })
      measure(label('first'), 400, 120)
      hover(label('first'))
      const bubble = document.querySelector('[role="tooltip"]')
      expect(bubble?.textContent).toBe(ARABIC)
      expect(bubble?.getAttribute('dir')).toBe('auto')

      pointer(label('first'), 'pointerout')
      act(() => {
        vi.advanceTimersByTime(1000)
      })
      expect(document.querySelector('[role="tooltip"]')).toBeNull()
      measure(label('second'), 90, 120)
      hover(label('second'))
      expect(document.querySelector('[role="tooltip"]')).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('a chord pressed on a row belongs to the studio, not to the tree’s arrows (ADR 0242 §5)', () => {
  it('leaves ⌃⌘↑ and Alt+↑ to the dispatcher, and still walks on a plain ↑', () => {
    const { onFocusedIdChange } = renderTree()
    const row = container!.querySelector<HTMLDivElement>('[data-tree-section-id="second"]')!
    row.focus()
    onFocusedIdChange.mockClear()
    for (const init of [{ ctrlKey: true, metaKey: true }, { altKey: true }]) {
      const chord = new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp', bubbles: true, cancelable: true, ...init })
      Object.defineProperty(chord, 'keyCode', { value: 38 })
      act(() => {
        row.dispatchEvent(chord)
      })
      expect(chord.defaultPrevented).toBe(false)
    }
    expect(onFocusedIdChange).not.toHaveBeenCalled()

    const plain = new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp', bubbles: true, cancelable: true })
    Object.defineProperty(plain, 'keyCode', { value: 38 })
    act(() => {
      row.dispatchEvent(plain)
    })
    expect(onFocusedIdChange).toHaveBeenCalledWith('first')
  })
})

describe('a material’s row can be lifted onto a section (ADR 0257 VD-21)', () => {
  const MATERIAL: TreeRow = { id: 'material', label: 'Harbour report', depth: 1, action: { kind: 'open-material', materialId: 'report' } }
  const row = () => container!.querySelector<HTMLElement>('[data-tree-material-id="report"]')!

  it('says which material it is, in a type of the studio’s own, so no text field takes it', () => {
    const onDragMaterial = vi.fn()
    renderTree({ rows: [...ROWS, MATERIAL], onDragMaterial })
    expect(row().draggable).toBe(true)
    const carried = new Map<string, string>()
    const transfer = { effectAllowed: 'uninitialized', setData: (kind: string, value: string) => carried.set(kind, value) }
    const event = new MouseEvent('dragstart', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'dataTransfer', { value: transfer })
    act(() => {
      row().dispatchEvent(event)
    })
    expect(onDragMaterial).toHaveBeenCalledWith({ materialId: 'report' })
    expect(transfer.effectAllowed).toBe('link')
    expect([...carried]).toEqual([['application/x-katib-material', 'report']])
  })

  it('cannot be lifted by someone who may not change the project', () => {
    renderTree({ rows: [...ROWS, MATERIAL] })
    expect(row().draggable).toBe(false)
  })
})

it('says a page’s unsaved words beside its name and in it, and nothing of a page with none', () => {
  const page = (id: string, label: string, over: Partial<TreeRow> = {}): TreeRow => ({ id, label, depth: 1, action: { kind: 'open-document', documentId: id }, ...over })
  renderTree({ rows: [page('a', 'رسالة الإطلاق', { unsaved: true, standing: 'In the hand-off' }), page('b', 'Email')], focusedId: 'a' })
  const named = [...container!.querySelectorAll('[role="treeitem"]')].map((row) =>
    row.getAttribute('aria-labelledby')!.split(' ').map((id) => document.getElementById(id)?.textContent ?? '').join(' ').trim(),
  )
  expect(named).toEqual(['رسالة الإطلاق Unsaved', 'Email'])
  expect(container!.querySelector('[role="treeitem"]')?.textContent).toContain('In the hand-off')
})
