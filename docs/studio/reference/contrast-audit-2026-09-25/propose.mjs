// Published values only, measured against the studio's own surfaces.
// No colour here is chosen by the auditor: every value is either a product's own
// published value (source beside it) or one of the studio's existing tokens.
// Run: node propose.mjs  (writes proposals.md beside this file)

import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const HERE = dirname(fileURLToPath(import.meta.url))

const px = (h) => { const n = parseInt(h.slice(1, 7), 16); const a = h.length > 7 ? parseInt(h.slice(7, 9), 16) / 255 : 1; return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a } }
const lin = (c) => { const x = c / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }
const L = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b)
const over = (f, b) => ({ r: Math.round(f.r * f.a + b.r * (1 - f.a)), g: Math.round(f.g * f.a + b.g * (1 - f.a)), b: Math.round(f.b * f.a + b.b * (1 - f.a)), a: 1 })
const hex = (c) => '#' + [c.r, c.g, c.b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('').toUpperCase()
const ratio = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
const R = (fg, bg) => { const b = px(bg); let f = px(fg); if (f.a < 1) f = over(f, b); return ratio(f, b) }
const f2 = (x) => x.toFixed(2)

// ── The studio's surfaces (resolved by measure.mjs; see tokens.md) ─────────────
const INK = { card: '#1D1F25', page: '#101114', sunken: '#0C0D10', overlay: '#262933', panel: '#17181D', ink: '#ECEDF0', onAccent: '#0B1214', faint: '#9DA0A9', secondary: '#A9ABB4', accent: '#E08A72' }
const PAPER = { card: '#FDFBF6', page: '#F6F3EC', sunken: '#EBE4D5', overlay: '#FDFBF6', panel: '#F3EFE6', ink: '#1C1B1A', onAccent: '#FDFBF6', faint: '#6B665D', secondary: '#5C574E', accent: '#A23B24' }

// ── Published palettes ────────────────────────────────────────────────────────
// Apple HIG, Color › System colors (updated June 9, 2025), from the page's own data
// (developer.apple.com/tutorials/data/design/human-interface-guidelines/color.json),
// read 2026-09-25. Four variants per hue.
const APPLE = {
  red: { lightDefault: '#FF383C', darkDefault: '#FF4245', lightIC: '#E9152D', darkIC: '#FF6165' },
  orange: { lightDefault: '#FF8D28', darkDefault: '#FF9230', lightIC: '#C55300', darkIC: '#FFA056' },
  yellow: { lightDefault: '#FFCC00', darkDefault: '#FFD600', lightIC: '#A16A00', darkIC: '#FEDF43' },
  green: { lightDefault: '#34C759', darkDefault: '#30D158', lightIC: '#008932', darkIC: '#4AD968' },
  mint: { lightDefault: '#00C8B3', darkDefault: '#00DAC3', lightIC: '#008575', darkIC: '#54DFCB' },
  teal: { lightDefault: '#00C3D0', darkDefault: '#00D2E0', lightIC: '#008198', darkIC: '#3BDDEC' },
  cyan: { lightDefault: '#00C0E8', darkDefault: '#3CD3FE', lightIC: '#007EAE', darkIC: '#6DD9FF' },
  blue: { lightDefault: '#0088FF', darkDefault: '#0091FF', lightIC: '#1E6EF4', darkIC: '#5CB8FF' },
  indigo: { lightDefault: '#6155F5', darkDefault: '#6D7CFF', lightIC: '#564ADE', darkIC: '#A7AAFF' },
  purple: { lightDefault: '#CB30E0', darkDefault: '#DB34F2', lightIC: '#B02FC2', darkIC: '#EA8DFF' },
  pink: { lightDefault: '#FF2D55', darkDefault: '#FF375F', lightIC: '#E7124D', darkIC: '#FF8AC4' },
  brown: { lightDefault: '#AC7F5E', darkDefault: '#B78A66', lightIC: '#956D51', darkIC: '#DBA679' },
  gray: { lightDefault: '#8E8E93', darkDefault: '#8E8E93', lightIC: '#6C6C70', darkIC: '#AEAEB2' },
  gray2: { lightDefault: '#AEAEB2', darkDefault: '#636366', lightIC: '#8E8E93', darkIC: '#7C7C80' },
  gray3: { lightDefault: '#C7C7CC', darkDefault: '#48484A', lightIC: '#AEAEB2', darkIC: '#545456' },
}
// ECMA-376 Part 1, ST_HighlightColor — Word's own highlight palette (hex given in the
// standard's text; docx4java's ECMA-376 reference, read 2026-09-25).
const ECMA = { yellow: '#FFFF00', green: '#00FF00', cyan: '#00FFFF', magenta: '#FF00FF', blue: '#0000FF', red: '#FF0000', darkBlue: '#000080', darkCyan: '#008080', darkGreen: '#008000', darkMagenta: '#800080', darkRed: '#800000', darkYellow: '#808000', darkGray: '#808080', lightGray: '#C0C0C0' }
// Notion (third-party compiled table, matthiasfrank.de/en/notion-colors, updated 2026-07-07).
const NOTION = { darkPage: '#191919', darkText: '#D4D4D4', darkBg: { yellow: '#372E20', red: '#332523', green: '#242B26', blue: '#1F282D', purple: '#2A2430', orange: '#36291F' }, lightPage: '#FFFFFF', lightText: '#373530', lightBg: { yellow: '#FAF3DD', red: '#FAECEC', green: '#EEF3ED', blue: '#E9F3F7', purple: '#F6F3F8', orange: '#F8ECDF' } }
// VS Code (microsoft/vscode main @0af7cd09, editorColors.ts, baseColors.ts, theme-defaults/*.json).
const VSCODE = { darkBg: '#1E1E1E', darkModernBg: '#1F1F1F', darkFg: '#BBBBBB', darkModernFg: '#CCCCCC', lightBg: '#FFFFFF', selDark: '#264F78', selLight: '#ADD6FF', selHcDark: '#F3F518', selHcDarkFg: '#000000', selHcLight: '#0F4A85', selHcLightFg: '#FFFFFF', findDark: '#515C6A', findLight: '#A8AC94', findDarkModern: '#9E6A03', findAllOthers: '#EA5C0055', focusHcDark: '#F38518', focusHcLight: '#006BBD', focusDarkModern: '#0078D4', focusLightModern: '#005FB8', menuSelLight: '#005FB8', menuSelLightFg: '#FFFFFF', inputBorderDarkModern: '#3C3C3C', inputBorderLightModern: '#CECECE' }
// Obsidian: the default highlight as mirrored by the community Style Settings plugin
// (obsidian-community/obsidian-style-settings @8ecefa95, obsidian-default-theme.css).
const OBSIDIAN = { darkBg: '#202020', darkText: '#DCDDDE', highlight: '#FFFF0066', lightBg: '#FFFFFF', lightText: '#2E3338' }
// Material Design 2, Dark theme (material.io/design/color/dark-theme.html, Wayback 2019-06-01):
// surface #121212; "on" colours white and black; error #CF6679.
const M2 = { surface: '#121212', onDark: '#FFFFFF', onLight: '#000000', error: '#CF6679' }

const out = []
const P = (s = '') => out.push(s)

// ── 1. The highlight in the dark theme ────────────────────────────────────────
const HUES = [['red', 'red'], ['yellow', 'yellow'], ['green', 'green'], ['teal', 'teal'], ['blue', 'blue'], ['purple', 'purple']]
const CUR_INK = { red: '#924C46', yellow: '#686236', green: '#41684F', teal: '#36696E', blue: '#4D6086', purple: '#635D82' }

function washTable(title, theme, rows) {
  P(`#### ${title}`)
  P()
  P('| Hue | Wash | Source | Wash vs card (needs 3:1) | Text | Text on wash (needs 4.5:1) | Both? |')
  P('|---|---|---|---|---|---|---|')
  let all = true
  for (const r of rows) {
    const b = px(theme.card)
    let w = px(r.wash); if (w.a < 1) w = over(w, b)
    const a = ratio(w, b), t = ratio(px(r.text), w)
    const ok = a >= 3 && t >= 4.5
    all &&= ok
    P(`| ${r.hue} | ${r.wash}${px(r.wash).a < 1 ? ` → ${hex(w)}` : ''} | ${r.src} | ${f2(a)} | ${r.text} | ${f2(t)} | ${ok ? 'yes' : '**no**'} |`)
  }
  P()
  return all
}

P('### P1. The highlight on the Ink (dark) theme')
P()
washTable('Today (for reference)', INK, HUES.map(([h]) => ({ hue: h, wash: CUR_INK[h], src: 'warraq.css:294-299', text: INK.ink })))
const optA = HUES.map(([h]) => ({ hue: h, wash: APPLE[h].lightIC, src: `Apple ${h}, Increased contrast (light)`, text: M2.onDark }))
washTable('Option A: keep the text light, darken nothing: Apple\'s increased-contrast fills with white text', INK, optA)
washTable('Option A with the studio\'s own body ink instead of white', INK, HUES.map(([h]) => ({ hue: h, wash: APPLE[h].lightIC, src: `Apple ${h}, Increased contrast (light)`, text: INK.ink })))
const optB = HUES.map(([h]) => ({ hue: h, wash: APPLE[h].darkDefault, src: `Apple ${h}, Default (dark)`, text: M2.onLight }))
washTable('Option B: keep the highlight bright, turn the text dark: Apple\'s dark-appearance colours with black text', INK, optB)
washTable('Option B with the studio\'s own dark ink (--w-ink-on-accent, #0B1214)', INK, HUES.map(([h]) => ({ hue: h, wash: APPLE[h].darkDefault, src: `Apple ${h}, Default (dark)`, text: INK.onAccent })))
washTable('Option B2: Word\'s own highlight palette (ECMA-376) with black text', INK, [
  { hue: 'red', wash: ECMA.red, src: 'ECMA-376 red', text: M2.onLight },
  { hue: 'yellow', wash: ECMA.yellow, src: 'ECMA-376 yellow', text: M2.onLight },
  { hue: 'green', wash: ECMA.green, src: 'ECMA-376 green', text: M2.onLight },
  { hue: 'teal', wash: ECMA.cyan, src: 'ECMA-376 cyan', text: M2.onLight },
  { hue: 'blue', wash: ECMA.blue, src: 'ECMA-376 blue', text: M2.onLight },
  { hue: 'purple', wash: ECMA.magenta, src: 'ECMA-376 magenta', text: M2.onLight },
])
washTable('Precedent check: Notion\'s dark highlight backgrounds, on Notion\'s own page and text', { card: NOTION.darkPage }, [
  ...['red', 'yellow', 'green', 'blue', 'purple', 'orange'].map((h) => ({ hue: h, wash: NOTION.darkBg[h], src: 'Notion dark background', text: NOTION.darkText })),
])
washTable('Precedent check: Obsidian\'s default highlight, on Obsidian\'s own dark page and text', { card: OBSIDIAN.darkBg }, [{ hue: 'yellow', wash: OBSIDIAN.highlight, src: 'Obsidian --text-highlight-bg', text: OBSIDIAN.darkText }])
washTable('Precedent check: VS Code\'s find and selection colours, on VS Code\'s own dark editor and text', { card: VSCODE.darkBg }, [
  { hue: 'find (current)', wash: VSCODE.findDark, src: 'editor.findMatchBackground, dark', text: VSCODE.darkFg },
  { hue: 'find (others)', wash: VSCODE.findAllOthers, src: 'editor.findMatchHighlightBackground', text: VSCODE.darkFg },
  { hue: 'selection', wash: VSCODE.selDark, src: 'editor.selectionBackground, dark', text: VSCODE.darkFg },
  { hue: 'selection (HC)', wash: VSCODE.selHcDark, src: 'editor.selectionBackground, hcDark (fg #000000)', text: VSCODE.selHcDarkFg },
])
washTable('Precedent check: VS Code Dark Modern\'s current find match', { card: VSCODE.darkModernBg }, [{ hue: 'find (current)', wash: VSCODE.findDarkModern, src: 'dark_modern.json editor.findMatchBackground', text: VSCODE.darkModernFg }])

// The window a light-text wash must sit in, over the Ink card.
{
  const Lc = L(px(INK.card)), Lt = L(px(INK.ink)), Lw = L(px('#FFFFFF'))
  const lo = 3 * (Lc + 0.05) - 0.05
  const hiInk = (Lt + 0.05) / 4.5 - 0.05, hiWhite = (Lw + 0.05) / 4.5 - 0.05
  P(`**The window.** Over the Ink card (luminance ${Lc.toFixed(4)}), a wash reaches 3:1 at luminance ${lo.toFixed(4)} or more. The studio's body ink (${INK.ink}, luminance ${Lt.toFixed(4)}) keeps 4.5:1 on a wash up to luminance ${hiInk.toFixed(4)}. So a wash that keeps today's body ink must sit between ${lo.toFixed(4)} and ${hiInk.toFixed(4)}, and even at the bottom of that band the text reads only ${f2((Lt + 0.05) / (lo + 0.05))}:1. With white text the band widens to ${lo.toFixed(4)}–${hiWhite.toFixed(4)}.`)
  P()
  // Search every published colour in this file for a value inside either window.
  const pool = []
  for (const [h, v] of Object.entries(APPLE)) for (const [k, c] of Object.entries(v)) pool.push([`Apple ${h} ${k}`, c])
  for (const [k, c] of Object.entries(ECMA)) pool.push([`ECMA-376 ${k}`, c])
  for (const [k, c] of Object.entries(NOTION.darkBg)) pool.push([`Notion dark bg ${k}`, c])
  for (const [k, c] of Object.entries(VSCODE)) if (typeof c === 'string' && c.length === 7) pool.push([`VS Code ${k}`, c])
  pool.push(['M2 error (dark)', M2.error])
  const inInk = pool.filter(([, c]) => { const l = L(px(c)); return l >= lo && l <= hiInk })
  const inWhite = pool.filter(([, c]) => { const l = L(px(c)); return l >= lo && l <= hiWhite })
  P(`Published colours in the body-ink window: ${inInk.length ? inInk.map(([n, c]) => `${n} ${c} (${f2(R(c, INK.card))} / ${f2(ratio(px(INK.ink), px(c)))})`).join('; ') : 'none'}.`)
  P()
  P(`Published colours in the white-text window: ${inWhite.map(([n, c]) => `${n} ${c} (card ${f2(R(c, INK.card))}, white ${f2(ratio(px('#FFFFFF'), px(c)))})`).join('; ')}.`)
  P()
}

// ── 2. The highlight on Paper and on the hand-off page ────────────────────────
P('### P2. The highlight on Paper (and the hand-off page)')
P()
const CUR_PAPER = { red: '#E3BFB9', yellow: '#F7EDAC', green: '#BFD0BF', teal: '#BFD2D0', blue: '#C3CEE0', purple: '#D7D2E2' }
washTable('Today (for reference)', PAPER, HUES.map(([h]) => ({ hue: h, wash: CUR_PAPER[h], src: 'warraq.css:156-161 over the card', text: PAPER.ink })))
washTable('Option A on Paper: the same Apple increased-contrast fills with white text', PAPER, optA)
washTable('Option B on Paper: Apple\'s light-appearance colours with the body ink', PAPER, HUES.map(([h]) => ({ hue: h, wash: APPLE[h].lightDefault, src: `Apple ${h}, Default (light)`, text: PAPER.ink })))
washTable('Option B2 on Paper: Word\'s ECMA-376 highlight palette with the body ink', PAPER, [
  { hue: 'red', wash: ECMA.red, src: 'ECMA-376 red', text: PAPER.ink },
  { hue: 'yellow', wash: ECMA.yellow, src: 'ECMA-376 yellow', text: PAPER.ink },
  { hue: 'green', wash: ECMA.green, src: 'ECMA-376 green', text: PAPER.ink },
  { hue: 'teal', wash: ECMA.cyan, src: 'ECMA-376 cyan', text: PAPER.ink },
  { hue: 'blue', wash: ECMA.blue, src: 'ECMA-376 blue', text: M2.onDark },
  { hue: 'purple', wash: ECMA.magenta, src: 'ECMA-376 magenta', text: PAPER.ink },
])
washTable('Precedent check: Notion\'s light highlight backgrounds on white', { card: NOTION.lightPage }, ['red', 'yellow', 'green', 'blue', 'purple'].map((h) => ({ hue: h, wash: NOTION.lightBg[h], src: 'Notion light background', text: NOTION.lightText })))
washTable('The hand-off page with Option A', { card: '#FFFFFF' }, optA)

// ── 3. The underline-or-edge route (VS Code's high-contrast method) ───────────
P('### P3. The edge route: the highlight keeps its wash and gains a line in the mark\'s own ink')
P()
P('VS Code\'s high-contrast themes draw a find match as a border (`editor.findMatchBorder` = `contrastActiveBorder`) and not only as a fill. The same route here uses the studio\'s existing `--w-mark-*` text inks, which already pass as text on the card:')
P()
P('| Theme | Hue | Mark ink (existing token) | vs card | vs its own wash |')
P('|---|---|---|---|---|')
const INKS = { ink: { red: '#E06A5C', yellow: '#D9C750', green: '#66B27A', teal: '#4FB3B8', blue: '#7DA2E8', purple: '#A99BE0' }, paper: { red: '#A6342A', yellow: '#6D6100', green: '#2E6B3F', teal: '#0E5F63', blue: '#2E5AA8', purple: '#6B5CA8' } }
for (const [th, surf, cur] of [['ink', INK, CUR_INK], ['paper', PAPER, CUR_PAPER]]) for (const [h] of HUES) P(`| ${th} | ${h} | ${INKS[th][h]} | ${f2(R(INKS[th][h], surf.card))} | ${f2(R(INKS[th][h], cur[h]))} |`)
P()

// ── 4. Other failing fills: comment, selection, find, version added ──────────
function pairTable(title, rows) {
  P(`#### ${title}`)
  P()
  P('| Use | Theme | Value | Source | Against | Ratio | Needs | Text on it | Text ratio |')
  P('|---|---|---|---|---|---|---|---|---|')
  for (const r of rows) {
    const b = px(r.against)
    let v = px(r.value); if (v.a < 1) v = over(v, b)
    const a = ratio(v, b)
    const t = r.text ? ratio(px(r.text), v) : null
    P(`| ${r.use} | ${r.theme} | ${r.value}${px(r.value).a < 1 ? ` → ${hex(v)}` : ''} | ${r.src} | ${r.against} (${r.againstName}) | ${f2(a)} | ${r.needs ?? 3} | ${r.text ?? '—'} | ${t ? f2(t) : '—'} |`)
  }
  P()
}
P('### P4. Comment, selection, find and version additions')
P()
pairTable('Comment anchor (amber today)', [
  { use: 'open comment', theme: 'ink', value: APPLE.orange.lightIC, src: 'Apple orange, IC (light)', against: INK.card, againstName: 'card', text: M2.onDark },
  { use: 'open comment', theme: 'ink', value: APPLE.orange.darkDefault, src: 'Apple orange, Default (dark)', against: INK.card, againstName: 'card', text: M2.onLight },
  { use: 'open comment', theme: 'ink', value: VSCODE.findDarkModern, src: 'VS Code Dark Modern find match (amber)', against: INK.card, againstName: 'card', text: INK.ink },
  { use: 'open comment', theme: 'paper', value: APPLE.orange.lightIC, src: 'Apple orange, IC (light)', against: PAPER.card, againstName: 'card', text: M2.onDark },
  { use: 'open comment', theme: 'paper', value: APPLE.yellow.lightIC, src: 'Apple yellow, IC (light)', against: PAPER.card, againstName: 'card', text: M2.onDark },
  { use: 'open comment, edge only', theme: 'ink', value: '#E0A93E', src: 'existing --w-chart-4 (Ink) as a line', against: INK.card, againstName: 'card' },
  { use: 'open comment, edge only', theme: 'paper', value: '#8A5E00', src: 'existing --w-chart-4 (Paper) as a line', against: PAPER.card, againstName: 'card' },
])
pairTable('Text selection, held range and version additions (accent tint today)', [
  { use: 'selection', theme: 'ink', value: INK.accent, src: 'existing --w-accent-nile; Apple HIG: the accent colour customises "selection highlighting"', against: INK.card, againstName: 'card', text: INK.onAccent },
  { use: 'selection', theme: 'paper', value: PAPER.accent, src: 'existing --w-accent-nile (same precedent)', against: PAPER.card, againstName: 'card', text: PAPER.onAccent },
  { use: 'selection', theme: 'ink', value: VSCODE.selDark, src: 'VS Code editor.selectionBackground, dark', against: INK.card, againstName: 'card', text: INK.ink },
  { use: 'selection', theme: 'paper', value: VSCODE.selLight, src: 'VS Code editor.selectionBackground, light', against: PAPER.card, againstName: 'card', text: PAPER.ink },
  { use: 'selection', theme: 'ink', value: VSCODE.selHcDark, src: 'VS Code selection, hcDark (+ fg #000000)', against: INK.card, againstName: 'card', text: VSCODE.selHcDarkFg },
  { use: 'selection', theme: 'paper', value: VSCODE.selHcLight, src: 'VS Code selection, hcLight (+ fg white)', against: PAPER.card, againstName: 'card', text: VSCODE.selHcLightFg },
  { use: 'selection', theme: 'ink', value: APPLE.blue.lightIC, src: 'Apple blue, IC (light)', against: INK.card, againstName: 'card', text: M2.onDark },
  { use: 'selection', theme: 'paper', value: APPLE.blue.lightIC, src: 'Apple blue, IC (light)', against: PAPER.card, againstName: 'card', text: M2.onDark },
])
pairTable('Teleprompter selection (its own fixed stages)', [
  { use: 'dark stage', theme: 'both', value: VSCODE.selHcDark, src: 'VS Code selection, hcDark (+ fg #000000)', against: '#0B0B0C', againstName: '--w-tp-dark-surface', text: VSCODE.selHcDarkFg },
  { use: 'dark stage', theme: 'both', value: VSCODE.selDark, src: 'VS Code selection, dark', against: '#0B0B0C', againstName: '--w-tp-dark-surface', text: '#F5F5F4' },
  { use: 'light stage', theme: 'both', value: VSCODE.selHcLight, src: 'VS Code selection, hcLight (+ fg white)', against: '#F7F7F5', againstName: '--w-tp-light-surface', text: VSCODE.selHcLightFg },
  { use: 'light stage', theme: 'both', value: VSCODE.selLight, src: 'VS Code selection, light', against: '#F7F7F5', againstName: '--w-tp-light-surface', text: '#131313' },
])
pairTable('Find: every match (sunken fill and hairline ring today)', [
  { use: 'ring', theme: 'ink', value: VSCODE.focusHcDark, src: 'VS Code contrastActiveBorder, hcDark (find borders)', against: INK.card, againstName: 'card' },
  { use: 'ring', theme: 'paper', value: VSCODE.focusHcLight, src: 'VS Code contrastActiveBorder, hcLight (find borders)', against: PAPER.card, againstName: 'card' },
  { use: 'ring', theme: 'ink', value: INK.faint, src: 'existing --w-ink-faint as the ring', against: INK.card, againstName: 'card' },
  { use: 'ring', theme: 'paper', value: PAPER.faint, src: 'existing --w-ink-faint as the ring', against: PAPER.card, againstName: 'card' },
  { use: 'fill', theme: 'ink', value: VSCODE.findDarkModern, src: 'VS Code Dark Modern find match', against: INK.card, againstName: 'card', text: INK.ink },
  { use: 'fill', theme: 'ink', value: VSCODE.findAllOthers, src: 'VS Code findMatchHighlightBackground', against: INK.card, againstName: 'card', text: INK.ink },
  { use: 'fill', theme: 'paper', value: VSCODE.findAllOthers, src: 'VS Code findMatchHighlightBackground', against: PAPER.card, againstName: 'card', text: PAPER.ink },
  { use: 'fill', theme: 'paper', value: VSCODE.findLight, src: 'VS Code findMatchBackground, light', against: PAPER.card, againstName: 'card', text: PAPER.ink },
])

// ── 5. Lines: field edges, control edges, state rings ─────────────────────────
P('### P5. Field edges, control edges and state lines')
P()
P('| Candidate | Source | Theme | page | card | overlay | panel | sunken | Meets 3:1 on all? |')
P('|---|---|---|---|---|---|---|---|---|')
const LINES = [
  ['--w-line-control today', 'base.css:79 / :252', { paper: '#1C1B1A6B', ink: '#FFFFFF70' }],
  ['--w-line-strong today', 'warraq.css', { paper: '#1C1B1A47', ink: '#FFFFFF4D' }],
  ['--w-ink-faint (existing)', 'base.css:70 / :287', { paper: PAPER.faint, ink: INK.faint }],
  ['--w-ink-secondary (existing)', 'warraq.css', { paper: PAPER.secondary, ink: INK.secondary }],
  ['Apple systemGray', 'HIG, Default (light) / Default (dark)', { paper: APPLE.gray.lightDefault, ink: APPLE.gray.darkDefault }],
  ['Apple systemGray, increased contrast', 'HIG, IC (light) / IC (dark)', { paper: APPLE.gray.lightIC, ink: APPLE.gray.darkIC }],
  ['Apple systemGray2', 'HIG, Default (light) / Default (dark)', { paper: APPLE.gray2.lightDefault, ink: APPLE.gray2.darkDefault }],
  ['VS Code input.border', 'light_modern.json / dark_modern.json', { paper: VSCODE.inputBorderLightModern, ink: VSCODE.inputBorderDarkModern }],
]
for (const [name, src, v] of LINES) for (const [th, surf] of [['paper', PAPER], ['ink', INK]]) {
  const rs = ['page', 'card', 'overlay', 'panel', 'sunken'].map((s) => R(v[th], surf[s]))
  P(`| ${name} | ${src} | ${th} (${v[th]}) | ${rs.map(f2).join(' | ')} | ${rs.every((x) => x >= 3) ? 'yes' : '**no**'} |`)
}
P()
P('Hex with a fourth byte is the token\'s own alpha (0x6B = 42%, 0x47 = 28%, 0x70 = 44%, 0x4D = 30%), composited over each surface.')
P()

// ── 6. Selected rows and the menu cursor ──────────────────────────────────────
P('### P6. Selected rows and the keyboard cursor in menus')
P()
pairTable('Selected tree row, current menu/palette row, pressed filter and format buttons', [
  { use: 'selected tree row', theme: 'ink', value: INK.accent, src: 'existing accent; Apple HIG "Selected content background" / "Selected menu item" roles', against: INK.panel, againstName: 'panel', text: INK.onAccent },
  { use: 'selected tree row', theme: 'paper', value: PAPER.accent, src: 'existing accent (same roles)', against: PAPER.panel, againstName: 'panel', text: PAPER.onAccent },
  { use: 'menu cursor row', theme: 'ink', value: INK.accent, src: 'existing accent', against: INK.overlay, againstName: 'overlay', text: INK.onAccent },
  { use: 'menu cursor row', theme: 'paper', value: PAPER.accent, src: 'existing accent', against: PAPER.overlay, againstName: 'overlay', text: PAPER.onAccent },
  { use: 'menu cursor row', theme: 'ink', value: VSCODE.focusDarkModern, src: 'VS Code Dark Modern menu.selectionBackground #0078d4', against: INK.overlay, againstName: 'overlay', text: M2.onDark },
  { use: 'menu cursor row', theme: 'paper', value: VSCODE.menuSelLight, src: 'VS Code Light Modern menu.selectionBackground (+ fg #ffffff)', against: PAPER.overlay, againstName: 'overlay', text: VSCODE.menuSelLightFg },
  { use: 'pressed button edge', theme: 'ink', value: INK.accent, src: 'existing accent edge (the studio\'s own pressed idiom, editor.css:1599)', against: INK.card, againstName: 'card' },
  { use: 'pressed button edge', theme: 'paper', value: PAPER.accent, src: 'existing accent edge (same idiom)', against: PAPER.card, againstName: 'card' },
  { use: 'location bar', theme: 'ink', value: INK.faint, src: 'existing --w-ink-faint', against: INK.panel, againstName: 'panel' },
  { use: 'location bar', theme: 'paper', value: PAPER.faint, src: 'existing --w-ink-faint', against: PAPER.panel, againstName: 'panel' },
  { use: 'yellow caret, strike, dot', theme: 'paper', value: '#6D6100', src: 'existing --w-mark-yellow-ink', against: PAPER.card, againstName: 'card' },
])

// ── 7. Dimmed text ───────────────────────────────────────────────────────────
P('### P7. Dimmed text (focus mode, thread filter, teleprompter focus, receded preview label)')
P()
pairTable('Draw the dimmed text in the existing faint ink instead of at an opacity', [
  { use: 'focus mode / thread filter', theme: 'ink', value: INK.faint, src: 'existing --w-ink-faint', against: INK.card, againstName: 'card', needs: 4.5 },
  { use: 'focus mode / thread filter', theme: 'paper', value: PAPER.faint, src: 'existing --w-ink-faint', against: PAPER.card, againstName: 'card', needs: 4.5 },
  { use: 'teleprompter focus', theme: 'both', value: '#F5F5F49E', src: 'existing --w-tp-dark-ink-quiet (62%)', against: '#0B0B0C', againstName: 'dark stage', needs: 4.5 },
  { use: 'teleprompter focus', theme: 'both', value: '#13131399', src: 'existing --w-tp-light-ink-quiet (60%)', against: '#F7F7F5', againstName: 'light stage', needs: 4.5 },
  { use: 'receded preview label', theme: 'ink', value: INK.faint, src: 'existing --w-ink-faint on its card plate', against: INK.card, againstName: 'card', needs: 4.5 },
  { use: 'receded preview label', theme: 'paper', value: PAPER.faint, src: 'existing --w-ink-faint on its card plate', against: PAPER.card, againstName: 'card', needs: 4.5 },
])
P('Material 2\'s own dark-theme text opacities for comparison: 87% high emphasis, 60% medium, 38% disabled (only disabled text is exempt).')
P()
P(`Material\'s 60% white over the Ink card: ${f2(R('#FFFFFF99', INK.card))}:1; 38% white: ${f2(R('#FFFFFF61', INK.card))}:1.`)
P()

writeFileSync(join(HERE, 'proposals.md'), out.join('\n') + '\n')
console.log(out.join('\n'))
