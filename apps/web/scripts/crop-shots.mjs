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
 * Workspace geometry at that size: menu+project bars end ≈ y260; the Navigator's
 * right edge ≈ x460; the Properties dock begins ≈ x2390; the status bar begins
 * ≈ y1890. Each rect names the station subject it isolates — the rule is the
 * precedents' own: the media shows the thing the text names.
 *
 * Run after `pnpm run shots` (which refreshes the source captures):
 *   node scripts/crop-shots.mjs
 * Output: src/assets/shots/focus/<name>.png, imported by the station markup.
 */
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const SHOTS = resolve(HERE, '../src/assets/shots')
const OUT = resolve(SHOTS, 'focus')

/** file → { left, top, width, height } in source @2x pixels, plus the subject. */
const SPECS = {
  /* The Brief form itself — title and the four filled fields. */
  'product-brief.png': { left: 470, top: 220, width: 1910, height: 1430 },
  /* The bilingual passage on the canvas — Arabic inside English, one page. */
  'product-script-bilingual.png': { left: 470, top: 260, width: 1910, height: 1330 },
  /* The project tree beside the derived Newsletter — the several-formats fact
   * needs the Navigator in frame, so this crop keeps it. */
  'product-derived-newsletter.png': { left: 0, top: 260, width: 2390, height: 1430 },
  /* Role marker on the canvas, the two status-bar clocks, and the Inspector's
   * words/runtime — the timing surfaces together, so the status bar stays. */
  'product-roles-clocks.png': { left: 610, top: 900, width: 2414, height: 1064 },
  /* The History panel beside a comment anchored to its sentence — the right
   * half of the workspace, where both live. */
  'product-versions-comment.png': { left: 1400, top: 260, width: 1624, height: 1430 },
  /* The Packaging view with a platform limit being counted against. */
  'product-packaging-limit.png': { left: 470, top: 260, width: 1910, height: 1430 },
  /* The Hand off pre-flight statement. */
  'product-handoff-preflight.png': { left: 470, top: 260, width: 1910, height: 1430 },
  /* A passage carrying the production marks, on the canvas. */
  'product-production-marks.png': { left: 470, top: 260, width: 1910, height: 1330 },
  /* product-storage-backup.png is NOT cropped: the pipeline already captures the
   * dialog element itself — the existing subject-scoped shot. */
}

mkdirSync(OUT, { recursive: true })
for (const [file, rect] of Object.entries(SPECS)) {
  const src = resolve(SHOTS, file)
  const out = resolve(OUT, file)
  const meta = await sharp(src).metadata()
  if (rect.left + rect.width > meta.width || rect.top + rect.height > meta.height) {
    throw new Error(`${file}: crop ${JSON.stringify(rect)} exceeds ${meta.width}×${meta.height}`)
  }
  await sharp(src).extract(rect).png().toFile(out)
  console.log(`focus/${file} ← ${rect.width}×${rect.height} at (${rect.left},${rect.top})`)
}
console.log('Focused media derived. Source captures unchanged.')
