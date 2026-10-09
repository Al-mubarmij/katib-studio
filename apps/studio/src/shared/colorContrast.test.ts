import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * THE TOKENS' OWN CONTRAST CONTRACT — a text token painted on a background token must
 * clear WCAG 2.2's 4.5:1 (SC 1.4.3, `TEXT_MIN`), and a mark, an edge, a state line or
 * the focus ring a person must see must clear 3:1 against what it sits on (SC 1.4.11,
 * `NON_TEXT_MIN`). The two floors are the standard's own numbers, named once below and
 * pinned by a test, so neither can be lowered quietly.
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
 * `::selection` (`base.css`) is a real, app-wide pair too: since 2026-09-25 its own fill
 * and ink (`--w-selection-bg` / `--w-selection-ink`). The teleprompter's own reading
 * stage overrides that default with two fixed, theme-independent pairs
 * (`teleprompter.css`'s `.tp-scroll::selection`), since `--w-tp-*` tokens are outside
 * the paper/ink surface model this file otherwise tests.
 *
 * ── WHAT JOINED ON 2026-09-25 (reference/contrast-audit-2026-09-25.md §4) ──────────────
 *
 * The audit found 46 failing pairs on Paper and 41 on Ink that this file could not see:
 * every line token (the resolver threw on `rgb(… / a)`), the dock surface, the six
 * highlights against the page (held to a 2.4:1 budget on Ink and exempt on Paper), and
 * every mark and state drawn as a literal in a component sheet. The floors are now the
 * standard's own for every pair; `rgb(r g b / a)` is composited over the pair's own
 * background; the dock joins `SURFACES`; and `NON_TEXT_PAIRS` holds the highlights,
 * the edges, the anchored marks and the state lines, each a token in `base.css` or
 * `warraq.css`.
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
 * `color-mix(in srgb, X P%, transparent)` — the second mix form the token files carry:
 * the comment's fills (`--w-comment-wash`, `--w-comment-wash-resolved`, base.css). CSS
 * resolves it to X at alpha P/100, and what a reader actually sees is that translucent
 * colour COMPOSITED over whatever sits underneath — for these tokens, always the
 * manuscript (`.ed-manuscript`, editor.css: `--w-surface-card`). Both the `in srgb`
 * interpolation and browser alpha compositing are per-channel linear blends of the
 * GAMMA-ENCODED sRGB channels, so one blend computes the visible result exactly:
 * P% of X plus (100−P)% of the card, channel by channel, no colour-space round trip.
 * This branch hard-codes the card as the backdrop because the comment's fills are the
 * only srgb/transparent mixes in the token files (grep-checked) and the manuscript is
 * the one place they paint; a new translucent token painted somewhere else must extend
 * this, not reuse it silently.
 */
const COLOR_MIX_SRGB_TRANSPARENT =
  /^color-mix\(in srgb,\s*var\(\s*(--w-[a-z0-9-]+)\s*\)\s+(\d+(?:\.\d+)?)%,\s*transparent\s*\)$/

function colorMixSrgbOverCard(theme: Theme, hexA: string, pctA: number): string {
  return compositeOver(hexA, pctA / 100, tokenHex(theme, '--w-surface-card'))
}

/** One colour at alpha `alpha` laid over an opaque backdrop, the way a browser draws it:
 *  a per-channel blend of the gamma-encoded sRGB channels. */
function compositeOver(hexA: string, alpha: number, backdropHex: string): string {
  const a = hex255(hexA)
  const under = hex255(backdropHex)
  return rgbHex([0, 1, 2].map((i) => a[i]! * alpha + under[i]! * (1 - alpha)) as [number, number, number])
}

/**
 * `rgb(r g b / a)` — the form every line token (`--w-line-*`) and the teleprompter's quiet
 * inks are written in. Composited over the PAIR'S OWN background (§4.2 of the contrast
 * audit), never over a fixed surface: the same edge reads 4.13:1 on one surface and
 * 5.06:1 on another, and the line is drawn on each. Until 2026-09-25 this form threw,
 * which is why no edge was ever guarded.
 */
const RGB_ALPHA = /^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*\/\s*(\d*\.?\d+)\s*\)$/

