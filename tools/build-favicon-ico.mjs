#!/usr/bin/env node
/**
 * A real /favicon.ico for both apps, from the delivered favicon template.
 *
 * WHY (ADR 0152, owner catch 2026-08-31): browsers — Safari most stubbornly —
 * auto-request /favicon.ico regardless of <link> tags. The studio's Worker serves
 * index.html with HTTP 200 for ANY unmatched path (single-page-application
 * fallback), so Safari received HTML as an "icon", showed nothing, and cached the
 * failure — the disappearing-favicon report. A real file at the path is the fix;
 * the ICO container below embeds PNG images (valid since Windows Vista; accepted
 * by every current browser) rendered by sharp from the package's own template,
 * brand/identity/templates/favicon.svg — the artwork of record, never redrawn.
 *
 * Run: node tools/build-favicon-ico.mjs   (writes both apps' public/favicon.ico)
 */
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
/* sharp lives in apps/web's devDependencies (the image pipeline's home); resolve
 * it from there rather than adding a root dependency for one build script. */
const require = createRequire(resolve(ROOT, 'apps/web/package.json'))
const sharp = require('sharp')
const TEMPLATE = resolve(ROOT, 'brand/identity/templates/favicon.svg')
const OUTS = [
  resolve(ROOT, 'apps/studio/public/favicon.ico'),
  resolve(ROOT, 'apps/web/public/favicon.ico'),
]
const SIZES = [16, 32, 48]

const svg = readFileSync(TEMPLATE)
const pngs = await Promise.all(SIZES.map((s) => sharp(svg, { density: 384 }).resize(s, s).png().toBuffer()))

/* ICO container: ICONDIR (6 bytes) + one 16-byte ICONDIRENTRY per image + blobs. */
const header = Buffer.alloc(6)
header.writeUInt16LE(0, 0) // reserved
header.writeUInt16LE(1, 2) // type: icon
header.writeUInt16LE(SIZES.length, 4)

const entries = []
let offset = 6 + 16 * SIZES.length
for (let i = 0; i < SIZES.length; i++) {
  const e = Buffer.alloc(16)
  e.writeUInt8(SIZES[i] === 256 ? 0 : SIZES[i], 0) // width
  e.writeUInt8(SIZES[i] === 256 ? 0 : SIZES[i], 1) // height
  e.writeUInt8(0, 2) // palette
  e.writeUInt8(0, 3) // reserved
  e.writeUInt16LE(1, 4) // planes
  e.writeUInt16LE(32, 6) // bits per pixel
  e.writeUInt32LE(pngs[i].length, 8)
  e.writeUInt32LE(offset, 12)
  offset += pngs[i].length
  entries.push(e)
}

const ico = Buffer.concat([header, ...entries, ...pngs])
for (const out of OUTS) writeFileSync(out, ico)
console.log(`favicon.ico written (${ico.length} bytes, sizes ${SIZES.join('/')}) to both apps`)
