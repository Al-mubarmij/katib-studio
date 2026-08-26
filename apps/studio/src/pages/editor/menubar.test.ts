/**
 * Accessibility audit finding — the menu bar had no `overflow` rule at all, so a
 * narrow window (measured: 320px available against ~370px of File…Help content) drew
 * its trailing menus (Help included) past the edge instead of clipping them inside any
 * visible box — unreachable, not visibly cut off. Fixed the way `.ed-tabs` already
 * fixes the identical shape for the Navigator/Properties/Shelf tab strips
 * (properties.css): the bar itself becomes the ONLY horizontally scrollable element,
 * never the window, so every menu stays reachable. Read from the stylesheets
 * themselves — the same reasoning `marks.priority.test.ts` gives for why a rule this
 * easy to silently lose needs a test that reads the actual CSS, not a comment.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (path: string): string => readFileSync(resolve(process.cwd(), path), 'utf8')

const menubar = read('src/pages/editor/menubar.css')
const scrollbars = read('src/app/scrollbars.css')

describe('the menu bar scrolls rather than clipping a menu off-window', () => {
  it('declares .ed-menubar horizontally scrollable, never vertically', () => {
    const rule = /\.ed-menubar\s*\{[^}]*\}/.exec(menubar)?.[0] ?? ''
    expect(rule).toContain('overflow-x: auto')
    expect(rule).toContain('overflow-y: hidden')
  })

  it('joins the app-wide quiet-scrollbar treatment, in both the base and the reveal rule', () => {
    // The list in `scrollbars.css` is explicit rather than a wildcard, and the file
    // says why: a name missing from EITHER of the two scroller lists below is either
    // permanently invisible or never revealed. Both blocks open on the same first
    // entry, `.ed-ms-scroll,`, which anchors the match past the reveal rule's OWN
    // nested `:has(:focus-visible)` — a plain `:is\(...\)` regex stops at that inner
    // paren instead of the list's real closing one.
    const blocks = [...scrollbars.matchAll(/\.ed-ms-scroll,[\s\S]*?\)/g)].map((m) => m[0])
    expect(blocks).toHaveLength(2)
    for (const block of blocks) {
      expect(block).toMatch(/\.ed-menubar\b/)
    }
  })
})

/**
 * B7d — a menu TALLER than the viewport must scroll, not overflow past it (P10, ADR
 * 0096). The File menu (13 top-level commands plus separators) measured 791px tall,
 * taller than a 720p viewport, and `.ed-menu-drop` had no `overflow`/`max-block-size`
 * rule at all — the rows past the fold were not clipped by any visible box, just
 * unreachable past whatever happened to sit over that space (no scrollbar, nothing).
 * Read from the stylesheet itself, the same reasoning the block above already gives.
 */
describe('a menu drop taller than the viewport scrolls internally, rather than running past it', () => {
  it('bounds .ed-menu-drop to the viewport and lets it scroll', () => {
    const rule = /\.ed-menu-drop\s*\{[^}]*\}/.exec(menubar)?.[0] ?? ''
    expect(rule).toMatch(/max-block-size:\s*calc\(100vh[^;]*\);/)
    expect(rule).toContain('overflow-y: auto')
  })

  // Owner report 2026-08-27 (register issue 7): the viewport bound alone was measured
  // from the WRONG edge — the position clamp slid a viewport-tall drop up to 8px and
  // painted it over the whole bar. The float rule must take its bound from the space
  // BELOW the anchor (`--mb-max-block`, set by `useFloatStyle` for 'below' mode),
  // keeping the plain viewport bound only as the flyout fallback. The geometry itself
  // is pinned in a real browser by e2e/menus.spec.ts — jsdom cannot measure it.
  it('lets the float rule bound the drop to the space below its anchor', () => {
    const rule = /\.ed-menu-drop--float\s*\{[^}]*\}/.exec(menubar)?.[0] ?? ''
    expect(rule).toMatch(/max-block-size:\s*var\(--mb-max-block,\s*calc\(100vh[^;]*\)\);/)
  })

  // The SAME wrong-edge clamp lived in the second positioner (`useFloatingMenuStyle`,
  // shared/floatingMenu.ts — the Keywords lane picker), fixed the same day at the
  // same seam. B5 keeps the two positioners separate on purpose; this pins that the
  // shared HAZARD is closed in both.
  it('bounds the Keywords lane picker below its trigger the same way', () => {
    const editor = read('src/pages/editor/editor.css')
    const rule = /\.ed-lanes-menu--float\s*\{[^}]*\}/.exec(editor)?.[0] ?? ''
    expect(rule).toMatch(/max-block-size:\s*var\(--fm-max-block,\s*calc\(100vh[^;]*\)\);/)
    expect(rule).toContain('overflow-y: auto')
  })
})