/**
 * Resolves a raw value that may be a live `var(--w-other-token)` reference (e.g.
 * `--w-focus-ring: var(--w-accent-nile);`) or a `color-mix(in oklab, …)` expression
 * (the tint tokens) to its final hex colour, following the SAME final map a browser
 * would resolve against — which is why `--w-focus-ring` correctly picks up Ink's
 * lightened accent even though the `var()` reference itself was written before Ink's
 * override appears in the file, and why a tint correctly picks up whichever theme's
 * accent/status/card colours are live.
 */
function resolveValue(raw: string, theme: Theme, seen: Set<string> = new Set(), over?: string): string {
  const translucent = raw.match(RGB_ALPHA)
  if (translucent) {
    const [, r = '0', g = '0', b = '0', a = '1'] = translucent
    if (over === undefined) throw new Error(`${theme} theme: "${raw}" is translucent and has no background to sit on`)
    return compositeOver(rgbHex([Number(r), Number(g), Number(b)]), Number(a), over)
  }
  const mix = raw.match(COLOR_MIX_OKLAB)
  if (mix) {
    const [, refA = '', pct = '0', refB = ''] = mix
    const hexA = tokenHex(theme, refA)
    const hexB = tokenHex(theme, refB)
    return colorMixOklab(hexA, Number(pct), hexB)
  }
  const wash = raw.match(COLOR_MIX_SRGB_TRANSPARENT)
  if (wash) {
    const [, ref = '', pct = '0'] = wash
    return colorMixSrgbOverCard(theme, tokenHex(theme, ref), Number(pct))
  }
  const match = raw.match(/^var\(\s*(--w-[a-z0-9-]+)\s*\)$/)
  if (!match) return raw
  const ref = match[1] ?? ''
  if (seen.has(ref)) throw new Error(`${theme} theme: circular --w-* reference through ${ref}`)
  const next = rawMaps[theme].get(ref)
  if (next === undefined) throw new Error(`${theme} theme: var() reference to undeclared token ${ref}`)
  seen.add(ref)
  return resolveValue(next, theme, seen, over)
}

/** A token's final `#RRGGBB`. `over` is the opaque background a translucent token is
 *  drawn on; a pair passes its own background here. */
