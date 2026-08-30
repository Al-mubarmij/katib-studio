#!/usr/bin/env node
/**
 * The site's weight budget — the app's own size-limit discipline (ADR 0129), applied
 * to a static site.
 *
 * A marketing site has no excuse for being heavy, and weight is the one performance
 * property that can be measured honestly without a browser. Core Web Vitals proper
 * (LCP/INP/CLS) need a real engine and are measured in the Playwright pass; this
 * gate holds the line that makes those numbers achievable in the first place.
 *
 * Budgets are per-page-load: the HTML plus every stylesheet and script it links,
 * gzipped, since that is what crosses the wire. Fonts are budgeted separately — they
 * are cached across the whole visit and load per script, so folding them into a
 * per-page number would misrepresent both.
 *
 * Zero dependencies on purpose: gzip comes from node:zlib.
 */
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { dirname, resolve, join, relative } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const DIST = resolve(ROOT, 'dist')

if (!existsSync(DIST)) {
  console.error('dist/ not found. Run `pnpm --filter @katib/web build` first.')
  process.exit(1)
}

/*
 * The budgets. A static content site that ships no framework runtime should sit far
 * under these; the numbers are ceilings that catch a regression (an accidental
 * client-side island, an un-subset font, a stray library), not targets to grow into.
 */
const BUDGETS = {
  perPageGzip: 60 * 1024,
  totalFontsRaw: 400 * 1024,
}

function walk(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) walk(full, acc)
    else acc.push(full)
  }
  return acc
}

const gz = (file) => gzipSync(readFileSync(file)).length
const kb = (n) => `${(n / 1024).toFixed(1)} kB`

const problems = []
const pages = walk(DIST).filter((f) => f.endsWith('.html'))
let heaviest = { page: '', bytes: 0 }

for (const page of pages) {
  const rel = relative(DIST, page)
  const html = readFileSync(page, 'utf8')
  let bytes = gz(page)

  const assets = [
    ...[...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map((m) => m[1]),
    ...[...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]),
  ]
  for (const asset of assets) {
    if (!asset.startsWith('/')) continue
    const file = join(DIST, asset.replace(/^\/+/, ''))
    if (existsSync(file)) bytes += gz(file)
  }

  if (bytes > heaviest.bytes) heaviest = { page: rel, bytes }
  if (bytes > BUDGETS.perPageGzip) {
    problems.push(`${rel} loads ${kb(bytes)} gzipped, over the ${kb(BUDGETS.perPageGzip)} per-page budget`)
  }
}

const fonts = walk(DIST).filter((f) => f.endsWith('.woff2'))
const fontBytes = fonts.reduce((sum, f) => sum + statSync(f).size, 0)
if (fontBytes > BUDGETS.totalFontsRaw) {
  problems.push(`fonts total ${kb(fontBytes)}, over the ${kb(BUDGETS.totalFontsRaw)} budget (${fonts.length} files)`)
}

if (problems.length > 0) {
  console.error(`Asset budget FAILED — ${problems.length} problem(s):\n`)
  for (const p of problems) console.error(`  - ${p}`)
  process.exit(1)
}

console.log(`Asset budget: ${pages.length} pages, heaviest ${heaviest.page} at ${kb(heaviest.bytes)} gzipped (budget ${kb(BUDGETS.perPageGzip)}).`)
console.log(`  Fonts: ${fonts.length} files, ${kb(fontBytes)} raw (budget ${kb(BUDGETS.totalFontsRaw)}), served per script by unicode-range.`)
