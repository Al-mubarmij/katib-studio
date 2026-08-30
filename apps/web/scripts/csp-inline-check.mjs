#!/usr/bin/env node
/**
 * Every inline script the browser will EXECUTE is covered by the Content-Security-Policy.
 *
 * Why this gate exists, concretely. The deploy lane derived the policy's script hash
 * from the source of the first-paint theme script, which was correct — but Astro also
 * inlines small bundled component scripts straight into the HTML, and two of those (the
 * nav disclosure and the appearance toggle) were being emitted inline and allowed by
 * nothing. The policy would have shipped, every local check would have passed, and the
 * nav and the theme control would have been dead in production. `assetsInlineLimit: 0`
 * in astro.config.ts is the fix; this is what stops it coming back.
 *
 * It reads the BUILT HTML, not the source, because inlining is a build-time decision
 * that source cannot show you. That is the whole lesson: a policy checked against source
 * is checked against the wrong artifact.
 *
 * JSON-LD is deliberately not counted. `<script type="application/ld+json">` holds data,
 * not code — the HTML Standard's "prepare the script element" steps never execute it, so
 * `script-src` never applies to it.
 *
 * Zero dependencies on purpose: a gate must never be the thing that breaks.
 */
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { dirname, resolve, join, relative } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const DIST = resolve(ROOT, 'dist')
const HEADERS_MODULE = resolve(ROOT, 'deploy/headers.mjs')

if (!existsSync(DIST)) {
  console.error('dist/ not found. Run `pnpm --filter @katib/web build` first.')
  process.exit(1)
}
if (!existsSync(HEADERS_MODULE)) {
  console.error(`${relative(ROOT, HEADERS_MODULE)} not found — the policy this gate checks against is missing.`)
  process.exit(1)
}

function htmlFiles(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) htmlFiles(full, acc)
    else if (entry.endsWith('.html')) acc.push(full)
  }
  return acc
}

const declared = new Set(
  [...readFileSync(HEADERS_MODULE, 'utf8').matchAll(/sha256-[A-Za-z0-9+/=]+/g)].map((m) => m[0]),
)

const pages = htmlFiles(DIST)
if (pages.length === 0) {
  console.error('No built pages found — this gate would pass without checking anything.')
  process.exit(1)
}

const problems = []
const seen = new Map()

for (const file of pages) {
  const rel = relative(DIST, file)
  const html = readFileSync(file, 'utf8')
  /* An inline script is one with no src attribute. */
  const re = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g
  for (const match of html.matchAll(re)) {
    const attrs = match[1] ?? ''
    if (/type\s*=\s*["']application\/ld\+json["']/.test(attrs)) continue
    const body = match[2]
    const hash = `sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}`
    seen.set(hash, (seen.get(hash) ?? 0) + 1)
    if (!declared.has(hash)) {
      problems.push(
        `${rel}: an inline script the browser WILL execute is not allowed by the policy.\n` +
          `      Its hash is ${hash} (${body.length} bytes).\n` +
          `      Either add it to the CSP in deploy/headers.mjs, or — better — stop it being inlined\n` +
          `      so 'self' already covers it (astro.config.ts, vite.build.assetsInlineLimit).`,
      )
    }
  }
}

if (problems.length > 0) {
  const unique = [...new Set(problems)]
  console.error(`CSP inline-script check FAILED — ${unique.length} problem(s):\n`)
  for (const p of unique) console.error(`  - ${p}`)
  process.exit(1)
}

console.log(
  `CSP inline-script check: ${pages.length} pages, ${seen.size} distinct executed inline script(s), all covered by the policy.`,
)
for (const [hash, count] of seen) console.log(`  ${hash}  on ${count} page(s)`)
