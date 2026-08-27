import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * The crash-restore banner's LAYOUT CONTRACT (G20, 2026-08-27; OPEN-QUESTIONS §B7c,
 * owner register row 40).
 *
 * The banner used to be a normal-flow row between the project bar and `.ed-body`
 * (a real production bug, C-021: its mount/unmount shifted the whole body and a
 * Save-click landed on Duplicate during exactly that shift), which was then fixed by
 * turning it into an absolutely-positioned OVERLAY covering the formatting toolbar —
 * and the owner flagged THAT directly: no real editor covers its own toolbar.
 *
 * The real precedents (Word/Excel's AutoRecover yellow bar, Chrome's restore infobar)
 * use a third shape: a reserved in-flow slot BELOW the toolbar, so the toolbar itself
 * never moves and is never covered. `ProseCanvas.tsx` renders `.ed-banner` directly
 * after `FormattingToolbar` and before the find bar / manuscript scroll body, so this
 * reads the stylesheet for the mechanism that makes that placement a push-down rather
 * than an overlay — jsdom has no layout engine, so a rendered assertion cannot see the
 * difference between "in flow" and "overlay"; what CAN be pinned is the declaration
 * the layout rests on, the same idiom `projectTreeLayout.test.ts` and
 * `typeSystem.test.ts` use for the same reason.
 *
 * The rule this guards: the formatting toolbar never moves and is never covered when
 * the banner mounts or unmounts.
 */
const CSS = readFileSync(resolve(process.cwd(), 'src/pages/editor/editor.css'), 'utf8')
  // Comments carry the reasoning and would otherwise match as declarations.
  .replace(/\/\*[\s\S]*?\*\//g, '')

/** Every declaration under one exact selector, merged in source order. */
function declarationsFor(selector: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [, selectors = '', body = ''] of CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!selectors.split(',').some((one) => one.trim() === selector)) continue
    for (const declaration of body.split(';')) {
      const colon = declaration.indexOf(':')
      if (colon === -1) continue
      out[declaration.slice(0, colon).trim()] = declaration.slice(colon + 1).trim()
    }
  }
  return out
}

describe('the crash-restore banner: pushed down, never an overlay over the toolbar (G20)', () => {
  it('is a normal-flow row — no positioning taken out of the document flow', () => {
    const banner = declarationsFor('.ed-banner')
    expect(banner.position).toBeUndefined()
    expect(banner['inset-inline']).toBeUndefined()
    expect(banner['inset-block-start']).toBeUndefined()
  })

  it('carries no depth token or shadow — it is not stacked above other chrome', () => {
    const banner = declarationsFor('.ed-banner')
    expect(banner['z-index']).toBeUndefined()
    expect(banner['box-shadow']).toBeUndefined()
  })

  it('is a fixed-height flex row, like the toolbar and find bar it sits beside', () => {
    const banner = declarationsFor('.ed-banner')
    expect(banner.flex).toBe('none')
    expect(banner.display).toBe('flex')
  })

  it("sits inside the manuscript's own flex column, the same column the formatting toolbar and find bar are laid out in", () => {
    // `.pc-toolbar` (the formatting toolbar) is `flex: none` in this same kind of
    // column — confirming the banner joins an existing stack of fixed-height rows
    // rather than introducing its own positioning scheme.
    const toolbarCss = readFileSync(
      resolve(process.cwd(), 'src/pages/editor/canvas/canvas.css'),
      'utf8',
    ).replace(/\/\*[\s\S]*?\*\//g, '')
    const toolbarMatch = toolbarCss.match(/\.pc-toolbar\s*\{([^{}]*)\}/)
    expect(toolbarMatch).not.toBeNull()
    expect(toolbarMatch?.[1]).toMatch(/flex:\s*none/)

    const manuscript = declarationsFor('.ed-manuscript')
    expect(manuscript.display).toBe('flex')
    expect(manuscript['flex-direction']).toBe('column')
  })
})
