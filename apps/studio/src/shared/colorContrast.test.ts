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
 * ── THE GAP THAT LET A SECOND ONE SHIP (verification pass, 2026-08-26) ───────────────
 *
 * ADR 0043's own pairs covered the four flat `--w-surface-*` backgrounds only. It missed
 * the three `color-mix(in oklab, …, --w-surface-card)` TINT backgrounds (`--w-accent-
 * nile-tint`, `--w-status-block-tint`, `--w-status-warn-tint`) — real backgrounds text is
 * actually painted on (at the time, the old `.new-start__primary`'s own `.w-note` caption,
 * in `--w-ink-faint`, sat directly on `--w-accent-nile-tint`; today the tint carries the
 * corner `.library__new` control's text) — because nothing computed what a `color-mix`
 * token actually resolves to. Paper's `--w-ink-faint` failed there too (4.45:1 on the
 * block tint), unnoticed until this pass extended the guard to compute them (see
 * `colorMixOklab` below) — the same shape as ADR 0043 itself: one token value fixed
 * (`base.css`, `#6D685F` → `#6B665D`) plus the guard widened so the class of gap that let
 * it ship cannot ship a third time silently.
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
 *
 * ── SELECTION (G23/E1, owner register row 44, added 2026-08-27) ─────────────────────
 *
 * `::selection` (`base.css`) is a real, app-wide pair too: the ink roles painted on
 * `--w-accent-nile-tint` — already the pattern above (ink × TINTS), so no new entry was
 * needed for it. The teleprompter's own reading stage overrides that default with two
 * fixed, theme-independent washes (`teleprompter.css`'s `.tp-scroll::selection`); those
 * two ARE new entries, since `--w-tp-*` tokens are outside the paper/ink surface model
 * this file otherwise tests.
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
 * `color-mix(in oklab, A P%, B)` — the CSS Color 4 mix function the tint tokens
 * (`--w-accent-nile-tint`, `--w-status-*-tint`) are written in, resolved the same way
 * a browser would: convert both colours to Oklab, interpolate L/a/b linearly by the
 * given percentage (B takes the remainder), convert back to sRGB. The matrices are
 * Björn Ottosson's own (https://bottosson.github.io/posts/oklab/) — the ones
 * Chromium/WebKit use for the srgb-linear ↔ oklab round trip — verified here against
 * his own worked example (`rgbToOklab([255,0,0])` ≈ `[0.627955, 0.224863, 0.125846]`,
 * matched to 6 decimal places) before this test relied on it for anything.
 */
function hex255(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function rgbHex([r, g, b]: readonly [number, number, number]): string {
  const c = (x: number) => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, '0')
  return `#${c(r)}${c(g)}${c(b)}`
}

// sRGB gamma <-> linear (IEC 61966-2-1's own thresholds — the CSS Color 4 round trip,
// distinct from the WCAG contrast formula's slightly different constant below).
function srgbToLinearCss(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}
function linearToSrgbCss(c: number): number {
  return c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055
}

function rgbToOklab([r255, g255, b255]: readonly [number, number, number]): [number, number, number] {
  const r = srgbToLinearCss(r255 / 255)
  const g = srgbToLinearCss(g255 / 255)
  const b = srgbToLinearCss(b255 / 255)
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
  const l_ = Math.cbrt(l)
  const m_ = Math.cbrt(m)
  const s_ = Math.cbrt(s)
  return [
    0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
    1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
    0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_,
  ]
}

function oklabToRgb([L, a, b]: readonly [number, number, number]): [number, number, number] {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b
  const l = l_ ** 3
  const m = m_ ** 3
  const s = s_ ** 3
  return [
    linearToSrgbCss(+4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s) * 255,
    linearToSrgbCss(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s) * 255,
    linearToSrgbCss(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s) * 255,
  ]
}

function colorMixOklab(hexA: string, pctA: number, hexB: string): string {
  const oa = rgbToOklab(hex255(hexA))
  const ob = rgbToOklab(hex255(hexB))
  const t = pctA / 100
  const mixed: [number, number, number] = [0, 1, 2].map((i) => oa[i]! * t + ob[i]! * (1 - t)) as [
    number,
    number,
    number,
  ]
  return rgbHex(oklabToRgb(mixed))
}

const COLOR_MIX_OKLAB =
  /^color-mix\(in oklab,\s*var\(\s*(--w-[a-z0-9-]+)\s*\)\s+(\d+(?:\.\d+)?)%,\s*var\(\s*(--w-[a-z0-9-]+)\s*\)\s*\)$/

/**
 * Resolves a raw value that may be a live `var(--w-other-token)` reference (e.g.
 * `--w-focus-ring: var(--w-accent-nile);`) or a `color-mix(in oklab, …)` expression
 * (the tint tokens) to its final hex colour, following the SAME final map a browser
 * would resolve against — which is why `--w-focus-ring` correctly picks up Ink's
 * lightened accent even though the `var()` reference itself was written before Ink's
 * override appears in the file, and why a tint correctly picks up whichever theme's
 * accent/status/card colours are live.
 */
function resolveValue(raw: string, theme: Theme, seen: Set<string> = new Set()): string {
  const mix = raw.match(COLOR_MIX_OKLAB)
  if (mix) {
    const [, refA = '', pct = '0', refB = ''] = mix
    const hexA = tokenHex(theme, refA)
    const hexB = tokenHex(theme, refB)
    return colorMixOklab(hexA, Number(pct), hexB)
  }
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

/**
 * The three `color-mix(in oklab, …, --w-surface-card)` TINT backgrounds actually used
 * as a background in the app (grepped the same way the header comment describes for
 * every other pair here): `--w-accent-nile-tint` (`.library__new`, marks,
 * properties…), `--w-status-block-tint` (a duration/status badge), `--w-status-warn-
 * tint` (Packaging's own warn card). `--w-status-pass-tint` / `-info-tint` / `-hold-
 * tint` are never painted as a background anywhere in `apps/studio/src`, so — same
 * "real pairs, not a full cross-product" rule the surfaces above already follow — they
 * are not tested. Kept apart from `SURFACES` rather than folded in: `--w-focus-ring`'s
 * own pairs (below) are never actually drawn against a tint (every tinted control's
 * focus ring uses `outline-offset`, landing on whatever is BEHIND the control, not the
 * tint itself) — a real pair for text, not yet a verified one for the ring.
 */
const TINTS = ['--w-accent-nile-tint', '--w-status-block-tint', '--w-status-warn-tint']

interface Pair {
  fg: string
  bg: string
}

const TEXT_PAIRS: Pair[] = [
  ...['--w-ink-primary', '--w-ink-secondary', '--w-ink-faint'].flatMap((fg) =>
    [...SURFACES, ...TINTS].map((bg) => ({ fg, bg })),
  ),
  { fg: '--w-ink-on-accent', bg: '--w-accent-nile' },
  { fg: '--w-ink-on-accent', bg: '--w-accent-nile-hover' },
  { fg: '--w-ink-on-accent', bg: '--w-ink-primary' },
  { fg: '--w-ink-on-status', bg: '--w-ink-primary' },
  // `--w-chart-2` became a TEXT colour with the promise badge (`.pc-promise`,
  // canvas.css, ADR 0133 addendum + the G4(iii) correction) — a small-caps word on the
  // canvas, which sits on the page surfaces like the ink roles do. Same blanket as the
  // ink pairs above rather than one guessed surface.
  ...SURFACES.map((bg) => ({ fg: '--w-chart-2', bg })),
  // Selection washes (G23/E1, owner register row 44). The app-wide `::selection`
  // background is `--w-accent-nile-tint` (`base.css`) — already a real pair above,
  // via the ink-role × TINTS blanket. The teleprompter's own reading stage overrides
  // it with two FIXED, theme-independent washes instead
  // (`teleprompter.css`'s `.tp-scroll::selection`), tested here against the ink
  // colour they actually sit under. `--w-tp-*` tokens are declared once, shared by
  // both `paper` and `ink` (`base.css`), so each pair resolves identically whichever
  // THEME this `it.each` iteration is currently checking — a real duplicate check,
  // not a mistake.
  { fg: '--w-tp-dark-ink', bg: '--w-tp-dark-selection-bg' },
  { fg: '--w-tp-light-ink', bg: '--w-tp-light-selection-bg' },
  // The pressed ground (ADR 0146): `--w-press-surface` sits under a pressed row
  // whose ink stays whatever the row already painted, so all three ink roles really
  // meet it mid-press. It aliases `--w-accent-nile-tint` today — pairs already green
  // via the ink × TINTS blanket above — but these entries are keyed to the PRESS
  // token itself, so a future change to its value cannot slip below the minimum
  // unguarded.
  ...['--w-ink-primary', '--w-ink-secondary', '--w-ink-faint'].map((fg) => ({
    fg,
    bg: '--w-press-surface',
  })),
]

const FOCUS_RING_PAIRS: Pair[] = SURFACES.map((bg) => ({ fg: '--w-focus-ring', bg }))

/*
 * Empty since 2026-08-26 (the phase's closing pass lifted the one entry it ever held:
 * Ink's `--w-ink-faint` on `--w-status-warn-tint`, 4.48:1, fixed at the token —
 * base.css #97938C → #99958E). The mechanism stays: a KNOWN failure gets a NAMED,
 * dated entry here rather than a silent skip, and an empty set is the healthy state.
 */
const KNOWN_UNFIXED_TEXT_FAILURES = new Set<string>([])

function failingPairs(
  theme: Theme,
  pairs: Pair[],
  minRatio: number,
  knownUnfixed: ReadonlySet<string> = new Set(),
): string[] {
  return pairs
    .map((pair) => {
      const fgHex = tokenHex(theme, pair.fg)
      const bgHex = tokenHex(theme, pair.bg)
      return { ...pair, fgHex, bgHex, ratio: contrastRatio(fgHex, bgHex) }
    })
    .filter((r) => r.ratio < minRatio)
    .filter((r) => !knownUnfixed.has(`${theme}:${r.fg}:${r.bg}`))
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
    expect(failingPairs(theme, TEXT_PAIRS, 4.5, KNOWN_UNFIXED_TEXT_FAILURES)).toEqual([])
  })

  it.each(THEMES)('--w-focus-ring clears 3:1 against every surface (%s)', (theme) => {
    expect(failingPairs(theme, FOCUS_RING_PAIRS, 3)).toEqual([])
  })
})
