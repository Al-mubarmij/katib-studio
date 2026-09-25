// Katib Studio contrast audit, 2026-09-25.
// Reads the two token files exactly as the browser cascades them, resolves every
// token per theme, composites translucent colours over what they really sit on, and
// measures each pair with WCAG 2.2's own relative-luminance contrast formula.
// Read-only: it only reads the repository.
//
// Run: node measure.mjs  (writes pairs.json and pairs.md beside this file)

import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO = '/Users/monzirbashir/Downloads/deewan-local'
const WARRAQ = join(REPO, 'packages/ui/src/tokens/warraq.css')
const BASE = join(REPO, 'packages/ui/src/base.css')

// ── 1. The cascade ─────────────────────────────────────────────────────────────
// Themes: paper, ink (the two the app stamps on <html>), and auto-dark (what the
// token file's own `prefers-color-scheme: dark` block would give if `data-theme`
// were ever `auto` — preferences.ts never stamps it, so this one is unreachable).

function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

// Top-level blocks in source order: { media: string|null, selector, body }.
function blocks(css) {
  const out = []
  let i = 0
  const text = stripComments(css)
  while (i < text.length) {
    const open = text.indexOf('{', i)
    if (open === -1) break
    const head = text.slice(i, open).trim()
    // find matching close
    let depth = 1
    let j = open + 1
    while (depth > 0 && j < text.length) {
      if (text[j] === '{') depth++
      else if (text[j] === '}') depth--
      j++
    }
    const inner = text.slice(open + 1, j - 1)
    const headClean = head.replace(/^[\s\S]*;\s*/, '') // drop preceding @import lines
    if (headClean.startsWith('@media')) {
      for (const b of blocks(inner)) out.push({ media: headClean, selector: b.selector, body: b.body })
    } else if (!headClean.startsWith('@')) {
      out.push({ media: null, selector: headClean, body: inner })
    }
    i = j
  }
  return out
}

function themesFor(selectorPart, media) {
  const p = selectorPart.trim()
  const dark = media && /prefers-color-scheme:\s*dark/.test(media)
  if (media && !dark) return [] // reduced-motion etc.
  if (dark) return p === "[data-theme='auto']" ? ['auto-dark'] : []
  if (p === ':root' || p === '*') return ['paper', 'ink', 'auto-dark']
  if (p === ":root[data-theme='paper']" || p === "[data-theme='paper']") return ['paper']
  if (p === ":root[data-theme='ink']" || p === "[data-theme='ink']") return ['ink']
  return []
}

const THEMES = ['paper', 'ink', 'auto-dark']
const raw = Object.fromEntries(THEMES.map((t) => [t, new Map()]))
for (const file of [WARRAQ, BASE]) {
  for (const b of blocks(readFileSync(file, 'utf8'))) {
    const themes = [...new Set(b.selector.split(',').flatMap((s) => themesFor(s, b.media)))]
    if (!themes.length) continue
    for (const [, name, value] of b.body.matchAll(/(--w-[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
      for (const t of themes) raw[t].set(name, value.trim())
    }
  }
}

// ── 2. Colour maths ───────────────────────────────────────────────────────────
// A colour is { r, g, b, a } with r/g/b gamma-encoded 0–255 and a 0–1.

const NAMED = { white: '#ffffff', black: '#000000' }

function parseHex(h) {
  let s = h.slice(1)
  if (s.length === 3) s = [...s].map((c) => c + c).join('')
  if (s.length === 8) {
    const n = parseInt(s.slice(0, 6), 16)
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: parseInt(s.slice(6), 16) / 255 }
  }
  const n = parseInt(s, 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 }
}

function lin(c) {
  const x = c / 255
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
}
function unlin(x) {
  const c = x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055
  return Math.min(255, Math.max(0, c * 255))
}
function toOklab({ r, g, b }) {
  const R = lin(r), G = lin(g), B = lin(b)
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}
function fromOklab([L, A, Bb]) {
  const l = (L + 0.3963377774 * A + 0.2158037573 * Bb) ** 3
  const m = (L - 0.1055613458 * A - 0.0638541728 * Bb) ** 3
  const s = (L - 0.0894841775 * A - 1.291485548 * Bb) ** 3
  return {
    r: unlin(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    g: unlin(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    b: unlin(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
    a: 1,
  }
}

function round(c) {
  return { r: Math.round(c.r), g: Math.round(c.g), b: Math.round(c.b), a: c.a }
}
export function hex(c) {
  const h = (x) => Math.round(x).toString(16).padStart(2, '0')
  return `#${h(c.r)}${h(c.g)}${h(c.b)}`.toUpperCase()
}
// Source-over compositing, per channel on the gamma-encoded values — what browsers do.
export function over(fg, bg) {
  const a = fg.a
  return round({ r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 })
}
// WCAG 2.2 relative luminance. WCAG 2.2 states the 0.04045 threshold; the older 0.03928
// gives the same result for every 8-bit channel value (none lies between them).
export function luminance(c) {
  return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b)
}
export function ratio(a, b) {
  const la = luminance(a), lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

// ── 3. Resolving a CSS value in a theme ──────────────────────────────────────
function splitTop(s) {
  const parts = []
  let depth = 0, cur = ''
  for (const ch of s) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) { parts.push(cur.trim()); cur = '' } else cur += ch
  }
  if (cur.trim()) parts.push(cur.trim())
  return parts
}

function resolve(value, theme, seen = new Set()) {
  const v = value.trim()
  if (NAMED[v]) return parseHex(NAMED[v])
  if (v === 'transparent') return { r: 0, g: 0, b: 0, a: 0 }
  if (v.startsWith('#')) return parseHex(v)
  let m
  if ((m = v.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[/,]\s*([\d.]+%?))?\s*\)$/))) {
    let a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4])
    return { r: +m[1], g: +m[2], b: +m[3], a }
  }
  if ((m = v.match(/^var\(\s*(--w-[a-z0-9-]+)\s*(?:,\s*([\s\S]+))?\)$/))) {
    const name = m[1]
    if (seen.has(name)) throw new Error(`cycle ${name}`)
    const next = raw[theme].get(name)
    if (next === undefined) {
      if (m[2]) return resolve(m[2], theme, seen)
      throw new Error(`${theme}: undeclared ${name}`)
    }
    return resolve(next, theme, new Set([...seen, name]))
  }
  if ((m = v.match(/^color-mix\(\s*in\s+(srgb|oklab)\s*,([\s\S]+)\)$/))) {
    const space = m[1]
    const [p1, p2] = splitTop(m[2])
    const pm = (p) => {
      const mm = p.match(/^([\s\S]+?)\s+([\d.]+)%$/)
      return mm ? [mm[1], parseFloat(mm[2]) / 100] : [p, null]
    }
    let [c1, w1] = pm(p1)
    let [c2, w2] = pm(p2)
    if (w1 === null && w2 === null) { w1 = 0.5; w2 = 0.5 }
    else if (w1 === null) w1 = 1 - w2
    else if (w2 === null) w2 = 1 - w1
    const A = resolve(c1, theme, seen), B = resolve(c2, theme, seen)
    if (B.a === 0) return { ...A, a: A.a * w1 } // mixing with transparent: A at that alpha
    if (A.a === 0) return { ...B, a: B.a * w2 }
    if (space === 'oklab') {
      const oa = toOklab(A), ob = toOklab(B)
      return round(fromOklab(oa.map((x, i) => x * w1 + ob[i] * w2)))
    }
    return round({ r: A.r * w1 + B.r * w2, g: A.g * w1 + B.g * w2, b: A.b * w1 + B.b * w2, a: 1 })
  }
  if (v.startsWith('linear-gradient')) throw new Error(`gradient: ${v}`)
  throw new Error(`${theme}: cannot resolve "${v}"`)
}

