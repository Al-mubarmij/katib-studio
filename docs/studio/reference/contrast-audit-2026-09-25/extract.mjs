// Extract every colour-bearing declaration from the studio's CSS, with selector and line.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
const ROOT = '/Users/monzirbashir/Downloads/deewan-local'
const dirs = ['packages/ui/src', 'apps/studio/src']
const files = []
function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); const s = statSync(p); if (s.isDirectory()) walk(p); else if (p.endsWith('.css')) files.push(p) } }
dirs.forEach(d => walk(join(ROOT, d)))
const PROPS = /^(color|background|background-color|background-image|border|border-[a-z-]*color|border-(block|inline)(-start|-end)?|border-(top|bottom|left|right)|outline|outline-color|box-shadow|text-decoration|text-decoration-color|fill|stroke|caret-color|accent-color|text-shadow|opacity|column-rule|-webkit-text-fill-color)$/
const out = []
for (const f of files) {
  const src = readFileSync(f, 'utf8')
  // blank out comments, keep line numbers
  const text = src.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '))
  const stack = []
  let buf = '', bufStart = 0
  let line = 1
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === '\n') line++
    if (ch === '{') { stack.push(buf.trim().replace(/\s+/g, ' ')); buf = ''; continue }
    if (ch === '}') { stack.pop(); buf = ''; continue }
    if (ch === ';') {
      const decl = buf.trim()
      const m = decl.match(/^([a-z-]+)\s*:\s*([\s\S]+)$/)
      if (m && PROPS.test(m[1]) && !/^--/.test(m[1])) {
        const v = m[2].replace(/\s+/g, ' ')
        if (m[1] === 'opacity' || /var\(--w-|#|rgb|hsl|color-mix|currentcolor|transparent|white|black|oklch|oklab/i.test(v) || m[1]==='color')
          out.push(`${relative(ROOT, f)}:${line}\t${stack.filter(Boolean).join(' >> ')}\t${m[1]}: ${v}`)
      }
      buf = ''; continue
    }
    buf += ch
  }
}
console.log(out.join('\n'))
console.error(out.length, 'declarations in', files.length, 'files')
