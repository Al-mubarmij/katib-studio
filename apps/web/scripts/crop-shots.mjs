#!/usr/bin/env node
/**
 * Focused station media, derived from the full workspace captures.
 *
 * WHY (ADR 0151 addendum 11d, owner ruling 2026-08-31): with the /product merge the
 * home page carried nine near-identical full-workspace frames and the owner ruled
 * the repetition redundant. The measured mechanism across the reference class is
 * that PER-STAGE media is FOCUSED on the stage's subject while only the hero
 * carries the whole product: Adobe's stage media measured at a bounded 464px in a
 * centred column, same position every stage (website-spec-pages §PRODUCT), and
 * Descript's stage cards use focused screenshots. The full 1512×982 wide-workspace
 * captures remain the owner-ruled standard PRESENTATION of the app (10h) and stay
 * the source of record — each focused image below is a stated, reproducible CROP of
 * that capture, never a re-staged or invented frame. The capture pipeline's own
 * element-scoped shot (the storage dialog) is the in-repo precedent for
 * subject-scoped media.
 *
 * Coordinates are in the capture's own @2x pixels (3024×1964 = 1512×982 CSS).
 * Workspace geometry at that size (today's desk, measured on the captures): menu and
 * project bars end ≈ y192, the canvas toolbar ≈ y275; the Navigator's right edge ≈ x463;
 * the Properties dock begins ≈ x2381; the status bar begins ≈ y1895. Each rect names the station subject it isolates — the rule is the
 * precedents' own: the media shows the thing the text names.
 *
 * Taken from the English desk set only: the crops name subjects of the tutorial's English
 * page, and the Arabic set has no station media until the /ar/ release (row web-7).
 *
 * `pnpm run shots` runs this after the captures; it can also run alone:
 *   node scripts/crop-shots.mjs
 * Output: src/assets/shots/desk/en/focus/<name>.png, imported by the station markup.
 */
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const SHOTS = resolve(HERE, '../src/assets/shots/desk/en')
const OUT = resolve(SHOTS, 'focus')

/** file → { left, top, width, height } in source @2x pixels, plus the subject. */
const SPECS = {
  /* The Brief form: the title and the four filled fields, below the import row. */
  'product-brief.png': { left: 466, top: 556, width: 1915, height: 1300 },
  /* The bilingual passage on the canvas: Arabic inside English, one page. */
  'product-script-bilingual.png': { left: 466, top: 192, width: 1915, height: 1350 },
  /* The project tree beside the derived Newsletter: the several-formats fact
   * needs the Navigator in frame, so this crop keeps it. */
  'product-derived-newsletter.png': { left: 0, top: 192, width: 2381, height: 1250 },
  /* Role marker on the canvas, the two status-bar clocks, and the Inspector's
   * words and runtime: the timing surfaces together, so the status bar stays. */
  'product-roles-clocks.png': { left: 466, top: 380, width: 2558, height: 1584 },
  /* The Versions panel beside a comment anchored to its sentence: the canvas
   * and the Properties dock, where both live. */
  'product-versions-comment.png': { left: 466, top: 192, width: 2558, height: 1250 },
  /* The Packaging view with a platform limit being counted against. */
  'product-packaging-limit.png': { left: 466, top: 192, width: 1915, height: 1640 },
  /* The Hand off pre-flight statement, with the folder bar under it. */
  'product-handoff-preflight.png': { left: 466, top: 192, width: 1915, height: 1700 },
  /* A passage carrying the production marks, on the canvas. */
  'product-production-marks.png': { left: 466, top: 192, width: 1915, height: 1600 },
  /* product-storage-backup.png is NOT cropped: the pipeline already captures the
   * dialog element itself, the existing subject-scoped shot. */
}

/** Cut every focused image. Returns the list of what was written, for the manifest. */
export async function cropAll() {
  mkdirSync(OUT, { recursive: true })
  const written = []
  for (const [file, rect] of Object.entries(SPECS)) {
    const src = resolve(SHOTS, file)
    const out = resolve(OUT, file)
    const meta = await sharp(src).metadata()
    if (rect.left + rect.width > meta.width || rect.top + rect.height > meta.height) {
      throw new Error(`${file}: crop ${JSON.stringify(rect)} exceeds ${meta.width}×${meta.height}`)
    }
    await sharp(src).extract(rect).png().toFile(out)
    console.log(`focus/${file} ← ${rect.width}×${rect.height} at (${rect.left},${rect.top})`)
    written.push({ file: `desk/en/focus/${file}`, derivedFrom: `desk/en/${file}`, rect })
  }
  return written
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await cropAll()
  console.log('Focused media derived. Source captures unchanged.')
}
