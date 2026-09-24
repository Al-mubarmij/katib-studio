/**
 * The site's evidence gate, run from the studio suite (the site-truth brief, 2026-09-24,
 * part of ADR 0237's unit C-2).
 *
 * `apps/web/scripts/evidence-gate.mjs` proves every `Evidence:` quote on a public .astro
 * surface is really in the document it cites (word for word, normalised). It is wired into
 * `apps/web`'s own `pnpm run gate`, but nothing wired it into the studio's — so on
 * 2026-09-24 a same-day rewrite of `decisions/0236-shared-projects-on-the-server.md` broke
 * six Evidence quotes on `privacy.astro` and `terms.astro`, and the commit that broke them
 * passed every check this suite ran. The studio's gate is the one every commit runs
 * (CLAUDE.md, "Work ends with a commit"); the site's is a separate `pnpm --filter @katib/web
 * run gate` nobody runs on a docs-only edit. This test closes that gap the ADR-0185 way
 * (`adr-numbers.test.ts`): it runs the real script as a child process and fails with its own
 * output, so a record edit that breaks a public page's quote fails HERE, at commit time, not
 * only when someone later happens to run the site's own gate.
 *
 * The script is zero-dependency and reads only the filesystem (no server, no browser, no
 * network) — `execFileSync` is the least invasive way to call it from a test: its own file
 * defines `SURFACE_DIRS`, `EXEMPT` and the quote regex as module-level constants and calls
 * `process.exit` directly on failure, so importing it as a module would run the gate as a
 * side effect of the import and exit the whole test process instead of failing one test.
 * Running it as the child process it already is keeps this test to one job — reading its
 * exit code and relaying its own words — without forking the checking logic in two places
 * that could drift apart.
 */
import { execFileSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const WEB_ROOT = resolve(REPO_ROOT, 'apps/web')

describe('the site evidence gate (apps/web/scripts/evidence-gate.mjs)', () => {
  it('every public .astro surface quotes its precedent word for word', () => {
    let output = ''
    let failed = false
    try {
      output = execFileSync('node', ['scripts/evidence-gate.mjs'], {
        cwd: WEB_ROOT,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      })
    } catch (error) {
      failed = true
      const problem = error as { stdout?: string; stderr?: string }
      output = `${problem.stdout ?? ''}${problem.stderr ?? ''}`
    }
    expect(failed, output).toBe(false)
  })
})