export function tok(name, theme) {
  return resolve(`var(${name})`, theme)
}

// An expression in the catalogue: a token name, a literal colour, or an object.
//   { alpha: [expr, a] }   the expression drawn at element opacity a
//   { css: 'color-mix(...)' }  a literal CSS value resolved in the theme
function col(expr, theme) {
  if (typeof expr === 'string') return expr.startsWith('--') ? tok(expr, theme) : resolve(expr, theme)
  if (expr.alpha) { const c = col(expr.alpha[0], theme); return { ...c, a: c.a * expr.alpha[1] } }
  if (expr.css) return resolve(expr.css, theme)
  throw new Error('bad expr')
}
// Opaque result of drawing `bg` over `backdrop` (backdrop defaults to the card).
function solid(expr, theme, backdrop = '--w-surface-card') {
  const c = col(expr, theme)
  if (c.a >= 0.999) return { ...c, a: 1 }
  return over(c, solid(backdrop, theme, '--w-surface-page'))
}

// ── 4. The catalogue of pairs ─────────────────────────────────────────────────
// crit: '1.4.3' (text) | '1.4.3-large' | '1.4.11' | 'exempt-…'
// Each row: id, group, what, where, fg, bg, bgBackdrop, fgOver (what a translucent fg
// sits on, default the resolved bg), crit, min, note.

const S = {
  page: '--w-surface-page', card: '--w-surface-card', sunken: '--w-surface-sunken',
  overlay: '--w-surface-overlay', panel: '--w-surface-panel', ground: '--w-surface-ground',
  tint: '--w-accent-nile-tint', tint13: { css: 'color-mix(in oklab, var(--w-accent-nile) 13%, var(--w-surface-card))' },
  blockTint: '--w-status-block-tint', warnTint: '--w-status-warn-tint',
}
const SURF_NAMES = { page: 'page', card: 'card (the manuscript)', sunken: 'sunken (wells, hover rows, chips)', overlay: 'overlay (menus, windows, tooltips)', panel: 'panel (the docks)', tint: 'accent tint (selection, pressed, primary button)', tint13: 'accent tint 13% (primary button hover)', blockTint: 'block tint (remove/danger hover)', warnTint: 'warn tint (packaging cover zone)' }

const P = []
const add = (row) => P.push(row)

// 4a. Text roles on every surface they are painted on (type.css roles are surface-blind).
const ROLE = {
  '--w-ink-primary': ['body, titles, values, menu rows, field text', 'type.css .w-value/.w-prose/.w-row-title; canvas .pc-para; controls.css .ed-input'],
  '--w-ink-secondary': ['secondary text, stamps, links, tooltips, breath and pronunciation marks, delivery marker', 'type.css .w-stamp; controls.css .ed-link; tooltip.css; marks.css .ed-breath-marker/.ed-pronunciation-marker/.ed-delivery-marker'],
  '--w-ink-faint': ['captions, notes, labels, placeholders, greyed menu rows, empty states', 'type.css .w-note/.w-label/.w-meta/.w-card-title/.w-empty; controls.css ::placeholder; canvas.css .pc-para[data-placeholder]'],
}
for (const [fg, [what, where]] of Object.entries(ROLE)) {
  for (const s of ['page', 'card', 'sunken', 'overlay', 'panel', 'tint', 'tint13', 'blockTint', 'warnTint']) {
    add({ group: 'Text on surfaces', what: `${fg.replace('--w-', '')} on ${SURF_NAMES[s]}`, uses: what, where, fg, bg: S[s], crit: '1.4.3', min: 4.5 })
  }
}
// The accent as text.
for (const s of ['page', 'card', 'sunken', 'overlay', 'panel', 'tint']) {
  add({ group: 'Accent as text', what: `accent text on ${SURF_NAMES[s]}`, uses: 'accent stamps (.w-stamp--accent, .tag), pressed chips and toggles, menu checks, section markers, "+ thread" hover, version pick hover', where: 'type.css:177; editor.css:1418,1599,1744; menubar.css:151; library.css:390', fg: '--w-accent-nile', bg: S[s], crit: '1.4.3', min: 4.5 })
}
add({ group: 'Accent as text', what: 'accent hover text on card', uses: 'section marker link hover (.pc-marker:hover)', where: 'canvas.css:139', fg: '--w-accent-nile-hover', bg: S.card, crit: '1.4.3', min: 4.5 })
add({ group: 'Accent as text', what: 'ink-on-accent on the solid accent', uses: 'recovery banner button, crash Reload', where: 'editor.css:306; styles.css:266', fg: '--w-ink-on-accent', bg: '--w-accent-nile', crit: '1.4.3', min: 4.5 })
add({ group: 'Accent as text', what: 'ink-on-accent on the accent hover', uses: 'the same two buttons, hovered', where: 'editor.css:315; styles.css:274', fg: '--w-ink-on-accent', bg: '--w-accent-nile-hover', crit: '1.4.3', min: 4.5 })