function tokenHex(theme: Theme, name: string, over?: string): string {
  const raw = rawMaps[theme].get(name)
  if (raw === undefined) throw new Error(`${theme} theme: --w-* token not declared anywhere: ${name}`)
  const resolved = resolveValue(raw, theme, new Set(), over)
  const match = resolved.match(/^#[0-9a-fA-F]{6}$/)
  if (!match) throw new Error(`${theme} theme: ${name} resolved to "${resolved}", expected a #RRGGBB colour`)
  return resolved
}

// ── WCAG 2.2 relative-luminance contrast (the spec's own formula, §1.4.3 / §1.4.11) ──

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

// ── The floors: WCAG 2.2's own, for every pair, pinned by the first test below ─────────

const TEXT_MIN = 4.5 // WCAG 2.2 SC 1.4.3, text and images of text
const NON_TEXT_MIN = 3 // WCAG 2.2 SC 1.4.11, a mark, an edge, a state or the focus ring

// ── The real pairs (see the header comment for how these were found) ────────────────

/** The five surfaces the ink roles are painted on with no regard for which: the page,
 *  the manuscript card, the sunken wells and hover rows, the overlay (menus, windows,
 *  tooltips) and, since 2026-09-25, the docks (`--w-surface-panel`, the project tree and
 *  the inspector), which were the one surface this file had never checked. */
const SURFACES = [
  '--w-surface-page',
  '--w-surface-card',
  '--w-surface-sunken',
  '--w-surface-overlay',
  '--w-surface-panel',
]
/** The manuscript: the ground every mark on the writer's words is drawn over. */
const CARD = '--w-surface-card'

/**
 * The three `color-mix(in oklab, …, --w-surface-card)` TINT backgrounds actually used
 * as a background in the app (grepped the same way the header comment describes for
 * every other pair here): `--w-accent-nile-tint` (`.library__new`, marks,
 * properties…), `--w-status-block-tint` (a duration/status badge), `--w-status-warn-
 * tint` (Packaging's own warn card). `--w-status-pass-tint` / `-info-tint` / `-hold-
 * tint` are never painted as a background anywhere in `apps/studio/src`, so — same
 * "real pairs, not a full cross-product" rule the surfaces above already follow — they
 * are not tested. Kept apart from `SURFACES` rather than folded in: of the three, only
 * `--w-accent-nile-tint` also meets the focus ring, where a row draws its ring inset.
 */
const TINTS = ['--w-accent-nile-tint', '--w-status-block-tint', '--w-status-warn-tint']

/** The six highlight fills (ADR 0087 and its 2026-09-25 addendum) — the
 *  `--w-mark-*-wash` tokens `marks.css`'s `.w-mark-highlight-*` rules paint. */
const WASHES = [
  '--w-mark-red-wash',
  '--w-mark-yellow-wash',
  '--w-mark-green-wash',
  '--w-mark-teal-wash',
  '--w-mark-blue-wash',
  '--w-mark-purple-wash',
]

/** A highlight's bar, drawn along its foot when `--w-mark-edge-width` is above 0px (it is
 *  0px, so no bar is drawn). Guarded so a bar, if one is ever drawn, is already measured. */
const MARK_EDGES = [
  '--w-mark-red-edge',
  '--w-mark-yellow-edge',
  '--w-mark-green-edge',
  '--w-mark-teal-edge',
  '--w-mark-blue-edge',
  '--w-mark-purple-edge',
]

/** The six Text colours as the writer's words are drawn in them (`marks.css`'s
 *  `.w-mark-color-*`). Yellow's text reading is its own darker ink. */
const TEXT_COLOURS = [
  '--w-mark-red',
  '--w-mark-yellow-ink',
  '--w-mark-green',
  '--w-mark-teal',
  '--w-mark-blue',
  '--w-mark-purple',
]

/** A person's colour as a line: their caret on the manuscript, their face's ring in the
 *  tree and the toolbar, and version history's dot and strike line (`sharing.css`,
 *  `versionHistory.css`). Five of the six; teal is not a person's colour. */
const PERSON_LINES = ['--w-mark-red', '--w-mark-yellow-ink', '--w-mark-green', '--w-mark-blue', '--w-mark-purple']

interface Pair {
  fg: string
  bg: string
}

/** The prompter's two stages keep their own ground whatever the app theme, and each reads
 *  the mark set named for its ground (`--w-mark-light-*` / `--w-mark-dark-*`, warraq.css;
 *  teleprompter.css). */
const STAGES = ['light', 'dark'] as const
const SET_TEXT_IDS = ['red', 'yellow-ink', 'green', 'teal', 'blue', 'purple']
const SET_FILL_IDS = ['red', 'yellow', 'green', 'teal', 'blue', 'purple']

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
  // Selection (G23/E1, owner register row 44). The app-wide `::selection` is its own
  // pair, fill and ink (`--w-selection-*`, `base.css`), and the held range and a
  // version's unattributed additions wear the same kind of pair. The teleprompter's own
  // reading stage overrides it with two FIXED, theme-independent pairs instead
  // (`teleprompter.css`'s `.tp-scroll ::selection`). `--w-tp-*` tokens are declared
  // once, shared by both `paper` and `ink` (`base.css`), so each pair resolves
  // identically whichever THEME this `it.each` iteration is currently checking — a real
  // duplicate check, not a mistake.
  { fg: '--w-selection-ink', bg: '--w-selection-bg' },
  { fg: '--w-version-added-ink', bg: '--w-version-added-bg' },
  { fg: '--w-tp-dark-selection-ink', bg: '--w-tp-dark-selection-bg' },
  { fg: '--w-tp-light-selection-ink', bg: '--w-tp-light-selection-bg' },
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
  // The highlight fills (ADR 0087, 2026-09-25 addendum): the words on a highlight, and
  // a Text colour word inside one, are drawn in `--w-ink-on-mark` (marks.css), the ink
  // made for the fills, so that is the ink that really sits on each of the six
  // `--w-mark-*-wash` backgrounds. It replaced `color: inherit`, the body ink, which
  // no fill can carry at 4.5:1 while also standing 3:1 off Ink's manuscript (contrast
  // audit 2026-09-25, §3.1).
  ...WASHES.map((bg) => ({ fg: '--w-ink-on-mark', bg })),
  // The writer's words in a Text colour, on the manuscript.
  ...TEXT_COLOURS.map((fg) => ({ fg, bg: CARD })),
  // The body ink over a comment's fill: the fill is a translucent amber over the card,
  // resolved through the srgb branch above.
  { fg: '--w-ink-primary', bg: '--w-comment-wash' },
  { fg: '--w-ink-primary', bg: '--w-comment-wash-resolved' },
  // Dimmed text is drawn in an ink, never at an opacity the guard cannot read (contrast
  // audit 2026-09-25, §3.9): focus mode, the thread filter and a receded preview label
  // take `--w-ink-faint` (above); the prompter's focus takes each stage's quiet ink,
  // written `rgb(… / a)` and composited over its own stage.
  { fg: '--w-tp-dark-ink-quiet', bg: '--w-tp-dark-surface' },
  { fg: '--w-tp-light-ink-quiet', bg: '--w-tp-light-surface' },
  // A phone's controls over the prompter (§6.17): Done and the gear in each stage's accent,
  // and the stage's own ground as the glyph on the Play circle's accent.
  ...STAGES.flatMap((ground) => [
    { fg: `--w-tp-${ground}-accent`, bg: `--w-tp-${ground}-surface` },
    { fg: `--w-tp-${ground}-surface`, bg: `--w-tp-${ground}-accent` },
  ]),
  // The writer's marks on each prompter stage: a Text colour on the stage, and the words
  // on a highlight.
  ...STAGES.flatMap((ground) => [
    ...SET_TEXT_IDS.map((id) => ({ fg: `--w-mark-${ground}-${id}`, bg: `--w-tp-${ground}-surface` })),
    ...SET_FILL_IDS.map((id) => ({ fg: `--w-ink-on-mark-${ground}`, bg: `--w-mark-${ground}-${id}-wash` })),
  ]),
]

