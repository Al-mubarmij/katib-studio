#!/usr/bin/env node
/**
 * The site's pictures, checked (ADR 0151, row web-4). Part of `pnpm --filter @katib/web run gate`,
 * after the build, because the Open Graph cards are checked where they were made, in `dist/`.
 *
 *   node scripts/check-assets.mjs
 *
 * THE PRODUCT PICTURES (`src/assets/shots/`)
 *   1. every picture on disk is listed in `manifest.json`, and every listed picture is on disk with
 *      the hash it was taken with: a picture nobody's script made, or one edited by hand, fails;
 *   2. the manifest's `inputs` digest is compared with the one computed now from the studio's
 *      source, the packages it imports and the capture scripts (`lib/asset-inputs.mjs`). The studio
 *      changes many times a day, so a difference never fails the gate: it is printed as a note with
 *      the pictures' age and the files that moved. The site is re-pictured (`pnpm --filter
 *      @katib/web run shots`, then commit the pictures) when it next needs current ones.
 *
 * THE OPEN GRAPH CARDS (`dist/og/`)
 *   3. every built page has its card: the file its own `og:image` names exists in `dist/og/`, is a
 *      1200×630 PNG, and is not older than the newest of the generator's inputs;
 *   4. no card sits in `dist/og/` that no page names;
 *   5. the Arabic template still draws as it did (`og-assets/ar-template.golden.png`): the sample
 *      is drawn again and compared. A Satori, resvg or bidi-js upgrade that moves Arabic fails here,
 *      not on the day the Arabic site ships.
 */
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import sharp from 'sharp'
import { REPO_ROOT, WEB_ROOT, ogInputFiles, shotInputFiles, shotInputsDigest } from './lib/asset-inputs.mjs'
import { AR_GOLDEN, AR_SAMPLE, readPages } from './build-og-images.mjs'
import { loadCardAssets, renderCard, CARD_HEIGHT, CARD_WIDTH } from './lib/og-card.mjs'

const SHOTS = resolve(WEB_ROOT, 'src/assets/shots')
const MANIFEST = resolve(SHOTS, 'manifest.json')
const OG_DIR = resolve(WEB_ROOT, 'dist/og')
const failures = []
const notes = []
const fail = (message) => failures.push(message)

function pngFiles(dir, acc = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) pngFiles(full, acc)
    else if (entry.name.endsWith('.png')) acc.push(full)
  }
  return acc
}

/* ---- 1 and 2: the product pictures ---- */
async function checkShots() {
  if (!existsSync(MANIFEST)) return fail('src/assets/shots/manifest.json is missing: run `pnpm --filter @katib/web run shots`')
  const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'))
  const listed = new Map(manifest.pictures.map((p) => [p.file, p]))

  for (const abs of pngFiles(SHOTS)) {
    const file = relative(SHOTS, abs).split('\\').join('/')
    if (!listed.has(file)) fail(`${file} is in src/assets/shots/ but not in the manifest: a picture the script did not make`)
  }
  for (const [file, entry] of listed) {
    const abs = resolve(SHOTS, file)
    if (!existsSync(abs)) {
      fail(`${file} is in the manifest but missing on disk`)
      continue
    }
    const hash = createHash('sha256').update(readFileSync(abs)).digest('hex')
    if (hash !== entry.sha256) fail(`${file} differs from the picture the script took (hash mismatch): it was edited, or retaken without the manifest`)
  }

  if (shotInputsDigest() !== manifest.inputs) notes.push(movedNote(manifest))
}

