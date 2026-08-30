#!/usr/bin/env node
/**
 * The deploy-surface gate: verifies the static-asset header set and the
 * language-gate Worker's own header set cannot have drifted apart, and that the
 * hashed-asset caching rule is actually shipped.
 *
 * This does NOT need a build (`dist/`) and does NOT invoke wrangler — it reads
 * source only, which is deliberate: the whole point of deploy/headers.mjs is that
 * both surfaces derive from ONE module, so agreement can be proven by checking
 * that BOTH FILES ACTUALLY USE IT, without needing to run either one. What it
 * checks:
 *
 *   1. The checked-in public/_headers matches what deploy/headers.mjs would
 *      generate RIGHT NOW — catches "edited headers.mjs, forgot to regenerate."
 *   2. public/_headers actually contains the hashed-asset immutable-caching rule
 *      (website-completeness-gaps-2026-08-30.md §4/§17's second, easy-to-miss
 *      finding: Workers Static Assets defaults to revalidate-always, so this rule
 *      must be explicit or the site works but re-validates every asset forever).
 *   3. deploy/language-gate-worker.mjs's source actually imports and calls
 *      applySecurityHeaders from ./headers.mjs — proof BY CONSTRUCTION that the
 *      Worker's responses carry the same header set as `_headers`, since it is
 *      the exact same function either way. (A hand-copied header list that
 *      merely LOOKED the same would pass a text-diff check today and silently
 *      drift tomorrow; requiring the import is the check that can't be gamed that
 *      way.)
 *   4. deploy/language-gate-worker.mjs imports LIVE_LOCALES/DEFAULT_LOCALE from
 *      ../src/i18n/config.ts rather than naming locales itself — the mechanical
 *      form of "derive from the flag, not a hardcoded list."
 *   5. The CSP carries NO inline-script hash — the site executes no inline
 *      script (the manual theme control and its first-paint script were removed
 *      2026-08-30 when the measurement behind them turned out fabricated). The
 *      built-HTML side of that claim is scripts/csp-inline-check.mjs's job; this
 *      check only asserts the policy text has not quietly grown a hash again.
 *
 * Zero dependencies: only Node built-ins (node:fs, node:path, node:url).
 */
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')

const HEADERS_MODULE = resolve(ROOT, 'deploy/headers.mjs')
const WORKER_FILE = resolve(ROOT, 'deploy/language-gate-worker.mjs')
const HEADERS_FILE = resolve(ROOT, 'public/_headers')

const problems = []
const add = (message) => problems.push(message)

for (const [label, path] of [
  ['deploy/headers.mjs', HEADERS_MODULE],
  ['deploy/language-gate-worker.mjs', WORKER_FILE],
  ['public/_headers', HEADERS_FILE],
]) {
  if (!existsSync(path)) {
    console.error(`${label} not found at ${path} — the gate has nothing to check.`)
    process.exit(1)
  }
}

/* ---- 1 & 2. public/_headers matches the generator, and carries the immutable rule --- */
const { buildHeadersFileText, IMMUTABLE_CACHE_CONTROL } = await import(HEADERS_MODULE)

const expectedHeadersText = buildHeadersFileText()
const actualHeadersText = readFileSync(HEADERS_FILE, 'utf8')

if (actualHeadersText !== expectedHeadersText) {
  add(
    'public/_headers does not match deploy/headers.mjs\'s current output. ' +
      'Run `node scripts/generate-headers.mjs` and commit the result.',
  )
}

if (!actualHeadersText.includes('/_astro/*') || !actualHeadersText.includes(IMMUTABLE_CACHE_CONTROL)) {
  add(
    'public/_headers is missing the hashed-asset immutable-caching rule for /_astro/* ' +
      '(Cloudflare Workers Static Assets defaults to revalidate-always — this must be explicit).',
  )
}

/* ---- 3. The Worker actually USES the shared helper, not a hand-rolled copy --------- */
const workerSource = readFileSync(WORKER_FILE, 'utf8')

if (!/import\s*\{[^}]*applySecurityHeaders[^}]*\}\s*from\s*['"]\.\/headers\.mjs['"]/.test(workerSource)) {
  add(
    'deploy/language-gate-worker.mjs does not import applySecurityHeaders from ./headers.mjs — ' +
      'the Worker must apply the SAME shared header helper as public/_headers, not a hand-copied ' +
      'header list, or the two surfaces can silently drift.',
  )
}

if (!/applySecurityHeaders\(/.test(workerSource)) {
  add('deploy/language-gate-worker.mjs imports applySecurityHeaders but never calls it on a response.')
}

/* ---- 4. Live locales are IMPORTED, never hardcoded in the Worker ------------------- */
if (!/from\s*['"]\.\.\/src\/i18n\/config(\.ts)?['"]/.test(workerSource)) {
  add(
    'deploy/language-gate-worker.mjs does not import from ../src/i18n/config.ts — the live-locale ' +
      'list must be DERIVED from the ARABIC_LIVE flag there, never hardcoded, so the Arabic release ' +
      'needs zero Worker edit.',
  )
}

/* ---- 5. The policy has not quietly grown an inline-script hash again --------------- */
const { CONTENT_SECURITY_POLICY } = await import(HEADERS_MODULE)
if (/'sha(256|384|512)-/.test(CONTENT_SECURITY_POLICY) || CONTENT_SECURITY_POLICY.includes("'unsafe-inline'")) {
  add(
    "The CSP names an inline-script hash or 'unsafe-inline', but this site ships no executed " +
      'inline script (the first-paint theme script was removed 2026-08-30 with the manual ' +
      'appearance control). Either dead policy weight crept back in, or an inline script was ' +
      'added without updating this gate — scripts/csp-inline-check.mjs will say which.',
  )
}

if (problems.length > 0) {
  console.error(`Deploy headers gate FAILED — ${problems.length} problem(s):\n`)
  for (const p of problems) console.error(`  - ${p}`)
  process.exit(1)
}
console.log('Deploy headers gate: public/_headers is current, the Worker shares the same header helper, the live-locale list is imported not hardcoded, and the CSP carries no inline-script allowance.')