/** The focus ring lands on every surface, on the ground behind the docks, and on the
 *  accent tint where a row draws its ring inset. */
const FOCUS_RING_PAIRS: Pair[] = [...SURFACES, '--w-surface-ground', '--w-accent-nile-tint'].map((bg) => ({
  fg: '--w-focus-ring',
  bg,
}))

/**
 * Everything a person must see that is not text (SC 1.4.11), each against the ground it is
 * really drawn on. Every entry is a token; a colour written as a literal in a component
 * sheet cannot be measured here, which is why the marks and states below became tokens.
 */
const NON_TEXT_PAIRS: Pair[] = [
  // The highlight: its fill against the manuscript, in both themes. The pale and dark
  // tints it replaced stood 1.15–1.64:1 (Paper) and 2.60–2.68:1 (Ink); see the positive
  // control at the end of this file.
  ...WASHES.map((fg) => ({ fg, bg: CARD })),
  ...MARK_EDGES.map((fg) => ({ fg, bg: CARD })),
  // Control and field edges on every surface a control sits on (`--w-line-control`).
  // `--w-line-hairline` and `--w-line-seam` are separators and stay out on purpose.
  ...SURFACES.map((bg) => ({ fg: '--w-line-control', bg })),
  // The anchored underlines on the manuscript (`marks.css` rungs 2–3c) and the bar at the
  // foot of an open comment.
  ...['--w-chart-2', '--w-chart-3', '--w-chart-4', '--w-chart-6', '--w-comment-edge'].map((fg) => ({ fg, bg: CARD })),
  // Every find match's ring, the selection and a version's unattributed additions.
  { fg: '--w-find-hit-edge', bg: CARD },
  { fg: '--w-selection-bg', bg: CARD },
  { fg: '--w-version-added-bg', bg: CARD },
  // A person's colour, as a line on the manuscript and as a ring on the dock.
  ...PERSON_LINES.flatMap((fg) => [CARD, '--w-surface-panel'].map((bg) => ({ fg, bg }))),
  // States a person must see. The accent is the pressed and checked ring, the current
  // find match's ring, the selected row's fill and the menu's keyboard row, on every
  // surface; the faint ink is the current-location bar and a shown item's bar, on the
  // dock and the card.
  ...SURFACES.map((bg) => ({ fg: '--w-accent-nile', bg })),
  ...[CARD, '--w-surface-panel'].map((bg) => ({ fg: '--w-ink-faint', bg })),
  // The Play circle and the focus ring of a phone's prompter controls, on each stage.
  ...STAGES.map((ground) => ({ fg: `--w-tp-${ground}-accent`, bg: `--w-tp-${ground}-surface` })),
  // The prompter's selection against its own stage, and a highlight's fill against it.
  { fg: '--w-tp-dark-selection-bg', bg: '--w-tp-dark-surface' },
  { fg: '--w-tp-light-selection-bg', bg: '--w-tp-light-surface' },
  ...STAGES.flatMap((ground) =>
    SET_FILL_IDS.map((id) => ({ fg: `--w-mark-${ground}-${id}-wash`, bg: `--w-tp-${ground}-surface` })),
  ),
]


