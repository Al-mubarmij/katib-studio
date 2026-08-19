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
