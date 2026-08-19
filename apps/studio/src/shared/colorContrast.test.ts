import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * THE TOKENS' OWN CONTRAST CONTRACT — a text token painted on a background token must
 * clear WCAG 2.1's 4.5:1 (text) or 3:1 (`--w-focus-ring`, a non-text UI indicator).
 *
 * ── WHY THIS TEST EXISTS (see `designTokens.test.ts` for the sibling reasoning) ──────
 *
 * Contrast is exactly the kind of failure nothing else in the toolchain can see. A hex
 * value is valid CSS no matter how close it sits to its background — stylelint lints
 * syntax, not the relationship between two DIFFERENT declarations, and jsdom renders no
 * pixels a computed-contrast check could read. An accessibility audit (2026-08-19) found
 * the universal terracotta accent override, tuned for Paper's cream surfaces, failing
 * badly on Ink: `--w-ink-on-accent` on `--w-accent-nile` read 2.87:1, and the same colour
 * as `--w-focus-ring` read 2.29–2.82:1 against Ink's four surfaces — both silently, both
 * shipped. `--w-ink-faint` failed too, at 4.17:1 against `--w-surface-overlay`, live in
 * every menu, the command palette, and Help and Preferences. Fixed in `base.css` under
 * ADR 0043; this test is what keeps it fixed.
 *
 * ── WHY IT IS A TEST AND NOT A LINT RULE ───────────────────────────────────────────
 *
 * Same reason as `designTokens.test.ts`: whether one token clears contrast against
 * another is a question about the WHOLE token set across BOTH `packages/ui/src/tokens/
 * warraq.css` (the vendored defaults) and `packages/ui/src/base.css` (the studio's own
 * overrides, cascaded on top per theme) — never answerable from either file alone, and
 * never from one selector block in isolation, because `--w-focus-ring: var(--w-accent-
 * nile)` only resolves to a real colour once every override has been applied.
 *
 * ── THE BOUNDARY: REAL PAIRS, NOT A FULL CROSS-PRODUCT ─────────────────────────────
 *
 * This does not test every foreground token against every background token — most
 * combinations never occur in the app and asserting on them would test nothing real.
 * The pairs below were found by grepping actual usage across `apps/studio/src` and
 * `packages/ui/src`: `--w-ink-primary`/`-secondary`/`-faint` are the shared type-role
 * classes (`type.css`), painted on all four surfaces with no regard for which one; `--w-
 * ink-on-accent` sits on `--w-accent-nile`/`-hover` (`.ed-banner-btn`) and, despite its
 * name, on `--w-ink-primary` too (`noticeToast.css`'s dark toast); `--w-ink-on-status`
 * sits on `--w-ink-primary` the same way (`packaging.css`/`deliverables.css`'s duration
 * badge) — none of the five status colours is ever used as a solid background, so `--w-
 * ink-on-status` is never actually paired against one. `--w-focus-ring` is a 2px outline
 * on interactive controls that live on all four surfaces.
 */

const REPO = resolve(__dirname, '../../../..')
const WARRAQ = resolve(REPO, 'packages/ui/src/tokens/warraq.css')
const BASE = resolve(REPO, 'packages/ui/src/base.css')

type Theme = 'paper' | 'ink'
const THEMES: Theme[] = ['paper', 'ink']

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

/** Removes every top-level `@media { … }` block (the auto-theme dark-mode block, the
 *  reduced-motion block) — brace-counted rather than regexed, since they nest a rule
 *  inside. Neither theme this test cares about (`paper`, `ink`) lives inside one. */
function stripMediaBlocks(css: string): string {
  let out = ''
  let i = 0
  for (;;) {
    const at = css.indexOf('@media', i)
    if (at === -1) {
      out += css.slice(i)
      return out
    }
    out += css.slice(i, at)
    const braceStart = css.indexOf('{', at)
    let depth = 1
    let j = braceStart + 1
    while (depth > 0 && j < css.length) {
      if (css[j] === '{') depth++
      else if (css[j] === '}') depth--
      j++
    }
    i = j
  }
}

/** Which theme(s) a single comma-separated selector part sets tokens for. A bare
 *  `:root` (or `*`) is the shared base both themes inherit unless overridden. */
function themesForSelectorPart(part: string): Theme[] {
  const p = part.trim()
  if (p === ':root' || p === '*') return ['paper', 'ink']
  if (p === ":root[data-theme='paper']" || p === "[data-theme='paper']") return ['paper']
  if (p === ":root[data-theme='ink']" || p === "[data-theme='ink']") return ['ink']
  return []
}

interface RawDecl {
  theme: Theme
  name: string
  rawValue: string
}

/** Every `--w-…: value;` declaration in the file, tagged with the theme(s) its rule
 *  applies to, in SOURCE ORDER — cascade order matters here (see `rawMaps` below). */
function extractDeclarations(cssPath: string): RawDecl[] {
  const text = stripMediaBlocks(stripComments(readFileSync(cssPath, 'utf8')))
  const decls: RawDecl[] = []
  for (const [, selector = '', body = ''] of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const themes = selector.split(',').flatMap(themesForSelectorPart)
    if (themes.length === 0) continue
    for (const [, name = '', value = ''] of body.matchAll(/(--w-[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
      for (const theme of themes) decls.push({ theme, name, rawValue: value.trim() })
    }
  }
  return decls
}

/**
 * The final raw (unresolved `var()`) value of every `--w-*` token per theme. Built by
 * replaying BOTH files' declarations in file order — `warraq.css` (the vendored
 * defaults) then `base.css` (the studio's overrides) — into one `Map` per theme, so a
 * later same-key `.set()` overwrites an earlier one exactly the way equal-specificity
 * CSS rules let a later same-selector declaration win. This is real cascade behaviour,
 * not an approximation of it: every rule below is `:root` or `:root[data-theme=…]`,
 * so specificity never breaks the tie — only source order does.
 */
function buildRawMaps(): Record<Theme, Map<string, string>> {
  const maps: Record<Theme, Map<string, string>> = { paper: new Map(), ink: new Map() }
  for (const decl of [...extractDeclarations(WARRAQ), ...extractDeclarations(BASE)]) {
    maps[decl.theme].set(decl.name, decl.rawValue)
  }
  return maps
}

const rawMaps = buildRawMaps()

/**
 * Resolves a raw value that may be a live `var(--w-other-token)` reference (e.g.
 * `--w-focus-ring: var(--w-accent-nile);`) to its final hex colour, following the SAME
 * final map a browser would resolve against — which is why `--w-focus-ring` correctly
 * picks up Ink's lightened accent even though the `var()` reference itself was written
 * before Ink's override appears in the file.
 */
function resolveValue(raw: string, theme: Theme, seen: Set<string> = new Set()): string {
  const match = raw.match(/^var\(\s*(--w-[a-z0-9-]+)\s*\)$/)
  if (!match) return raw
  const ref = match[1] ?? ''
  if (seen.has(ref)) throw new Error(`${theme} theme: circular --w-* reference through ${ref}`)
  const next = rawMaps[theme].get(ref)
  if (next === undefined) throw new Error(`${theme} theme: var() reference to undeclared token ${ref}`)
  seen.add(ref)
  return resolveValue(next, theme, seen)
}

function tokenHex(theme: Theme, name: string): string {
  const raw = rawMaps[theme].get(name)
  if (raw === undefined) throw new Error(`${theme} theme: --w-* token not declared anywhere: ${name}`)
  const resolved = resolveValue(raw, theme)
  const match = resolved.match(/^#[0-9a-fA-F]{6}$/)
  if (!match) throw new Error(`${theme} theme: ${name} resolved to "${resolved}", expected a #RRGGBB colour`)
  return resolved
}

// ── WCAG 2.1 relative-luminance contrast (the spec's own formula, §1.4.3 / §1.4.11) ──

function srgbToLinear(channel255: number): number {
  const c = channel255 / 255
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

function relativeLuminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b)
}

function contrastRatio(hexA: string, hexB: string): number {
  const la = relativeLuminance(hexA)
  const lb = relativeLuminance(hexB)
  const lighter = Math.max(la, lb)
  const darker = Math.min(la, lb)
  return (lighter + 0.05) / (darker + 0.05)
}

// ── The real pairs (see the header comment for how these were found) ────────────────

const SURFACES = ['--w-surface-page', '--w-surface-card', '--w-surface-sunken', '--w-surface-overlay']

interface Pair {
  fg: string
  bg: string
}

const TEXT_PAIRS: Pair[] = [
  ...['--w-ink-primary', '--w-ink-secondary', '--w-ink-faint'].flatMap((fg) =>
    SURFACES.map((bg) => ({ fg, bg })),
  ),
  { fg: '--w-ink-on-accent', bg: '--w-accent-nile' },
  { fg: '--w-ink-on-accent', bg: '--w-accent-nile-hover' },
  { fg: '--w-ink-on-accent', bg: '--w-ink-primary' },
  { fg: '--w-ink-on-status', bg: '--w-ink-primary' },
]

const FOCUS_RING_PAIRS: Pair[] = SURFACES.map((bg) => ({ fg: '--w-focus-ring', bg }))

function failingPairs(theme: Theme, pairs: Pair[], minRatio: number): string[] {
  return pairs
    .map((pair) => {
      const fgHex = tokenHex(theme, pair.fg)
      const bgHex = tokenHex(theme, pair.bg)
      return { ...pair, fgHex, bgHex, ratio: contrastRatio(fgHex, bgHex) }
    })
    .filter((r) => r.ratio < minRatio)
    // One line per failure: the failure should read like a fix list.
    .map(
      (r) =>
        `${theme}: ${r.fg} (${r.fgHex}) on ${r.bg} (${r.bgHex}) = ${r.ratio.toFixed(2)}:1, needs ${minRatio}:1`,
    )
}

describe('Paper and Ink meet WCAG contrast minimums', () => {
  it('finds both themes’ tokens at all, so a silent empty-map pass cannot look green', () => {
    // A guard over nothing passes everything. This is the guard's own guard.
    for (const theme of THEMES) {
      expect(rawMaps[theme].size).toBeGreaterThan(20)
    }
  })

  it.each(THEMES)('text tokens clear 4.5:1 against every surface/background they are actually painted on (%s)', (theme) => {
    expect(failingPairs(theme, TEXT_PAIRS, 4.5)).toEqual([])
  })

  it.each(THEMES)('--w-focus-ring clears 3:1 against every surface (%s)', (theme) => {
    expect(failingPairs(theme, FOCUS_RING_PAIRS, 3)).toEqual([])
  })
})
