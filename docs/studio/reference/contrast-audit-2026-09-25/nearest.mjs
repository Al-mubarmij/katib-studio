// For each hue, which published colours keep the CURRENT text colour of each theme
// and still meet both floors? If none, the nearest published value.
const px = (h) => { const n = parseInt(h.slice(1, 7), 16); return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 } }
const lin = (c) => { const x = c / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }
const L = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b)
const ratio = (a, b) => { const x = L(px(a)), y = L(px(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
const POOL = {
  red: { 'Apple red light': '#FF383C', 'Apple red dark': '#FF4245', 'Apple red IC light': '#E9152D', 'Apple red IC dark': '#FF6165', 'ECMA red': '#FF0000', 'ECMA darkRed': '#800000', 'Obsidian red light': '#E93147', 'Obsidian red dark': '#FB464C', 'Notion red text dark': '#BE524B', 'Notion red text light': '#C4554D', 'M2 error dark': '#CF6679' },
  yellow: { 'Apple yellow light': '#FFCC00', 'Apple yellow dark': '#FFD600', 'Apple yellow IC light': '#A16A00', 'Apple yellow IC dark': '#FEDF43', 'ECMA yellow': '#FFFF00', 'ECMA darkYellow': '#808000', 'Obsidian yellow light': '#E0AC00', 'Obsidian yellow dark': '#E0DE71', 'Notion yellow text dark': '#C19138', 'Notion yellow text light': '#C29343', 'Apple orange IC light': '#C55300' },
  green: { 'Apple green light': '#34C759', 'Apple green dark': '#30D158', 'Apple green IC light': '#008932', 'Apple green IC dark': '#4AD968', 'ECMA green': '#00FF00', 'ECMA darkGreen': '#008000', 'Obsidian green light': '#08B94E', 'Obsidian green dark': '#44CF6E', 'Notion green text dark': '#4F9768', 'Notion green text light': '#548164' },
  teal: { 'Apple teal light': '#00C3D0', 'Apple teal dark': '#00D2E0', 'Apple teal IC light': '#008198', 'Apple teal IC dark': '#3BDDEC', 'ECMA cyan': '#00FFFF', 'ECMA darkCyan': '#008080', 'Obsidian cyan light': '#00BFBC', 'Obsidian cyan dark': '#53DFDD', 'Apple mint IC light': '#008575' },
  blue: { 'Apple blue light': '#0088FF', 'Apple blue dark': '#0091FF', 'Apple blue IC light': '#1E6EF4', 'Apple blue IC dark': '#5CB8FF', 'ECMA blue': '#0000FF', 'ECMA darkBlue': '#000080', 'Obsidian blue light': '#086DDD', 'Obsidian blue dark': '#027AFF', 'Notion blue text dark': '#447ACB', 'Notion blue text light': '#487CA5', 'VS Code focusHcLight': '#006BBD', 'VS Code focus Dark Modern': '#0078D4' },
  purple: { 'Apple purple light': '#CB30E0', 'Apple purple dark': '#DB34F2', 'Apple purple IC light': '#B02FC2', 'Apple purple IC dark': '#EA8DFF', 'ECMA magenta': '#FF00FF', 'ECMA darkMagenta': '#800080', 'Obsidian purple light': '#7852EE', 'Obsidian purple dark': '#A882FF', 'Notion purple text dark': '#865DBB', 'Notion purple text light': '#8A67AB', 'Apple indigo light': '#6155F5' },
}
for (const [theme, card, text] of [['ink', '#1D1F25', '#ECEDF0'], ['paper', '#FDFBF6', '#1C1B1A']]) {
  console.log(`\n== ${theme}: keep today's text ${text} on card ${card}`)
  for (const [hue, set] of Object.entries(POOL)) {
    const rows = Object.entries(set).map(([n, c]) => ({ n, c, a: ratio(c, card), t: ratio(text, c) }))
    const ok = rows.filter((r) => r.a >= 3 && r.t >= 4.5)
    // nearest: maximise the smaller of the two margins
    const near = rows.map((r) => ({ ...r, m: Math.min(r.a / 3, r.t / 4.5) })).sort((x, y) => y.m - x.m)[0]
    console.log(`${hue}: ${ok.length ? 'PASS ' + ok.map((r) => `${r.n} ${r.c} (${r.a.toFixed(2)}/${r.t.toFixed(2)})`).join('; ') : 'none; nearest ' + `${near.n} ${near.c} (${near.a.toFixed(2)}/${near.t.toFixed(2)})`}`)
  }
}
