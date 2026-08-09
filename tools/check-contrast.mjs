#!/usr/bin/env node
/**
 * WCAG 2.2 contrast verification for the Warraq palette.
 * WP0 acceptance 5: "Tokens swap themes without reflow; contrast checks pass (automated)."
 *
 * Reads warraq.json and asserts every text-on-surface pairing the product actually
 * renders meets its required ratio. Fails the build with a table when it doesn't.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const t = JSON.parse(readFileSync(resolve(here, '../app/src/tokens/warraq.json'), 'utf8'))

/** Parse #RRGGBB or `rgb(r g b / a)` into {r,g,b,a} 0–255 / 0–1. */
const parse = (s) => {
  s = s.trim()
  if (s.startsWith('#')) {
    const h = s.slice(1)
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: 1 }
  }
  const m = s.match(/rgb\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+)\s*)?\)/)
  if (!m) throw new Error(`cannot parse colour: ${s}`)
  return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] }
}

/** Composite a possibly-translucent foreground over an opaque background. */
const over = (fg, bg) => ({
  r: fg.r * fg.a + bg.r * (1 - fg.a),
  g: fg.g * fg.a + bg.g * (1 - fg.a),
  b: fg.b * fg.a + bg.b * (1 - fg.a),
  a: 1,
})

const luminance = ({ r, g, b }) => {
  const c = (x) => {
    const s = x / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b)
}

const ratio = (fgRaw, bgRaw) => {
  const bg = parse(bgRaw)
  const fg = over(parse(fgRaw), bg)
  const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x)
  return (a + 0.05) / (b + 0.05)
}

/* ---- oklab, so the checker can see the tints -------------------------------
 * Chips render status text on `--w-status-*-tint`, which the stylesheet derives as
 * `color-mix(in oklab, <status> 12%, <surface.card>)`. That colour exists only in CSS,
 * so a checker reading warraq.json alone is blind to the single background those chips
 * are actually drawn on — which is exactly how a 4.39:1 block chip shipped past 90
 * green pairings. Mixing in oklab here reproduces the browser's own result.
 */
const srgbToLinear = (x) => {
  const s = x / 255
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}
const linearToSrgb = (x) => {
  const v = x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055
  return Math.max(0, Math.min(255, v * 255))
}

const toOklab = ({ r, g, b }) => {
  const [R, G, B] = [r, g, b].map(srgbToLinear)
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

const fromOklab = ([L, A, B]) => {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
  return {
    r: linearToSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    g: linearToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    b: linearToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
    a: 1,
  }
}

/** `color-mix(in oklab, fg <pct>%, bg)`. */
const mixOklab = (fgRaw, bgRaw, pct) => {
  const A = toOklab(parse(fgRaw))
  const B = toOklab(parse(bgRaw))
  const { r, g, b } = fromOklab(A.map((v, i) => v * pct + B[i] * (1 - pct)))
  return `rgb(${r} ${g} ${b})`
}

/** The tint families the stylesheet derives, and the text colour drawn on each. */
const TINTED = ['status.pass', 'status.warn', 'status.block', 'status.info', 'status.hold', 'accent.nile']

/**
 * Every pairing the UI actually renders.
 * `min` is the binding requirement: 4.5 normal text, 3.0 large text / non-text (WCAG 2.2 AA).
 */
const SURFACES = ['surface.page', 'surface.card', 'surface.sunken']
const CASES = [
  ...SURFACES.flatMap((s) => [
    { fg: 'ink.primary', bg: s, min: 7.0, label: 'body text (target AAA)' },
    { fg: 'ink.secondary', bg: s, min: 4.5, label: 'secondary text' },
    // 4.5, not 3.0. This line used to read `min: 3.0, 'placeholder / disabled (large
    // only)'` — a promise about how the token would be *used* that the code never
    // kept: `text-ink-faint` sits on `text-meta` (13px, normal weight) throughout,
    // which is normal text and binds 1.4.3's 4.5:1. The gate passed while axe found
    // 408 serious violations in the live shell (WP8 a11y audit). A threshold that
    // encodes an unenforced assumption is not a gate, so the assumption is dropped
    // and the token was darkened to clear the real bar.
    { fg: 'ink.faint', bg: s, min: 4.5, label: 'faint text (meta lines, timestamps)' },
    { fg: 'accent.nile', bg: s, min: 4.5, label: 'links & primary affordance' },
    { fg: 'status.pass', bg: s, min: 4.5, label: 'pass chip text' },
    { fg: 'status.warn', bg: s, min: 4.5, label: 'warn chip text' },
    { fg: 'status.block', bg: s, min: 4.5, label: 'block chip text' },
    { fg: 'status.info', bg: s, min: 4.5, label: 'info chip text' },
    { fg: 'status.hold', bg: s, min: 4.5, label: 'hold chip text' },
    { fg: 'status.neutral', bg: s, min: 3.0, label: 'neutral/not-run glyph (non-text)' },
    { fg: 'line.hairline', bg: s, min: 1.0, label: 'hairline border (decorative)' },
    { fg: 'focus.ring', bg: s, min: 3.0, label: 'focus ring (non-text, WCAG 2.2 §1.4.11)' },
  ]),
  // The chip case: status text on its own 12% tint — the lowest-contrast pairing the
  // product renders, and the one the surface-only sweep above cannot see.
  ...TINTED.map((fg) => ({ fg, bg: `${fg}-tint`, min: 4.5, label: `${fg.split('.')[1]} chip text on its tint` })),
  { fg: 'ink.on-accent', bg: 'accent.nile', min: 4.5, label: 'text on solid primary button' },
  { fg: 'ink.on-status', bg: 'status.block', min: 4.5, label: 'text on destructive/ceremony button' },
  { fg: 'ink.on-status', bg: 'status.pass', min: 4.5, label: 'text on pass solid' },
]

let failures = 0
const rows = []

for (const [themeName, theme] of Object.entries(t.themes)) {
  // Derive the same tints the stylesheet does, so `<family>-tint` resolves as a real
  // background rather than silently going missing.
  const c = { ...theme.color }
  for (const fam of TINTED) c[`${fam}-tint`] = mixOklab(c[fam], c['surface.card'], 0.12)
  for (const { fg, bg, min, label } of CASES) {
    const r = ratio(c[fg], c[bg])
    const ok = r >= min
    if (!ok) failures++
    rows.push({ theme: themeName, pair: `${fg} on ${bg}`, ratio: r.toFixed(2), min: min.toFixed(1), ok, label })
  }
  // Chart series must be distinguishable from the page they sit on.
  theme.chartSeries.forEach((hex, i) => {
    const r = ratio(hex, c['surface.card'])
    const ok = r >= 3.0
    if (!ok) failures++
    rows.push({ theme: themeName, pair: `chart-${i + 1} on surface.card`, ratio: r.toFixed(2), min: '3.0', ok, label: 'chart series (non-text)' })
  })
}

const verbose = process.argv.includes('--verbose')
for (const r of rows) {
  if (!r.ok || verbose) {
    console.log(`${r.ok ? '✓' : '✗'} [${r.theme}] ${r.pair.padEnd(38)} ${r.ratio.padStart(6)} (min ${r.min})  ${r.label}`)
  }
}

if (failures) {
  console.error(`\n✗ ${failures} contrast failure(s). Spec 12 §2 allows tuning exact hexes ±5% L — adjust warraq.json and re-run.`)
  process.exit(1)
}
console.log(`✓ contrast: ${rows.length} pairings pass across ${Object.keys(t.themes).length} themes`)