// 4b. Status colours as text, and their tints.
for (const [st, uses, where] of [
  ['--w-status-block', 'error notes in windows, over-limit counts, remove/danger hover', 'studioWindow.css:579; packaging.css:114; editor.css:1340; library.css:456'],
  ['--w-status-warn', 'packaging "Not yet" / "Found" words', 'packaging.css:268'],
  ['--w-status-pass', 'packaging "Met" word', 'packaging.css:271'],
]) {
  for (const s of ['page', 'card', 'overlay', 'panel']) add({ group: 'Status colours', what: `${st.replace('--w-', '')} text on ${SURF_NAMES[s]}`, uses, where, fg: st, bg: S[s], crit: '1.4.3', min: 4.5 })
}
add({ group: 'Status colours', what: 'status-block text/icon on block tint', uses: 'section remove button hover, library danger icon hover', where: 'editor.css:1340-1341; library.css:456-457', fg: '--w-status-block', bg: S.blockTint, crit: '1.4.3', min: 4.5 })
add({ group: 'Status colours', what: 'block tint against card', uses: 'the danger hover ground (hover: supplemental, not required)', where: 'editor.css:1341', fg: S.blockTint, bg: S.card, crit: 'exempt-hover', min: 3 })
add({ group: 'Status colours', what: 'warn dashed border against card', uses: 'packaging cover safe-zone edge', where: 'packaging.css:465', fg: '--w-status-warn', bg: S.card, crit: '1.4.11', min: 3 })
add({ group: 'Status colours', what: 'warn tint against card', uses: 'packaging cover safe-zone fill (the dashed edge is the indicator)', where: 'packaging.css:466', fg: S.warnTint, bg: S.card, crit: 'info', min: 3 })

// 4c. Toasts and dark badges.
add({ group: 'Toasts and badges', what: 'toast text (ink-on-accent on ink-primary)', uses: 'every toast', where: 'noticeToast.css:25-26', fg: '--w-ink-on-accent', bg: '--w-ink-primary', crit: '1.4.3', min: 4.5 })
add({ group: 'Toasts and badges', what: 'toast overflow line at 75% opacity', uses: '"and N more" line (12px)', where: 'noticeToast.css:111', fg: { alpha: ['--w-ink-on-accent', 0.75] }, bg: '--w-ink-primary', crit: '1.4.3', min: 4.5 })
add({ group: 'Toasts and badges', what: 'toast dismiss ✕ at 70% opacity', uses: 'the close glyph (an icon)', where: 'noticeToast.css:92', fg: { alpha: ['--w-ink-on-accent', 0.7] }, bg: '--w-ink-primary', crit: '1.4.11', min: 3 })
add({ group: 'Toasts and badges', what: 'toast focus ring (ink-on-accent) on the toast', uses: 'Undo and ✕ focus', where: 'noticeToast.css:74,103', fg: '--w-ink-on-accent', bg: '--w-ink-primary', crit: '1.4.11', min: 3 })
add({ group: 'Toasts and badges', what: 'error toast ring (status-block) on the toast', uses: 'error toast edge (the words and the staying carry the meaning)', where: 'noticeToast.css:59', fg: '--w-status-block', bg: '--w-ink-primary', crit: 'info', min: 3 })
add({ group: 'Toasts and badges', what: 'toast body against the page', uses: 'the toast as an object on the page', where: 'noticeToast.css:25', fg: '--w-ink-primary', bg: S.page, crit: 'info', min: 3 })
add({ group: 'Toasts and badges', what: 'badge text (ink-on-status on ink-primary)', uses: 'duration badges on thumbnails and Shorts frames, safe-zone labels', where: 'packaging.css:437,479; deliverables.css:478', fg: '--w-ink-on-status', bg: '--w-ink-primary', crit: '1.4.3', min: 4.5 })

// 4d. Chart colours used as text on the page.
for (const [c, uses, where] of [
  ['--w-chart-2', 'promise badge (.pc-promise)', 'canvas.css:175'],
  ['--w-chart-3', 'held-beat badge (.pc-held-beat)', 'canvas.css:226'],
  ['--w-chart-6', 'pronunciation guide on hover/focus', 'marks.css:507'],
]) add({ group: 'Marks as text', what: `${c.replace('--w-', '')} text on card`, uses, where, fg: c, bg: S.card, crit: '1.4.3', min: 4.5 })

// 4e. The writer's own text colours on the manuscript.
for (const [id, t] of [['red', '--w-mark-red'], ['yellow', '--w-mark-yellow-ink'], ['green', '--w-mark-green'], ['teal', '--w-mark-teal'], ['blue', '--w-mark-blue'], ['purple', '--w-mark-purple']]) {
  add({ group: 'Text colour (writer)', what: `Text colour ${id} on card`, uses: `.w-mark-color-${id}`, where: 'marks.css:424-441', fg: t, bg: S.card, crit: '1.4.3', min: 4.5 })
}

// 4f. Highlight: the six washes. Text on the wash, and the wash against the manuscript.
const WASH = [['red', '--w-mark-red-wash'], ['yellow', '--w-mark-yellow-wash'], ['green', '--w-mark-green-wash'], ['teal', '--w-mark-teal-wash'], ['blue', '--w-mark-blue-wash'], ['purple', '--w-mark-purple-wash']]
for (const [id, w] of WASH) {
  add({ group: 'Highlight', what: `body text on ${id} highlight`, uses: `.w-mark-highlight-${id} (color: inherit), also collaborator selections and version-history additions`, where: 'marks.css:395-423; sharing.css:204-216; versionHistory.css:264-276', fg: '--w-ink-primary', bg: w, crit: '1.4.3', min: 4.5 })
  add({ group: 'Highlight', what: `${id} highlight against the manuscript`, uses: `.w-mark-highlight-${id}`, where: 'warraq.css:156-161 (paper), 294-299 (ink)', fg: w, bg: S.card, crit: '1.4.11', min: 3 })
}
// A coloured word inside a highlight of the same id (both marks on one run).
for (const [id, t] of [['red', '--w-mark-red'], ['yellow', '--w-mark-yellow-ink'], ['green', '--w-mark-green'], ['teal', '--w-mark-teal'], ['blue', '--w-mark-blue'], ['purple', '--w-mark-purple']]) {
  add({ group: 'Highlight', what: `Text colour ${id} inside a ${id} highlight`, uses: 'both marks on one run (a combination the writer makes)', where: 'marks.css', fg: t, bg: `--w-mark-${id}-wash`, crit: '1.4.3', min: 4.5, writer: true })
}

