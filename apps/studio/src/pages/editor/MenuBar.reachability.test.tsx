/**
 * The regression `menubar.test.ts` could never catch: it reads the CSS as TEXT, and
 * every test that opened a menu only asserted DOM PRESENCE — `.click()` still works
 * on an element that exists, even when it is clipped to invisibility. That is exactly
 * how `e4f883d` shipped a menu bar whose own dropdowns were unreachable: `.ed-menubar`
 * became a scroll container (`overflow-x: auto; overflow-y: hidden`), and the drops
 * were rendered as its CHILDREN — a scroll container clips its descendants to its own
 * box, so every open menu was invisible past the bar's 41px band.
 *
 * The fix (`MenuBar.tsx`) renders both drops — the top-level panel and the submenu
 * flyout — through a portal onto `document.body`, the studio's own standing answer
 * to "a floating thing that must escape its container". This file asserts the escape
 * held: walking up from an open menu's item, no ancestor between it and the document
 * root may clip.
 *
 * jsdom has no layout engine, so this cannot measure pixels or call
 * `elementFromPoint` — but CSS `overflow` clipping is a property of the ANCESTOR
 * CHAIN, and THAT an ancestor walk checks deterministically, provided the real rule
 * is actually loaded: Vitest stubs CSS imports by default (see `vite.config.ts` — no
 * `test.css`), so the exact `.ed-menubar` rule is read straight off the stylesheet,
 * the same way `menubar.test.ts` already does, and injected as a real `<style>` tag
 * before every render — so this test is pinned to the real rule, not a hand-copied
 * duplicate that could drift out of sync with it.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { MenuBar, type MenuBarMenu } from './MenuBar'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const menubarCss = readFileSync(resolve(process.cwd(), 'src/pages/editor/menubar.css'), 'utf8')
const menubarRule = /\.ed-menubar\s*\{[^}]*\}/.exec(menubarCss)?.[0] ?? ''

let root: Root | null = null
let host: HTMLElement | null = null
let styleTag: HTMLStyleElement | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  expect(menubarRule).toContain('overflow-x: auto')
  styleTag = document.createElement('style')
  styleTag.textContent = menubarRule
  document.head.append(styleTag)
})

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  styleTag?.remove()
  styleTag = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function mount(menus: MenuBarMenu[]) {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => root?.render(<MenuBar menus={menus} />))
}

/** Every ancestor of `el`, nearest first, up to (and including) `<html>`. */
function ancestorsOf(el: Element): Element[] {
  const chain: Element[] = []
  let current = el.parentElement
  while (current) {
    chain.push(current)
    current = current.parentElement
  }
  return chain
}

/**
 * Ancestors whose computed overflow would clip a descendant that runs past them.
 * jsdom leaves an element with no matching rule at `''` rather than filling in the
 * initial value (`visible`) the way a real browser's `getComputedStyle` does — so an
 * UNSET axis reads as visible here too; only a rule that actually SET it to
 * something else (the `.ed-menubar` case this bug shipped) counts as clipping.
 */
function clippingAncestors(el: Element): Element[] {
  const clips = (value: string) => value !== '' && value !== 'visible'
  return ancestorsOf(el).filter((ancestor) => {
    const style = getComputedStyle(ancestor)
    return clips(style.overflow) || clips(style.overflowX) || clips(style.overflowY)
  })
}

const MENUS: MenuBarMenu[] = [
  {
    id: 'file',
    label: 'File',
    items: [
      { kind: 'action', id: 'save', label: 'Save', run: () => undefined },
      {
        kind: 'submenu',
        id: 'new',
        label: 'New',
        items: [{ kind: 'action', id: 'doc', label: 'Document', run: () => undefined }],
      },
    ],
  },
]

