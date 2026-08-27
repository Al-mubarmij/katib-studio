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
  it('the app-wide ::selection rule reaches for the accent-tint family, not a raw/new colour', () => {
    const rule = /(?<!\*)::selection\s*\{[^}]*\}/.exec(base)?.[0] ?? ''
    expect(rule).toContain('background-color: var(--w-accent-nile-tint);')
    // No text-colour override — the ink tokens already clear contrast against the tint by
    // a wide margin (colorContrast.test.ts), so overriding `color` would fix nothing real
    // and MDN/CSS-Tricks both warn against restyling selected text without a reason.
    // (Strip `background-color:` first so its own `color:` tail cannot false-match.)
    expect(rule.replace(/background-color\s*:[^;]*;/g, '')).not.toMatch(/\bcolor\s*:/)
  })

  it('the reading-theme tokens the teleprompter carve-out depends on are declared, per reading theme', () => {
    expect(base).toMatch(
      /--w-tp-dark-selection-bg:\s*color-mix\(in oklab, var\(--w-tp-dark-ink\) 20%, var\(--w-tp-dark-surface\)\);/,
    )
    expect(base).toMatch(
      /--w-tp-light-selection-bg:\s*color-mix\(in oklab, var\(--w-tp-light-ink\) 20%, var\(--w-tp-light-surface\)\);/,
    )
  })

  it('the teleprompter stage overrides selection per reading theme, never the app accent', () => {
    const darkRule = /\.tp-stage\[data-tp-theme='dark'\] \.tp-scroll::selection\s*\{[^}]*\}/.exec(teleprompter)?.[0] ?? ''
    const lightRule = /\.tp-stage\[data-tp-theme='light'\] \.tp-scroll::selection\s*\{[^}]*\}/.exec(teleprompter)?.[0] ?? ''
    expect(darkRule).toContain('background-color: var(--w-tp-dark-selection-bg);')
    expect(lightRule).toContain('background-color: var(--w-tp-light-selection-bg);')
    // Neither carve-out reaches for the app-theme-keyed accent tint — that is the exact
    // mismatch (or, worst case, near-unreadable pairing) this carve-out exists to avoid.
    expect(darkRule).not.toContain('--w-accent-nile-tint')
    expect(lightRule).not.toContain('--w-accent-nile-tint')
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
