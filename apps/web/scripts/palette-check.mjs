#!/usr/bin/env node
/**
 * The site's palette is the product's, verbatim — check it, don't trust it.
 *
 * Replaces derive-grays.mjs (the achromatic-derivation deferral, ended by the
 * owner's 2026-08-31 directive: the site wears the studio's own shipped palette,
 * both themes, accent included — ADR 0151 addendum 11). The claim in tokens.css
 * is now INHERITANCE, and a claim in a comment rots, so this re-reads the
 * product's real files every gate run and fails on drift.
 *
 * "Verbatim" means the EFFECTIVE value, not the raw vendored one: base.css
 * overrides warraq.css (its recorded ink-faint contrast fixes, ADR 0123 addendum,
 * and the standing terracotta accent, ADR 0148 addendum 3). The cascade this
 * reproduces, checked against the real files' structure:
 *   light  = base.css shared block  ?? warraq.css light block
 *   dark   = base.css ink block(s)  ?? base.css shared block ?? warraq.css ink block ?? warraq light
 * (base.css's shared selector list `:root, :root[data-theme='paper'],
 * :root[data-theme='ink']` carries (0,2,0) specificity, so it outranks
 * warraq.css's plain `[data-theme='ink']` (0,1,0) even for the dark theme; the
 * ink-only blocks outrank both.)
 *
 * It also re-proves the contrast floors on every pair the site actually paints:
 * WCAG 2.2 SC 1.4.3 (AA, 4.5:1) for text pairs, SC 1.4.11 (3:1) for the focus
 * ring against both grounds.
 *
 * Zero dependencies on purpose: a gate must never be the thing that breaks.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const WARRAQ = resolve(HERE, '../../../packages/ui/src/tokens/warraq.css')
const BASE = resolve(HERE, '../../../packages/ui/src/base.css')
const SITE = resolve(HERE, '../src/styles/tokens.css')

const lin = (c) => {
  const s = c / 255
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}
const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const luminance = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
const contrast = (a, b) => {
  const [hi, lo] = [luminance(hexToRgb(a)), luminance(hexToRgb(b))].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Normalize a CSS colour literal for comparison: lowercase hex, canonical rgb(). */
function normalize(v) {
  const s = v.trim().toLowerCase()
  const rgb = s.match(/^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*\/\s*([\d.]+)\s*\)$/)
  if (rgb) return `rgb(${rgb[1]} ${rgb[2]} ${rgb[3]} / ${parseFloat(rgb[4])})`
  return s
}

/** Read `--name: value` out of one scope's text; null when absent. */
function readToken(scope, name) {
  const m = scope.match(new RegExp(`--${name}:\\s*([^;]+);`))
  return m ? normalize(m[1]) : null
}

/* ---- Split the product files into their theme scopes ---------------------- */
const warraq = readFileSync(WARRAQ, 'utf8')
const base = readFileSync(BASE, 'utf8')
const site = readFileSync(SITE, 'utf8')

/* Match the SELECTOR (with its brace), not the first mention — the file's own
 * comments name the theme long before the block does. */
