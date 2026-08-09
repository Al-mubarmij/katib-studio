#!/usr/bin/env node
/**
 * Logical-properties linter — invariant 16 §4.5 / WP0 acceptance 2:
 * "Shell renders mirrored in Arabic with zero physical-direction CSS (lint passes)."
 *
 * Scans .css and .tsx/.ts files (Tailwind class strings included) for physical
 * direction properties and utilities, and reports them with a logical replacement.
 *
 * Zero dependencies on purpose: this gate must never be the thing that breaks.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, extname, relative } from 'node:path'

const ROOT = process.argv[2] ?? 'src'
const EXTS = new Set(['.css', '.ts', '.tsx', '.js', '.jsx', '.html'])

/** CSS declarations that carry a physical direction. */
const CSS_PROPS = [
  ['margin-left', 'margin-inline-start'],
  ['margin-right', 'margin-inline-end'],
  ['padding-left', 'padding-inline-start'],
  ['padding-right', 'padding-inline-end'],
  ['border-left', 'border-inline-start'],
  ['border-right', 'border-inline-end'],
  ['border-left-width', 'border-inline-start-width'],
  ['border-right-width', 'border-inline-end-width'],
  ['border-left-color', 'border-inline-start-color'],
  ['border-right-color', 'border-inline-end-color'],
  ['border-top-left-radius', 'border-start-start-radius'],
  ['border-top-right-radius', 'border-start-end-radius'],
  ['border-bottom-left-radius', 'border-end-start-radius'],
  ['border-bottom-right-radius', 'border-end-end-radius'],
  ['left', 'inset-inline-start'],
  ['right', 'inset-inline-end'],
  ['top', 'inset-block-start'],
  ['bottom', 'inset-block-end'],
  ['text-align: left', 'text-align: start'],
  ['text-align: right', 'text-align: end'],
  ['float: left', 'float: inline-start'],
  ['float: right', 'float: inline-end'],
  ['clear: left', 'clear: inline-start'],
  ['clear: right', 'clear: inline-end'],
  ['width', 'inline-size'],
  ['height', 'block-size'],
  ['max-width', 'max-inline-size'],
  ['min-width', 'min-inline-size'],
  ['max-height', 'max-block-size'],
  ['min-height', 'min-block-size'],
]
// width/height are physical but direction-neutral; only inline-axis ones truly break RTL.
const DIRECTIONAL_ONLY = new Set([
  'margin-left', 'margin-right', 'padding-left', 'padding-right',
  'border-left', 'border-right', 'border-left-width', 'border-right-width',
  'border-left-color', 'border-right-color',
  'border-top-left-radius', 'border-top-right-radius',
  'border-bottom-left-radius', 'border-bottom-right-radius',
  'left', 'right',
  'text-align: left', 'text-align: right',
  'float: left', 'float: right', 'clear: left', 'clear: right',
])

/** Tailwind utilities that hardcode a physical direction. */
const TW_UTILITIES = [
  [/(?:^|[\s"'`{])(-?)(ml|mr)-(\S+)/g, (m, neg, u) => `${neg}${u === 'ml' ? 'ms' : 'me'}-*`],
  [/(?:^|[\s"'`{])(pl|pr)-(\S+)/g, (m, u) => `${u === 'pl' ? 'ps' : 'pe'}-*`],
  [/(?:^|[\s"'`{])(border-l|border-r)(-|\s|$)/g, (m, u) => `${u === 'border-l' ? 'border-s' : 'border-e'}`],
  [/(?:^|[\s"'`{])(rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br)(-|\s|$)/g, () => 'rounded-s-* / rounded-e-* / rounded-ss-* …'],
  [/(?:^|[\s"'`{])(left|right)-(\S+)/g, (m, u) => `${u === 'left' ? 'start' : 'end'}-*`],
  [/(?:^|[\s"'`{])text-(left|right)(?![\w-])/g, (m, u) => `text-${u === 'left' ? 'start' : 'end'}`],
  [/(?:^|[\s"'`{])(float-left|float-right)(?![\w-])/g, () => 'float-start / float-end'],
]

const ALLOW = /warraq-lint-allow-physical/

const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name.startsWith('.')) continue
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p, out)
    else if (EXTS.has(extname(p))) out.push(p)
  }
  return out
}

const violations = []

for (const file of walk(ROOT)) {
  const isCss = extname(file) === '.css'
  const lines = readFileSync(file, 'utf8').split('\n')
  // Track block-comment nesting so prose like "left-to-right" in a JSDoc header is
  // not mistaken for a Tailwind `left-*` utility.
  let inBlockComment = false

  lines.forEach((line, i) => {
    if (ALLOW.test(line)) return

    const opens = line.includes('/*')
    const closes = line.includes('*/')
    const wasInComment = inBlockComment
    if (opens && !closes) inBlockComment = true
    else if (closes) inBlockComment = false
    // A continuation line of a block comment, or a line-comment-only line, is prose.
    if (wasInComment || /^\s*\*/.test(line) || /^\s*\/\//.test(line)) return

    const stripped = line
      .replace(/\/\*.*?\*\//g, '')
      .replace(/\/\/.*$/, '')
      .replace(/\/\*.*$/, '')

    if (isCss) {
      for (const [prop, replacement] of CSS_PROPS) {
        if (!DIRECTIONAL_ONLY.has(prop)) continue
        const re = prop.includes(':')
          ? new RegExp(`${prop.replace(/[:\s]+/g, '\\s*:\\s*')}`, 'i')
          : new RegExp(`(^|[;{\\s])${prop}\\s*:`, 'i')
        if (re.test(stripped)) {
          violations.push({ file, line: i + 1, found: prop, use: replacement, text: line.trim() })
        }
      }
    }

    for (const [re, fix] of TW_UTILITIES) {
      re.lastIndex = 0
      let m
      while ((m = re.exec(stripped)) !== null) {
        violations.push({
          file, line: i + 1, found: m[0].trim(), use: fix(...m), text: line.trim(),
        })
      }
    }
  })
}

if (violations.length) {
  console.error(`\n✗ ${violations.length} physical-direction violation(s) — RTL will break.\n`)
  for (const v of violations) {
    console.error(`  ${relative(process.cwd(), v.file)}:${v.line}`)
    console.error(`    found: ${v.found}   →  use: ${v.use}`)
    console.error(`    ${v.text.slice(0, 110)}\n`)
  }
  console.error(`Invariant 16 §4.5: CSS logical properties only.`)
  console.error(`Escape hatch (rare, must be justified): add the comment \`warraq-lint-allow-physical\` on the line.\n`)
  process.exit(1)
}

console.log('✓ logical-css: no physical-direction properties found')
