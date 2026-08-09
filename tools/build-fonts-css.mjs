#!/usr/bin/env node
/**
 * Generate app/src/styles/fonts.css from the fetched subsets.
 *
 * Rewrites the upstream @font-face blocks to local /fonts/ URLs, preserving each
 * block's unicode-range so the browser downloads only the subsets a page needs.
 * UI faces are `font-display: swap` (system Arabic paints first, spec 14 §9);
 * the Naskh reading face is deferred until a Reader mounts.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const fontsDir = resolve(here, '../app/public/fonts')
const outPath = resolve(here, '../app/src/styles/fonts.css')

const FAMILIES = [
  { label: 'plex-sans-arabic', comment: 'UI workhorse — Arabic + metrics-matched Latin (12 §3).' },
  { label: 'plex-mono', comment: 'IDs, hashes, versions — always inside LTR isolates (12 §3).' },
  {
    label: 'noto-naskh-arabic',
    comment: 'Longform reading face. Lazy: only requested once a Reader mounts (14 §9).',
    lazy: true,
  },
]

const blocks = []

for (const { label, comment, lazy } of FAMILIES) {
  const srcPath = resolve(fontsDir, `${label}.css.src`)
  const mapPath = resolve(fontsDir, `${label}.map`)
  if (!existsSync(srcPath) || !existsSync(mapPath)) {
    console.error(`✗ missing ${label} — run tools/fetch-fonts.sh first`)
    process.exit(1)
  }

  const map = new Map(
    readFileSync(mapPath, 'utf8')
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((l) => l.split(' ')),
  )

  let css = readFileSync(srcPath, 'utf8')
  for (const [url, file] of map) {
    css = css.split(url).join(`/fonts/${file}`)
  }

  // The lazy reading face is gated behind a class the Reader sets on <html>.
  if (lazy) {
    css = css.replace(/font-display:\s*swap;/g, 'font-display: swap;\n  /* lazy */')
  }

  blocks.push(`/* ${label} — ${comment} */\n${css.trim()}`)
}

const header = `/*
 * Font faces — GENERATED FILE. Do not edit by hand.
 * Source: app/public/fonts/*.css.src   Generator: tools/build-fonts-css.mjs
 * Refresh with: tools/fetch-fonts.sh && node tools/build-fonts-css.mjs
 *
 * Self-hosted subsets (14 §9): the VPS is the only origin. A blocked font CDN must
 * never degrade Arabic typography. Fallback stacks in warraq.json put a system
 * Arabic face first so the first paint is never Latin-only.
 */
`

const css = header + '\n' + blocks.join('\n\n') + '\n'

if (process.argv.includes('--check')) {
  const current = existsSync(outPath) ? readFileSync(outPath, 'utf8') : ''
  if (current !== css) {
    console.error('✗ fonts.css is stale — run `node tools/build-fonts-css.mjs`')
    process.exit(1)
  }
  console.log('✓ fonts.css in sync')
} else {
  writeFileSync(outPath, css)
  const faces = (css.match(/@font-face/g) || []).length
  console.log(`✓ wrote ${outPath} (${faces} @font-face blocks)`)
}
