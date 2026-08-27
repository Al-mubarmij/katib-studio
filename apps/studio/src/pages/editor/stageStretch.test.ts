import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * THE STAGE'S STRETCH CONTRACT (C-024 diagnosis).
 *
 * A production walkthrough reported `.ed-ms-scroll`'s box stopping 216px short of the
 * status bar (651px vs. 867px at 1440×900) on a short document, with a real click in
 * that band silently dropping focus out of the editor — the manuscript's own
 * blank-page handler (`handlePageMouseDown` on `.ed-ms-scroll`, ProseCanvas.tsx) only
 * ever fires inside `.ed-ms-scroll`'s own box, so a box that stops short leaves a dead
 * band under it.
 *
 * Live re-diagnosis at 1440×900 (materials pane closed, Shelf closed, Navigator and
 * Properties both open and both closed, a 14-word document, a 1,537-word Arabic RTL
 * document scrolled to its true end, and the ≤48rem stacked layout) found the chain
 * `.ed-centre → .ed-stage → .ed-manuscript → .ed-ms-scroll` fully intact in every
 * case: `.ed-ms-scroll`'s measured bottom always equalled `.ed-centre`'s, matching the
 * status bar exactly, and a real click 7px above the status bar correctly moved the
 * caret into the last section's body (`document.activeElement` stayed the ProseMirror
 * editor). The exact 651/867 pair DOES reproduce, but only with the Shelf OPEN, where
 * `.ed-centre` correctly shrinks to leave the Shelf's own row its 216px (200px default
 * height plus its two 8px inset margins, `--w-space-2`) — that shrink is the grid
 * working as designed, not a broken link in this chain. (A distinct, much smaller — 8px,
 * not 216px — dead band lives in the Shelf's own margin inset and is out of this
 * chain's scope; it was not touched here.)
 *
 * jsdom has no layout engine, so this cannot be caught by rendering (the same reason
 * `materialsPaneLayout.test.ts` and `editorBanner.test.tsx` read the stylesheet as text
 * rather than measuring a mounted tree). This pins the four declarations the live-verified
 * stretch rests on, so a future edit to `.ed-stage` or `.ed-manuscript` cannot silently
 * reopen the gap: THE PAGE'S VISIBLE EXTENT IS ITS CLICKABLE EXTENT.
 */
const CSS = readFileSync(resolve(process.cwd(), 'src/pages/editor/editor.css'), 'utf8')
  // Comments carry the reasoning (including property names used while explaining why
  // they must hold) and would otherwise match as declarations.
  .replace(/\/\*[\s\S]*?\*\//g, '')

/** Every declaration under one exact selector, merged in source order. */
function declarationsIn(source: string, selector: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [, selectors = '', body = ''] of source.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!selectors.split(',').some((one) => one.trim() === selector)) continue
    for (const declaration of body.split(';')) {
      const colon = declaration.indexOf(':')
      if (colon === -1) continue
      out[declaration.slice(0, colon).trim()] = declaration.slice(colon + 1).trim()
    }
  }
  return out
}

/**
 * `CSS` with every `@media`/`@container` block removed, so the BASE (side-by-side,
 * ordinary-width) rule is what gets checked — the ≤48rem stacked layout deliberately
 * sets its own `.ed-manuscript` floor (`min-block-size: 28rem`) and must not be read
 * back as if it were the base case, the same reason `materialsPaneLayout.test.ts`
 * keeps a separate `BASE_CSS`.
 */
const BASE_CSS = CSS.replace(/@(?:media|container)[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '')
const baseDeclarationsFor = (selector: string): Record<string, string> => declarationsIn(BASE_CSS, selector)

describe('the stage fills the centre, full height, at the ordinary (non-stacked) width (C-024)', () => {
  it('does not let `.ed-centre` fight the grid\'s own default stretch', () => {
    // `.ed-body` sets no `align-items`, so its default (stretch) already gives
    // `.ed-centre` the full "stage" row height — the chain only needs `.ed-centre` to
    // stay out of the way, never declaring a `block-size`/`height`/`align-self` that
    // would size it to its content instead.
    const centre = baseDeclarationsFor('.ed-centre')
    expect(centre['block-size']).toBeUndefined()
    expect(centre.height).toBeUndefined()
    expect(centre['align-self']).toBeUndefined()
  })

  it('gives `.ed-stage` an explicit height, not a content-sized one', () => {
    const stage = baseDeclarationsFor('.ed-stage')
    expect(stage['block-size']).toBe('100%')
    // No `align-items` override either — the manuscript's own stretch (next test)
    // depends on `.ed-stage`'s default `align-items: stretch`.
    expect(stage['align-items']).toBeUndefined()
  })

  it('stretches the manuscript to the stage\'s own height, not just its content', () => {
    const manuscript = declarationsIn(BASE_CSS, '.ed-stage > .ed-manuscript')
    expect(manuscript['max-block-size']).toBe('100%')
  })

  it('lets the manuscript column itself shrink below its content, so nothing overflows the grid', () => {
    const manuscript = baseDeclarationsFor('.ed-manuscript')
    expect(manuscript['min-block-size']).toBe('0')
    expect(manuscript.display).toBe('flex')
    expect(manuscript['flex-direction']).toBe('column')
  })

  it('makes `.ed-ms-scroll` take the manuscript\'s full remaining height — the box the click handler owns', () => {
    // `handlePageMouseDown` (ProseCanvas.tsx) is bound to `.ed-ms-scroll` itself: the
    // "run of page under the last section" it claims is exactly this box, so it has to
    // reach the manuscript's own bottom edge, not stop at its content's height.
    const scroll = baseDeclarationsFor('.ed-ms-scroll')
    expect(scroll.flex).toBe('1')
    expect(scroll['min-block-size']).toBe('0')
    expect(scroll['overflow-y']).toBe('auto')
  })
})