// 4g. Comment anchor.
add({ group: 'Comment anchor', what: 'open comment tint against the manuscript', uses: '.pc-comment (chart-4 at 16%)', where: 'marks.css:52-55', fg: { css: 'color-mix(in srgb, var(--w-chart-4) 16%, transparent)' }, bg: S.card, crit: '1.4.11', min: 3 })
add({ group: 'Comment anchor', what: 'body text on an open comment', uses: '.pc-comment', where: 'marks.css:52-55', fg: '--w-ink-primary', bg: { css: 'color-mix(in srgb, var(--w-chart-4) 16%, transparent)' }, crit: '1.4.3', min: 4.5 })
add({ group: 'Comment anchor', what: 'resolved comment tint against the manuscript', uses: '.pc-comment--resolved (chart-4 at 7%)', where: 'marks.css:59-61', fg: { css: 'color-mix(in srgb, var(--w-chart-4) 7%, transparent)' }, bg: S.card, crit: 'info', min: 3 })

// 4h. Selection.
add({ group: 'Selection', what: 'selection against the manuscript', uses: '::selection (accent tint)', where: 'base.css:423-425', fg: S.tint, bg: S.card, crit: '1.4.11', min: 3 })
add({ group: 'Selection', what: 'body text on the selection', uses: '::selection', where: 'base.css:423-425', fg: '--w-ink-primary', bg: S.tint, crit: '1.4.3', min: 4.5 })
add({ group: 'Selection', what: 'teleprompter dark: selection against its stage', uses: '.tp-scroll::selection', where: 'teleprompter.css:292; base.css:127', fg: '--w-tp-dark-selection-bg', bg: '--w-tp-dark-surface', crit: '1.4.11', min: 3 })
add({ group: 'Selection', what: 'teleprompter light: selection against its stage', uses: '.tp-scroll::selection', where: 'teleprompter.css:295; base.css:128', fg: '--w-tp-light-selection-bg', bg: '--w-tp-light-surface', crit: '1.4.11', min: 3 })
add({ group: 'Selection', what: 'teleprompter dark: text on selection', uses: '.tp-scroll::selection', where: 'teleprompter.css:292', fg: '--w-tp-dark-ink', bg: '--w-tp-dark-selection-bg', crit: '1.4.3', min: 4.5 })
add({ group: 'Selection', what: 'teleprompter light: text on selection', uses: '.tp-scroll::selection', where: 'teleprompter.css:295', fg: '--w-tp-light-ink', bg: '--w-tp-light-selection-bg', crit: '1.4.3', min: 4.5 })
add({ group: 'Selection', what: 'selected block outline (image, divider) on card', uses: '.ProseMirror-selectednode', where: 'canvas.css:36', fg: '--w-focus-ring', bg: S.card, crit: '1.4.11', min: 3 })

// 4i. Find.
add({ group: 'Find', what: 'every match: fill against the manuscript', uses: '.pc-find-hit (sunken)', where: 'marks.css:140-144', fg: S.sunken, bg: S.card, crit: '1.4.11', min: 3 })
add({ group: 'Find', what: 'every match: 1px ring against the manuscript', uses: '.pc-find-hit (hairline ring)', where: 'marks.css:143', fg: '--w-line-hairline', bg: S.card, crit: '1.4.11', min: 3 })
add({ group: 'Find', what: 'body text on a match', uses: '.pc-find-hit', where: 'marks.css:142', fg: '--w-ink-primary', bg: S.sunken, crit: '1.4.3', min: 4.5 })
add({ group: 'Find', what: 'current match: fill against the manuscript', uses: '.pc-find-current (accent tint; the accent ring below is what carries it)', where: 'marks.css:145-148', fg: S.tint, bg: S.card, crit: 'info', min: 3 })
add({ group: 'Find', what: 'current match: accent ring against the manuscript', uses: '.pc-find-current ring (inset 1px)', where: 'marks.css:147', fg: '--w-accent-nile', bg: S.card, crit: '1.4.11', min: 3 })
add({ group: 'Find', what: 'current match: accent ring against every-match fill', uses: 'the current match told from the other matches', where: 'marks.css:142,147', fg: '--w-accent-nile', bg: S.sunken, crit: '1.4.11', min: 3 })
add({ group: 'Find', what: 'body text on the current match', uses: '.pc-find-current', where: 'marks.css:146', fg: '--w-ink-primary', bg: S.tint, crit: '1.4.3', min: 4.5 })
add({ group: 'Find', what: 'held range (tint) against the manuscript', uses: '.pc-held-range', where: 'canvas.css:742', fg: S.tint, bg: S.card, crit: '1.4.11', min: 3 })

