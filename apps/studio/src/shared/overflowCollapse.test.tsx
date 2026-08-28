/**
 * The shared responsive item-collapse (ADR 0136 addendum; ADR 0137 addendum) at its
 * own seam. jsdom has no layout engine and no `ResizeObserver` (HANDOFF constraint 7,
 * blindness 6), so WHEN a real bar overflows is the real-browser suite's claim
 * (`e2e/toolbar.spec.ts`, `e2e/statusBar.spec.ts`); what jsdom CAN pin is the
 * mechanism: the hook reads `scrollWidth`/`clientWidth` off the root and re-asks on
 * every observer fire — both mockable here — so these tests drive exactly that seam,
 * the same way `FormattingToolbar.test.tsx` always has.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useKebabMenu, useOverflowCollapse, withoutOrphanSeparators } from './overflowCollapse'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let host: HTMLElement | null = null
let fireResize: (() => void)[] = []
let observed: HTMLElement[] = []

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  fireResize = []
  observed = []
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(cb: () => void) {
        fireResize.push(cb)
      }
      observe(el: HTMLElement) {
        observed.push(el)
      }
      unobserve() {}
      disconnect() {}
    },
  )
})
afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

const ITEMS = ['one', 'two', 'three', 'four'] as const

/** A minimal consumer: N buttons, the trailing `hiddenCount` tucked behind a kebab. */
function Bar() {
  const { rootRef, hiddenCount } = useOverflowCollapse<HTMLDivElement>(ITEMS.length)
  const visible = ITEMS.slice(0, Math.max(0, ITEMS.length - hiddenCount))
  const kebab = useKebabMenu(hiddenCount > 0)
  return (
    <div ref={rootRef} data-hidden={hiddenCount} data-open={kebab.at ? 'yes' : 'no'}>
      {visible.map((label) => (
        <button key={label} type="button">
          {label}
        </button>
      ))}
      {hiddenCount > 0 && (
        <button
          type="button"
          aria-label="More actions"
          aria-haspopup="menu"
          aria-expanded={kebab.at !== null}
          ref={kebab.buttonRef}
          onMouseDown={kebab.onKebabMouseDown}
          onClick={kebab.onKebabClick}
        />
      )}
      {/* Stands in for `ContextMenu`'s own outside-mousedown close, so the latch can
          be proven against the real closing order: mousedown closes the menu, then
          the click that follows must not reopen it. */}
      <button type="button" aria-label="Close menu" onClick={kebab.close} />
    </div>
  )
}

function mount() {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => root?.render(<Bar />))
}

function bar(): HTMLElement {
  return host!.querySelector('[data-hidden]')!
}

/** The seam the hook measures through, mocked to a fixed answer. */
function mockGeometry(el: Element, scrollWidth: number, clientWidth: number) {
  Object.defineProperty(el, 'scrollWidth', { configurable: true, get: () => scrollWidth })
  Object.defineProperty(el, 'clientWidth', { configurable: true, get: () => clientWidth })
}

function kebabButton(): HTMLButtonElement {
  return host!.querySelector<HTMLButtonElement>('[aria-label="More actions"]')!
}

/** The bar's own item buttons — the harness's two aria-labelled helpers excluded. */
function itemLabels(): (string | null)[] {
  return [...bar().querySelectorAll('button:not([aria-label])')].map((b) => b.textContent)
}

