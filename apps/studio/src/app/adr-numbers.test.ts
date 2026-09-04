/**
 * ADR numbering guard, the half that needs no network (ADR 0185).
 *
 * `tools/check-adr-numbers.mjs` is the one implementation; this runs its `--tree-only` half
 * inside the studio suite so a mistyped number, a missing index row or a missing Numbering
 * line fails in seconds instead of in CI. The other half — a number standing on two different
 * files across origin's branches, and the ledger claim itself — needs the remote, so it is the
 * gate's own step and never a test.
 */
import { execFileSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')

describe('ADR numbers (ADR 0185)', () => {
  it('every ADR agrees with its filename, its index row and its claim', () => {
    let output = ''
    let failed = false
    try {
      output = execFileSync('node', ['tools/check-adr-numbers.mjs', '--tree-only'], {
        cwd: REPO_ROOT,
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