// 4j. Marks drawn over words (underlines) and beside them.
for (const [c, what, where] of [
  ['--w-chart-2', 'source link underline (solid 1px)', 'marks.css:68-74'],
  ['--w-chart-6', 'on-screen text and quote card underline (dotted 1px)', 'marks.css:86-92'],
  ['--w-chart-3', 'shot row underline (dashed 1px)', 'marks.css:106-112'],
  ['--w-chart-4', 'keep as-is underline (dashed 1px)', 'marks.css:126-132'],
]) add({ group: 'Marks over words', what: `${what} against the manuscript`, uses: what, where, fg: c, bg: S.card, crit: '1.4.11', min: 3 })
add({ group: 'Marks over words', what: 'emphasis overline and writer underline (currentcolor = body ink)', uses: '.w-mark-emphasis, .w-mark-underline, .w-mark-strikethrough', where: 'marks.css:327-368', fg: '--w-ink-primary', bg: S.card, crit: '1.4.11', min: 3 })
add({ group: 'Marks over words', what: 'delivery marker edge (chart-2 at 40%) against the manuscript', uses: '.ed-delivery-marker border (the words inside identify it)', where: 'marks.css:462', fg: { css: 'color-mix(in srgb, var(--w-chart-2) 40%, transparent)' }, bg: S.card, crit: 'exempt-text-identifies', min: 3 })
add({ group: 'Marks over words', what: 'Shorts mark chip fill against the manuscript', uses: '.ed-chip--mark (sunken, its word identifies it)', where: 'editor.css:1544,1575', fg: S.sunken, bg: S.card, crit: 'exempt-text-identifies', min: 3 })
add({ group: 'Marks over words', what: 'Shorts mark chip, pressed: accent edge against the manuscript', uses: '.ed-chip[aria-pressed=true] border', where: 'editor.css:1599-1602', fg: '--w-accent-nile', bg: S.card, crit: '1.4.11', min: 3 })
add({ group: 'Marks over words', what: 'Shorts mark chip, pressed: fill against unpressed fill', uses: 'pressed tint vs the resting sunken chip', where: 'editor.css:1544,1600', fg: S.tint, bg: S.sunken, crit: 'info', min: 3 })
add({ group: 'Marks over words', what: 'heading rule (line-strong) on card', uses: '.pc-heading::before (ornament)', where: 'canvas.css:99', fg: '--w-line-strong', bg: S.card, crit: 'exempt-decoration', min: 3 })
add({ group: 'Marks over words', what: 'heading rule with a marker (accent) on card', uses: '.pc-heading:has(.pc-marker)::before', where: 'canvas.css:106', fg: '--w-accent-nile', bg: S.card, crit: '1.4.11', min: 3 })
add({ group: 'Marks over words', what: 'collaborator caret (mark red, 2px) against the manuscript', uses: '.people-caret colour index 0', where: 'sharing.css:150-165', fg: '--w-mark-red', bg: S.card, crit: '1.4.11', min: 3 })
add({ group: 'Marks over words', what: 'collaborator caret (mark yellow, 2px) against the manuscript', uses: '.people-caret colour index 1 (uses --w-mark-yellow, not -ink)', where: 'sharing.css:156', fg: '--w-mark-yellow', bg: S.card, crit: '1.4.11', min: 3 })
for (const [i, c] of [[2, '--w-mark-green'], [3, '--w-mark-blue'], [4, '--w-mark-purple']]) add({ group: 'Marks over words', what: `collaborator caret (${c.replace('--w-mark-', 'mark ')}, 2px) against the manuscript`, uses: `.people-caret colour index ${i}`, where: 'sharing.css:150-165', fg: c, bg: S.card, crit: '1.4.11', min: 3 })
add({ group: 'Marks over words', what: 'version compare: added text wash (accent 16%) against the manuscript', uses: '.vh-added (single author)', where: 'versionHistory.css:257', fg: { css: 'color-mix(in srgb, var(--w-accent-nile) 16%, transparent)' }, bg: S.card, crit: '1.4.11', min: 3 })
add({ group: 'Marks over words', what: 'version compare: body text on added wash', uses: '.vh-added', where: 'versionHistory.css:257', fg: '--w-ink-primary', bg: { css: 'color-mix(in srgb, var(--w-accent-nile) 16%, transparent)' }, crit: '1.4.3', min: 4.5 })
add({ group: 'Marks over words', what: 'version compare: removed text fill (sunken) against the manuscript', uses: '.vh-removed (also struck through)', where: 'versionHistory.css:261', fg: S.sunken, bg: S.card, crit: 'info', min: 3 })
add({ group: 'Marks over words', what: 'version compare: strike line (mark yellow) on removed fill', uses: '.vh-removed colour index 1', where: 'versionHistory.css:282', fg: '--w-mark-yellow', bg: S.sunken, crit: '1.4.11', min: 3 })

// 4k. Focus ring.
for (const s of ['page', 'card', 'sunken', 'overlay', 'panel', 'ground', 'tint']) {
  add({ group: 'Focus ring', what: `focus ring on ${SURF_NAMES[s] || s}`, uses: '2px outline on every control (79 rules); inset rings on rows land on hover/pressed grounds', where: 'base.css:34; controls.css:98', fg: '--w-focus-ring', bg: S[s], crit: '1.4.11', min: 3 })
}

// 4l. Borders of fields and buttons.
for (const s of ['page', 'card', 'overlay', 'panel', 'sunken']) {
  add({ group: 'Borders', what: `control border (line-control) on ${SURF_NAMES[s]}`, uses: '.ed-control, comment actions, find text buttons, version compare return, kbd chips, ghost banner button', where: 'base.css:79,252; controls.css:57', fg: '--w-line-control', bg: S[s], crit: '1.4.11', min: 3 })
}
for (const s of ['card', 'overlay', 'panel', 'page']) {
  add({ group: 'Borders', what: `field bottom line / field edge (line-hairline) on ${SURF_NAMES[s]}`, uses: 'the only edge of: material fields, comment boxes, project name, takes field, file select, command palette field', where: 'materials.css:81,216; properties.css:669; editor.css:150; takes.css:112; deliverables.css:143; styles.css:172', fg: '--w-line-hairline', bg: S[s], crit: '1.4.11', min: 3 })
}
for (const s of ['card', 'overlay', 'panel', 'page']) {
  add({ group: 'Borders', what: `line-strong on ${SURF_NAMES[s]}`, uses: 'hover edges (supplemental), "+ thread" and add-section dashed edges (their words identify them), frame slots; its state uses are measured under States', where: 'controls.css:72; editor.css:1377,1586; deliverables.css:693', fg: '--w-line-strong', bg: S[s], crit: 'info', min: 3 })
}
for (const s of ['card', 'overlay', 'panel', 'page']) {
  add({ group: 'Borders', what: `field well (sunken) on ${SURF_NAMES[s]}`, uses: 'the only sign of: well fields (.ed-input--well), library search, craft inputs', where: 'controls.css:174; library.css:95', fg: S.sunken, bg: S[s], crit: '1.4.11', min: 3 })
}
add({ group: 'Borders', what: 'page-coloured field on card', uses: '.ed-craft-input, .ed-insp-note-input (page on card)', where: 'craft.css:265; properties.css:700', fg: S.page, bg: S.card, crit: '1.4.11', min: 3 })
add({ group: 'Borders', what: 'page-coloured field on panel', uses: '.ed-insp-note-input inside the Inspector dock', where: 'properties.css:700', fg: S.page, bg: S.panel, crit: '1.4.11', min: 3 })
add({ group: 'Borders', what: 'primary button edge (accent) on card', uses: '.ed-control--primary, .library__new', where: 'controls.css:87; library.css:279', fg: '--w-accent-nile', bg: S.card, crit: '1.4.11', min: 3 })
add({ group: 'Borders', what: 'primary button edge (accent) on overlay', uses: 'Sign in / Share windows', where: 'controls.css:87', fg: '--w-accent-nile', bg: S.overlay, crit: '1.4.11', min: 3 })
add({ group: 'Borders', what: 'separators (line-hairline) on card', uses: 'dividers between rows and sections (decorative)', where: '120+ rules', fg: '--w-line-hairline', bg: S.card, crit: 'exempt-decoration', min: 3 })
add({ group: 'Borders', what: 'dock seam (line-seam) against the canvas', uses: 'panel edges (decorative)', where: 'base.css:95,259', fg: '--w-line-seam', bg: S.card, crit: 'exempt-decoration', min: 3 })

