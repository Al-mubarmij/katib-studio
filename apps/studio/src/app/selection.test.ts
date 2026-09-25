/**
 * G23/E1 fix — the audit found no `::selection` rule anywhere in the app: text selection,
 * one of the single most frequent interactions in a writing app, rendered in the browser's
 * unstyled OS-default blue against this studio's own warm paper / dark ink in both themes
 * (`docs/studio/research/interaction-craft-and-polish.md`, E1; the only prior
 * `::selection` match, `canvas.css:29`, only HIDES the native selection during a
 * ProseMirror node-selection — it never styles the ordinary text case). Read from the
 * stylesheets themselves, the same reasoning `menubar.test.ts` gives for why a rule this
 * easy to silently lose needs a test that reads the actual CSS, not a comment.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (path: string): string => readFileSync(resolve(process.cwd(), path), 'utf8')

const base = read('../../packages/ui/src/base.css')
const teleprompter = read('src/pages/editor/teleprompter.css')

describe('text selection wears the studio\'s own ink, not the OS default', () => {
  it('the app-wide ::selection rule paints its own fill AND its own ink, both tokens', () => {
    const rule = /(?<!\*)::selection\s*\{[^}]*\}/.exec(base)?.[0] ?? ''
    expect(rule).toContain('background-color: var(--w-selection-bg);')
    // The selection is a solid fill now, a mark a person must see (WCAG 1.4.11, 3:1 —
    // the old accent tint read 1.20:1), so it carries the text colour made for that fill
    // (contrast audit 2026-09-25, §3.5 and §5 item 5); the inks' own colours would not
    // read on it.
    expect(rule).toContain('color: var(--w-selection-ink);')
    expect(base).toMatch(/--w-selection-bg:\s*var\(--w-accent-nile\);/)
    expect(base).toMatch(/--w-selection-ink:\s*var\(--w-ink-on-accent\);/)
  })

  it('the reading-theme tokens the teleprompter carve-out depends on are declared, per reading theme', () => {
    for (const theme of ['dark', 'light']) {
      expect(base).toMatch(new RegExp(`--w-tp-${theme}-selection-bg:\\s*#[0-9A-Fa-f]{6};`))
      expect(base).toMatch(new RegExp(`--w-tp-${theme}-selection-ink:\\s*#[0-9A-Fa-f]{6};`))
    }
  })

  it('the teleprompter stage overrides selection per reading theme, never the app accent', () => {
    // The rule must reach the lines INSIDE the scroll, not only the scroll element: the
    // app-wide rule is `*::selection`, so it matches every line on its own.
    const ruleFor = (theme: string): string =>
      new RegExp(
        `\\.tp-stage\\[data-tp-theme='${theme}'\\] \\.tp-scroll::selection,\\s*\\.tp-stage\\[data-tp-theme='${theme}'\\] \\.tp-scroll \\*::selection\\s*\\{[^}]*\\}`,
      ).exec(teleprompter)?.[0] ?? ''
    const darkRule = ruleFor('dark')
    const lightRule = ruleFor('light')
    expect(darkRule).toContain('background-color: var(--w-tp-dark-selection-bg);')
    expect(darkRule).toContain('color: var(--w-tp-dark-selection-ink);')
    expect(lightRule).toContain('background-color: var(--w-tp-light-selection-bg);')
    expect(lightRule).toContain('color: var(--w-tp-light-selection-ink);')
    // Neither carve-out reaches for the app-theme-keyed selection or accent — that is the
    // exact mismatch this carve-out exists to avoid.
    for (const rule of [darkRule, lightRule]) {
      expect(rule).not.toContain('--w-selection-')
      expect(rule).not.toContain('--w-accent-nile')
    }
  })

  it('the ProseMirror node-selection hide rule is untouched by this fix (canvas.css owns it)', () => {
    // Regression guard, not a new assertion about canvas.css: the pre-existing rule that
    // hides the native selection during a node-selection must keep winning by specificity
    // over the new app-wide default — this test only pins that the default rule itself
    // carries no `!important` that could fight it.
    const rule = /(?<!\*)::selection\s*\{[^}]*\}/.exec(base)?.[0] ?? ''
    expect(rule).not.toMatch(/!important/)
  })
})
