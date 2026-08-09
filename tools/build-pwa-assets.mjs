#!/usr/bin/env node
/**
 * Generate the PWA install assets — icons + web app manifest (spec 14 §9).
 *
 * Generated rather than hand-drawn for the same reason the tokens and locales are
 * (ADR 0001): the manifest's `theme_color` and `background_color` are Warraq
 * surface tokens, and an installed icon that disagrees with the running app is a
 * drift bug nobody notices until it is on someone's home screen. Both read from
 * `app/src/tokens/warraq.json`, so they cannot fall out of step.
 *
 * It also keeps the colours out of `app/src/**`, where invariant 16 §4.10 bans raw
 * hex — `app/public/` is the right home for a file the browser reads directly.
 *
 *   node tools/build-pwa-assets.mjs           write
 *   node tools/build-pwa-assets.mjs --check   verify committed output is in sync
 *
 * The icon is a seal: a paper disc on nile ground, struck with three bars. It says
 * what the product says — that a thing here is recorded, and the record is the
 * point. Drawn from primitives (no font, no external asset) so it is byte-stable
 * across machines, which is what makes `--check` meaningful.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { deflateSync } from 'node:zlib'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC = join(ROOT, 'app/public')
const ICONS = join(PUBLIC, 'icons')
const CHECK = process.argv.includes('--check')

const tokens = JSON.parse(readFileSync(join(ROOT, 'app/src/tokens/warraq.json'), 'utf8'))
// Colour keys in warraq.json are flat dotted strings ('accent.nile'), not a nested
// tree — the same shape build-tokens.mjs consumes.
const paper = tokens.themes.paper.color
const token = (k) => {
  const v = paper[k]
  if (typeof v !== 'string') throw new Error(`warraq.json paper colour "${k}" is missing`)
  return v
}
const NILE = hex(token('accent.nile'))
const PAGE = hex(token('surface.page'))

function hex(s) {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(s)
  if (!m) throw new Error(`not a hex colour: ${s}`)
  return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)]
}

/* ------------------------------------------------------------------ *
 * A minimal PNG encoder.
 *
 * Zero dependencies, on purpose: this gate must never fail because an image
 * library changed its compression defaults and every icon's sha moved.
 * ------------------------------------------------------------------ */

const CRC_TABLE = (() => {
  const t = new Int32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c
  }
  return t
})()

function crc32(buf) {
  let c = -1
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ -1) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([len, body, crc])
}

/** @param rgba Uint8Array of size*size*4 */
function encodePng(size, rgba) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // colour type: RGBA
  // 10..12 = compression, filter, interlace — all 0.

  // Filter type 0 (None) on every scanline. The art is flat colour over a disc;
  // Paeth would buy a few hundred bytes and cost determinism review.
  const raw = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y++) {
    const row = y * (size * 4 + 1)
    raw[row] = 0
    rgba.copy ? rgba.copy(raw, row + 1, y * size * 4, (y + 1) * size * 4) : null
  }

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

/* ------------------------------------------------------------------ *
 * The mark.
 * ------------------------------------------------------------------ */

const SS = 4 // supersample factor — 4×4 samples per pixel, then box-average

/**
 * `inset` is the fraction of the canvas kept clear on every edge. Maskable icons
 * are cropped to a circle inscribed in the middle 80%, so the mark is drawn
 * inside a safe radius and the ground bleeds to the edge.
 */
function drawIcon(size, { safe }) {
  const px = Buffer.alloc(size * size * 4)
  const c = size / 2
  // The disc fills the maskable safe zone rather than the canvas.
  const rDisc = size * (safe ? 0.31 : 0.38)

  // Three bars, as fractions of the disc's diameter: an opening, a middle, a close.
  const bars = [
    { w: 0.62, y: -0.3 },
    { w: 0.42, y: 0.0 },
    { w: 0.52, y: 0.3 },
  ]
  const barH = rDisc * 0.155
  const barR = barH / 2

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0
      let g = 0
      let b = 0
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const fx = x + (sx + 0.5) / SS
          const fy = y + (sy + 0.5) / SS
          const [sr, sg, sb] = sample(fx, fy)
          r += sr
          g += sg
          b += sb
        }
      }
      const n = SS * SS
      const i = (y * size + x) * 4
      px[i] = Math.round(r / n)
      px[i + 1] = Math.round(g / n)
      px[i + 2] = Math.round(b / n)
      px[i + 3] = 255 // fully opaque: a maskable icon may not rely on transparency
    }
  }

  function sample(fx, fy) {
    const dx = fx - c
    const dy = fy - c
    if (dx * dx + dy * dy > rDisc * rDisc) return NILE
    for (const bar of bars) {
      const halfW = rDisc * bar.w
      const cy = c + rDisc * bar.y
      const ldy = fy - cy
      if (Math.abs(ldy) > barH / 2) continue
      const lx = Math.abs(fx - c)
      if (lx <= halfW - barR) return NILE
      // Rounded cap.
      const capdx = lx - (halfW - barR)
      if (capdx * capdx + ldy * ldy <= barR * barR) return NILE
    }
    return PAGE
  }

  return encodePng(size, px)
}

/* ------------------------------------------------------------------ *
 * Outputs
 * ------------------------------------------------------------------ */

const OUTPUTS = [
  // `any` icons keep their own breathing room; `maskable` bleeds and keeps the
  // mark inside the safe circle Android crops to.
  { file: 'icon-192.png', size: 192, safe: false },
  { file: 'icon-512.png', size: 512, safe: false },
  { file: 'icon-maskable-512.png', size: 512, safe: true },
  // iOS ignores the manifest's icons for the home screen and reads
  // `apple-touch-icon` instead, at 180×180. Without this the install is a
  // screenshot of the page (14 §9: installable on iPhone).
  { file: 'apple-touch-icon.png', size: 180, safe: false },
]

const manifest = {
  id: '/',
  name: 'Deewan · ديوان',
  short_name: 'Deewan',
  description:
    'The command centre for the show: what ran, what is waiting on you, and why every number on the screen says what it says.',
  // Arabic is the default build, so the manifest declares it too — the install
  // banner and the app-switcher label are chrome like any other (13 §2).
  lang: 'ar',
  dir: 'rtl',
  start_url: '/today',
  scope: '/',
  display: 'standalone',
  orientation: 'any',
  background_color: token('surface.page'),
  theme_color: token('surface.page'),
  icons: [
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
  // Straight to the two screens someone installs this app to reach.
  shortcuts: [
    { name: 'Waiting on you · بانتظارك', url: '/decisions' },
    { name: 'Operations · التشغيل', url: '/ops' },
  ],
}

const artefacts = [
  ...OUTPUTS.map((o) => ({ path: join(ICONS, o.file), bytes: drawIcon(o.size, { safe: o.safe }) })),
  {
    path: join(PUBLIC, 'manifest.webmanifest'),
    bytes: Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`, 'utf8'),
  },
]

if (CHECK) {
  const stale = artefacts.filter((a) => !existsSync(a.path) || !readFileSync(a.path).equals(a.bytes))
  if (stale.length) {
    for (const s of stale) console.error(`✗ ${s.path.replace(`${ROOT}/`, '')} is stale`)
    console.error('  run `node tools/build-pwa-assets.mjs` and commit the result.')
    process.exit(1)
  }
  console.log(`✓ PWA assets in sync with warraq.json (${artefacts.length} files)`)
} else {
  mkdirSync(ICONS, { recursive: true })
  for (const a of artefacts) writeFileSync(a.path, a.bytes)
  console.log(`✓ wrote ${artefacts.length} PWA assets (icons + manifest) from warraq.json`)
}