// 4m. States a person must see.
add({ group: 'States', what: 'selected tree row (sunken) against the dock', uses: '.pt-row.is-selected', where: 'projectTree.css:186', fg: S.sunken, bg: S.panel, crit: '1.4.11', min: 3 })
add({ group: 'States', what: 'current tree row bar (accent, 2px) against the dock', uses: '.pt-row.is-current (also bold)', where: 'projectTree.css:194', fg: '--w-accent-nile', bg: S.panel, crit: '1.4.11', min: 3 })
add({ group: 'States', what: 'current tree row bar (accent) on a selected row', uses: '.pt-row.is-current.is-selected', where: 'projectTree.css:186,194', fg: '--w-accent-nile', bg: S.sunken, crit: '1.4.11', min: 3 })
add({ group: 'States', what: 'location bar (line-strong, 2px) against the dock', uses: '.pt-row.is-location', where: 'projectTree.css:205', fg: '--w-line-strong', bg: S.panel, crit: '1.4.11', min: 3 })
add({ group: 'States', what: 'drop indicator (accent, 2px) against the dock', uses: '.pt-row.drop-before/-after, .ed-row.drop-*', where: 'projectTree.css:319; editor.css:1015', fg: '--w-accent-nile', bg: S.panel, crit: '1.4.11', min: 3 })
add({ group: 'States', what: 'pressed format button (sunken) against the toolbar', uses: '.pc-format-btn[aria-pressed] fill on the bar (card end)', where: 'canvas.css:444', fg: S.sunken, bg: S.card, crit: '1.4.11', min: 3 })
add({ group: 'States', what: 'pressed format button ring (line-strong) on its sunken fill', uses: '.pc-format-btn[aria-pressed] inset ring', where: 'canvas.css:445', fg: '--w-line-strong', bg: S.sunken, crit: '1.4.11', min: 3 })
add({ group: 'States', what: 'pressed toggle edge (accent) on the bar', uses: 'status bar, lanes, find toggles, chips', where: 'editor.css:1254,1601,1746,1869', fg: '--w-accent-nile', bg: S.page, crit: '1.4.11', min: 3 })
add({ group: 'States', what: 'pressed library filter (sunken) against the card filter', uses: '.library__filter[aria-pressed] (also line-strong edge, ink change)', where: 'library.css:651-653', fg: S.sunken, bg: S.card, crit: '1.4.11', min: 3 })
add({ group: 'States', what: 'checked swatch ring (line-strong) on the swatch menu', uses: '.pc-swatch[aria-checked]', where: 'canvas.css:567', fg: '--w-line-strong', bg: S.card, crit: '1.4.11', min: 3 })
add({ group: 'States', what: 'current menu/palette row (sunken) on overlay', uses: '.cmdk-row.is-active, .at-menu__row.is-active (keyboard cursor)', where: 'styles.css:215; canvas.css:689', fg: S.sunken, bg: S.overlay, crit: '1.4.11', min: 3 })
add({ group: 'States', what: 'checkbox checked fill (accent) on card', uses: 'craft checkboxes, accent-color', where: 'craft.css:233,393,512', fg: '--w-accent-nile', bg: S.card, crit: '1.4.11', min: 3 })
add({ group: 'States', what: 'resizer highlight (accent) against the ground', uses: '.ed-resizer:hover::after', where: 'editor.css:867', fg: '--w-accent-nile', bg: S.ground, crit: 'exempt-hover', min: 3 })

// 4n. Swatches and identity dots.
for (const [id, t] of [['red', '--w-mark-red'], ['yellow', '--w-mark-yellow'], ['green', '--w-mark-green'], ['teal', '--w-mark-teal'], ['blue', '--w-mark-blue'], ['purple', '--w-mark-purple']]) {
  add({ group: 'Swatches and dots', what: `Highlight menu chip ${id} on the menu`, uses: `.w-mark-highlight-${id} .pc-swatch-chip (its name is beside it)`, where: 'canvas.css:614-629', fg: t, bg: S.card, crit: 'info', min: 3 })
}
add({ group: 'Swatches and dots', what: 'version history author dot, yellow, on the dock', uses: '.vh-dot index 1 (the name is beside it)', where: 'versionHistory.css:143', fg: '--w-mark-yellow', bg: S.panel, crit: 'info', min: 3 })
add({ group: 'Swatches and dots', what: 'version history plain dot (ink-faint) on the dock', uses: '.vh-dot', where: 'versionHistory.css:137', fg: '--w-ink-faint', bg: S.panel, crit: 'info', min: 3 })