describe('an open menu stays reachable, not just present (the bug e4f883d shipped)', () => {
  it('sanity check: the injected rule really does clip a plain, non-portalled descendant', () => {
    // Proves the harness would have caught the original bug — a bare child appended
    // straight into `.ed-menubar`, the shape the drop had BEFORE this fix, rather than
    // the real component, so this case cannot start passing merely because the fix
    // works. If this ever fails, the two tests below are not testing anything.
    const bar = document.createElement('div')
    bar.className = 'ed-menubar'
    const child = document.createElement('div')
    bar.append(child)
    document.body.append(bar)
    expect(clippingAncestors(child).length).toBeGreaterThan(0)
    bar.remove()
  })

  it('the top-level dropdown has no clipping ancestor once open', () => {
    mount(MENUS)
    const trigger = host!.querySelector<HTMLButtonElement>('.ed-menu-top')!
    act(() => trigger.click())

    const drop = document.querySelector('.ed-menu-drop')
    expect(drop).not.toBeNull()
    // It really left the bar: the portal target is `document.body`, not `.ed-menubar`.
    expect(host!.contains(drop)).toBe(false)

    const item = drop!.querySelector<HTMLElement>('.ed-menu-item')!
    expect(item.textContent).toContain('Save')
    expect(clippingAncestors(item)).toEqual([])
  })

  it('the submenu flyout has no clipping ancestor once open', () => {
    mount(MENUS)
    const trigger = host!.querySelector<HTMLButtonElement>('.ed-menu-top')!
    act(() => trigger.click())
    const submenuTrigger = document.querySelector<HTMLButtonElement>('.has-sub')!
    act(() => submenuTrigger.click())

    const flyout = document.querySelector('.ed-menu-flyout')
    expect(flyout).not.toBeNull()
    expect(host!.contains(flyout)).toBe(false)

    const item = flyout!.querySelector<HTMLElement>('.ed-menu-item')!
    expect(item.textContent).toContain('Document')
    expect(clippingAncestors(item)).toEqual([])
  })
})


/**
 * THE SECOND WAY A MENU CAN BE PRESENT AND STILL UNREACHABLE — found live on
 * 2026-08-20 (F4), and caused by the portal fix above rather than closed by it.
 *
 * `MenuDropPortal` hides itself for one frame while `useFloatStyle` measures it
 * (`style={placed ?? { visibility: 'hidden' }}`, `ContextMenu`'s own technique). A
 * `visibility: hidden` subtree cannot take focus, and the bar asked for focus in a
 * passive effect that runs BEFORE that placement is committed — so `focus()` was
 * called on a hidden button, did nothing, and said nothing. ArrowDown on a closed
 * menu title opened the menu and left the keyboard on the title; ArrowRight opened a
 * flyout the arrow keys could then never enter. Reported as "the menus have no
 * keyboard path at all" (C-037); the key handling was in fact complete and correct.
 *
 * **jsdom cannot catch this by asserting focus landed**: it has no focusability
 * rules, so `el.focus()` on a `visibility: hidden` element SUCCEEDS here and the
 * broken code would pass (measured, not assumed — the same class of limit ADR 0044's
 * addendum recorded for layout). What jsdom can see is WHEN the call was made. So the
 * assertion is the invariant: at least one focus call must land at a moment the drop
 * is placed. Before the fix there was exactly one call and it was made while hidden.
 */