const warraqInkAt = warraq.search(/\[data-theme='ink'\]\s*\{/)
if (warraqInkAt < 0) throw new Error('warraq.css: ink theme block not found')
const warraqLight = warraq.slice(0, warraqInkAt)
const warraqInk = warraq.slice(warraqInkAt)

/* base.css: occurrence 1 of `:root[data-theme='ink']` is the tail of the SHARED
 * selector list; the ink-only blocks start at occurrence 2. */
const inkSelector = ":root[data-theme='ink']"
const firstInk = base.indexOf(inkSelector)
const secondInk = base.indexOf(inkSelector, firstInk + 1)
if (secondInk < 0) throw new Error('base.css: ink-only block not found')
const baseShared = base.slice(0, secondInk)
const baseInk = base.slice(secondInk)

const effectiveLight = (name) => readToken(baseShared, name) ?? readToken(warraqLight, name)
const effectiveDark = (name) =>
  readToken(baseInk, name) ??
  readToken(baseShared, name) ??
  readToken(warraqInk, name) ??
  readToken(warraqLight, name)

/* ---- Split the site tokens into their theme scopes ------------------------ */
const darkAt = site.indexOf('@media (prefers-color-scheme: dark)')
if (darkAt < 0) throw new Error('tokens.css: dark scheme block not found')
const siteLight = site.slice(0, darkAt)
const siteDark = site.slice(darkAt)

/** product token -> site token (accent names differ: the app's legacy token name). */
const PAIRS = [
  ['w-surface-page', 'site-surface-page'],
  ['w-surface-card', 'site-surface-card'],
  ['w-surface-sunken', 'site-surface-sunken'],
  ['w-ink-primary', 'site-ink-primary'],
  ['w-ink-secondary', 'site-ink-secondary'],
  ['w-ink-faint', 'site-ink-faint'],
  ['w-line-hairline', 'site-line-hairline'],
  ['w-line-strong', 'site-line-strong'],
  ['w-accent-nile', 'site-accent'],
  ['w-accent-nile-hover', 'site-accent-hover'],
  ['w-ink-on-accent', 'site-ink-on-accent'],
]

const problems = []
const light = {}
const dark = {}

for (const [productName, siteName] of PAIRS) {
  for (const [themeName, effective, scope, bag] of [
    ['light', effectiveLight, siteLight, light],
    ['dark', effectiveDark, siteDark, dark],
  ]) {
    const want = effective(productName)
    const got = readToken(scope, siteName)
    if (want == null) {
      problems.push(`product token --${productName} not found for ${themeName}`)
      continue
    }
    bag[siteName] = want
    if (got == null) {
      problems.push(`--${siteName} missing from the site's ${themeName} scope (product ships ${want})`)
    } else if (got !== want) {
      problems.push(
        `--${siteName} (${themeName}) is ${got} but the product effectively ships ${want}. ` +
          `Inherit it, or state a different cited source in tokens.css.`,
      )
    }
  }
}

/* The focus ring must stay aliased to the accent, as base.css's own comment rules
 * ("focus indication and accent are one colour"). One declaration in :root covers
 * both themes through the accent redefinition. */
if (!/--site-focus-ring:\s*var\(--site-accent\)/.test(siteLight)) {
  problems.push("--site-focus-ring must be var(--site-accent) — the product's own aliasing (base.css)")
}

/* ---- Contrast floors on the pairs the site actually paints ---------------- */
const AA_NORMAL = 4.5
const NON_TEXT = 3.0
const report = []
for (const [themeName, bag] of [
  ['light', light],
  ['dark', dark],
]) {
  const grounds = [
    ['page', bag['site-surface-page']],
    ['card', bag['site-surface-card']],
  ]
  /* Text on the grounds: the three inks, and the accent-hover that a:hover paints. */
  for (const ink of ['site-ink-primary', 'site-ink-secondary', 'site-ink-faint', 'site-accent-hover']) {
    for (const [groundName, ground] of grounds) {
      const ratio = contrast(bag[ink], ground)
      report.push(`  ${themeName.padEnd(5)} ${ink.padEnd(22)} on ${groundName.padEnd(6)} ${ratio.toFixed(2)}:1`)
      if (ratio < AA_NORMAL) {
        problems.push(
          `${themeName}: --${ink} (${bag[ink]}) on ${groundName} (${ground}) is ${ratio.toFixed(2)}:1, below AA ${AA_NORMAL}:1.`,
        )
      }
    }
  }
  /* Text on the accent-filled control, at rest and hovered. */
  for (const ground of ['site-accent', 'site-accent-hover']) {
    const ratio = contrast(bag['site-ink-on-accent'], bag[ground])
    report.push(`  ${themeName.padEnd(5)} ${'site-ink-on-accent'.padEnd(22)} on ${ground.padEnd(6)} ${ratio.toFixed(2)}:1`)
    if (ratio < AA_NORMAL) {
      problems.push(
        `${themeName}: --site-ink-on-accent on --${ground} is ${ratio.toFixed(2)}:1, below AA ${AA_NORMAL}:1.`,
      )
    }
  }
  /* The focus ring (accent) as a non-text indicator against both grounds. */
  for (const [groundName, ground] of grounds) {
    const ratio = contrast(bag['site-accent'], ground)
    report.push(`  ${themeName.padEnd(5)} ${'focus ring (accent)'.padEnd(22)} on ${groundName.padEnd(6)} ${ratio.toFixed(2)}:1`)
    if (ratio < NON_TEXT) {
      problems.push(
        `${themeName}: the accent focus ring on ${groundName} is ${ratio.toFixed(2)}:1, below the 3:1 non-text floor.`,
      )
    }
  }
}

if (problems.length > 0) {
  console.error('Palette inheritance/contrast check FAILED:\n')
  for (const p of problems) console.error(`  - ${p}`)
  process.exit(1)
}

console.log("Palette: the product's own shipped values, both themes, verbatim.")
console.log(report.join('\n'))
console.log(`\nAll painted pairs clear their floors (AA ${AA_NORMAL}:1 text, ${NON_TEXT}:1 non-text).`)
