#!/usr/bin/env node
/**
 * Every internal link resolves to a page that was actually built.
 *
 * A marketing site's most embarrassing failure is a nav link to a page that does not
 * exist, and it is invisible in review because the link LOOKS right. This walks the
 * built HTML and resolves every same-origin href against dist/.
 *
 * External links are checked for SHAPE only, never fetched: hitting the network in a
 * per-commit gate makes the gate flaky and slow, and a third party being down is not
 * this repository's build failing.
 *
 * Zero dependencies on purpose.
 */
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve, join, relative } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const DIST = resolve(ROOT, 'dist')

if (!existsSync(DIST)) {
  console.error('dist/ not found. Run `pnpm --filter @katib/web build` first.')
  process.exit(1)
}

function walk(dir, ext, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) walk(full, ext, acc)
    else if (entry.endsWith(ext)) acc.push(full)
  }
  return acc
}

const pages = walk(DIST, '.html')
const problems = []
let internal = 0
let external = 0

/** Does a site-absolute path exist in the build? */
function resolves(pathname) {
  const clean = pathname.replace(/^\/+/, '')
  const candidates = [
    join(DIST, clean),
    join(DIST, clean, 'index.html'),
    join(DIST, clean.replace(/\/$/, '') + '.html'),
  ]
  return candidates.some((c) => existsSync(c))
}

for (const file of pages) {
  const rel = relative(DIST, file)
  const html = readFileSync(file, 'utf8')
  const hrefs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1])

  for (const href of hrefs) {
    if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('data:')) continue

    if (/^https?:\/\//.test(href)) {
      external += 1
      try {
        new URL(href)
      } catch {
        problems.push(`${rel}: malformed external URL ${JSON.stringify(href)}`)
      }
      continue
    }

    if (!href.startsWith('/')) {
      problems.push(`${rel}: relative link ${JSON.stringify(href)} — site-absolute paths only, so a link means the same thing from every page`)
      continue
    }

    internal += 1
    const pathname = href.split('#')[0].split('?')[0]
    if (pathname === '/') continue
    if (!resolves(pathname)) problems.push(`${rel}: link to ${pathname} — no such page in the build`)
  }
}

if (problems.length > 0) {
  console.error(`Link check FAILED — ${problems.length} problem(s):\n`)
  for (const p of problems) console.error(`  - ${p}`)
  process.exit(1)
}
console.log(`Link check: ${internal} internal links all resolve; ${external} external links well-formed (not fetched, by design).`)