/**
 * THE FLOATED MENU MUST OWN ITS POSITION, guarded (bug found live, 2026-08-20).
 *
 * jsdom has no layout engine, so nothing here can measure the flyout's actual pixel
 * position — the same limit `MenuBar.reachability.test.tsx` already documents for the
 * clipping bug. But a portalled menu's coordinates come from a `position: fixed` rule
 * whose `inset-block-start` / `inset-inline-start` this stylesheet ALSO sets for the
 * in-flow variant it floats away from (`.ed-menu-drop`'s own `calc(100% + 4px)` / `0`,
 * and `.ed-menu-flyout`'s own `calc(-1 * var(--w-space-1))` / `100%`) — and CSS text is
 * something a test CAN read deterministically.
 *
 * The bug: `.ed-menu-drop--float` and `.ed-menu-flyout` are both single-class
 * selectors, so they tie on specificity, and whichever is declared LATER in this file
 * wins for a flyout wearing both classes. `.ed-menu-drop--float` used to sit right
 * after `.ed-menu-drop`, above `.ed-menu-flyout` — so on a submenu the stale in-flow
 * `inset-inline-start: 100%` won, and because the element is `position: fixed`, that
 * `100%` resolved against the VIEWPORT rather than the trigger row. Verified live in
 * Chrome: `--mb-inline-start` measured correctly (238.95px) but the USED value was
 * 1154px, the viewport width. The top-level dropdown never showed the bug because
 * `.ed-menu-drop--float` was still declared after `.ed-menu-drop` itself — the
 * collision only exists between the float rule and the FLYOUT's own in-flow rule.
 *
 * The fix moved `.ed-menu-drop--float` below `.ed-menu-flyout`, so it is declared
 * after every in-flow rule that sets these two properties and wins the tie
 * unconditionally — no `!important`, no compound selector to out-specify a rule that
 * ties it (contrast `marks.priority.test.ts`, which reaches for a compound selector
 * for its own collision; here the diagnosis was source order, not specificity, so the
 * fix is order). These tests pin BOTH halves of that fix so a future edit cannot
 * silently reopen it: the float rule keeps its own coordinates (not a percentage or
 * literal offset), and it stays declared after everything it must beat.
 */
describe('the floated menu owns its position outright (source-order regression)', () => {
  /** Rules stripped of comments, matched as {selector, body, index}. Rule order in the
   *  array is source order — the property this whole test class exists to check. */
  function rules(css: string): { selector: string; body: string; index: number }[] {
    const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '')
    return [...stripped.matchAll(/([^{}]+)\{([^}]*)\}/g)].map((m) => ({
      selector: (m[1] ?? '').trim(),
      body: m[2] ?? '',
      index: m.index ?? 0,
    }))
  }

  const menubarRules = rules(menubar)
  const setsInset = (body: string) => /inset-(block|inline)-start\s*:/.test(body)

  it('the float rule sets its coordinates from the measured custom properties, not a literal offset', () => {
    const float = menubarRules.find((r) => r.selector === '.ed-menu-drop--float')
    expect(float).toBeDefined()
    expect(float!.body).toContain('position: fixed')
    // Read each declared VALUE directly, rather than testing for the absence of a
    // literal — a regex negative lookahead here would let `\s*` backtrack to zero
    // width and quietly stop checking anything past the colon.
    const blockStart = /inset-block-start:\s*([^;]+);/.exec(float!.body)?.[1]?.trim()
    const inlineStart = /inset-inline-start:\s*([^;]+);/.exec(float!.body)?.[1]?.trim()
    expect(blockStart).toBe('var(--mb-block-start, 0)')
    expect(inlineStart).toBe('var(--mb-inline-start, 0)')
  })

  it('the float rule is declared after every in-flow rule that sets the same two properties', () => {
    const float = menubarRules.find((r) => r.selector === '.ed-menu-drop--float')
    expect(float).toBeDefined()
    const inFlowInsetRules = menubarRules.filter(
      (r) => r.selector !== '.ed-menu-drop--float' && !r.selector.includes('--float') && setsInset(r.body),
    )
    // Sanity: this must actually find `.ed-menu-drop` and `.ed-menu-flyout`, the two
    // rules the live bug collided with — otherwise the loop below checks nothing.
    expect(inFlowInsetRules.map((r) => r.selector)).toEqual(
      expect.arrayContaining(['.ed-menu-drop', '.ed-menu-flyout']),
    )
    for (const rule of inFlowInsetRules) {
      expect(float!.index).toBeGreaterThan(rule.index)
    }
  })
})
