/**
 * G23/B5 fix — the audit found two hardcoded transitions (`150ms`/`200ms`, plain `ease`)
 * in the teleprompter that sat OUTSIDE the app's one central reduced-motion mechanism
 * (`packages/ui/src/tokens/warraq.css`, which zeroes `--w-motion-overlay` etc. under
 * `prefers-reduced-motion: reduce` in ONE place, so every TOKEN-based transition respects
 * it automatically with no per-component media query). That made these two transitions
 * the one real accessibility regression the audit found (`docs/studio/research/
 * interaction-craft-and-polish.md`, B5). Read from the stylesheets themselves, the same
 * reasoning `menubar.test.ts` gives for why a rule this easy to silently lose needs a
 * test that reads the actual CSS, not a comment.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (path: string): string => readFileSync(resolve(process.cwd(), path), 'utf8')

const teleprompter = read('src/pages/editor/teleprompter.css')
const warraq = read('../../packages/ui/src/tokens/warraq.css')

describe('the teleprompter routes its transitions through the central motion tokens', () => {
  it('.tp-line fades its ink via the app-wide duration/easing tokens, not a hardcoded value', () => {
    // The focus dim is the reading theme's quiet ink, not an opacity (contrast audit
    // 2026-09-25, §3.9: at 32% a line read 2.68:1), so the line fades its colour.
    const rule = /\.tp-line\s*\{[^}]*\}/.exec(teleprompter)?.[0] ?? ''
    expect(rule).toContain('transition: color var(--w-motion-overlay) var(--w-motion-easing);')
    expect(rule).not.toMatch(/transition:\s*(?:opacity|color)\s*\d+ms/)
  })

  it('.tp-head--reading fades opacity via the same tokens, not a hardcoded value', () => {
    const rule = /\.tp-head--reading\s*\{[^}]*\}/.exec(teleprompter)?.[0] ?? ''
    expect(rule).toContain('transition: opacity var(--w-motion-overlay) var(--w-motion-easing);')
    expect(rule).not.toMatch(/transition:\s*opacity\s*\d+ms/)
  })

  it('keyboard focus brings the bar back, but a mouse click on Play does not hold it up', () => {
    // A clicked button keeps focus, so `:focus-within` kept the bar showing for the
    // whole read; `:focus-visible` matches only focus the keyboard moved (scrollbars.css).
    const reveal = /\.tp-head--reading\.tp-head--revealed,[^{]*\{/.exec(teleprompter)?.[0] ?? ''
    expect(reveal).toContain('.tp-head--reading:has(:focus-visible)')
    expect(reveal).not.toContain(':focus-within')
  })

  it('no hardcoded ms transition/animation duration remains anywhere in the file', () => {
    // Guards against a future edit reintroducing a bespoke duration instead of reaching
    // for the shared tokens above.
    expect(teleprompter).not.toMatch(/transition:[^;]*\d+ms/)
    expect(teleprompter).not.toMatch(/animation:[^;]*\d+ms/)
  })

  it('the central mechanism these tokens rely on actually zeroes them under reduced motion', () => {
    const query = /@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*?\n\}/.exec(warraq)?.[0] ?? ''
    expect(query).toContain('--w-motion-overlay: 0ms;')
  })
})
