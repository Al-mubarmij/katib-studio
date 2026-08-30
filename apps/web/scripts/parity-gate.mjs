#!/usr/bin/env node
/**
 * The language-equality standard, as CI.
 *
 * The standard (launch folder `02`, ADR 0151) says Arabic and English are equals
 * STRUCTURALLY, not decoratively. A written standard drifts; this one is executable.
 * It reads the BUILT `dist/`, because what ships is what matters — a page can satisfy
 * the rule in source and lose it in a layout.
 *
 * Two modes, switched by the ONE launch flag in src/i18n/config.ts:
 *
 *   READINESS (ARABIC_LIVE = false, now)
 *     - no content page sits at the bare root
 *     - every content page carries lang, dir, a self-canonical, the hreflang set
 *       including x-default, a title, a description, and its Open Graph tags
 *     - hreflang NEVER names a locale that has no pages — a tag pointing at a 404
 *       invalidates the whole cluster, which is the failure mode that makes a
 *       half-built second language worse than none
 *
 *   PARITY (ARABIC_LIVE = true, at the Arabic release)
 *     - everything above, plus: every route exists in BOTH locales, or the build
 *       fails. Ships in both, or ships in neither.
 *
 * Zero dependencies on purpose: a gate must never be the thing that breaks.
 */
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve, join, relative } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const DIST = resolve(ROOT, 'dist')
const CONFIG = resolve(ROOT, 'src/i18n/config.ts')

if (!existsSync(DIST)) {
  console.error('dist/ not found. Run `pnpm --filter @katib/web build` first.')
  process.exit(1)
}

/*
 * The flag is read out of the TypeScript source rather than imported, so this stays
 * a zero-dependency plain-node script. The regex is pinned to the exact declaration;
 * if it ever fails to match, that is a hard error rather than a silent default,
 * because silently assuming "English only" is precisely how a half-built Arabic tree
 * would slip past this gate.
 */
const configSource = readFileSync(CONFIG, 'utf8')
const flagMatch = configSource.match(/export const ARABIC_LIVE\s*=\s*(true|false)/)
if (!flagMatch) {
  console.error(`Could not read ARABIC_LIVE from ${relative(ROOT, CONFIG)} — the gate cannot choose a mode.`)
  process.exit(1)
}
const ARABIC_LIVE = flagMatch[1] === 'true'
const LIVE_LOCALES = ARABIC_LIVE ? ['en', 'ar'] : ['en']
const ALL_LOCALES = ['en', 'ar']

/** Every built HTML file, as paths relative to dist/. */
function htmlFiles(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) htmlFiles(full, acc)
    else if (entry.endsWith('.html')) acc.push(relative(DIST, full))
  }
  return acc
}

const files = htmlFiles(DIST)
const problems = []
const add = (file, message) => problems.push(`${file}: ${message}`)

/** `en/product/index.html` -> { locale: 'en', route: 'product' }; null if not a content page. */
function classify(file) {
  const parts = file.split('/')
  if (!ALL_LOCALES.includes(parts[0])) return null
  return { locale: parts[0], route: parts.slice(1, -1).join('/') }
}

const contentPages = []
for (const file of files) {
  const info = classify(file)
  if (info) contentPages.push({ file, ...info })
}

/*
 * A gate that passes on an empty build is not a gate. This is the assertion that
 * caught nothing on the day it was written and exists for the day a routing change
 * silently stops emitting pages.
 */
if (contentPages.length === 0) {
  console.error('No content pages were built. Either the build is broken or routing stopped emitting pages.')
  process.exit(1)
}

