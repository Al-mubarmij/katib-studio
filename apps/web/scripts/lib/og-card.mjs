/**
 * The Open Graph card itself: one template, two directions (ADR 0151, ADR 0152, row web-4).
 * `build-og-images.mjs` renders every page's card with it at build; `check-assets.mjs` renders
 * the Arabic sample with it against its golden.
 *
 * THE FONTS ARE THE SITE'S OWN, not a template's. Newsreader for the English title and wordmark,
 * IBM Plex Sans Arabic for the Arabic title and wordmark and for body text in both. Both are SIL
 * Open Font Licence 1.1 and both licence texts already ship at `public/fonts/LICENSES/`; embedding
 * the same font data in a generated PNG adds no obligation (the same files, already deployed).
 * Satori cannot read WOFF2, so the site's WOFF2 files are decompressed to TTF in memory
 * (`wawoff2`), one at a time (its wasm corrupts under concurrent calls: five parallel calls
 * produced a garbage buffer, sequential is clean). Satori's bundled opentype cannot parse the
 * variable Newsreader's fvar table, so a static weight-600 instance DERIVED from the site's own
 * Newsreader file is committed (`og-assets/newsreader-600.ttf`: fontTools.varLib.instancer at
 * wght=600, the site's `--site-weight-display`; fonttools 4.63.0, 2026-08-30).
 *
 * DESIGN TOKENS ARE COPIED, NOT IMPORTED: Satori takes literal values, never a CSS variable. The
 * card wears the identity's OG colorway (ADR 0152): the Ink field, paper text, the terracotta
 * symbol, transcribed from `brand/identity/templates/og-en.svg`; the values are the studio's own
 * dark set from `tokens.css`. If the palette moves, `TOKENS` moves by hand (`palette-check.mjs`
 * does not reach a script's literals; stated, not solved).
 *
 * DIRECTION. English is Satori's own layout. Arabic is the same layout mirrored, with the Arabic
 * lines set by resvg, because Satori cannot order or shape them (`og-rtl.mjs` says why and how).
 * The mirror is the identity standard's §9 order: symbol first, so on the right.
 */
import satori from 'satori'
import { Resvg } from '@resvg/resvg-js'
import { decompress } from 'wawoff2'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { injectIntoSvg, layoutLine, makeMeasure, rasterise, textLines, wrapLines } from './og-rtl.mjs'
import { renameFont } from './sfnt-rename.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const SCRIPTS = resolve(HERE, '..')
const WEB_ROOT = resolve(SCRIPTS, '..')
const FONTS_DIR = resolve(WEB_ROOT, 'public/fonts')

export const CARD_WIDTH = 1200
export const CARD_HEIGHT = 630
export const SITE_NAME_FOR_LOCALE = { en: 'Katib Studio', ar: 'استديو الكاتب' }
export const SITE_ORIGIN_LABEL = 'katibstudio.com'

const TOKENS = {
  surfacePage: '#101114',
  inkPrimary: '#f6f3ec',
  inkSecondary: '#a9abb4',
  lineHairline: 'rgba(255, 255, 255, 0.14)',
}
const PADDING = 72

/* The symbol: the artwork of record itself, read from the identity masters (ADR 0152;
 * accent-ink colorway, the approved pair on the Ink field) and embedded as a data URI. */
const SYMBOL_MASTER = resolve(WEB_ROOT, '../../brand/identity/masters/symbol/katib-symbol-accent-ink.svg')
const symbolDataUri = () => {
  if (!existsSync(SYMBOL_MASTER)) throw new Error(`symbol master not found: ${SYMBOL_MASTER}`)
  return `data:image/svg+xml;base64,${readFileSync(SYMBOL_MASTER).toString('base64')}`
}

/* The template's diagonal background lines, transcribed from og-en.svg's own geometry: paper
 * strokes, width 2, opacity 0.12, one line every 75px running (x, 630) → (x + 453.6, 0), x from
 * -630 to 1770, the direction of the upper kaf stroke (identity standard §10). */
const linesDataUri = () => {
  const lines = []
  for (let x = -630; x <= 1770; x += 75) lines.push(`<line x1="${x}" y1="630" x2="${x + 453.6}" y2="0"/>`)
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">` +
    `<g stroke="#F6F3EC" stroke-width="2" opacity="0.12">${lines.join('')}</g></svg>`
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
}

/* ---------------------------------------------------------------------------------------------
 * FONTS
 * ------------------------------------------------------------------------------------------- */

const FONT_FILES = {
  plexLatin400: 'plex-sans-arabic-27d30306.woff2',
  plexLatin600: 'plex-sans-arabic-bf693e06.woff2',
  plexArabic400: 'plex-sans-arabic-fc42c572.woff2',
  plexArabic600: 'plex-sans-arabic-70a41a39.woff2',
}