describe('useOverflowCollapse — the converging measure loop', () => {
  it('starts with everything visible, and watches the root itself for width changes', () => {
    mount()
    expect(bar().dataset.hidden).toBe('0')
    expect(observed).toContain(bar())
  })

  it('a root that never fits converges at everything tucked away — never past the cap', () => {
    mount()
    mockGeometry(bar(), 600, 300)
    act(() => fireResize.forEach((fire) => fire()))
    // One more per pass, re-asked after every render, stopping at collapsibleCount.
    expect(bar().dataset.hidden).toBe(String(ITEMS.length))
    expect(itemLabels()).toEqual([])
  })

  it('a width change re-opens the question from zero: room back means buttons back', () => {
    mount()
    mockGeometry(bar(), 600, 300)
    act(() => fireResize.forEach((fire) => fire()))
    expect(bar().dataset.hidden).toBe(String(ITEMS.length))
    mockGeometry(bar(), 300, 300)
    act(() => fireResize.forEach((fire) => fire()))
    expect(bar().dataset.hidden).toBe('0')
    expect(itemLabels()).toEqual([...ITEMS])
  })

  it('room that returns at the SAME width grows the bar back — a transient over-tuck cannot stick (register row 66)', () => {
    mount()
    // A transient squeeze (mount-time layout, a font swap, sibling content that later
    // leaves) tucks everything away…
    mockGeometry(bar(), 600, 300)
    act(() => fireResize.forEach((fire) => fire()))
    expect(bar().dataset.hidden).toBe(String(ITEMS.length))
    // …then the squeeze passes WITHOUT the root's own width ever changing: no resize
    // fires, only an ordinary re-render happens. The owner's report: items stayed in
    // the kebab "when it's full and there's a space".
    mockGeometry(bar(), 250, 300)
    act(() => root?.render(<Bar />))
    expect(bar().dataset.hidden).toBe('0')
    expect(itemLabels()).toEqual([...ITEMS])
  })

  it('a grow that would re-overflow backs off once and stays put — no oscillation at the boundary', () => {
    mount()
    // Geometry that ANSWERS the current render: each visible item is 100 wide in a
    // 250 box, so two fit and three do not — growing past two must fail, tuck back,
    // and then STOP being retried on every subsequent render.
    Object.defineProperty(bar(), 'scrollWidth', {
      configurable: true,
      get: () => bar().querySelectorAll('button:not([aria-label])').length * 100,
    })
    Object.defineProperty(bar(), 'clientWidth', { configurable: true, get: () => 250 })
    act(() => fireResize.forEach((fire) => fire()))
    expect(bar().dataset.hidden).toBe('2')
    // Another ordinary render: the failed grow is remembered, the count holds still.
    act(() => root?.render(<Bar />))
    expect(bar().dataset.hidden).toBe('2')
    expect(itemLabels()).toEqual(['one', 'two'])
  })
})

describe('useKebabMenu — the anchor-and-latch state', () => {
  function collapse() {
    mount()
    mockGeometry(bar(), 600, 300)
    act(() => fireResize.forEach((fire) => fire()))
  }

  it('a click opens the menu at the button; a second press closes it instead of reopening', () => {
    collapse()
    expect(bar().dataset.open).toBe('no')
    act(() => kebabButton().click())
    expect(bar().dataset.open).toBe('yes')
    expect(kebabButton().getAttribute('aria-expanded')).toBe('true')
    // A real second press, in the real order: the mousedown reaches the still-open
    // menu's outside-close first (the latch arms while `at` is non-null), the menu
    // closes, and then the click that follows must NOT reopen it.
    act(() => {
      kebabButton().dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    })
    act(() => host!.querySelector<HTMLButtonElement>('[aria-label="Close menu"]')!.click())
    expect(bar().dataset.open).toBe('no')
    act(() => kebabButton().click())
    expect(bar().dataset.open).toBe('no')
    // The latch is one-shot — the NEXT plain click opens again as normal.
    act(() => kebabButton().click())
    expect(bar().dataset.open).toBe('yes')
  })

  it('a kebab that vanished mid-open takes its menu with it', () => {
    collapse()
    act(() => kebabButton().click())
    expect(bar().dataset.open).toBe('yes')
    // The bar widens: nothing is hidden any more, so kebabNeeded goes false and the
    // effect closes the menu rather than leaving a stale position armed.
    mockGeometry(bar(), 300, 300)
    act(() => fireResize.forEach((fire) => fire()))
    expect(bar().dataset.hidden).toBe('0')
    expect(bar().dataset.open).toBe('no')
  })
})

describe('withoutOrphanSeparators', () => {
  const sep = (id: string) => ({ kind: 'separator', id })
  const row = (id: string) => ({ kind: 'action', id })

  it('strips leading, trailing and doubled separators, keeping interior ones', () => {
    expect(
      withoutOrphanSeparators([
        sep('a'),
        row('one'),
        sep('b'),
        sep('c'),
        row('two'),
        sep('d'),
      ]).map((i) => i.id),
    ).toEqual(['one', 'b', 'two'])
  })

  it('an all-separator list strips to nothing', () => {
    expect(withoutOrphanSeparators([sep('a'), sep('b')])).toEqual([])
  })
})
