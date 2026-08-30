#!/usr/bin/env node
'use strict'

const fs = require('fs')
const path = require('path')
const sharp = require('sharp')
const fontkit = require('fontkit')

const ROOT = path.resolve(__dirname, '..')
const SOURCE_MARK = path.join(ROOT, 'source/katib-symbol-geometry.svg')
const FONT_UI_REGULAR_AR = path.join(ROOT, 'fonts/ibm-plex-sans-arabic-regular-arabic.woff2')
const FONT_UI_REGULAR_EN = path.join(ROOT, 'fonts/ibm-plex-sans-arabic-regular-latin.woff2')
const FONT_UI_SEMIBOLD_AR = path.join(ROOT, 'fonts/ibm-plex-sans-arabic-semibold-arabic.woff2')
const FONT_UI_SEMIBOLD_EN = path.join(ROOT, 'fonts/ibm-plex-sans-arabic-semibold-latin.woff2')
const FONT_NEWSREADER_SEMIBOLD_EN = path.join(ROOT, 'fonts/newsreader-semibold-latin.ttf')
const FONT_MONO_REGULAR_EN = path.join(ROOT, 'fonts/ibm-plex-mono-regular-latin.woff2')

const C = {
  ink: '#101114',
  inkPanel: '#17181D',
  inkCard: '#1D1F25',
  inkText: '#ECEDF0',
  inkQuiet: '#A9ABB4',
  paper: '#F6F3EC',
  paperPanel: '#F3EFE6',
  paperCard: '#FDFBF6',
  paperInk: '#1C1B1A',
  paperQuiet: '#5C574E',
  accentInk: '#E08A72',
  accentPaper: '#A23B24',
  linePaper: '#D6CFC2',
  lineInk: '#343740',
}

const NAME_EN = 'Katib Studio'
const NAME_AR = 'استديو الكاتب'

function ensure(dir) { fs.mkdirSync(dir, { recursive: true }) }
function write(rel, content) {
  const out = path.join(ROOT, rel)
  ensure(path.dirname(out))
  fs.writeFileSync(out, content)
  return out
}

const source = fs.readFileSync(SOURCE_MARK, 'utf8')
const pathMatch = source.match(/<path\s+fill="[^"]+"\s+fill-rule="evenodd"\s+transform="([^"]+)"\s+d="([\s\S]*?)"\s*\/>/)
if (!pathMatch) throw new Error('Could not read the approved Gate 1 symbol path')
const MARK_TRANSFORM = pathMatch[1]
const MARK_D = pathMatch[2].trim()

function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]))
}