/* ---- 1. No language at the bare root ------------------------------------- */
for (const file of files) {
  if (classify(file)) continue
  if (file === 'index.html') {
    const html = readFileSync(join(DIST, file), 'utf8')
    if (!html.includes('data-language-gate')) {
      add(file, 'the bare root must be the language gate (marked data-language-gate), never a language’s content page')
    }
    continue
  }
  if (file.startsWith('404')) continue
  /*
   * public/sample/ is the app's OWN hand-off packet (scripts/build-sample.mjs),
   * hosted as a browsable artifact — not a site page. The equality law binds the
   * SITE's pages; the packet's bilinguality lives inside the packet itself
   * (per-language caption files, the translations the app wrote), exactly as it
   * does for the person a writer sends it to. Prefixing an artifact's files by
   * site locale would misdescribe what it is.
   */
  if (file.startsWith('sample/')) continue
  add(file, 'a content page outside a locale prefix — every page lives under /en/ or /ar/')
}

/* ---- 2. Per-page head requirements --------------------------------------- */
const attr = (html, re) => (html.match(re) ?? [])[1]

for (const page of contentPages) {
  const html = readFileSync(join(DIST, page.file), 'utf8')
  const where = page.file

  const lang = attr(html, /<html[^>]*\slang="([^"]+)"/)
  if (lang !== page.locale) add(where, `<html lang> is ${JSON.stringify(lang)}, expected "${page.locale}"`)

  const dir = attr(html, /<html[^>]*\sdir="([^"]+)"/)
  const expectedDir = page.locale === 'ar' ? 'rtl' : 'ltr'
  if (dir !== expectedDir) add(where, `<html dir> is ${JSON.stringify(dir)}, expected "${expectedDir}"`)

  const canonical = attr(html, /<link[^>]*rel="canonical"[^>]*href="([^"]+)"/)
  if (!canonical) add(where, 'no canonical link')
  else if (!canonical.includes(`/${page.locale}/`)) add(where, `canonical ${canonical} does not point inside /${page.locale}/`)

  if (!/<title>[^<]{3,}<\/title>/.test(html)) add(where, 'no title, or a title too short to be real')
  const description = attr(html, /<meta[^>]*name="description"[^>]*content="([^"]*)"/)
  if (!description || description.trim().length < 20) add(where, 'no description, or one too short to be real')

  for (const property of ['og:title', 'og:description', 'og:url', 'og:type', 'og:locale']) {
    if (!new RegExp(`property="${property}"`).test(html)) add(where, `missing ${property}`)
  }

  /* hreflang: every live locale, plus x-default, and NOTHING for a locale with no pages. */
  const hreflangs = [...html.matchAll(/<link[^>]*rel="alternate"[^>]*hreflang="([^"]+)"/g)].map((m) => m[1])
  for (const locale of LIVE_LOCALES) {
    if (!hreflangs.includes(locale)) add(where, `missing hreflang="${locale}"`)
  }
  if (!hreflangs.includes('x-default')) add(where, 'missing hreflang="x-default"')
  for (const tag of hreflangs) {
    if (tag === 'x-default') continue
    if (!LIVE_LOCALES.includes(tag)) {
      add(where, `hreflang="${tag}" names a locale with no built pages — it would point a crawler at a 404`)
    }
  }
}

/* ---- 3. Parity mode: every route in both trees ---------------------------- */
if (ARABIC_LIVE) {
  const byLocale = new Map(LIVE_LOCALES.map((l) => [l, new Set()]))
  for (const page of contentPages) byLocale.get(page.locale)?.add(page.route)
  for (const locale of LIVE_LOCALES) {
    for (const other of LIVE_LOCALES) {
      if (locale === other) continue
      for (const route of byLocale.get(locale) ?? []) {
        if (!byLocale.get(other)?.has(route)) {
          problems.push(`route "${route}" exists in /${locale}/ but not /${other}/ — ships in both, or ships in neither`)
        }
      }
    }
  }
}

const mode = ARABIC_LIVE ? 'PARITY' : 'READINESS'
if (problems.length > 0) {
  console.error(`Parity gate (${mode} mode) FAILED — ${problems.length} problem(s):\n`)
  for (const p of problems) console.error(`  - ${p}`)
  process.exit(1)
}
console.log(`Parity gate (${mode} mode): ${contentPages.length} content pages, all equal. Live locales: ${LIVE_LOCALES.join(', ')}.`)
