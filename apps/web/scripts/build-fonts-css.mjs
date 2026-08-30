#!/usr/bin/env node
/**
 * Generate src/styles/fonts.css from the PRODUCT's own vendored font faces.
 *
 * The site does not author font faces. It inherits them from the studio
 * (packages/ui/src/fonts.css and fonts-serif.css) so the two surfaces can never
 * drift apart, and so the provenance is a file path rather than a claim. Run with
 * --check in the gate: it regenerates and fails if the committed file differs.
 *
 * What is deliberately NOT carried over:
 *   - IBM Plex Mono and Noto Naskh Arabic: the app's code/ID face and its longform
 *     reading face. The marketing site displays neither, so shipping them would be
 *     dead weight on every page.
 *   - The cyrillic and cyrillic-ext subsets: the site has no Cyrillic content in
 *     either language tree.
 *
 * Conditional per-script loading is the `unicode-range` descriptor itself, not a
 * separate mechanism: a browser downloads a subset file only when a codepoint in
 * its range is actually rendered, so an /en/ page never fetches the Arabic face —
 * except for the language switcher's own short native-name label, which is the one
 * intentional Arabic string on an English page.
 *
 * Zero dependencies on purpose.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const UI = resolve(HERE, '../../../packages/ui/src')
const OUT = resolve(HERE, '../src/styles/fonts.css')

/** Split a CSS file into `{ comment, block }` @font-face records, in order. */
function faces(css) {
  const out = []
  const re = /(\/\*[^*]*\*\/\s*)?@font-face\s*\{[^}]*\}/g
  for (const m of css.matchAll(re)) out.push(m[0].trim())
  return out
}

const familyOf = (face) => (face.match(/font-family:\s*'([^']+)'/) ?? [])[1]
const subsetOf = (face) => (face.match(/^\/\*\s*([a-z-]+)\s*\*\//) ?? [])[1]

const SKIP_SUBSETS = new Set(['cyrillic', 'cyrillic-ext', 'greek', 'greek-ext', 'vietnamese', 'math', 'symbols'])
const KEEP_FAMILIES = new Set(['IBM Plex Sans Arabic', 'Newsreader'])

const sources = [
  ['packages/ui/src/fonts-serif.css', readFileSync(resolve(UI, 'fonts-serif.css'), 'utf8')],
  ['packages/ui/src/fonts.css', readFileSync(resolve(UI, 'fonts.css'), 'utf8')],
]

const kept = []
for (const [label, css] of sources) {
  for (const face of faces(css)) {
    const family = familyOf(face)
    if (!KEEP_FAMILIES.has(family)) continue
    if (SKIP_SUBSETS.has(subsetOf(face))) continue
    kept.push({ label, family, face })
  }
}

const header = `/*
 * GENERATED FILE — do not edit by hand.
 * Generator: apps/web/scripts/build-fonts-css.mjs   Refresh: pnpm --filter @katib/web run fonts
 *
 * The faces below are copied VERBATIM from the product's own vendored font CSS, so
 * the marketing site and the app can never drift onto different files:
 *   Newsreader             <- packages/ui/src/fonts-serif.css
 *   IBM Plex Sans Arabic   <- packages/ui/src/fonts.css
 *
 * Both are SIL Open Font Licence 1.1; the licence texts ship in public/fonts/LICENSES/
 * as the licence requires. The .woff2 files themselves are copied from
 * apps/studio/public/fonts and served from this site's own origin — no font CDN, so a
 * blocked third party can never degrade Arabic typography.
 *
 * Newsreader is a VARIABLE font: one file per subset covers the whole 400..700 axis,
 * which is why its faces declare a weight RANGE and there are two files rather than
 * eight. IBM Plex Sans Arabic ships one file per weight per subset (400/500/600).
 *
 * Per-script loading is the unicode-range descriptor: an /en/ page never downloads the
 * Arabic subset, because no Arabic codepoint is rendered on it apart from the language
 * switcher's own native-name label.
 */
`

const byFamily = new Map()
for (const row of kept) {
  if (!byFamily.has(row.family)) byFamily.set(row.family, [])
  byFamily.get(row.family).push(row.face)
}

let body = ''
for (const [family, list] of byFamily) {
  body += `\n/* ---- ${family} ${'-'.repeat(Math.max(0, 66 - family.length))} */\n\n`
  body += list.join('\n\n') + '\n'
}

const output = header + body

if (process.argv.includes('--check')) {
  const current = readFileSync(OUT, 'utf8')
  if (current !== output) {
    console.error(
      'src/styles/fonts.css is out of date with the product font sources.\n' +
        'Regenerate it: pnpm --filter @katib/web run fonts',
    )
    process.exit(1)
  }
  console.log(`fonts.css matches the product sources (${kept.length} faces).`)
} else {
  writeFileSync(OUT, output)
  console.log(`Wrote ${OUT} — ${kept.length} faces from ${byFamily.size} families.`)
}