describe('the keyboard can actually enter a menu it just opened (F4, C-037)', () => {
  /** Every `focus()` call on a menu item, with the drop's placement state at the time. */
  function recordFocusCalls(): { calls: { label: string; hidden: boolean }[]; restore: () => void } {
    const calls: { label: string; hidden: boolean }[] = []
    const original = function focus(this: HTMLElement, options?: FocusOptions): void {
      HTMLElement.prototype.focus.call(this, options)
    }
    const real = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'focus')!
    HTMLElement.prototype.focus = function patched(this: HTMLElement, options?: FocusOptions) {
      const drop = this.closest<HTMLElement>('.ed-menu-drop--float')
      if (drop) {
        calls.push({ label: this.textContent ?? '', hidden: drop.style.visibility === 'hidden' })
      }
      ;(real.value as (this: HTMLElement, options?: FocusOptions) => void).call(this, options)
    }
    void original
    return {
      calls,
      restore: () => {
        Object.defineProperty(HTMLElement.prototype, 'focus', real)
      },
    }
  }

  it('positive control: the recorder really can see a focus call made on a hidden drop', () => {
    // Without this, "no call was made while hidden" below could be true merely because
    // the recorder never notices the hidden case — and would then assert nothing.
    const { calls, restore } = recordFocusCalls()
    try {
      const drop = document.createElement('div')
      drop.className = 'ed-menu-drop ed-menu-drop--float'
      drop.style.visibility = 'hidden'
      const item = document.createElement('button')
      item.textContent = 'Save'
      drop.append(item)
      document.body.append(drop)
      item.focus()
      drop.remove()
      expect(calls).toEqual([{ label: 'Save', hidden: true }])
    } finally {
      restore()
    }
  })

  it('ArrowDown on a closed menu title focuses its first item, and never while hidden', () => {
    const { calls, restore } = recordFocusCalls()
    try {
      mount(MENUS)
      const trigger = host!.querySelector<HTMLButtonElement>('.ed-menu-top')!
      act(() => {
        trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
      })
      expect(calls.length).toBeGreaterThan(0)
      // THE REGRESSION GUARD. Before the fix there was exactly one call and it was made
      // while the freshly mounted drop was still `visibility: hidden` — a call a real
      // browser ignores in silence, which is the whole defect.
      expect(calls.filter((call) => call.hidden)).toEqual([])
      expect(calls[0]!.label).toContain('Save')
      expect(document.activeElement?.textContent).toContain('Save')
    } finally {
      restore()
    }
  })

  it('ArrowRight on a submenu row focuses inside the flyout, and never while hidden', () => {
    const { calls, restore } = recordFocusCalls()
    try {
      mount(MENUS)
      const trigger = host!.querySelector<HTMLButtonElement>('.ed-menu-top')!
      act(() => trigger.click())
      calls.length = 0
      const submenuTrigger = document.querySelector<HTMLButtonElement>('.has-sub')!
      act(() => {
        submenuTrigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
      })
      expect(calls.filter((call) => call.hidden)).toEqual([])
      expect(calls.some((call) => call.label.includes('Document'))).toBe(true)
      expect(document.querySelector('.ed-menu-flyout')!.contains(document.activeElement)).toBe(true)
    } finally {
      restore()
    }
  })

  it('walking the parent menu with the keyboard closes an open flyout', () => {
    // The pointer already does this (`onMouseEnter` on a plain row clears `openSub`);
    // the keyboard did not, so ArrowDown could leave two levels showing at once —
    // measured live, with focus on one and a stray flyout hanging beside the other.
    mount(MENUS)
    const trigger = host!.querySelector<HTMLButtonElement>('.ed-menu-top')!
    act(() => trigger.click())
    const submenuTrigger = document.querySelector<HTMLButtonElement>('.has-sub')!
    act(() => submenuTrigger.click())
    expect(document.querySelector('.ed-menu-flyout')).not.toBeNull()

    act(() => {
      submenuTrigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    })
    expect(document.querySelector('.ed-menu-flyout')).toBeNull()
  })
})

/**
 * B7d's other half — the CSS fix (`menubar.test.ts`) makes `.ed-menu-drop` scroll
 * internally once it is taller than the viewport; this is what makes that scrolling
 * actually REACH the keyboard's own roving focus. A browser does not reliably scroll a
 * freshly focused element into view inside every scroll container on its own, so the
 * roving focus in `MenuBar.tsx` asks for it explicitly (P10, ADR 0096).
 */
describe('the roving keyboard focus reveals the row it moves to (P10, ADR 0096)', () => {
  it('End/arrow-key navigation calls scrollIntoView on the item that receives focus', () => {
    const reveal = vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {})
    try {
      mount(MENUS)
      const trigger = host!.querySelector<HTMLButtonElement>('.ed-menu-top')!
      act(() => {
        trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
      })
      const first = document.activeElement
      expect(first?.textContent).toContain('Save')
      expect(reveal).toHaveBeenCalled()
      expect(reveal.mock.instances).toContain(first)

      reveal.mockClear()
      act(() => {
        first?.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }))
      })
      const last = document.activeElement
      expect(last?.textContent).toContain('New')
      expect(reveal).toHaveBeenCalled()
      expect(reveal.mock.instances).toContain(last)
    } finally {
      reveal.mockRestore()
    }
  })
})

/**
 * Runtime axe (ADR 0123). Both the bar and its two portalled surfaces (`document.body`,
 * not `host` — `MenuDropPortal` renders outside it, the whole point of this file) get a
 * scan: closed, with a top-level drop open, and with a submenu flyout open.
 */
describe('is axe-clean', () => {
  it('with the bar closed', async () => {
    mount(MENUS)
    await expectAxeClean(host!)
  })

  it('with a top-level drop open', async () => {
    mount(MENUS)
    const trigger = host!.querySelector<HTMLButtonElement>('.ed-menu-top')!
    act(() => trigger.click())
    await expectAxeClean(document.body)
  })

  it('with a submenu flyout open', async () => {
    mount(MENUS)
    const trigger = host!.querySelector<HTMLButtonElement>('.ed-menu-top')!
    act(() => trigger.click())
    const submenuTrigger = document.querySelector<HTMLButtonElement>('.has-sub')!
    act(() => submenuTrigger.click())
    await expectAxeClean(document.body)
  })
})
