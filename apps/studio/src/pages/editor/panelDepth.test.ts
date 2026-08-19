import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * ONE WINDOW, ONE LANGUAGE OF DEPTH (ADR 0045).
 *
 * The defect this file guards was never a wrong colour — it was two idioms running at
 * once. The bars separated from the writing with material and a line; the docks
 * separated with a shadow, a radius and a floating gap. The owner named it from the
 * running app, and every system checked agreed the bars had it right.
 *
 * So the rule, not the instances: a shadow in this studio means THIS IS FLOATING. A
 * panel that is part of the window says so with the bar's own material and one seam.
 * These tests read the real stylesheets, the same technique `marks.priority.test.ts`
 * and `shortsClock.test.ts` use, because the rule matters more than any one selector —
 * a future panel that reaches for a shadow should fail here, not in a walkthrough.
 */

const EDITOR_CSS = readFileSync(join(__dirname, 'editor.css'), 'utf8')
const BASE_CSS = readFileSync(
  join(__dirname, '../../../../../packages/ui/src/base.css'),
  'utf8',
)

/**
 * Every declaration this selector carries anywhere in the sheet, joined.
 *
 * ALL of them, not the first: layout and appearance are written in separate places on
 * purpose here (`.ed-dock--left` states its grid area near the grid and its seam near
 * the dock frame), and a helper that stopped at the first match would have quietly
 * asserted against half the rule.
 */
function block(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const rules = [...css.matchAll(new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`, 'g'))]
  if (rules.length === 0) throw new Error(`no rule for "${selector}"`)
  return rules.map((rule) => rule[1] ?? '').join('\n')
}

describe('a docked panel is part of the window (ADR 0045)', () => {
  it.each(['.ed-dock', '.ed-shelf'])('%s wears the bar material, not a card', (selector) => {
    const rule = block(EDITOR_CSS, selector)
    expect(rule).toContain('var(--w-surface-panel)')
    // The three cues that say "object lying on a surface" are all gone.
    expect(rule).not.toContain('box-shadow')
    expect(rule).not.toContain('border-radius')
    expect(rule).not.toContain('margin')
  })

  it('each dock draws exactly ONE seam — the edge it shares with the writing', () => {
    // The other three edges meet the window's own frame, where the bars already draw
    // the line; a border there would be drawing the same edge twice.
    expect(block(EDITOR_CSS, '.ed-dock--left')).toContain('border-inline-end: 1px solid var(--w-line-strong)')
    expect(block(EDITOR_CSS, '.ed-dock--right')).toContain('border-inline-start: 1px solid var(--w-line-strong)')
    expect(block(EDITOR_CSS, '.ed-shelf')).toContain('border-block-start: 1px solid var(--w-line-strong)')
  })

  it('the seam follows the layout when the panels stack', () => {
    // Below 48rem the four containers become one column — Navigator, writing,
    // Properties, Shelf — so the edge each dock shares with the writing turns
    // horizontal. Left on their inline edges the lines would be drawn against the
    // window frame, the one place this rule says never to draw them.
    const stacked = /@media \(max-width: 48rem\) \{\s*\.ed-dock--left[\s\S]*?\n\}/.exec(EDITOR_CSS)?.[0] ?? ''
    expect(stacked).toContain('border-inline-end: 0')
    expect(stacked).toContain('border-block-end: 1px solid var(--w-line-strong)')
    expect(stacked).toContain('border-inline-start: 0')
    expect(stacked).toContain('border-block-start: 1px solid var(--w-line-strong)')
    // And it is written AFTER the rules it overrides, or it loses to them silently at
    // equal specificity — the trap this stylesheet has already recorded twice.
    expect(EDITOR_CSS.indexOf(stacked)).toBeGreaterThan(
      EDITOR_CSS.indexOf('.ed-dock--right {\n  border-inline-start'),
    )
  })

  it('the panel surface is the bar’s own two colours, with the falloff pinned', () => {
    // Same colours as `--w-surface-bar`, but a bar is 28px and a dock is 700: without a
    // stated distance the gradient would spread until it was invisible.
    const panel = /--w-surface-panel:\s*([^;]+);/.exec(BASE_CSS)?.[1] ?? ''
    expect(panel).toContain('var(--w-surface-card)')
    expect(panel).toContain('var(--w-surface-page)')
    expect(panel).toMatch(/\d+px/)
  })

  it('is declared for BOTH themes, because a gradient resolves where it is declared', () => {
    // A value written only at `:root` keeps the paper theme's colours on a dark window —
    // the same trap `--w-surface-bar` documents beside it.
    expect(BASE_CSS.match(/--w-surface-panel:/g)?.length).toBe(2)
    expect(BASE_CSS.match(/--w-surface-bar:/g)?.length).toBe(2)
  })
})

describe('a shadow means one thing: this is floating (ADR 0045)', () => {
  /** Every stylesheet the app ships, so this is a rule about the studio, not a file. */
  const STYLESHEETS = [
    'app/styles.css',
    'app/scrollbars.css',
    'shared/noticeToast.css',
    'shared/studioWindow.css',
    'pages/library/library.css',
    'pages/editor/editor.css',
    'pages/editor/craft.css',
    'pages/editor/menubar.css',
    'pages/editor/properties.css',
    'pages/editor/teleprompter.css',
    'pages/editor/canvas/canvas.css',
    'pages/editor/canvas/marks.css',
    'pages/editor/deliverables/deliverables.css',
  ].map((path) => ({ path, css: readFileSync(join(__dirname, '../../', path), 'utf8') }))

  it('every cast shadow in the studio is an overlay or a popover', () => {
    for (const { path, css } of STYLESHEETS) {
      for (const [declaration] of css.matchAll(/box-shadow:[^;]+;/g)) {
        // `inset` is not a cast shadow — it is a drawn edge, and several controls use
        // it exactly so they can carry a line without owning a border.
        if (declaration.includes('inset')) continue
        expect(
          /--w-shadow-(overlay|popover)/.test(declaration),
          `${path} casts a shadow that is not an overlay or a popover: ${declaration.trim()}`,
        ).toBe(true)
      }
    }
  })

  it('the raised-panel tokens are gone, not merely unused', () => {
    // A token naming a treatment nothing uses is a false lead for the next reader —
    // and the one thing that would let a future panel quietly go back to floating.
    expect(BASE_CSS).not.toContain('--w-shadow-panel:')
    expect(BASE_CSS).not.toContain('--w-edge-top-light:')
    for (const { css } of STYLESHEETS) {
      expect(css).not.toMatch(/var\(--w-shadow-panel\)/)
      expect(css).not.toMatch(/var\(--w-edge-top-light\)/)
    }
  })
})
