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
 * flyout — through a portal onto `document.body`, `SelectionCommentBar`'s own answer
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
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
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
