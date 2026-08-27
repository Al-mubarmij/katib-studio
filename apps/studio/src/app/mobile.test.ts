import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * Mobile foundation guard (ADR 0110, Phase 1). The desktop-safety of the whole mobile
 * initiative rests on invariants that live in CSS/HTML, not TypeScript, so they are pinned
 * here the way `panelDepth.test.ts` / `materialsPaneLayout.test.ts` pin their own CSS
 * invariants. Grounding: reference/mobile-ux-acceptance-criteria-2026-08-25.md.
 *
 * The two that matter most:
 *  - viewport-fit=cover and the safe-area padding ship TOGETHER — the cover opt-in without
 *    the inset would draw content under the notch/home indicator (AC-6.1);
 *  - the touch guards are gated behind `@media (pointer: coarse)`, the selector that cannot
 *    match a mouse-and-keyboard desktop, which is what makes "desktop untouched" a property
 *    of the mechanism rather than of testing (AC-0.1, AC-1.1, AC-5.4).
 */
const HERE = dirname(fileURLToPath(import.meta.url))
const read = (relative: string) => readFileSync(resolve(HERE, relative), 'utf8')

const INDEX_HTML = read('../../index.html')
const STYLES_CSS = read('styles.css')
const MOBILE_CSS = read('mobile.css')

describe('mobile foundation seam (ADR 0110)', () => {
  it('the viewport opts into cover, so the safe-area insets are live', () => {
    const meta = /<meta name="viewport" content="([^"]*)"/.exec(INDEX_HTML)?.[1] ?? ''
    expect(meta).toContain('width=device-width')
    expect(meta).toContain('viewport-fit=cover')
  })

  it('the shell pads every safe-area inset, so cover never ships bare', () => {
    const shell = /\.app-shell\s*\{[^}]*\}/.exec(STYLES_CSS)?.[0] ?? ''
    for (const edge of ['top', 'right', 'bottom', 'left']) {
      expect(shell, `.app-shell must pad env(safe-area-inset-${edge})`).toContain(
        `env(safe-area-inset-${edge})`,
      )
    }
  })

  it('the touch-target token exists for surfaces to apply under coarse pointer', () => {
    expect(MOBILE_CSS).toMatch(/--w-touch-target:\s*44px/)
  })

  it('the gesture guard is gated on pointer: coarse, so the desktop is untouched', () => {
    expect(MOBILE_CSS).toMatch(/@media \(pointer: coarse\)/)
    // Every overscroll guard sits AFTER the coarse-pointer query opens — no ungated copy
    // ahead of it that a trackpad desktop would pick up (AC-0.1). The file is small and
    // hand-authored, so index order is a sound proxy for "inside the query".
    const coarseAt = MOBILE_CSS.indexOf('@media (pointer: coarse)')
    const overscrollAt = MOBILE_CSS.indexOf('overscroll-behavior')
    expect(coarseAt).toBeGreaterThanOrEqual(0)
    expect(overscrollAt).toBeGreaterThan(coarseAt)
  })

  // G23/A6 fix: the audit found no `-webkit-tap-highlight-color` suppression anywhere in
  // the codebase despite this exact foundation file already gating other touch-only rules
  // the same way (interaction-craft-and-polish.md, A6). Added at this seam, gated the
  // same coarse-pointer way as the rule above, so desktop stays untouched by construction.
  it('suppresses the default tap-highlight flash, gated on pointer: coarse like its sibling', () => {
    const coarseAt = MOBILE_CSS.indexOf('@media (pointer: coarse)')
    const tapHighlightAt = MOBILE_CSS.indexOf('-webkit-tap-highlight-color')
    expect(MOBILE_CSS).toMatch(/-webkit-tap-highlight-color:\s*transparent;/)
    expect(coarseAt).toBeGreaterThanOrEqual(0)
    expect(tapHighlightAt).toBeGreaterThan(coarseAt)
  })
})