/*
 * Empty since 2026-08-26 (the phase's closing pass lifted the one entry it ever held:
 * Ink's `--w-ink-faint` on `--w-status-warn-tint`, 4.48:1, fixed at the token —
 * base.css #97938C → #99958E; Ink's faint ink has been #9DA0A9 since 2026-08-28,
 * ADR 0148 addendum). The mechanism stays: a KNOWN failure gets a NAMED,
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
      const bgHex = tokenHex(theme, pair.bg)
      const fgHex = tokenHex(theme, pair.fg, bgHex)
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
  it('holds the floors at the standard’s own numbers', () => {
    // Lowering either one is a change to this line, and it fails here first. A 2.4:1
    // budget stood in for 3:1 on Ink's highlights until 2026-09-25.
    expect([TEXT_MIN, NON_TEXT_MIN]).toEqual([4.5, 3])
  })

  it('finds both themes’ tokens at all, so a silent empty-map pass cannot look green', () => {
    // A guard over nothing passes everything. This is the guard's own guard.
    for (const theme of THEMES) {
      expect(rawMaps[theme].size).toBeGreaterThan(20)
    }
  })

  it.each(THEMES)('text clears 4.5:1 on every background it is painted on (%s)', (theme) => {
    expect(failingPairs(theme, TEXT_PAIRS, TEXT_MIN, KNOWN_UNFIXED_TEXT_FAILURES)).toEqual([])
  })

  it.each(THEMES)('marks, edges, states and the focus ring clear 3:1 against what they sit on (%s)', (theme) => {
    expect(failingPairs(theme, [...FOCUS_RING_PAIRS, ...NON_TEXT_PAIRS], NON_TEXT_MIN)).toEqual([])
  })

  it('would have failed the values this guard let through (the positive control)', () => {
    // Run against what shipped before 2026-09-25, the non-text check is red. Ink's dark
    // highlight tints (2026-08-27) against Ink's manuscript:
    const inkCard = tokenHex('ink', CARD)
    // eslint-disable-next-line no-restricted-syntax -- the retired values, kept as the control's own evidence
    for (const tint of ['#924C46', '#686236', '#41684F', '#36696E', '#4D6086', '#635D82']) {
      expect(contrastRatio(tint, inkCard)).toBeLessThan(NON_TEXT_MIN)
    }
    // Paper's translucent mixes of the Text colour inks, over Paper's manuscript:
    const paperMixes: [string, number][] = [
      ['--w-mark-red', 30],
      ['--w-mark-yellow', 30],
      ['--w-mark-green', 30],
      ['--w-mark-blue', 28],
      ['--w-mark-teal', 26],
      ['--w-mark-purple', 26],
    ]
    const paperCard = tokenHex('paper', CARD)
    for (const [ink, pct] of paperMixes) {
      expect(contrastRatio(colorMixSrgbOverCard('paper', tokenHex('paper', ink), pct), paperCard)).toBeLessThan(
        NON_TEXT_MIN,
      )
    }
    // And Paper's old control edge, `rgb(28 27 26 / 0.42)`, through the translucent branch
    // on the sunken well, where it read 2.51:1:
    const sunken = tokenHex('paper', '--w-surface-sunken')
    const oldEdge = resolveValue('rgb(28 27 26 / 0.42)', 'paper', new Set(), sunken)
    expect(contrastRatio(oldEdge, sunken)).toBeLessThan(NON_TEXT_MIN)
  })
})
