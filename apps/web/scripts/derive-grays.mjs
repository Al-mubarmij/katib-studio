#!/usr/bin/env node
/**
 * Derive the site's light-mode grays from the product's own light theme, and check
 * that the shipped tokens still match plus clear WCAG AA.
 *
 * Why this exists as a SCRIPT and not a comment: tokens.css claims its light
 * palette is the product's light theme with the hue removed. A claim in a comment
 * rots. This re-derives the values from the product's real token file and fails if
 * tokens.css has drifted from them — so the provenance is executable.
 *
 * Method: WCAG 2.2 relative luminance (https://www.w3.org/TR/WCAG22/#dfn-relative-luminance),
 * solved for R=G=B. The result is achromatic by construction: no hue is chosen here
 * or anywhere else, which is the literal form of the deferred palette (register
 * row 65).
 *
 * Zero dependencies on purpose: a gate must never be the thing that breaks.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const PRODUCT_TOKENS = resolve(HERE, '../../../packages/ui/src/tokens/warraq.css')
const SITE_TOKENS = resolve(HERE, '../src/styles/tokens.css')

const lin = (c) => {
  const s = c / 255
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}
const delin = (l) => {
  const s = l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055
  return Math.round(s * 255)
}
const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const luminance = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
const twoDigit = (n) => n.toString(16).padStart(2, '0')
const grayFor = (hex) => {
  const g = delin(luminance(hexToRgb(hex)))
  return `#${twoDigit(g).repeat(3)}`
}
const contrast = (a, b) => {
  const [hi, lo] = [luminance(hexToRgb(a)), luminance(hexToRgb(b))].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Read one custom property out of a CSS file's FIRST :root-ish block. */
function readToken(css, name) {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))
  if (!m) throw new Error(`token --${name} not found`)
  return m[1].toLowerCase()
}

/** The product colour -> the site token it grounds. */
const PAIRS = [
  ['w-surface-page', 'site-surface-page'],
  ['w-surface-card', 'site-surface-card'],
  ['w-surface-sunken', 'site-surface-sunken'],
  ['w-ink-primary', 'site-ink-primary'],
  ['w-ink-secondary', 'site-ink-secondary'],
  ['w-ink-faint', 'site-ink-faint'],
]

const product = readFileSync(PRODUCT_TOKENS, 'utf8')
const site = readFileSync(SITE_TOKENS, 'utf8')
const problems = []
const derived = {}

for (const [productName, siteName] of PAIRS) {
  const source = readToken(product, productName)
  const expected = grayFor(source)
  const shipped = readToken(site, siteName)
  derived[siteName] = expected
  if (shipped !== expected) {
    problems.push(
      `--${siteName} is ${shipped} but the product's --${productName} (${source}) derives to ${expected}. ` +
        `Either re-derive it or state a different, cited source in tokens.css.`,
    )
  }
}

/*
 * The contrast floor. WCAG 2.2 SC 1.4.3 (AA) asks 4.5:1 for normal text. Each ink
 * is checked against BOTH grounds it can sit on, because a value that passes on the
 * card and fails on the page is exactly the defect an earlier build shipped.
 */
const AA_NORMAL = 4.5
const grounds = [
  ['page', derived['site-surface-page']],
  ['card', derived['site-surface-card']],
]
const inks = ['site-ink-primary', 'site-ink-secondary', 'site-ink-faint']
const report = []
for (const ink of inks) {
  for (const [groundName, ground] of grounds) {
    const ratio = contrast(derived[ink], ground)
    report.push(`  ${ink.padEnd(20)} on ${groundName.padEnd(5)} ${ratio.toFixed(2)}:1`)
    if (ratio < AA_NORMAL) {
      problems.push(
        `--${ink} (${derived[ink]}) on ${groundName} (${ground}) is ${ratio.toFixed(2)}:1, below WCAG AA's ${AA_NORMAL}:1 for normal text.`,
      )
    }
  }
}

if (problems.length > 0) {
  console.error('Light-palette provenance/contrast check FAILED:\n')
  for (const p of problems) console.error(`  - ${p}`)
  process.exit(1)
}

console.log("Light palette: derived from the product's own light theme, hue removed.")
console.log(report.join('\n'))
console.log(`\nAll inks clear WCAG AA (${AA_NORMAL}:1) on both grounds.`)
