#!/usr/bin/env node
/**
 * ONE breakpoint set, held mechanically.
 *
 * The completeness pass (website-completeness-gaps-2026-08-30.md §5b) requires the
 * site to pick one breakpoint set, state it once, and not borrow the app's 600px
 * compact bound. The set is stated in src/styles/tokens.css: Tailwind's published
 * defaults, sm 640 / md 768 / lg 1024 (corpus,
 * touch-targets-gestures-and-responsive-strategy.md §5 — primary-source table).
 * The audit found the earlier build shipping 600/700/900/1100 with 11 of 13 media
 * queries citing nothing; a comment promising "one set" would rot the same way, so
 * this gate reads every width media query in src/ (CSS files AND the matchMedia
 * call in components) and fails on any width outside the set.
 *
 * Zero dependencies on purpose: a gate must never be the thing that breaks.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, relative, resolve } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const SRC = resolve(ROOT, 'src')

/** sm / md / lg — Tailwind's published defaults; see tokens.css for the statement. */
const ALLOWED = new Set([640, 768, 1024])

function walk(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) walk(full, acc)
    else if (/\.(css|astro|ts)$/.test(entry)) acc.push(full)
  }
  return acc
}

const problems = []
let queriesChecked = 0

for (const file of walk(SRC)) {
  const source = readFileSync(file, 'utf8')
  const rel = relative(ROOT, file)
  // Only real breakpoint constructs: @media rules in CSS and matchMedia() calls in
  // TS. An <img>/<Picture> `sizes` descriptor also carries a width condition, but
  // it describes DISPLAY width against the cited 1440px container token for source
  // selection — it is not a layout switch, and holding it to the layout set would
  // force a lie about how wide the image actually renders (this gate caught its
  // own false positive there once).
  const constructs = [...source.matchAll(/@media[^{]*|matchMedia\([^)]*\)/g)].map((m) => m[0]).join('\n')
  for (const match of constructs.matchAll(/\(\s*(?:min-|max-)?width\s*(?:[<>]=?|:)\s*(\d+(?:\.\d+)?)px\s*\)/g)) {
    queriesChecked += 1
    const width = Number(match[1])
    if (!ALLOWED.has(width)) {
      problems.push(
        `${rel}: width query at ${width}px is outside the site's one breakpoint set ` +
          `(${[...ALLOWED].join(' / ')} — tokens.css). A new rung needs the set itself changed, ` +
          `with its source, not a one-off number.`,
      )
    }
  }
}

if (queriesChecked === 0) {
  console.error('breakpoints-check found no width media queries at all — the scan is broken, not the CSS.')
  process.exit(1)
}

if (problems.length > 0) {
  console.error(`Breakpoint gate FAILED — ${problems.length} problem(s):\n`)
  for (const p of problems) console.error(`  - ${p}`)
  process.exit(1)
}

console.log(`Breakpoint gate: ${queriesChecked} width queries, every one on the stated set (640 / 768 / 1024).`)
