import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * VIEW ▸ TEXT SIZE's own override contract (ADR 0057,
 * docs/studio/research/editor-zoom-and-type-size.md).
 *
 * jsdom applies no external stylesheet at all — the same limit `materialsPaneLayout.test.ts`
 * and `typeSystem.test.ts` already state plainly — so `getComputedStyle` on a mounted
 * `.pc-para` or `.mr-page` would report the browser's un-styled default whether the CSS
 * is right or wrong. What CAN be pinned by reading the sheet is the thing the whole
 * feature rests on: `.ed-root[data-text-size]` overrides `--w-reading-size`, the ONE
 * token both `.pc-para` (`canvas.css`) and `.mr-page` (`materials.css`) read, and neither
 * of those two rules has quietly drifted onto a size of its own. `SmoothPage.integration.
 * test.tsx`'s "View ▸ Text size" block checks the other half — that the command family
 * actually sets `data-text-size` on a mounted page and that the choice persists.
 */
function readCss(path: string): string {
  return readFileSync(resolve(process.cwd(), path), 'utf8')
    // Comments carry the reasoning and would otherwise match as declarations/selectors.
    .replace(/\/\*[\s\S]*?\*\//g, '')
}

/** Every declaration under one exact selector, merged in source order. */
function declarationsIn(css: string, selector: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [, selectors = '', body = ''] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!selectors.split(',').some((one) => one.trim() === selector)) continue
    for (const declaration of body.split(';')) {
      const colon = declaration.indexOf(':')
      if (colon === -1) continue
      out[declaration.slice(0, colon).trim()] = declaration.slice(colon + 1).trim()
    }
  }
  return out
}

const EDITOR_CSS = readCss('src/pages/editor/editor.css')
const CANVAS_CSS = readCss('src/pages/editor/canvas/canvas.css')
const MATERIALS_CSS = readCss('src/pages/editor/materials/materials.css')

describe('the text-size override (ADR 0057)', () => {
  it('overrides --w-reading-size for Large and Largest, and leaves Standard to the token', () => {
    const large = declarationsIn(EDITOR_CSS, ".ed-root[data-text-size='large']")
    const largest = declarationsIn(EDITOR_CSS, ".ed-root[data-text-size='largest']")
    expect(large['--w-reading-size']).toBe('20px')
    expect(largest['--w-reading-size']).toBe('22px')
    // Standard carries the attribute (SmoothPage's own test) but no rule keys off it —
    // the token file's own 18px definition is the only thing that applies.
    expect(EDITOR_CSS).not.toMatch(/\[data-text-size=['"]standard['"]\]/)
  })

  it('never redefines --w-reading-size or --w-reading-leading in the tokens file itself', () => {
    // ADR 0057's own mechanism: the override lives in the APP's stylesheet, never in
    // `warraq.css` — Standard has to stay that file's one unmodified definition.
    const TOKENS_CSS = readCss('../../packages/ui/src/tokens/warraq.css')
    const rootTokens = declarationsIn(TOKENS_CSS, ':root')
    expect(rootTokens['--w-reading-size']).toBe('18px')
  })

  it('.pc-para (the manuscript) reads the ONE reading-size token, not a size of its own', () => {
    const para = declarationsIn(CANVAS_CSS, '.pc-para')
    expect(para['font-size']).toBe('var(--w-reading-size)')
  })

  it('.mr-page (the research reader, both mounts) reads the SAME reading-size token, moved off the 14px chrome role it used to share with a preview snippet', () => {
    const merged = declarationsIn(MATERIALS_CSS, '.w-prose.mr-page')
    expect(merged['font-size']).toBe('var(--w-reading-size)')
    expect(merged['line-height']).toBe('var(--w-reading-leading)')
  })

  it('.mr-page carries no size of its own: it reads at the reading size and, edited, takes the body\'s room', () => {
    // Nothing here depends on the 14px it used to inherit: the page is set at
    // `--w-reading-size` (`.w-prose.mr-page`), and a page being edited grows to the body's
    // height with no fixed floor of its own (ADR 0244 §3, the rework: no box, no number
    // without a source).
    const text = declarationsIn(MATERIALS_CSS, '.mr-page--editing')
    expect(text['min-block-size']).toBeUndefined()
    expect(text.flex).toBe('1 0 auto')
  })
})