// 4o. Greyed and dimmed text.
add({ group: 'Greyed and dimmed', what: 'focus mode: dimmed paragraphs at 32%', uses: 'View ▸ Focus (writer-chosen)', where: 'canvas.css:318', fg: { alpha: ['--w-ink-primary', 0.32] }, bg: S.card, crit: '1.4.3', min: 4.5 })
add({ group: 'Greyed and dimmed', what: 'thread filter: other sections at 20%', uses: '.pc-section.is-off-lane (writer-chosen)', where: 'canvas.css:332', fg: { alpha: ['--w-ink-primary', 0.2] }, bg: S.card, crit: '1.4.3', min: 4.5 })
add({ group: 'Greyed and dimmed', what: 'teleprompter focus: other lines at 32% (dark stage)', uses: '.tp-scroll.tp-focus-on .tp-line', where: 'teleprompter.css:190', fg: { alpha: ['--w-tp-dark-ink', 0.32] }, bg: '--w-tp-dark-surface', crit: '1.4.3', min: 4.5 })
add({ group: 'Greyed and dimmed', what: 'teleprompter quiet ink (cues, guides, breath) on dark stage', uses: '.tp-cue, .tp-guide, .tp-breath', where: 'teleprompter.css:304; base.css:108', fg: '--w-tp-dark-ink-quiet', bg: '--w-tp-dark-surface', crit: '1.4.3', min: 4.5 })
add({ group: 'Greyed and dimmed', what: 'teleprompter quiet ink on light stage', uses: '.tp-cue, .tp-guide, .tp-breath', where: 'teleprompter.css:310; base.css:112', fg: '--w-tp-light-ink-quiet', bg: '--w-tp-light-surface', crit: '1.4.3', min: 4.5 })
add({ group: 'Greyed and dimmed', what: 'teleprompter ink on dark stage', uses: '.tp-scroll', where: 'teleprompter.css:273', fg: '--w-tp-dark-ink', bg: '--w-tp-dark-surface', crit: '1.4.3', min: 4.5 })
add({ group: 'Greyed and dimmed', what: 'teleprompter ink on light stage', uses: '.tp-scroll', where: 'teleprompter.css:278', fg: '--w-tp-light-ink', bg: '--w-tp-light-surface', crit: '1.4.3', min: 4.5 })
add({ group: 'Greyed and dimmed', what: 'receded preview frame label at 50%', uses: '.pv-frame--receded .pv-frame__label (label + its card plate at 50% over the stage)', where: 'preview.css:166-182', fg: { alpha: ['--w-ink-secondary', 0.5] }, bg: { alpha: ['--w-surface-card', 0.5] }, bgBackdrop: S.sunken, crit: '1.4.3', min: 4.5 })
add({ group: 'Greyed and dimmed', what: 'preview caption box text', uses: '.pv-caption__box (sunken on ink-primary 82% over the stage)', where: 'preview.css:383-384', fg: '--w-surface-sunken', bg: { css: 'color-mix(in srgb, var(--w-ink-primary) 82%, transparent)' }, bgBackdrop: S.sunken, crit: '1.4.3', min: 4.5 })
add({ group: 'Greyed and dimmed', what: 'preview camera label text', uses: '.pv-camera (sunken on ink-primary 78%)', where: 'preview.css:291-292', fg: '--w-surface-sunken', bg: { css: 'color-mix(in srgb, var(--w-ink-primary) 78%, transparent)' }, bgBackdrop: S.sunken, crit: '1.4.3', min: 4.5 })
add({ group: 'Greyed and dimmed', what: 'disabled controls (ink-faint) on card', uses: 'disabled buttons, links, menu rows', where: 'controls.css:103,130,196', fg: '--w-ink-faint', bg: S.card, crit: 'exempt-inactive', min: 4.5 })
add({ group: 'Greyed and dimmed', what: 'disabled move buttons at 35%', uses: '.ed-move:disabled', where: 'editor.css:1071', fg: { alpha: ['--w-ink-secondary', 0.35] }, bg: S.panel, crit: 'exempt-inactive', min: 3 })
add({ group: 'Greyed and dimmed', what: 'dragged row ghost at 45%', uses: '.ed-row.is-dragging (transient)', where: 'editor.css:1001', fg: { alpha: ['--w-ink-primary', 0.45] }, bg: S.panel, crit: 'info', min: 4.5 })

// ── 5. Measure ───────────────────────────────────────────────────────────────
function measure(row, theme) {
  const bgHex = solid(row.bg, theme, row.bgBackdrop || '--w-surface-card')
  const fgRaw = col(row.fg, theme)
  const fgHex = fgRaw.a >= 0.999 ? { ...fgRaw, a: 1 } : over(fgRaw, bgHex)
  return { fg: hex(fgHex), bg: hex(bgHex), ratio: ratio(fgHex, bgHex) }
}

const results = []
const verdictOf = (row, r) => {
  const required = row.crit === '1.4.3' || row.crit === '1.4.11'
  const pass = r >= row.min
  return required ? (pass ? 'pass' : 'FAIL') : row.crit.startsWith('exempt') ? (pass ? 'pass' : 'exempt') : pass ? 'pass' : 'note'
}
for (const theme of THEMES) {
  for (const row of P) {
    const m = measure(row, theme)
    results.push({ theme, ...row, fg: undefined, bg: undefined, fgHex: m.fg, bgHex: m.bg, ratio: +m.ratio.toFixed(2), verdict: verdictOf(row, m.ratio) })
  }
}

