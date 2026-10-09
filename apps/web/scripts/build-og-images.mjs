#!/usr/bin/env node
/**
 * Per-page Open Graph images, generated at build into `dist/og/` from each page's OWN title and
 * description, never a hand-kept copy of them (ADR 0151, row web-4).
 *
 *   pnpm --filter @katib/web run build      astro build, then this (the build script runs both)
 *   node scripts/build-og-images.mjs --update-golden   re-take the Arabic template's golden
 *
 * SOURCE OF TRUTH IS THE BUILT HTML. It reads `og:title` / `og:description` out of
 * `dist/<locale>/**\/index.html`, the tags `Base.astro` emits per page, for the reason
 * `parity-gate.mjs` gives: a page can be right in source and wrong in the build, so the thing
 * that must be honest is what shipped. Nothing here can drift from a page's copy.
 *
 * WRITTEN INTO `dist/`, NOT COMMITTED. A card is a function of the page's text and the template,
 * so a committed PNG is a second copy that goes stale. Generated into `dist/og/<locale>/<route-or-home>.png`
 * on every build, it cannot be older than its inputs. `Base.astro` points `og:image` at that path
 * (an absolute URL a scraper fetches directly, which is why it is a file and not an `<img>`).
 *
 * BOTH DIRECTIONS. `ALL_LOCALES` walks `dist/en/` now and `dist/ar/` the day the Arabic tree
 * builds: every page there gets a right-to-left card with no change to this script. Until then the
 * Arabic template is held by a sample (`og-assets/ar-sample.json`) and a golden picture of it
 * (`og-assets/ar-template.golden.png`), checked by `pnpm run assets`. Satori cannot shape or order
 * Arabic by itself; `lib/og-rtl.mjs` says what it does instead.
 *
 * A title or description that does not fit its lines is cut at a word with an ellipsis, and this
 * script says so, naming the page: a card that quietly loses half a sentence is worse than a
 * build that says it.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadCardAssets, renderCard } from './lib/og-card.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const WEB_ROOT = resolve(HERE, '..')
const DIST = resolve(WEB_ROOT, 'dist')
const OUT_DIR = resolve(DIST, 'og')
export const AR_SAMPLE = resolve(HERE, 'og-assets/ar-sample.json')
export const AR_GOLDEN = resolve(HERE, 'og-assets/ar-template.golden.png')

/* Mirrors `apps/web/src/i18n/config.ts`'s `LOCALES` as a literal, the same choice
 * `parity-gate.mjs` makes (a plain node script cannot import a `.ts` module without a loader this
 * repository does not otherwise need). A third locale added there is added here too. */
const ALL_LOCALES = ['en', 'ar']
const DIR_FOR_LOCALE = { en: 'ltr', ar: 'rtl' }

function decodeEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
}

const attr = (html, re) => {
  const match = html.match(re)
  return match ? decodeEntities(match[1]) : null
}

function findIndexFiles(dir, acc = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) findIndexFiles(full, acc)
    else if (entry.name === 'index.html') acc.push(full)
  }
  return acc
}

/** The card's file for a page: `/og/en/home.png`, `/og/en/about.png`. The path `Base.astro` writes. */
export const cardFile = (locale, route) => `${locale}/${route === '' ? 'home' : route.replace(/\//g, '-')}.png`

/** One entry per content page, read from what built: `{ locale, route, title, description, dir, file }`.
 *  `route` is '' for a locale's home, as `localePath()` has it in `i18n/config.ts`. */
export function readPages() {
  const pages = []
  for (const locale of ALL_LOCALES) {
    const localeDir = join(DIST, locale)
    if (!existsSync(localeDir) || !statSync(localeDir).isDirectory()) continue // ar/ before its release
    for (const file of findIndexFiles(localeDir)) {
      const html = readFileSync(file, 'utf8')
      const title = attr(html, /property="og:title" content="([^"]*)"/)
      const description = attr(html, /property="og:description" content="([^"]*)"/)
      const dirAttr = attr(html, /<html[^>]*\sdir="([^"]+)"/)
      const image = attr(html, /property="og:image" content="([^"]*)"/)
      if (!title || !description) throw new Error(`${relative(DIST, file)}: missing og:title or og:description: Base.astro should always emit both`)
      // A real cross-check: a built page's own `dir` that disagrees with the locale's is a
      // Base.astro bug worth failing on, not worth silently mirroring.
      const expectedDir = DIR_FOR_LOCALE[locale]
      if (dirAttr !== expectedDir) throw new Error(`${relative(DIST, file)}: <html dir="${dirAttr}">, expected "${expectedDir}" for locale "${locale}"`)
      const route = relative(localeDir, file).split('/').slice(0, -1).join('/')
      pages.push({ locale, route, title, description, dir: expectedDir, file, image })
    }
  }
  return pages
}

async function main() {
  const assets = await loadCardAssets()

  if (process.argv.includes('--update-golden')) {
    const sample = JSON.parse(readFileSync(AR_SAMPLE, 'utf8'))
    const { png } = await renderCard({ ...sample, locale: 'ar', dir: 'rtl' }, assets)
    writeFileSync(AR_GOLDEN, png)
    console.log(`Arabic template golden written: ${relative(WEB_ROOT, AR_GOLDEN)}`)
    return
  }

  if (!existsSync(DIST)) throw new Error('dist/ not found. Run `astro build` first (the build script runs both).')
  const pages = readPages()
  if (pages.length === 0) throw new Error('no content pages found under dist/: the build may be broken')

  const written = []
  for (const page of pages) {
    const { png, truncated } = await renderCard(page, assets)
    const out = resolve(OUT_DIR, cardFile(page.locale, page.route))
    mkdirSync(dirname(out), { recursive: true })
    writeFileSync(out, png)
    written.push({ page, out })
    if (truncated) console.warn(`  ! /${page.locale}/${page.route}: the title or description is longer than its card lines; cut at a word with an ellipsis`)
  }
  console.log(`Generated ${written.length} Open Graph image(s) in ${relative(WEB_ROOT, OUT_DIR)}/:`)
  for (const { page, out } of written) console.log(`  /${page.locale}/${page.route || '(home)'} → ${relative(WEB_ROOT, out)}`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error('\nOpen Graph image generation FAILED.\n')
    console.error(err instanceof Error ? (err.stack ?? err.message) : err)
    process.exit(1)
  })
}