function svg({ width, height, title, desc, body, background }) {
  const bg = background ? `<rect width="${width}" height="${height}" fill="${background}"/>` : ''
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
  <title id="title">${escapeXml(title)}</title>
  <desc id="desc">${escapeXml(desc)}</desc>
  ${bg}
  ${body}
</svg>
`
}

function markPath(fill = C.paperInk) {
  return `<path fill="${fill}" fill-rule="evenodd" transform="${MARK_TRANSFORM}" d="${MARK_D}"/>`
}

function markAt(x, y, size, fill) {
  const scale = size / 512
  return `<g transform="translate(${x} ${y}) scale(${scale})">${markPath(fill)}</g>`
}

function roundedRect(x, y, w, h, r, fill, stroke = 'none', sw = 0) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
}

const fontCache = new Map()

function openRun(fontPath, text, opts = {}) {
  const letterSpacingEm = opts.letterSpacingEm || 0
  const font = fontCache.get(fontPath) || fontkit.openSync(fontPath)
  fontCache.set(fontPath, font)
  const run = font.layout(text)
  let cursorX = 0
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  const glyphs = []
  for (let i = 0; i < run.glyphs.length; i++) {
    const glyph = run.glyphs[i]
    const pos = run.positions[i]
    const gx = cursorX + pos.xOffset
    const gy = pos.yOffset
    const box = glyph.bbox
    minX = Math.min(minX, gx + box.minX)
    minY = Math.min(minY, gy + box.minY)
    maxX = Math.max(maxX, gx + box.maxX)
    maxY = Math.max(maxY, gy + box.maxY)
    const raw = glyph.path.toSVG()
    const dMatch = raw.match(/d="([^"]+)"/)
    const d = dMatch ? dMatch[1] : raw.trim()
    if (d) glyphs.push({ d, x: gx, y: gy })
    cursorX += pos.xAdvance + (i < run.glyphs.length - 1 ? letterSpacingEm * font.unitsPerEm : 0)
  }
  const width = maxX - minX
  const height = maxY - minY
  const body = glyphs.map(g => `<g transform="translate(${g.x - minX} ${maxY - g.y}) scale(1 -1)"><path d="${g.d}"/></g>`).join('')
  return { width, height, body, text, unitsPerEm: font.unitsPerEm, minY, maxY }
}

// Exact shipped public-site wordmark treatment:
// Newsreader 600, title case, with -0.022em tracking.
const EN = openRun(FONT_NEWSREADER_SEMIBOLD_EN, NAME_EN, { letterSpacingEm: -0.022 })
const AR = openRun(FONT_UI_SEMIBOLD_AR, NAME_AR)

function runAt(run, x, y, height, fill) {
  const s = height / run.height
  return `<g fill="${fill}" transform="translate(${x} ${y}) scale(${s})">${run.body}</g>`
}

function runWidth(run, height) { return run.width * height / run.height }

function wordmarkSvg(run, fill, label, treatment) {
  const pad = 80
  return svg({
    width: Math.ceil(run.width + pad * 2),
    height: Math.ceil(run.height + pad * 2),
    title: `${label} wordmark`,
    desc: `${label} set in ${treatment} and converted to vector outlines.`,
    body: `<g fill="${fill}" transform="translate(${pad} ${pad})">${run.body}</g>`,
  })
}

function horizontalLockup(kind, fill) {
  const isArabic = kind === 'ar'
  const run = isArabic ? AR : EN
  const symbol = 208
  const typeH = 148
  const typeW = runWidth(run, typeH)
  const gap = 44
  const width = Math.ceil(symbol + gap + typeW)
  const height = 208
  const body = isArabic
    ? `${runAt(run, 0, (height - typeH) / 2, typeH, fill)}${markAt(typeW + gap, 0, symbol, fill)}`
    : `${markAt(0, 0, symbol, fill)}${runAt(run, symbol + gap, (height - typeH) / 2, typeH, fill)}`
  return svg({
    width,
    height,
    title: `${isArabic ? NAME_AR : NAME_EN} horizontal lockup`,
    desc: `${isArabic ? 'Arabic' : 'English'} wordmark paired with the merged kaf and K symbol.`,
    body,
  })
}

function bilingualHorizontal(fill) {
  const symbol = 224
  const typeH = 74
  const gap = 40
  const enW = runWidth(EN, typeH)
  const arW = runWidth(AR, typeH)
  const typeW = Math.max(enW, arW)
  const width = Math.ceil(symbol + gap + typeW)
  const body = [
    markAt(0, 0, symbol, fill),
    runAt(EN, symbol + gap, 24, typeH, fill),
    `<line x1="${symbol + gap}" y1="112" x2="${symbol + gap + typeW}" y2="112" stroke="${fill}" stroke-opacity="0.28" stroke-width="2"/>`,
    runAt(AR, symbol + gap + typeW - arW, 130, typeH, fill),
  ].join('')
  return svg({ width, height: 224, title: 'Katib Studio bilingual horizontal lockup', desc: `The English name and ${NAME_AR} share equal type height beside the merged kaf and K symbol.`, body })
}

function bilingualStacked(fill) {
  const symbol = 240
  const typeH = 82
  const enW = runWidth(EN, typeH)
  const arW = runWidth(AR, typeH)
  const width = Math.ceil(Math.max(360, enW, arW) + 80)
  const center = width / 2
  const body = [
    markAt(center - symbol / 2, 0, symbol, fill),
    runAt(EN, center - enW / 2, 260, typeH, fill),
    runAt(AR, center - arW / 2, 376, typeH, fill),
  ].join('')
  return svg({ width, height: 474, title: 'Katib Studio bilingual stacked lockup', desc: `The merged kaf and K symbol above English and Arabic names at equal optical height.`, body })
}

function symbolMaster(fill, label) {
  return svg({ width: 512, height: 512, title: `Katib Studio symbol - ${label}`, desc: 'An Arabic kaf merged with a Latin K stem. The upper corner and stem share one top level, and the stem joins the bowl.', body: markPath(fill) })
}

function appIcon({ size = 1024, maskable = false, title = 'Katib Studio app icon' } = {}) {
  const symbolSize = maskable ? size * 0.58 : size * 0.64
  const x = (size - symbolSize) / 2
  const y = (size - symbolSize) / 2
  const bg = maskable ? `<rect width="${size}" height="${size}" fill="${C.ink}"/>` : roundedRect(0, 0, size, size, size * 0.21875, C.ink)
  const safe = maskable ? `<circle cx="${size / 2}" cy="${size / 2}" r="${size * 0.4}" fill="none" stroke="none"/>` : ''
  return svg({ width: size, height: size, title, desc: maskable ? 'Opaque Ink icon with the symbol inside the standardized maskable safe zone.' : 'Rounded Ink tile with the terracotta merged kaf and K symbol.', body: `${bg}${safe}${markAt(x, y, symbolSize, C.accentInk)}` })
}

function socialAvatar(size = 800) {
  const s = size * 0.64
  return svg({ width: size, height: size, title: 'Katib Studio social avatar', desc: 'Square Ink avatar with the terracotta symbol centered for circular or rounded display crops.', body: `${roundedRect(0, 0, size, size, size * 0.12, C.ink)}${markAt((size - s) / 2, (size - s) / 2, s, C.accentInk)}` })
}

function patternBars(width, height, color, opacity = 0.12) {
  const step = Math.max(72, Math.round(width / 16))
  let lines = ''
  for (let x = -height; x < width + height; x += step) lines += `<line x1="${x}" y1="${height}" x2="${x + height * 0.72}" y2="0"/>`
  return `<g stroke="${color}" stroke-width="2" opacity="${opacity}">${lines}</g>`
}

function socialTemplate({ width, height, language = 'en', title, safe }) {
  const run = language === 'ar' ? AR : EN
  const targetWidth = safe ? safe.w * 0.90 : width * 0.92
  const targetHeight = safe ? safe.h * 0.82 : height * 0.62
  const symbol = Math.min(targetHeight, targetWidth * 0.26)
  const gap = targetHeight * 0.15
  const naturalTypeH = Math.min(height * 0.18, width * 0.09)
  const typeH = Math.min(naturalTypeH, targetHeight * 0.62, (targetWidth - symbol - gap) / (run.width / run.height))
  const typeW = runWidth(run, typeH)
  const contentWidth = symbol + gap + typeW
  const contentCenterX = safe ? safe.x + safe.w / 2 : width / 2
  const left = contentCenterX - contentWidth / 2
  const centerY = safe ? safe.y + safe.h / 2 : height / 2
  const lockup = language === 'ar'
    ? `${runAt(run, left, centerY - typeH / 2, typeH, C.paper)}${markAt(left + typeW + gap, centerY - symbol / 2, symbol, C.accentInk)}`
    : `${markAt(left, centerY - symbol / 2, symbol, C.accentInk)}${runAt(run, left + symbol + gap, centerY - typeH / 2, typeH, C.paper)}`
  const safeGuide = safe ? `<rect x="${safe.x}" y="${safe.y}" width="${safe.w}" height="${safe.h}" fill="none" stroke="none"/>` : ''
  return svg({ width, height, title, desc: `${title} using the Ink background, terracotta symbol, and outlined ${language === 'ar' ? 'Arabic' : 'English'} wordmark.`, body: `${roundedRect(0, 0, width, height, 0, C.ink)}${patternBars(width, height, C.paper)}${safeGuide}${lockup}` })
}

function favicon() {
  return svg({ width: 64, height: 64, title: 'Katib Studio favicon', desc: 'Small square Ink tile with the terracotta merged kaf and K symbol.', body: `${roundedRect(0, 0, 64, 64, 12, C.ink)}${markAt(8, 8, 48, C.accentInk)}` })
}

function textFont(role, weight, text) {
  const arabic = /[\u0600-\u06ff]/.test(text)
  if (role === 'reading' && !arabic) return FONT_NEWSREADER_SEMIBOLD_EN
  if (role === 'mono' && !arabic) return FONT_MONO_REGULAR_EN
  if (weight >= 500) return arabic ? FONT_UI_SEMIBOLD_AR : FONT_UI_SEMIBOLD_EN
  return arabic ? FONT_UI_REGULAR_AR : FONT_UI_REGULAR_EN
}

function pathText(line, x, baseline, size, color, opts = {}) {
  const weight = opts.weight >= 500 ? 600 : 400
  const role = opts.role || 'ui'
  const letterSpacingEm = opts.letterSpacingEm ?? ((opts.letterSpacing || 0) / size)
  const fontPath = textFont(role, weight, line)
  const run = openRun(fontPath, line, { letterSpacingEm })
  const scale = size / run.unitsPerEm
  const width = run.width * scale
  const anchor = opts.anchor || 'start'
  const startX = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x
  const topY = baseline - run.maxY * scale
  return `<g fill="${color}" transform="translate(${startX} ${topY}) scale(${scale})">${run.body}</g>`
}

function textBlock(lines, x, y, size, color, opts = {}) {
  const leading = opts.leading || 1.38
  return lines.map((line, i) => pathText(line, x, y + i * size * leading, size, color, opts)).join('')
}

function pageFrame(page, title, dark = false) {
  const bg = dark ? C.ink : C.paper
  const fg = dark ? C.inkText : C.paperInk
  const quiet = dark ? C.inkQuiet : C.paperQuiet
  return { bg, fg, quiet, head: `${textBlock(['KATIB STUDIO / VISUAL IDENTITY'], 80, 72, 16, quiet, { weight: 600, letterSpacingEm: 0.06 })}${textBlock([String(page).padStart(2, '0')], 1520, 72, 16, quiet, { weight: 500, anchor: 'end', role: 'mono' })}${textBlock([title], 80, 150, 46, fg, { weight: 600, role: 'reading' })}` }
}

function pageSvg(page, title, body, dark = false) {
  const f = pageFrame(page, title, dark)
  return svg({ width: 1600, height: 1000, title: `${title} - Katib Studio visual identity`, desc: `Page ${page} of the Katib Studio visual identity standards.`, background: f.bg, body: `${f.head}${body(f)}` })
}

function pill(x, y, label, f, width = 170) {
  return `${roundedRect(x, y, width, 40, 20, f.bg === C.ink ? C.inkPanel : C.paperPanel)}${textBlock([label], x + width / 2, y + 26, 14, f.quiet, { anchor: 'middle', weight: 700, letterSpacing: 0.6 })}`
}

function guidelinePages() {
  const pages = []

  pages.push(pageSvg(1, 'Visual identity', f => {
    const enH = 76, arH = 82
    const enW = runWidth(EN, enH), arW = runWidth(AR, arH)
    return `${patternBars(1600, 1000, C.paper, 0.07)}${markAt(930, 165, 520, C.accentInk)}${runAt(EN, 100, 420, enH, C.paper)}${runAt(AR, 100, 560, arH, C.paper)}${textBlock(['Identity system / release 1.2', '30 August 2026'], 104, 760, 21, C.inkQuiet, { leading: 1.6 })}`
  }, true))

  pages.push(pageSvg(2, 'The idea', f => `${markAt(90, 230, 560, C.accentPaper)}${textBlock(['ONE DRAWING. TWO SCRIPTS.'], 760, 252, 16, C.accentPaper, { weight: 700, letterSpacing: 2.2 })}${textBlock(['The mark starts with the Arabic kaf.', 'A Latin K stem is fitted into its existing angle and bowl.', 'The stem is not placed beside the kaf or floated above it.', 'Both readings occupy the same continuous form.'], 760, 320, 28, f.fg, { leading: 1.65 })}${textBlock(['This matches the product: one writing studio built for', 'English and Arabic, with bidirectional writing treated as', 'part of the system rather than a later translation layer.'], 760, 690, 23, f.quiet, { leading: 1.55 })}${pill(760, 865, 'Arabic kaf', f, 170)}${pill(948, 865, 'Latin K', f, 150)}${pill(1116, 865, 'One form', f, 155)}`))

  pages.push(pageSvg(3, 'Construction', f => {
    const x = 115, y = 190, s = 650, scale = s / 512
    const top = y + 65.6 * scale
    const stemL = x + 220.8 * scale
    const stemR = x + 265.6 * scale
    const bowlY = y + 417.6 * scale
    return `${roundedRect(70, 180, 760, 720, 28, C.paperCard, C.linePaper, 2)}${markAt(x, y, s, C.paperInk)}<line x1="95" y1="${top}" x2="805" y2="${top}" stroke="${C.accentPaper}" stroke-width="2" stroke-dasharray="10 10"/><line x1="${stemL}" y1="210" x2="${stemL}" y2="850" stroke="${C.accentPaper}" stroke-width="2" stroke-dasharray="10 10"/><line x1="${stemR}" y1="210" x2="${stemR}" y2="850" stroke="${C.accentPaper}" stroke-width="2" stroke-dasharray="10 10"/><circle cx="${stemR}" cy="${bowlY}" r="22" fill="none" stroke="${C.accentPaper}" stroke-width="4"/>${textBlock(['MARK GEOMETRY'], 930, 235, 16, C.accentPaper, { weight: 700, letterSpacing: 2 })}${textBlock(['Top alignment'], 930, 310, 25, f.fg, { weight: 700 })}${textBlock(['The kaf upper corner and K stem', 'share the same top level.'], 930, 352, 20, f.quiet, { leading: 1.5 })}${textBlock(['Stroke match'], 930, 485, 25, f.fg, { weight: 700 })}${textBlock(['The K stem matches the optical weight', 'of the kaf upper arm. Use the stem', 'width as the construction unit x.'], 930, 527, 20, f.quiet, { leading: 1.5 })}${textBlock(['Joined bowl'], 930, 700, 25, f.fg, { weight: 700 })}${textBlock(['The stem enters the bowl with overlap.', 'There is no floating gap or edge contact.'], 930, 742, 20, f.quiet, { leading: 1.5 })}`
  }))

  pages.push(pageSvg(4, 'Symbol colorways', f => `${roundedRect(80, 210, 690, 300, 28, C.paperCard)}${markAt(315, 228, 220, C.paperInk)}${textBlock(['Ink on Paper'], 425, 482, 18, C.paperQuiet, { anchor: 'middle', weight: 700 })}${roundedRect(830, 210, 690, 300, 28, C.ink)}${markAt(1065, 228, 220, C.paper)}${textBlock(['Paper on Ink'], 1175, 482, 18, C.inkQuiet, { anchor: 'middle', weight: 700 })}${roundedRect(80, 565, 690, 300, 28, C.paperCard)}${markAt(315, 583, 220, C.accentPaper)}${textBlock(['Terracotta on Paper'], 425, 837, 18, C.paperQuiet, { anchor: 'middle', weight: 700 })}${roundedRect(830, 565, 690, 300, 28, C.ink)}${markAt(1065, 583, 220, C.accentInk)}${textBlock(['Terracotta on Ink'], 1175, 837, 18, C.inkQuiet, { anchor: 'middle', weight: 700 })}`))

  pages.push(pageSvg(5, 'Wordmarks and lockups', f => {
    const enH = 66, arH = 70
    const bilingualH = 42
    const bilingualW = Math.max(runWidth(EN, bilingualH), runWidth(AR, bilingualH))
    return `${textBlock(['ENGLISH WORDMARK'], 90, 235, 14, C.accentPaper, { weight: 700, letterSpacing: 2 })}${runAt(EN, 90, 275, enH, f.fg)}${textBlock(['ARABIC WORDMARK'], 90, 440, 14, C.accentPaper, { weight: 700, letterSpacing: 2 })}${runAt(AR, 90, 480, arH, f.fg)}${textBlock(['HORIZONTAL'], 90, 645, 14, C.accentPaper, { weight: 700, letterSpacing: 2 })}${markAt(90, 685, 140, f.fg)}${runAt(EN, 265, 725, 50, f.fg)}${textBlock(['BILINGUAL'], 870, 235, 14, C.accentPaper, { weight: 700, letterSpacing: 2 })}${markAt(890, 300, 150, f.fg)}${runAt(EN, 1080, 320, bilingualH, f.fg)}<line x1="1080" y1="377" x2="${1080 + bilingualW}" y2="377" stroke="${C.linePaper}" stroke-width="2"/>${runAt(AR, 1080 + bilingualW - runWidth(AR, bilingualH), 400, bilingualH, f.fg)}${textBlock(['English and Arabic are equal in type height.', 'Use the script that matches the context. Use the', 'bilingual lockup when both audiences are present.'], 870, 640, 22, f.quiet, { leading: 1.55 })}`
  }))

  pages.push(pageSvg(6, 'Clear space and minimum size', f => `${roundedRect(80, 210, 850, 630, 28, C.paperCard)}<rect x="215" y="315" width="580" height="420" fill="none" stroke="${C.accentPaper}" stroke-width="2" stroke-dasharray="10 10"/>${markAt(255, 275, 500, f.fg)}<line x1="215" y1="275" x2="255" y2="275" stroke="${C.accentPaper}" stroke-width="4"/><line x1="215" y1="265" x2="215" y2="285" stroke="${C.accentPaper}" stroke-width="4"/><line x1="255" y1="265" x2="255" y2="285" stroke="${C.accentPaper}" stroke-width="4"/>${textBlock(['x'], 235, 255, 18, C.accentPaper, { anchor: 'middle', weight: 700 })}${textBlock(['Clear space: at least 1x on every side.', 'x equals the K stem width.'], 215, 805, 18, f.quiet, { leading: 1.5 })}${textBlock(['DIGITAL MINIMUMS'], 1030, 240, 14, C.accentPaper, { weight: 700, letterSpacing: 2 })}${markAt(1030, 290, 96, f.fg)}${textBlock(['Symbol', '16 px minimum'], 1160, 330, 20, f.fg, { leading: 1.45, weight: 700 })}${markAt(1030, 465, 105, f.fg)}${runAt(EN, 1160, 505, 32, f.fg)}${textBlock(['Horizontal lockup', '140 px minimum width'], 1030, 660, 20, f.fg, { leading: 1.45, weight: 700 })}${textBlock(['Print guidance: symbol 5 mm; horizontal lockup 35 mm.', 'Test embroidery, foil, vinyl, and low-resolution output', 'at production scale before approval.'], 1030, 770, 18, f.quiet, { leading: 1.5 })}`))

  pages.push(pageSvg(7, 'Color', f => `${roundedRect(80, 220, 330, 300, 28, C.ink)}${textBlock(['INK'], 110, 440, 18, C.inkText, { weight: 700 })}${textBlock(['#101114'], 110, 480, 17, C.inkQuiet, { role: 'mono' })}${roundedRect(450, 220, 330, 300, 28, C.paper)}${textBlock(['PAPER'], 480, 440, 18, C.paperInk, { weight: 700 })}${textBlock(['#F6F3EC'], 480, 480, 17, C.paperQuiet, { role: 'mono' })}${roundedRect(820, 220, 330, 300, 28, C.accentInk)}${textBlock(['TERRACOTTA / INK'], 850, 440, 18, C.ink, { weight: 700 })}${textBlock(['#E08A72'], 850, 480, 17, C.ink, { role: 'mono' })}${roundedRect(1190, 220, 330, 300, 28, C.accentPaper)}${textBlock(['TERRACOTTA / PAPER'], 1220, 440, 18, C.paper, { weight: 700 })}${textBlock(['#A23B24'], 1220, 480, 17, C.paper, { role: 'mono' })}${textBlock(['Use Ink or Paper as the field. Terracotta adapts by theme so it', 'keeps the same role without losing contrast. Keep the identity', 'palette limited to these four values; interface status colors do', 'not become brand colors.'], 80, 620, 25, f.fg, { leading: 1.55 })}${textBlock(['PRIMARY PAIRS'], 930, 645, 14, C.accentPaper, { weight: 700, letterSpacing: 2 })}${textBlock(['Ink on Paper', 'Paper on Ink', 'Terracotta #A23B24 on Paper', 'Terracotta #E08A72 on Ink'], 930, 700, 20, f.quiet, { leading: 1.6 })}`))

  pages.push(pageSvg(8, 'Typography', f => `${textBlock(['STUDIO TYPE ROLES'], 80, 225, 14, C.accentPaper, { weight: 600, letterSpacingEm: 0.06 })}${textBlock(['The Studio uses type by function.'], 80, 300, 44, f.fg, { weight: 600, role: 'reading' })}${textBlock(['UI AND FUNCTIONAL TEXT'], 80, 405, 14, C.accentPaper, { weight: 600, letterSpacingEm: 0.06 })}${textBlock(['IBM Plex Sans Arabic'], 80, 455, 27, f.fg, { weight: 600 })}${textBlock(['Regular 400 / Medium 500 / Semibold 600'], 80, 495, 18, f.quiet)}${textBlock(['READING'], 80, 595, 14, C.accentPaper, { weight: 600, letterSpacingEm: 0.06 })}${textBlock(['Newsreader'], 80, 650, 34, f.fg, { weight: 600, role: 'reading' })}${textBlock(['Latin 400-700'], 80, 688, 18, f.quiet)}${textBlock(['Noto Naskh Arabic'], 410, 650, 27, f.fg, { weight: 600 })}${textBlock(['Arabic 400 / 700'], 410, 688, 18, f.quiet)}${textBlock(['DISPLAY'], 850, 405, 14, C.accentPaper, { weight: 600, letterSpacingEm: 0.06 })}${textBlock(['Fraunces'], 850, 455, 27, f.fg, { weight: 600 })}${textBlock(['Latin 400 / 500 / 600. Limited to document titles', 'and scene markers. Arabic uses Noto Naskh Arabic.'], 850, 495, 18, f.quiet, { leading: 1.5 })}${textBlock(['MONOSPACED'], 850, 625, 14, C.accentPaper, { weight: 600, letterSpacingEm: 0.06 })}${textBlock(['IBM Plex Mono'], 850, 675, 25, f.fg, { role: 'mono' })}${textBlock(['400 / 500. IDs, versions, and technical values only.'], 850, 715, 18, f.quiet)}${textBlock(['NAME TREATMENT'], 80, 820, 14, C.accentPaper, { weight: 600, letterSpacingEm: 0.06 })}${runAt(EN, 80, 850, 48, f.fg)}${textBlock(['Title case / Newsreader 600 / -0.022em tracking'], 700, 884, 18, f.quiet)}`))

  pages.push(pageSvg(9, 'Bilingual composition', f => {
    const h = 44, enW = runWidth(EN,h), arW = runWidth(AR,h)
    return `${roundedRect(80, 220, 690, 620, 28, C.paperCard)}${textBlock(['ENGLISH CONTEXT'], 120, 285, 14, C.accentPaper, { weight: 700, letterSpacing: 2 })}${markAt(120, 365, 140, f.fg)}${runAt(EN, 300, 405, h, f.fg)}${textBlock(['Symbol first in left-to-right layouts.', 'English wordmark follows on the right.'], 120, 620, 20, f.quiet, { leading: 1.55 })}${roundedRect(830, 220, 690, 620, 28, C.paperCard)}${textBlock(['ARABIC CONTEXT'], 1480, 285, 14, C.accentPaper, { weight: 700, letterSpacing: 2, anchor: 'end' })}${runAt(AR, 945, 405, h, f.fg)}${markAt(945 + arW + 36, 365, 140, f.fg)}${textBlock(['Symbol sits on the right in right-to-left layouts.', 'Do not reverse, mirror, or reshape the mark.'], 1480, 620, 20, f.quiet, { leading: 1.55, anchor: 'end' })}${textBlock(['Equal status means equal type height, clear script direction, and one shared color system.'], 800, 920, 22, f.fg, { anchor: 'middle', weight: 700 })}`
  }))

  pages.push(pageSvg(10, 'Graphic system', f => `${patternBars(760, 620, C.accentPaper, 0.16)}${roundedRect(80, 220, 690, 620, 28, 'none', C.linePaper, 2)}${markAt(260, 350, 330, C.accentPaper)}${textBlock(['THE JOIN'], 880, 255, 14, C.accentPaper, { weight: 700, letterSpacing: 2 })}${textBlock(['A single vertical rule may connect', 'two blocks, captions, or languages.', 'Its role comes from the K stem: it', 'joins information instead of framing it.'], 880, 315, 28, f.fg, { leading: 1.55 })}<rect x="880" y="610" width="18" height="230" fill="${C.accentPaper}"/>${textBlock(['8-point layout grid', 'Large quiet fields', 'One accent action per composition', 'No gradients, shadows, or decorative calligraphy'], 940, 650, 20, f.quiet, { leading: 1.65 })}`))

  pages.push(pageSvg(11, 'App icon and favicon', f => `${roundedRect(80, 220, 360, 360, 78, C.ink)}${markAt(145, 285, 230, C.accentInk)}${textBlock(['APP ICON'], 260, 625, 14, C.accentPaper, { anchor: 'middle', weight: 700, letterSpacing: 2 })}${roundedRect(520, 220, 360, 360, 0, C.ink)}<circle cx="700" cy="400" r="144" fill="none" stroke="${C.accentInk}" stroke-width="3" stroke-dasharray="10 10" opacity="0.7"/>${markAt(595, 295, 210, C.accentInk)}${textBlock(['MASKABLE SAFE ZONE'], 700, 625, 14, C.accentPaper, { anchor: 'middle', weight: 700, letterSpacing: 2 })}${roundedRect(980, 220, 64, 64, 12, C.ink)}${markAt(988, 228, 48, C.accentInk)}${roundedRect(1080, 220, 32, 32, 6, C.ink)}${markAt(1084, 224, 24, C.accentInk)}${roundedRect(1148, 220, 16, 16, 3, C.ink)}${markAt(1150, 222, 12, C.accentInk)}${textBlock(['FAVICON REDUCTION'], 980, 330, 14, C.accentPaper, { weight: 700, letterSpacing: 2 })}${textBlock(['Keep the symbol intact.', 'Use an opaque Ink field for the app icon.', 'Keep essential artwork inside the 40% radius', 'maskable safe zone. Inspect at 16 px before release.'], 980, 395, 21, f.quiet, { leading: 1.55 })}`))

  pages.push(pageSvg(12, 'Digital templates', f => `${roundedRect(80, 220, 690, 362, 22, C.ink)}${patternBars(690, 362, C.paper, 0.06)}${markAt(155, 305, 150, C.accentInk)}${runAt(EN, 345, 355, 42, C.paper)}${textBlock(['OPEN GRAPH / GITHUB'], 425, 625, 14, C.accentPaper, { anchor: 'middle', weight: 700, letterSpacing: 2 })}${roundedRect(830, 220, 690, 362, 22, C.ink)}${patternBars(690, 362, C.paper, 0.06)}${runAt(AR, 945, 355, 42, C.paper)}${markAt(1235, 305, 150, C.accentInk)}${textBlock(['ARABIC OPEN GRAPH'], 1175, 625, 14, C.accentPaper, { anchor: 'middle', weight: 700, letterSpacing: 2 })}${textBlock(['Templates carry the name and mark only. Add campaign copy only when approved.', 'Keep platform-safe content centered; export PNG at the documented platform size.'], 80, 760, 23, f.fg, { leading: 1.55 })}`))

  pages.push(pageSvg(13, 'Image and icon direction', f => `${textBlock(['USE'], 80, 235, 14, C.accentPaper, { weight: 700, letterSpacing: 2 })}${roundedRect(80, 280, 680, 470, 28, C.paperCard, C.linePaper, 2)}${textBlock(['Approved product interface', 'Cleared manuscript excerpts', 'Packaging and hand-off artifacts', 'Cleared production details', 'English and Arabic content in real use'], 130, 365, 27, f.fg, { leading: 1.65, weight: 700 })}${textBlock(['AVOID'], 840, 235, 14, C.accentPaper, { weight: 700, letterSpacing: 2 })}${roundedRect(840, 280, 680, 470, 28, C.paperCard, C.linePaper, 2)}${textBlock(['Private names, documents, paths, and project details', 'Quills, pens, pencils, and typewriters as logo shorthand', 'Decorative Arabic used without meaning', 'Unverified claims or invented results', 'Generic stock images and effects applied to the mark'], 890, 340, 22, f.fg, { leading: 1.65, weight: 700 })}${textBlock(['Product iconography'], 80, 835, 22, f.fg, { weight: 700 })}${textBlock(['Use a 24 x 24 viewBox, 1.8 px stroke, round caps and joins, and currentColor.'], 330, 835, 19, f.quiet)}`))

  pages.push(pageSvg(14, 'Deliverable system', f => `${textBlock(['SVG MASTERS'], 80, 245, 14, C.accentPaper, { weight: 700, letterSpacing: 2 })}${textBlock(['Symbol - 4 approved colorways', 'English and Arabic outlined wordmarks', 'English, Arabic, and bilingual lockups', 'App icon, maskable icon, favicon', 'Open Graph and platform templates'], 80, 300, 23, f.fg, { leading: 1.6 })}${textBlock(['PNG EXPORTS'], 600, 245, 14, C.accentPaper, { weight: 700, letterSpacing: 2 })}${textBlock(['PWA: 192, 512, maskable 512', 'Apple touch: 180', 'Avatar: 400 and 800', 'Open Graph: 1200 x 630', 'GitHub: 1280 x 640', 'LinkedIn: 4200 x 700', 'YouTube: 2560 x 1440'], 600, 300, 23, f.fg, { leading: 1.6 })}${textBlock(['DOCUMENTATION'], 1130, 245, 14, C.accentPaper, { weight: 700, letterSpacing: 2 })}${textBlock(['Identity standards', 'Public source record', 'File manifest', 'Rebuild script', 'PDF identity book'], 1130, 300, 23, f.fg, { leading: 1.6 })}${textBlock(['Canonical artwork remains SVG. PNG files are platform exports, not editing masters.'], 80, 850, 24, f.fg, { weight: 700 })}`))

  pages.push(pageSvg(15, 'Public release checklist', f => `${textBlock(['BEFORE PUBLISHING'], 80, 235, 14, C.accentPaper, { weight: 700, letterSpacing: 2 })}${textBlock(['Use an approved SVG master', 'Choose the correct theme colorway', 'Keep the required clear space', 'Check the minimum size at final scale', 'Keep Arabic and English direction intact', 'Export to the exact platform dimensions', 'Inspect the final raster for cropping and softness', 'Remove private names, paths, documents, and metadata'], 80, 300, 25, f.fg, { leading: 1.6, weight: 700 })}${markAt(1180, 250, 300, C.accentPaper)}${textBlock(['PUBLIC-SAFE BY DEFAULT'], 1180, 650, 14, C.accentPaper, { weight: 700, letterSpacing: 2 })}${textBlock(['The templates contain only the', 'approved names, mark, palette,', 'and platform-safe geometry.'], 1180, 705, 21, f.quiet, { leading: 1.55 })}`))

  return pages
}

async function rasterize(svgPath, outPath, width, height) {
  ensure(path.dirname(outPath))
  let pipeline = sharp(svgPath, { density: 240 })
  if (width || height) pipeline = pipeline.resize(width || null, height || null, { fit: 'fill' })
  await pipeline.png({ compressionLevel: 9, adaptiveFiltering: true }).toFile(outPath)
}

async function main() {
  const symbolVariants = {
    'katib-symbol-ink.svg': [C.paperInk, 'Ink on Paper'],
    'katib-symbol-reverse.svg': [C.paper, 'Paper on Ink'],
    'katib-symbol-accent-paper.svg': [C.accentPaper, 'Terracotta on Paper'],
    'katib-symbol-accent-ink.svg': [C.accentInk, 'Terracotta on Ink'],
  }
  for (const [file, [fill, label]] of Object.entries(symbolVariants)) write(`masters/symbol/${file}`, symbolMaster(fill, label))

  write('masters/wordmark/katib-wordmark-en-ink.svg', wordmarkSvg(EN, C.paperInk, NAME_EN, 'Newsreader Semibold 600 with -0.022em tracking'))
  write('masters/wordmark/katib-wordmark-en-reverse.svg', wordmarkSvg(EN, C.paper, NAME_EN, 'Newsreader Semibold 600 with -0.022em tracking'))
  write('masters/wordmark/katib-wordmark-ar-ink.svg', wordmarkSvg(AR, C.paperInk, NAME_AR, 'IBM Plex Sans Arabic Semibold without added tracking'))
  write('masters/wordmark/katib-wordmark-ar-reverse.svg', wordmarkSvg(AR, C.paper, NAME_AR, 'IBM Plex Sans Arabic Semibold without added tracking'))

  for (const [suffix, fill] of [['ink', C.paperInk], ['reverse', C.paper], ['accent-paper', C.accentPaper], ['accent-ink', C.accentInk]]) {
    write(`masters/lockup/katib-lockup-en-horizontal-${suffix}.svg`, horizontalLockup('en', fill))
    write(`masters/lockup/katib-lockup-ar-horizontal-${suffix}.svg`, horizontalLockup('ar', fill))
    write(`masters/lockup/katib-lockup-bilingual-horizontal-${suffix}.svg`, bilingualHorizontal(fill))
    write(`masters/lockup/katib-lockup-bilingual-stacked-${suffix}.svg`, bilingualStacked(fill))
  }

  const templates = {
    'app-icon.svg': appIcon(),
    'app-icon-maskable.svg': appIcon({ maskable: true, title: 'Katib Studio maskable app icon' }),
    'favicon.svg': favicon(),
    'social-avatar.svg': socialAvatar(),
    'og-en.svg': socialTemplate({ width: 1200, height: 630, language: 'en', title: 'Katib Studio English Open Graph template' }),
    'og-ar.svg': socialTemplate({ width: 1200, height: 630, language: 'ar', title: 'Katib Studio Arabic Open Graph template' }),
    'github-preview.svg': socialTemplate({ width: 1280, height: 640, language: 'en', title: 'Katib Studio GitHub social preview' }),
    'linkedin-cover.svg': socialTemplate({ width: 4200, height: 700, language: 'en', title: 'Katib Studio LinkedIn cover' }),
    'youtube-banner.svg': socialTemplate({ width: 2560, height: 1440, language: 'en', title: 'Katib Studio YouTube banner', safe: { x: 508, y: 509, w: 1544, h: 423 } }),
  }
  for (const [file, content] of Object.entries(templates)) write(`templates/${file}`, content)

  const exportJobs = [
    ['templates/app-icon.svg', 'exports/png/icon-192.png', 192, 192],
    ['templates/app-icon.svg', 'exports/png/icon-512.png', 512, 512],
    ['templates/app-icon-maskable.svg', 'exports/png/icon-maskable-512.png', 512, 512],
    ['templates/app-icon-maskable.svg', 'exports/png/apple-touch-icon-180.png', 180, 180],
    ['templates/favicon.svg', 'exports/png/favicon-16.png', 16, 16],
    ['templates/favicon.svg', 'exports/png/favicon-32.png', 32, 32],
    ['templates/favicon.svg', 'exports/png/favicon-64.png', 64, 64],
    ['templates/social-avatar.svg', 'exports/png/social-avatar-400.png', 400, 400],
    ['templates/social-avatar.svg', 'exports/png/social-avatar-800.png', 800, 800],
    ['templates/social-avatar.svg', 'exports/png/github-avatar-512.png', 512, 512],
    ['templates/social-avatar.svg', 'exports/png/linkedin-logo-400.png', 400, 400],
    ['templates/social-avatar.svg', 'exports/png/youtube-profile-800.png', 800, 800],
    ['templates/og-en.svg', 'exports/png/og-en-1200x630.png', 1200, 630],
    ['templates/og-ar.svg', 'exports/png/og-ar-1200x630.png', 1200, 630],
    ['templates/github-preview.svg', 'exports/png/github-preview-1280x640.png', 1280, 640],
    ['templates/linkedin-cover.svg', 'exports/png/linkedin-cover-4200x700.png', 4200, 700],
    ['templates/youtube-banner.svg', 'exports/png/youtube-banner-2560x1440.png', 2560, 1440],
  ]
  for (const [srcRel, outRel, w, h] of exportJobs) await rasterize(path.join(ROOT, srcRel), path.join(ROOT, outRel), w, h)

  const pages = guidelinePages()
  for (const folder of ['guidelines/pages', 'guidelines/renders']) {
    for (const file of fs.readdirSync(path.join(ROOT, folder))) {
      if (/^page-\d+\.(svg|png)$/.test(file)) fs.unlinkSync(path.join(ROOT, folder, file))
    }
  }
  for (let i = 0; i < pages.length; i++) {
    const stem = `page-${String(i + 1).padStart(2, '0')}`
    const pagePath = write(`guidelines/pages/${stem}.svg`, pages[i])
    await rasterize(pagePath, path.join(ROOT, `guidelines/renders/${stem}.png`), 2400, 1500)
  }

  const manifest = {
    release: '1.2',
    date: '2026-08-30',
    names: { en: NAME_EN, ar: NAME_AR },
    colors: C,
    files: fs.readdirSync(path.join(ROOT, 'masters/symbol')).length + fs.readdirSync(path.join(ROOT, 'masters/wordmark')).length + fs.readdirSync(path.join(ROOT, 'masters/lockup')).length + fs.readdirSync(path.join(ROOT, 'templates')).length + fs.readdirSync(path.join(ROOT, 'exports/png')).length,
  }
  write('manifest.json', JSON.stringify(manifest, null, 2) + '\n')
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