async function woff2ToTtf(filename) {
  const path = join(FONTS_DIR, filename)
  if (!existsSync(path)) throw new Error(`font file not found: ${path}: run \`pnpm --filter @katib/web run fonts\` first`)
  return Buffer.from(await decompress(readFileSync(path)))
}

/** Every face the card sets, for both scripts, loaded on every run. `satori` is the list Satori
 *  takes; `files` are the Plex TTFs, as paths, resvg draws the Arabic lines with. */
export async function loadCardAssets() {
  const newsreader = resolve(SCRIPTS, 'og-assets/newsreader-600.ttf')
  if (!existsSync(newsreader)) throw new Error(`static font not found: ${newsreader}`)
  const plexLatin400 = await woff2ToTtf(FONT_FILES.plexLatin400)
  const plexLatin600 = await woff2ToTtf(FONT_FILES.plexLatin600)
  const plexArabic400 = await woff2ToTtf(FONT_FILES.plexArabic400)
  const plexArabic600 = await woff2ToTtf(FONT_FILES.plexArabic600)
  const fonts = [
    { name: 'Newsreader', data: readFileSync(newsreader), weight: 600, style: 'normal' },
    { name: 'IBM Plex Sans Arabic', data: plexLatin400, weight: 400, style: 'normal' },
    { name: 'IBM Plex Sans Arabic', data: plexLatin600, weight: 600, style: 'normal' },
    { name: 'IBM Plex Sans Arabic', data: plexArabic400, weight: 400, style: 'normal', lang: 'ar-AR' },
    { name: 'IBM Plex Sans Arabic', data: plexArabic600, weight: 600, style: 'normal', lang: 'ar-AR' },
  ]
  // The Plex faces resvg draws the Arabic lines with, each subset under a family of its own
  // (`sfnt-rename.mjs` says why), as files in a cache directory named by content (resvg-js loads
  // a font given as a path at once and a font given as a buffer slowly).
  const cache = resolve(WEB_ROOT, 'node_modules/.cache/katib-web-og')
  mkdirSync(cache, { recursive: true })
  const faces = [
    [plexArabic400, 'KatibOgArabic', 'Regular'],
    [plexArabic600, 'KatibOgArabic', 'SemiBold'],
    [plexLatin400, 'KatibOgLatin', 'Regular'],
    [plexLatin600, 'KatibOgLatin', 'SemiBold'],
  ]
  const files = faces.map(([data, family, style]) => {
    const renamed = renameFont(data, family, style)
    const file = join(cache, `${createHash('sha256').update(renamed).digest('hex').slice(0, 16)}.ttf`)
    if (!existsSync(file)) writeFileSync(file, renamed)
    return file
  })
  return { fonts, files, measure: makeMeasure(files), symbol: symbolDataUri(), lines: linesDataUri() }
}

/* ---------------------------------------------------------------------------------------------
 * THE CARD. A tiny non-JSX vnode builder: Satori walks `{ type, props: { style, children } }`.
 * Its layout engine is flex-only, so a node with more than one child says `display: 'flex'`.
 * ------------------------------------------------------------------------------------------- */

function h(type, style, children, key) {
  return { type, key, props: { style, children } }
}

const lineClamp = (lines) => ({ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: lines, overflow: 'hidden' })

const rootStyle = (assets) => ({
  width: CARD_WIDTH,
  height: CARD_HEIGHT,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  padding: `${PADDING}px`,
  backgroundColor: TOKENS.surfacePage,
  backgroundImage: `url("${assets.lines}")`,
  backgroundSize: `${CARD_WIDTH}px ${CARD_HEIGHT}px`,
  fontFamily: 'IBM Plex Sans Arabic',
  boxSizing: 'border-box',
})

/* Lockup geometry from the master (the derivation chrome.css documents): symbol = cap height ×
 * 208/137.15, gap = 44/208 × symbol. At the 28px label, symbol ≈ 28.7px, gap ≈ 6.1px. */
const SYMBOL = 28.7
const GAP = 6.1

const symbolBox = (assets) =>
  h('div', { display: 'flex', width: `${SYMBOL}px`, height: `${SYMBOL}px`, backgroundImage: `url("${assets.symbol}")`, backgroundSize: `${SYMBOL}px ${SYMBOL}px` }, [])

const footer = (assets, align) =>
  h('div', { display: 'flex', flexDirection: 'column', gap: '20px' }, [
    h('div', { display: 'flex', height: '1px', backgroundColor: TOKENS.lineHairline }, []),
    h('div', { display: 'flex', fontSize: 22, color: TOKENS.inkSecondary, alignSelf: align, direction: 'ltr' }, SITE_ORIGIN_LABEL),
  ])

