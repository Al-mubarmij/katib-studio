import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * The project tree's LAYOUT CONTRACT (regression guard for the 2026-08-16 long-video
 * walkthrough's Findings 1 and 3).
 *
 * Both defects were pure flex arithmetic — a Materials record starving the tree to 0px,
 * and a role note plus a hidden reorder pair starving a section's own title to 0px — and
 * neither can be caught by rendering: jsdom has no layout engine, so every box it reports
 * is 0×0 whether the CSS is right or wrong. What CAN be pinned is the declarations the
 * arithmetic rests on, so this reads the stylesheet itself and asserts them. The visible
 * result is checked in a real browser; this is what stops it silently coming back.
 */
// From the Vitest root, which is this package. `import.meta.url` is not a file URL under
// Vite's transform, so the path is resolved rather than derived from the module.
const CSS = readFileSync(resolve(process.cwd(), 'src/pages/editor/projectTree.css'), 'utf8')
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

/** `flex: <grow> <shrink> <basis>` as its three parts, from the shorthand. */
function flexParts(selector: string): { grow: string; shrink: string; basis: string } {
  const shorthand = declarationsFor(selector).flex ?? ''
  const [grow = '', shrink = '', basis = ''] = shorthand.split(/\s+/)
  return { grow, shrink, basis }
}

describe('the Navigator column: tree + Materials/Cuts panel (Finding 3)', () => {
  it('sizes the tree from its own content, so the panel cannot take the whole column', () => {
    // `flex: 1` — the old value — is `flex-basis: 0`: the tree started from nothing and
    // received only what the content-sized panel left over, which was nothing.
    const tree = flexParts('.ed-nav-tree')
    expect(tree.basis).toBe('auto')
    expect(tree.grow).toBe('1')
    expect(tree.shrink).toBe('1')
  })

  it('gives the tree a real minimum height, so it can never reach 0px', () => {
    const minimum = declarationsFor('.ed-nav-tree')['min-block-size']
    expect(minimum).toBeDefined()
    expect(minimum).not.toBe('0')
    // In rem, so the floor tracks the row height rather than a device pixel.
    expect(minimum).toMatch(/^\d+(\.\d+)?rem$/)
  })

  it('lets the panel shrink, and leaves spare height to the tree', () => {
    const panel = flexParts('.ed-nav-panel')
    expect(panel.grow).toBe('0')
    expect(panel.shrink).toBe('1')
    expect(panel.basis).toBe('auto')
  })

  it('keeps the panel’s own body scrolling, which is what absorbs the overflow', () => {
    const body = declarationsFor('.ed-nav-panel-body')
    expect(body.overflow).toBe('auto')
    expect(body['min-block-size']).toBe('0')
  })
})

describe('a tree row: title vs. qualifier vs. hidden controls (Finding 1)', () => {
  it('makes the role note yield space before the writer’s own title', () => {
    const note = flexParts('.pt-note')
    // Not `flex: none`: the qualifier shrinks, and it shrinks far harder than the label
    // (shrink is shared in proportion to shrink-factor × content width).
    expect(Number(note.shrink)).toBeGreaterThan(1)
    expect(declarationsFor('.pt-note')['min-inline-size']).toBe('0')
    expect(declarationsFor('.pt-note')['text-overflow']).toBe('ellipsis')
  })

  it('keeps the title truncating rather than wrapping or vanishing', () => {
    const label = declarationsFor('.pt-label')
    expect(label['min-inline-size']).toBe('0')
    expect(label.overflow).toBe('hidden')
    expect(label['text-overflow']).toBe('ellipsis')
  })

  it('takes the hover-only reorder pair out of flow, so it reserves no width', () => {
    const move = declarationsFor('.pt-move')
    expect(move.position).toBe('absolute')
    expect(declarationsFor('.pt-row').position).toBe('relative')
    // Out of flow but still in the DOM and focusable — `display: none` would break the
    // keyboard reorder pair the buttons exist for (WCAG 2.1.1).
    expect(move.display).toBe('inline-flex')
    expect(move.opacity).toBe('0')
    // Invisible must also mean unclickable, now that it overlays the row's end.
    expect(move['pointer-events']).toBe('none')
  })

  it('restores the pair on hover and on focus, clicks included', () => {
    const shown = declarationsFor('.pt-row:hover .pt-move')
    expect(shown.opacity).toBe('1')
    expect(shown['pointer-events']).toBe('auto')
    // The same block carries `:focus-within`, so the keyboard path reveals it too.
    expect(CSS).toMatch(/\.pt-row:focus-within \.pt-move/)
  })
})