// The handed-off page, the print sheet, the email and the Word file (fixed light
// literals in packages/core, drawn on white whatever the app theme is).
const EX_WHERE = 'packages/core/src/export.ts:669-683; deliverableExports.ts:1301-1323'
const EX = []
for (const [id, w] of [['red', '#E4C2BF'], ['yellow', '#F9EFB3'], ['green', '#D5E2D9'], ['blue', '#D5DEEF'], ['teal', '#CFE0E1'], ['purple', '#DEDAEE']]) {
  EX.push({ group: 'Hand-off exports', what: `body text (#1A1A1A) on ${id} highlight`, fg: '#1A1A1A', bg: w, crit: '1.4.3', min: 4.5 })
  EX.push({ group: 'Hand-off exports', what: `${id} highlight against the white page`, fg: w, bg: '#FFFFFF', crit: '1.4.11', min: 3 })
}
for (const [id, c] of [['red', '#A6342A'], ['yellow', '#6D6100'], ['teal', '#0E5F63'], ['blue', '#2E5AA8'], ['green', '#2E6B3F'], ['purple', '#6B5CA8']]) {
  EX.push({ group: 'Hand-off exports', what: `Text colour ${id} on the white page`, fg: c, bg: '#FFFFFF', crit: '1.4.3', min: 4.5 })
}
EX.push({ group: 'Hand-off exports', what: 'clock stamps and quote footers (#555) on white', fg: '#555555', bg: '#FFFFFF', crit: '1.4.3', min: 4.5 })
EX.push({ group: 'Hand-off exports', what: 'email body text (#333) on white', fg: '#333333', bg: '#FFFFFF', crit: '1.4.3', min: 4.5 })
for (const row of EX) {
  const f = parseHex(row.fg), b = parseHex(row.bg)
  const r = ratio(f, b)
  results.push({ theme: 'export', ...row, uses: row.what, where: EX_WHERE, fgHex: hex(f), bgHex: hex(b), ratio: +r.toFixed(2), verdict: verdictOf(row, r) })
}
writeFileSync(join(HERE, 'pairs.json'), JSON.stringify(results, null, 1))

// Resolved tokens, for the record.
const TOKS = ['--w-surface-page', '--w-surface-card', '--w-surface-sunken', '--w-surface-overlay', '--w-surface-panel', '--w-surface-ground', '--w-ink-primary', '--w-ink-secondary', '--w-ink-faint', '--w-ink-on-accent', '--w-ink-on-status', '--w-accent-nile', '--w-accent-nile-hover', '--w-accent-nile-tint', '--w-focus-ring', '--w-line-hairline', '--w-line-control', '--w-line-strong', '--w-line-seam', '--w-status-block', '--w-status-warn', '--w-status-pass', '--w-status-block-tint', '--w-status-warn-tint', '--w-chart-2', '--w-chart-3', '--w-chart-4', '--w-chart-6', '--w-mark-red', '--w-mark-yellow', '--w-mark-yellow-ink', '--w-mark-green', '--w-mark-teal', '--w-mark-blue', '--w-mark-purple', ...WASH.map(([, w]) => w)]
const tokTable = TOKS.map((t) => {
  const cells = THEMES.map((th) => {
    const c = tok(t, th)
    return c.a < 0.999 ? `${hex(c)} @${Math.round(c.a * 100)}% → ${hex(over(c, tok('--w-surface-card', th)))} on card` : hex(c)
  })
  return `| \`${t}\` | ${cells.join(' | ')} |`
})
writeFileSync(join(HERE, 'tokens.md'), ['| Token | Paper | Ink | auto-dark (unreachable) |', '|---|---|---|---|', ...tokTable].join('\n') + '\n')

// Markdown table: each pair's Paper row then its Ink row, grouped; then the exports.
// auto-dark goes in its own file (it is unreachable at runtime).
const critLabel = (r) => r.crit === '1.4.3' ? `1.4.3 (${r.min}:1)` : r.crit === '1.4.11' ? '1.4.11 (3:1)' : r.crit === 'info' ? 'not required' : r.crit.replace('exempt-', 'exempt: ')
const resLabel = (r) => r.verdict === 'FAIL' ? (r.writer ? '**FAIL** (writer combo)' : '**FAIL**') : r.verdict
const lines = []
let group = ''
const head = ['| Theme | What | Foreground | Background | Ratio | Criterion | Result | Where |', '|---|---|---|---|---|---|---|---|']
const byKey = (th) => results.filter((r) => r.theme === th)
const paperRows = byKey('paper'), inkRows = byKey('ink')
paperRows.forEach((pr, i) => {
  if (pr.group !== group) { group = pr.group; lines.push('', `#### ${group}`, '', ...head) }
  for (const r of [pr, inkRows[i]]) lines.push(`| ${r.theme} | ${r.what} | ${r.fgHex} | ${r.bgHex} | ${r.ratio.toFixed(2)} | ${critLabel(r)} | ${resLabel(r)} | ${r.where} |`)
})
lines.push('', '#### Hand-off exports (light only, fixed values)', '', ...head)
for (const r of byKey('export')) lines.push(`| export | ${r.what} | ${r.fgHex} | ${r.bgHex} | ${r.ratio.toFixed(2)} | ${critLabel(r)} | ${resLabel(r)} | ${r.where} |`)
const autoLines = ['| What | Foreground | Background | Ratio | Criterion | Result |', '|---|---|---|---|---|---|']
for (const r of byKey('auto-dark').filter((r) => r.verdict === 'FAIL')) autoLines.push(`| ${r.what} | ${r.fgHex} | ${r.bgHex} | ${r.ratio.toFixed(2)} | ${critLabel(r)} | **FAIL** |`)
writeFileSync(join(HERE, 'pairs-auto-dark-fails.md'), autoLines.join('\n') + '\n')
writeFileSync(join(HERE, 'pairs.md'), lines.join('\n') + '\n')

const sum = {}
for (const r of results) {
  sum[r.theme] ??= { pairs: 0, required: 0, fail: 0, failStudio: 0, failWriterCombos: 0, fail1411: 0, fail143: 0 }
  const s = sum[r.theme]
  s.pairs++
  if (r.crit === '1.4.3' || r.crit === '1.4.11') s.required++
  if (r.verdict === 'FAIL') {
    s.fail++
    if (r.writer) s.failWriterCombos++
    else s.failStudio++
    if (r.crit === '1.4.11') s.fail1411++
    else s.fail143++
  }
}
console.log(sum)
writeFileSync(join(HERE, 'summary.json'), JSON.stringify(sum, null, 1))
for (const th of [...THEMES, 'export']) {
  console.log(`\n== ${th} failures, worst first`)
  for (const r of results.filter((r) => r.theme === th && r.verdict === 'FAIL').sort((a, b) => a.ratio / a.min - b.ratio / b.min)) {
    console.log(`${r.ratio.toFixed(2)} / ${r.min}  ${r.group} · ${r.what}  ${r.fgHex} on ${r.bgHex}`)
  }
}
