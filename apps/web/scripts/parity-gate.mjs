#!/usr/bin/env node
/*
 * Parity gate (ADR 0151) — the equality standard made mechanical (§6). Runs over the
 * BUILT dist/ HTML, so it checks what actually ships. Two modes:
 *
 *   readiness (English-first period, now): structure rules only — no content page at
 *     the bare root; every content page carries lang/dir/canonical/hreflang(+x-default)/
 *     title/description/OG. The Arabic tree need not exist yet.
 *   parity (flip when the Arabic release lands): additionally every /en/ route has its
 *     /ar/ counterpart, or the build fails ("ships in both, or ships in neither").
 *
 * Zero dependencies on purpose: this gate must never be the thing that breaks.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const WEB_ROOT = fileURLToPath(new URL('..', import.meta.url))
const DIST = join(WEB_ROOT, 'dist')
const LIVE_LOCALES = ['en'] // keep in step with src/i18n/config.ts; add 'ar' at the release
const PARITY_MODE = LIVE_LOCALES.length > 1

const errors = []
const fail = (file, msg) => errors.push(`${file}: ${msg}`)

if (!existsSync(DIST)) {
  console.error('parity-gate: dist/ not found — run `astro build` first.')
  process.exit(1)
}

/** all .html files under dist, as paths relative to dist */
function htmlFiles(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) htmlFiles(p, acc)
    else if (name.endsWith('.html')) acc.push(relative(DIST, p))
  }
  return acc
}

const has = (html, re) => re.test(html)

const files = htmlFiles(DIST)
const routeSet = new Set() // locale-less routes seen, for parity-mode pairing

for (const rel of files) {
  const html = readFileSync(join(DIST, rel), 'utf8')
  const url = '/' + rel.replace(/index\.html$/, '').replace(/\\/g, '/')

  // Rule 1 — no content page at the bare root. Only the root chooser (/index.html)
  // may sit at the root; everything else lives under a locale prefix.
  const isRoot = rel === 'index.html'
  const underLocale = /^(en|ar)\//.test(rel)
  if (!isRoot && !underLocale) {
    fail(url, 'content page outside a locale prefix — English must never sit at the bare root')
    continue
  }

  if (isRoot) {
    // The x-default chooser: needs a title, an hreflang for each live locale, x-default.
    if (!has(html, /<title>[^<]+<\/title>/)) fail(url, 'missing <title>')
    if (!has(html, /hreflang=["']x-default["']/)) fail(url, 'missing hreflang x-default')
    for (const l of LIVE_LOCALES) {
      if (!has(html, new RegExp(`hreflang=["']${l}["']`))) fail(url, `missing hreflang ${l}`)
    }
    continue
  }

  // Content pages under a locale prefix.
  const locale = rel.slice(0, 2)
  routeSet.add(rel.replace(/^(en|ar)\//, ''))

  const checks = [
    [new RegExp(`<html[^>]*\\blang=["']${locale}["']`), 'missing or wrong <html lang>'],
    [/<html[^>]*\bdir=["'](ltr|rtl)["']/, 'missing <html dir>'],
    [/<link[^>]*rel=["']canonical["'][^>]*>/, 'missing canonical'],
    [/hreflang=["']x-default["']/, 'missing hreflang x-default'],
    [/<title>[^<]+<\/title>/, 'missing <title>'],
    [/<meta[^>]*name=["']description["'][^>]*content=["'][^"']+["']/, 'missing meta description'],
    [/<meta[^>]*property=["']og:title["']/, 'missing og:title'],
    [/<meta[^>]*property=["']og:description["']/, 'missing og:description'],
  ]
  for (const [re, msg] of checks) if (!has(html, re)) fail(url, msg)
  for (const l of LIVE_LOCALES) {
    if (!has(html, new RegExp(`hreflang=["']${l}["']`))) fail(url, `missing hreflang ${l}`)
  }
}

// Rule 2 (parity mode only) — every route exists in both locales.
if (PARITY_MODE) {
  const byRoute = {}
  for (const rel of files) {
    if (rel === 'index.html') continue
    const locale = rel.slice(0, 2)
    const route = rel.replace(/^(en|ar)\//, '')
    ;(byRoute[route] ||= new Set()).add(locale)
  }
  for (const [route, locales] of Object.entries(byRoute)) {
    for (const l of LIVE_LOCALES) {
      if (!locales.has(l)) fail('/' + route, `route missing in ${l} — ships in both or ships in neither`)
    }
  }
}

if (errors.length) {
  console.error(`parity-gate: ${errors.length} problem(s) [${PARITY_MODE ? 'parity' : 'readiness'} mode]`)
  for (const e of errors) console.error('  ✗ ' + e)
  process.exit(1)
}
console.log(`parity-gate: ok [${PARITY_MODE ? 'parity' : 'readiness'} mode] — ${files.length} page(s) checked`)
