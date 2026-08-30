#!/usr/bin/env node
/**
 * Regenerates apps/web/public/_headers from the ONE shared header set in
 * deploy/headers.mjs.
 *
 * This is the mechanical half of the fix for the `_headers`-vs-Worker-response
 * seam (see deploy/headers.mjs's own head comment for the full grounding): rather
 * than hand-writing `public/_headers` and separately hand-writing the header
 * calls in `deploy/language-gate-worker.mjs` — two copies that WILL drift the
 * first time one of them is edited without the other — `_headers` is a build
 * artifact of `deploy/headers.mjs`, and `deploy/language-gate-worker.mjs` imports
 * that same module directly. `scripts/headers-check.mjs` is the gate that fails
 * if the checked-in `public/_headers` ever stops matching what this script would
 * write.
 *
 * Zero dependencies on purpose, matching every other script in this package.
 */
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { buildHeadersFileText } from '../deploy/headers.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const OUT = resolve(ROOT, 'public/_headers')

writeFileSync(OUT, buildHeadersFileText(), 'utf8')
console.log(`Wrote ${OUT}`)
