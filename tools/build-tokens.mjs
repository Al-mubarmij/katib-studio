#!/usr/bin/env node
/**
 * Generate app/src/tokens/warraq.css from warraq.json.
 *
 * warraq.json is the single source of truth (spec 12 §13). The CSS is generated so the
 * two can never drift; `npm run tokens:check` fails CI if the committed CSS is stale.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const jsonPath = resolve(here, '../app/src/tokens/warraq.json')
const cssPath = resolve(here, '../app/src/tokens/warraq.css')

const t = JSON.parse(readFileSync(jsonPath, 'utf8'))

/** `surface.page` -> `--w-surface-page` */
const v = (name) => `--w-${name.replace(/\./g, '-')}`

const emitBlock = (selector, entries, indent = '  ') => {
  const lines = entries.map(([k, val]) => `${indent}${k}: ${val};`)
  return `${selector} {\n${lines.join('\n')}\n}`
}

const themeEntries = (theme) => {
  const out = []
  for (const [k, val] of Object.entries(theme.color)) out.push([v(k), val])
  theme.chartSeries.forEach((c, i) => out.push([`--w-chart-${i + 1}`, c]))
  out.push([`--w-chart-grid`, theme.chartGrid])
  out.push([`--w-chart-band`, theme.chartBand])
  for (const [k, val] of Object.entries(theme.shadow)) out.push([`--w-shadow-${k}`, val])
  // Tinted chip backgrounds: ~12% of the status colour over the card surface (12 §2.3).
  for (const status of ['pass', 'warn', 'block', 'info', 'hold']) {
    out.push([
      `--w-status-${status}-tint`,
      `color-mix(in oklab, ${`var(${v(`status.${status}`)})`} 12%, ${`var(${v('surface.card')})`})`,
    ])
  }
  out.push([
    `--w-accent-nile-tint`,
    `color-mix(in oklab, var(${v('accent.nile')}) 12%, var(${v('surface.card')}))`,
  ])
  out.push(['color-scheme', theme.colorScheme])
  return out
}

const densityEntries = (d) =>
  Object.entries(d.size).map(([k, val]) => [`--w-${k}`, val])

const staticEntries = () => {
  const out = []
  for (const [k, val] of Object.entries(t.space)) out.push([`--w-space-${k}`, val])
  for (const [k, val] of Object.entries(t.gutter)) out.push([`--w-gutter-${k}`, val])
  for (const [k, val] of Object.entries(t.radius)) out.push([`--w-radius-${k}`, val])
  for (const [k, val] of Object.entries(t.type.family)) out.push([`--w-font-${k}`, val])
  for (const [k, val] of Object.entries(t.type.scale)) {
    out.push([`--w-text-${k}`, val.size])
    out.push([`--w-leading-${k}`, val.lineHeight])
  }
  for (const [k, val] of Object.entries(t.type.weight)) out.push([`--w-weight-${k}`, val])
  out.push([`--w-reading-size`, t.type.reading.size])
  out.push([`--w-reading-leading`, t.type.reading.lineHeight])
  out.push([`--w-reading-performance-size`, t.type.reading.performanceViewSize])
  out.push([`--w-motion-overlay`, t.motion.overlay])
  out.push([`--w-motion-drawer`, t.motion.drawer])
  out.push([`--w-motion-easing`, t.motion.easing])
  out.push([`--w-motion-pulse`, t.motion.pulsePeriod])
  out.push([`--w-max-content`, t.layout.maxContentWidth])
  out.push([`--w-reading-column`, t.layout.readingColumn])
  out.push([`--w-inspector-min`, t.layout.inspectorWidth.min])
  out.push([`--w-inspector-max`, t.layout.inspectorWidth.max])
  out.push([`--w-nav-expanded`, t.layout.navRailWidth.expanded])
  out.push([`--w-nav-collapsed`, t.layout.navRailWidth.collapsed])
  out.push([`--w-topbar-height`, t.layout.topBarHeight])
  out.push([`--w-touch-min`, t.touch.minTarget])
  for (const [k, val] of Object.entries(t.z)) out.push([`--w-z-${k}`, val])
  return out
}

const defaultTheme = Object.entries(t.themes).find(([, x]) => x.default)[0]
const defaultDensity = Object.entries(t.densities).find(([, x]) => x.default)[0]

const parts = [
  `/*`,
  ` * Warraq tokens — GENERATED FILE. Do not edit by hand.`,
  ` * Source: app/src/tokens/warraq.json   Generator: tools/build-tokens.mjs`,
  ` * Run \`npm run tokens\` after editing the JSON.`,
  ` *`,
  ` * Law (12 §2.3): colour is never the only carrier; accent ≤10% of any screen.`,
  ` * Law (16 §4.5): CSS logical properties only — enforced by tools/lint-logical-css.mjs.`,
  ` */`,
  ``,
  emitBlock(':root', [...staticEntries(), ...themeEntries(t.themes[defaultTheme]), ...densityEntries(t.densities[defaultDensity])]),
  ``,
]

for (const [name, theme] of Object.entries(t.themes)) {
  parts.push(`/* Theme: ${theme.label.en} / ${theme.label.ar} */`)
  parts.push(emitBlock(`[data-theme='${name}']`, themeEntries(theme)))
  parts.push('')
}

// System preference honours "auto" only; an explicit data-theme always wins.
parts.push(`/* data-theme='auto' follows the OS. An explicit theme choice always wins. */`)
parts.push(
  `@media (prefers-color-scheme: dark) {\n${emitBlock(`  [data-theme='auto']`, themeEntries(t.themes.ink), '    ')}\n}`,
)
parts.push('')

for (const [name, d] of Object.entries(t.densities)) {
  parts.push(`/* Density: ${d.label.en} / ${d.label.ar} — ${d.note} */`)
  parts.push(emitBlock(`[data-density='${name}']`, densityEntries(d)))
  parts.push('')
}

parts.push(`/* Reduced motion: instant transitions + static indicators (12 §1.3). */`)
parts.push(
  `@media (prefers-reduced-motion: reduce) {\n  :root {\n    --w-motion-overlay: 0ms;\n    --w-motion-drawer: 0ms;\n    --w-motion-pulse: 0ms;\n  }\n}`,
)
parts.push('')

const css = parts.join('\n')

if (process.argv.includes('--check')) {
  const current = readFileSync(cssPath, 'utf8')
  if (current !== css) {
    console.error('✗ warraq.css is stale — run `npm run tokens` and commit the result.')
    process.exit(1)
  }
  console.log('✓ warraq.css is in sync with warraq.json')
} else {
  writeFileSync(cssPath, css)
  console.log(`✓ wrote ${cssPath} (${css.split('\n').length} lines)`)
}
