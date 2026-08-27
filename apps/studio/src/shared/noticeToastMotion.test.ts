/**
 * G23/F2 fix — the audit found `noticeToast.css` (the studio's one shared toast, C-027)
 * had zero `transition`/`animation` declarations at all: a hard-cut appear/disappear on
 * the one component every async action surfaces through, despite the app's own
 * `--w-motion-overlay` token existing for exactly this and being used correctly
 * elsewhere (`docs/studio/research/interaction-craft-and-polish.md`, F2). `.toast` is a
 * freshly-mounted element each time (`NoticeToast.tsx` conditionally renders it, with no
 * persistent node to toggle a class on), so the fix is a keyframe `animation`, not a
 * `transition` — read from the stylesheet itself, the same reasoning `menubar.test.ts`
 * gives for why a rule this easy to silently lose needs a test that reads the actual CSS.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (path: string): string => readFileSync(resolve(process.cwd(), path), 'utf8')

const noticeToast = read('src/shared/noticeToast.css')
const warraq = read('../../packages/ui/src/tokens/warraq.css')

describe('the toast arrives with motion, routed through the central motion tokens', () => {
  it('.toast plays an entrance animation using the app-wide duration/easing tokens', () => {
    const rule = /\.toast\s*\{[^}]*\}/.exec(noticeToast)?.[0] ?? ''
    expect(rule).toMatch(/animation:\s*toast-enter\s+var\(--w-motion-overlay\)\s+var\(--w-motion-easing\)/)
  })

  it('the toast-enter keyframes are a calm rise-and-fade, no bounce/spring easing', () => {
    const keyframes = /@keyframes toast-enter\s*\{[\s\S]*?\n\}/.exec(noticeToast)?.[0] ?? ''
    expect(keyframes).toContain('opacity: 0;')
    expect(keyframes).toContain('opacity: 1;')
    expect(keyframes).toMatch(/transform:\s*translateY\(var\(--w-space-2\)\);/)
    expect(keyframes).toMatch(/transform:\s*translateY\(0\);/)
    // Restraint: the keyframes only ever set opacity/transform, never scale (a spring/
    // bounce shape) — this studio's calm register (owner directive 2026-08-20).
    expect(keyframes).not.toMatch(/scale/)
  })

  it('the central mechanism these tokens rely on actually zeroes them under reduced motion', () => {
    const query = /@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*?\n\}/.exec(warraq)?.[0] ?? ''
    expect(query).toContain('--w-motion-overlay: 0ms;')
  })
})
