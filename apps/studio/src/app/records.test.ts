/**
 * Records-budget guard (ADR 0109): NOW.md is a WINDOW, not a ledger.
 *
 * The session-start records are read before any work; a record that outgrows one
 * readable pass has stopped doing its job (NOW.md reached 367 KB / 55k words before
 * this guard existed — larger than the tooling's own single-read limit). The budgets
 * below are DATA, same posture as `vocabulary.test.ts` and `patterns.test.ts`: when a
 * row fails, the fix is to move older entries VERBATIM into
 * `docs/studio/reference/now-archive-*.md` in the same commit — never to thin the
 * writing, and never to raise a budget without an ADR.
 */
import { readFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')

interface RecordBudget {
  /** Repo-relative path of the session-start record. */
  path: string
  /** Hard ceiling in bytes — generous for a window, impossible for a ledger. */
  budgetBytes: number
  /** Why this file is guarded (the failure message points here). */
  why: string
}

/**
 * CLAUDE.md is deliberately NOT here: it is the owner's launcher, and a build must
 * never fail because the owner added words to their own file (ADR 0109 §3).
 */
const BUDGETS: readonly RecordBudget[] = [
  {
    path: 'docs/studio/NOW.md',
    budgetBytes: 20_000,
    why: 'NOW.md is the window: current state, live stop boundary, last few units. Older entries move verbatim to reference/now-archive-*.md in the same commit (ADR 0109).',
  },
  {
    path: 'docs/studio/HANDOFF.md',
    budgetBytes: 48_000,
    why: 'HANDOFF.md holds constraints, the harness-blindness list, and run commands — per-unit state belongs in NOW.md and the ADRs (ADR 0109 §4; it bloated to ~36k words once before, consolidated 2026-08-23).',
  },
  {
    path: 'docs/studio/research/INDEX.md',
    budgetBytes: 40_000,
    why: 'research/INDEX.md is an INDEX: one line per entry, the finding itself lives in the entry. Every session reads it before any web search, so a paragraph per line taxes every session (it reached 178 KB with a median 1.3 KB line before the 2026-09-03 move of every summary into its entry; ADR 0154).',
  },
  {
    path: 'docs/studio/OPEN-QUESTIONS.md',
    budgetBytes: 4_000,
    why: 'OPEN-QUESTIONS.md is the INDEX over the two halves — what the registry is for, how to use it, and a link to each part. A row belongs in a part file, never here (ADR 0168).',
  },
  {
    path: 'docs/studio/open-questions/A-waiting-on-the-owner.md',
    budgetBytes: 28_000,
    why: '§A is the owner queue the SessionStart hook prints, so it is deliberately the TIGHTEST budget here: a queue nobody can raise early is already too long. An answered row moves verbatim to reference/open-questions-archive-*.md in the commit that answers it (ADR 0154 rule 5, ADR 0168).',
  },
  {
    path: 'docs/studio/open-questions/B-left-open-on-purpose.md',
    budgetBytes: 32_000,
    why: '§B holds what a phase deliberately did not fix. Its rows are long-lived by design, which is exactly why it needs its own ceiling — under one shared budget its growth starved §A (ADR 0168). A row leaves verbatim to reference/open-questions-archive-*.md in the commit that closes it.',
  },
  {
    path: 'docs/studio/roadmap.md',
    budgetBytes: 48_000,
    why: 'roadmap.md owns LIVE sequence only — shipped sequence moves verbatim to reference/roadmap-archive-*.md in the commit that lands it (ADR 0109 addendum; it reached 117 KB with stale "pending" rows for shipped work before the 2026-08-24 rebuild).',
  },
]

describe('session-start records stay readable (ADR 0109)', () => {
  it.each(BUDGETS.map((row) => [row.path, row] as const))('%s stays inside its budget', (_path, row) => {
    const file = resolve(REPO_ROOT, row.path)
    expect(existsSync(file), `${row.path} is a session-start record and must exist`).toBe(true)
    const bytes = readFileSync(file).byteLength
    expect(
      bytes,
      `${row.path} is ${bytes.toLocaleString()} bytes, over its ${row.budgetBytes.toLocaleString()}-byte budget. ${row.why}`,
    ).toBeLessThanOrEqual(row.budgetBytes)
  })

  it('the NOW archive the window points at exists', () => {
    const now = readFileSync(resolve(REPO_ROOT, 'docs/studio/NOW.md'), 'utf8')
    const pointers = [...now.matchAll(/reference\/(now-archive-[\w-]+\.md)/g)].map((m) => m[1])
    expect(pointers.length, 'NOW.md must point at its archive').toBeGreaterThan(0)
    for (const name of new Set(pointers)) {
      expect(
        existsSync(resolve(REPO_ROOT, 'docs/studio/reference', name!)),
        `NOW.md points at reference/${name} which does not exist`,
      ).toBe(true)
    }
  })
})