function buildCardLtr({ title, description }, assets) {
  return h('div', rootStyleWithDir(assets, 'ltr'), [
    h('div', { display: 'flex', flexDirection: 'row', alignItems: 'center', gap: `${GAP}px` }, [
      symbolBox(assets),
      h('div', { display: 'flex', fontFamily: 'Newsreader', fontSize: 28, fontWeight: 600, letterSpacing: '-0.022em', color: TOKENS.inkPrimary }, SITE_NAME_FOR_LOCALE.en),
    ]),
    h('div', { display: 'flex', flexDirection: 'column', gap: '28px' }, [
      h(
        'div',
        {
          fontFamily: 'Newsreader',
          fontSize: 64,
          fontWeight: 600,
          lineHeight: 1.15,
          color: TOKENS.inkPrimary,
          textAlign: 'left',
          /* The site's own display tracking (--site-tracking-display). */
          letterSpacing: '-0.022em',
          ...lineClamp(3),
        },
        title,
      ),
      h('div', { fontSize: 30, fontWeight: 400, lineHeight: 1.5, color: TOKENS.inkSecondary, textAlign: 'left', ...lineClamp(3) }, description),
    ]),
    footer(assets, 'flex-start'),
  ])
}

const rootStyleWithDir = (assets, direction) => ({ ...rootStyle(assets), direction })

/* Arabic type: the face runs a little small beside Latin at one size and sits taller in its line
 * (Arabic marks above and below), so the title is a step larger on a longer line height. The
 * numbers are the card's, chosen so three lines never crowd the lockup and the rule. */
const AR = {
  title: { fontSize: 66, fontWeight: 600, lineHeight: 92, maxLines: 2 },
  description: { fontSize: 31, fontWeight: 400, lineHeight: 50, maxLines: 3 },
  wordmark: { fontSize: 28, fontWeight: 600, lineHeight: 34 },
}

/** The Arabic card: the layout mirrored, each Arabic block an empty box Satori places and
 *  reports, the lines then drawn into it by resvg. Returns `{ png, truncated }`. */
async function renderCardRtl({ title, description }, assets) {
  const textWidth = CARD_WIDTH - 2 * PADDING
  const titleLines = wrapLines(title, { ...AR.title, maxWidth: textWidth }, assets.measure)
  const descLines = wrapLines(description, { ...AR.description, maxWidth: textWidth }, assets.measure)
  const wordmarkWidth = Math.ceil(layoutLine(SITE_NAME_FOR_LOCALE.ar, AR.wordmark, assets.measure).width) + 2

  const vnode = h('div', rootStyleWithDir(assets, 'rtl'), [
    // Symbol first, so on the right (§9); `row-reverse` packs the pair to the right edge.
    h('div', { display: 'flex', flexDirection: 'row-reverse', alignItems: 'center', gap: `${GAP}px` }, [
      symbolBox(assets),
      h('div', { display: 'flex', width: `${wordmarkWidth}px`, height: `${AR.wordmark.lineHeight}px` }, [], 'ar-wordmark'),
    ]),
    h('div', { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '24px' }, [
      h('div', { display: 'flex', width: `${textWidth}px`, height: `${titleLines.lines.length * AR.title.lineHeight}px` }, [], 'ar-title'),
      h('div', { display: 'flex', width: `${textWidth}px`, height: `${descLines.lines.length * AR.description.lineHeight}px` }, [], 'ar-description'),
    ]),
    footer(assets, 'flex-end'),
  ])

  const boxes = {}
  const svg = await satori(vnode, {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    fonts: assets.fonts,
    embedFont: true,
    onNodeDetected: (node) => {
      if (node.key) boxes[node.key] = { left: node.left, top: node.top, width: node.width, height: node.height }
    },
  })
  for (const key of ['ar-wordmark', 'ar-title', 'ar-description']) {
    if (!boxes[key]) throw new Error(`the Arabic card's "${key}" box was not reported by Satori (onNodeDetected)`)
  }
  const drawn =
    textLines([SITE_NAME_FOR_LOCALE.ar], boxes['ar-wordmark'], { ...AR.wordmark, fill: TOKENS.inkPrimary }, assets.measure) +
    textLines(titleLines.lines, boxes['ar-title'], { ...AR.title, fill: TOKENS.inkPrimary }, assets.measure) +
    textLines(descLines.lines, boxes['ar-description'], { ...AR.description, fill: TOKENS.inkSecondary }, assets.measure)
  return { png: rasterise(injectIntoSvg(svg, drawn), assets.files), truncated: titleLines.truncated || descLines.truncated }
}

/** Render one page's card. `page` is `{ title, description, locale, dir }`. */
export async function renderCard(page, assets) {
  if (page.dir === 'rtl') return renderCardRtl(page, assets)
  const svg = await satori(buildCardLtr(page, assets), { width: CARD_WIDTH, height: CARD_HEIGHT, fonts: assets.fonts, embedFont: true })
  // Satori embedded the glyph paths; resvg reads no font and nothing from the machine, so the
  // output is the same on any machine it runs on.
  return { png: new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng(), truncated: false }
}
