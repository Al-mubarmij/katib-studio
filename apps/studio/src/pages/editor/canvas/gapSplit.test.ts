/**
 * EACH LINE KEEPS ITS HALF OF THE SPACE IT SHARES (ADR 0252), guarded.
 *
 * A Pencil's scratch-out acts on the text between the two corners of its stroke's box, and
 * WebKit gives each corner to the box that holds the point (`closestEditablePositionInElementForAbsolutePoint`;
 * `RenderBlock::positionForPoint` gives a margin to the block below it). The 6pt under a heading
 * sat inside the heading's row, so the top of a stroke over a section's first line landed in
 * the heading, and a scratch-out took the heading too (the owner on a real iPad, 2026-10-16).
 *
 * So every gap between two blocks of writing is split in two: the upper half is the block
 * above's own padding, the lower half the margin over the block below. A layout cannot be
 * measured here (jsdom draws nothing; `e2e/tablet-pen-strike.spec.ts` measures every gap in
 * WebKit), so this reads the stylesheets: each half must stay equal to the other, and no rule
 * may put a section's whole gap back as one margin.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// Read from the app root (Vitest's own cwd), as `marks.priority.test.ts` does.
const read = (path: string): string =>
  readFileSync(resolve(process.cwd(), 'src/pages', path), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

const canvas = read('editor/canvas/canvas.css')
const phoneVersion = read('phone/historyAndCuts.css')

/** The value `property` takes in the rules written for exactly `selector`; the last one wins. */
function valueOf(css: string, selector: string, property: string): string | undefined {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  let value: string | undefined
  for (const rule of css.matchAll(new RegExp(`(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`, 'g'))) {
    const declaration = new RegExp(`(?:^|;|\\s)${property}\\s*:\\s*([^;]+);`).exec(rule[1]!)
    if (declaration) value = declaration[1]!.trim()
  }
  return value
}

describe('each line keeps its half of the space it shares', () => {
  it('splits the space under a heading between its row and the first line', () => {
    const inside = valueOf(canvas, '.pc-heading', 'margin-block-end')
    expect(inside).toBe('calc(var(--w-reading-size) * 3 / 11)')
    expect(valueOf(canvas, '.pc-heading-line', 'margin-block-end')).toBe(inside)
    // On a phone, and in Slide Over on an iPad, the heading keeps no margin and its row
    // holds both halves of the 9px: half as its padding, half as its margin.
    expect(valueOf(canvas, '.ed-root--compact .pc-heading', 'margin')).toBe('0')
    expect(valueOf(canvas, '.ed-root--compact .pc-heading-line', 'padding-block-end')).toBe('4.5px')
    expect(valueOf(canvas, '.ed-root--compact .pc-heading-line', 'margin-block-end')).toBe('4.5px')
  })

  it('splits the blank line between two paragraphs', () => {
    const half = 'calc(0.5em * var(--w-reading-leading))'
    expect(valueOf(canvas, '.pc-para:has(+ .pc-para)', 'padding-block-end')).toBe(half)
    expect(valueOf(canvas, '.pc-para + .pc-para', 'margin-block-start')).toBe(half)
  })

  it('splits the space between two sections, at every size', () => {
    const half = 'calc(var(--pc-section-gap) / 2)'
    expect(valueOf(canvas, '.pc-section', 'margin-block-start')).toBe('var(--pc-section-gap)')
    const page = ".pc-editor[contenteditable='true'] > "
    expect(valueOf(canvas, `${page}.pc-section:has(+ .pc-section)`, 'padding-block-end')).toBe(half)
    expect(valueOf(canvas, `${page}.pc-section + .pc-section`, 'margin-block-start')).toBe(half)
    // The phone's 37 is the gap's size, never a margin of its own that would undo the split.
    expect(valueOf(canvas, '.ed-root--compact .pc-section', '--pc-section-gap')).toBe('37px')
    expect(valueOf(canvas, '.ed-root--compact .pc-section', 'margin-block-start')).toBeUndefined()
    // A version's page on the phone is read-only, so nothing is written there with a Pencil,
    // and it keeps its own 37 as a margin: the split above is scoped to the editable page.
    expect(valueOf(phoneVersion, '.phone-version .pc-section', 'margin-block-start')).toBe('37px')
  })
})
