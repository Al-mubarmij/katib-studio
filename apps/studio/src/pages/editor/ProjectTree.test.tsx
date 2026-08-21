import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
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

function renderTree(overrides: Partial<Parameters<typeof ProjectTree>[0]> = {}) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  const onActivate = vi.fn()
  const onReorder = vi.fn()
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
        onAddMaterial={() => undefined}
        {...overrides}
      />,
    )
  })
  return { onActivate, onReorder, onToggle, onFocusedIdChange }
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