/** The studio has moved since the pictures were taken: how long ago, and what changed. A note, never a failure. */
function movedNote(manifest) {
  const days = Math.max(0, Math.floor((Date.now() - Date.parse(`${manifest.capturedOn}T00:00:00Z`)) / 86_400_000))
  const age = days === 0 ? 'today' : days === 1 ? '1 day ago' : `${days} days ago`
  const commit = manifest.commit.replace(/\+.*$/, '')
  let moved = ''
  try {
    const changed = execFileSync('git', ['diff', '--name-only', commit, '--', ...shotInputFiles()], { cwd: REPO_ROOT, encoding: 'utf8' })
      .split('\n')
      .filter(Boolean)
    if (changed.length) moved = ` ${changed.length} input file(s) differ from that commit, among them ${changed.slice(0, 3).join(', ')}.`
  } catch {
    /* the commit is not in this clone: the digest alone is the finding */
  }
  return `the product pictures were taken ${age} (${manifest.capturedOn}, at ${commit}) and the studio has moved since.${moved} Run \`pnpm --filter @katib/web run shots\` when the site next needs current pictures.`
}

/* ---- 3 and 4: a card for every page ---- */
async function checkCards() {
  const pages = readPages()
  if (pages.length === 0) return fail('dist/ holds no content pages: run the build first')
  const newestInput = Math.max(...ogInputFiles().map((f) => statSync(resolve(REPO_ROOT, f)).mtimeMs))
  const named = new Set()
  for (const page of pages) {
    const where = `/${page.locale}/${page.route}`
    if (!page.image) {
      fail(`${where}: no og:image`)
      continue
    }
    const path = new URL(page.image).pathname // /og/en/home.png
    const abs = resolve(WEB_ROOT, 'dist', path.replace(/^\//, ''))
    named.add(abs)
    if (!existsSync(abs)) {
      fail(`${where}: its og:image ${path} was not generated`)
      continue
    }
    const meta = await sharp(abs).metadata()
    if (meta.format !== 'png' || meta.width !== CARD_WIDTH || meta.height !== CARD_HEIGHT) {
      fail(`${where}: ${path} is ${meta.format} ${meta.width}×${meta.height}, expected png ${CARD_WIDTH}×${CARD_HEIGHT}`)
    }
    if (statSync(abs).mtimeMs < newestInput) fail(`${where}: ${path} is older than the card generator's inputs: run the build again`)
  }
  if (existsSync(OG_DIR)) {
    for (const abs of pngFiles(OG_DIR)) {
      if (!named.has(abs)) fail(`${relative(WEB_ROOT, abs)} is generated but no page names it`)
    }
  }
}

/* ---- 5: the Arabic template ---- */
async function checkArabicTemplate() {
  if (!existsSync(AR_GOLDEN)) return fail('og-assets/ar-template.golden.png is missing: run `node scripts/build-og-images.mjs --update-golden` and look at it')
  const sample = JSON.parse(readFileSync(AR_SAMPLE, 'utf8'))
  const { png } = await renderCard({ ...sample, locale: 'ar', dir: 'rtl' }, await loadCardAssets())
  const raw = async (buf) => sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const [a, b] = await Promise.all([raw(png), raw(readFileSync(AR_GOLDEN))])
  if (a.info.width !== b.info.width || a.info.height !== b.info.height) return fail('the Arabic template card changed size against its golden')
  let total = 0
  for (let i = 0; i < a.data.length; i++) total += Math.abs(a.data[i] - b.data[i])
  const mean = total / a.data.length
  if (mean > 0.05) {
    fail(
      `the Arabic template no longer draws as its golden (mean difference ${mean.toFixed(3)} of 255). A change to Satori, resvg, bidi-js or the template did it.\n` +
        '    Look at both; if the new drawing is right, run `node scripts/build-og-images.mjs --update-golden` and commit it.',
    )
  }
}

await checkShots()
await checkCards()
await checkArabicTemplate()

if (failures.length) {
  console.error(`\nAssets check FAILED (${failures.length}):\n`)
  for (const message of failures) console.error(`  ✗ ${message}`)
  console.error('')
  process.exit(1)
}
for (const message of notes) console.log(`  note: ${message}`)
console.log('Assets check passed: every picture is the script\'s and unedited, every page has its card, the Arabic template holds.')
