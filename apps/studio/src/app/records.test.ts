/**
 * Records guard (ADR 0109; the hierarchy ADR 0221): every record has a size, and the
 * top-level records are a census.
 *
 * A record that outgrows one readable pass has stopped doing its job (NOW.md reached
 * 367 KB / 55k words before this guard existed; CLAUDE.md reached 29.6 KB of dated
 * paragraphs before ADR 0221). The budgets below are DATA, same posture as
 * `vocabulary.test.ts` and `patterns.test.ts`: when a row fails, the fix is to move lines
 * VERBATIM to the log or the archive named in the row's `why` in the same commit — never to
 * thin the writing, and never to raise a budget without an ADR (ADR 0221 rule 4).
 *
 * The census (ADR 0221 rule 8): a top-level `docs/studio/*.md` file that no ADR named fails
 * the build. The failure this closes: six launcher files that each called themselves the
 * entry point, a proposal, and a second OVERVIEW, all found by the 2026-09-10 audit and
 * cited by nothing. A new top-level record is added here in the commit of the ADR that
 * creates it.
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')

interface RecordBudget {
  /** Repo-relative path of the record. */
  path: string
  /** Hard ceiling in bytes — generous for a window, impossible for a ledger. */
  budgetBytes: number
  /** Why this file is guarded, and where its overflow goes (the failure message points here). */
  why: string
}

const BUDGETS: readonly RecordBudget[] = [
  {
    path: 'docs/studio/product/CHARTER.md',
    budgetBytes: 8_000,
    why: 'The Charter is the vision and the principles, rewritten only by an ADR that supersedes a line in it. It is the only home of a principle; a principle that needs more room is an ADR the Charter points at (ADR 0221 level 0).',
  },
  {
    path: 'CLAUDE.md',
    budgetBytes: 8_000,
    why: 'CLAUDE.md is the session law: the hierarchy table, one line per working rule, commit and deploy. A rule that needs a paragraph is an ADR or a HANDOFF line, never a paragraph here (ADR 0221 rule 10; it reached 29.6 KB of dated paragraphs before that rule).',
  },
  {
    path: 'docs/studio/NOW.md',
    budgetBytes: 12_000,
    why: 'NOW.md is the window: the destination, the gap table, the active row and its stop line. It carries no landed-unit narrative; entries leaving the window move verbatim to reference/now-archive-*.md in the same commit (ADR 0109, ADR 0221).',
  },
  {
    path: 'docs/studio/HANDOFF.md',
    budgetBytes: 12_000,
    why: 'HANDOFF.md holds the constraints and the four checklists. Per-unit state belongs in NOW.md, the log and the ADRs (ADR 0221; it bloated to ~36k words once before, consolidated 2026-08-23).',
  },
  {
    path: 'docs/studio/LOG.md',
    budgetBytes: 32_000,
    why: 'LOG.md is one line per landing, deviation, fix, records change, refusal or ruling. When it passes its budget, its oldest lines rotate verbatim to reference/log-<YYYY-MM>.md in the same commit (ADR 0221 level 3).',
  },
  {
    path: 'docs/studio/roadmap.md',
    budgetBytes: 32_000,
    why: 'roadmap.md is one ranked table of rows with a state each and no narrative. Over budget, landed rows leave to the log oldest first; the prose of shipped sequence is already in reference/roadmap-archive-*.md (ADR 0221 level 1; it reached 117 KB before the 2026-08-24 rebuild and 46 KB of prose before 2026-09-11).',
  },
  {
    path: 'docs/studio/FEATURE-REGISTER.md',
    budgetBytes: 48_000,
    why: 'FEATURE-REGISTER.md is the table of recovered capabilities and nothing else; its 163-line preface moved to reference/feature-register-preface-2026-08.md on 2026-09-11 (ADR 0221 level 5). A "Next" sentence belongs in NOW.md §3, never here.',
  },
  {
    path: 'docs/studio/decisions/README.md',
    budgetBytes: 40_000,
    why: "decisions/README.md is one line per ADR, and that line is the Decision's first sentence (ADR 0221 rule 3). It reached 79 KB re-narrating each decision, which put a second, staler copy of every decision in front of a reader on the way to the real one.",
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
    path: 'docs/studio/reference/INDEX.md',
    budgetBytes: 32_000,
    why: 'reference/INDEX.md is one row per file in the folder, grouped by genre: the filename is the description, so a row carries only what the file feeds and its date (ADR 0221 level 6). A folder that needs more room per file needs fewer files, answered by archiving, not by a longer index.',
  },
  {
    path: 'docs/studio/reference/patterns/INDEX.md',
    budgetBytes: 16_000,
    why: 'patterns/INDEX.md is one row per pattern or journey record: a record per surface and per journey, so it grows with the studio, which is why it left reference/INDEX.md (ADR 0241). A row carries only the record, what it feeds and its date; a record a later one replaces moves to the archive.',
  },
]

/**
 * The census of top-level studio records (ADR 0221 rule 8). Each is a level of the
 * hierarchy or an index over one; anything else at this level is a second entry point.
 */
const TOP_LEVEL_RECORDS = [
  'FEATURE-REGISTER.md',
  'HANDOFF.md',
  'LOG.md',
  'NOW.md',
  'OPEN-QUESTIONS.md',
  'OVERVIEW.md',
  'STUDIO-IDEA-ATLAS.md',
  'roadmap.md',
] as const

describe('every record has a size (ADR 0109, ADR 0221 rule 4)', () => {
  it.each(BUDGETS.map((row) => [row.path, row] as const))('%s stays inside its budget', (_path, row) => {
    const file = resolve(REPO_ROOT, row.path)
    expect(existsSync(file), `${row.path} is a record of the hierarchy and must exist`).toBe(true)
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

  it('the log rotation the log points at exists', () => {
    const log = readFileSync(resolve(REPO_ROOT, 'docs/studio/LOG.md'), 'utf8')
    for (const m of log.matchAll(/reference\/(log-\d{4}-\d{2}\.md)/g)) {
      expect(
        existsSync(resolve(REPO_ROOT, 'docs/studio/reference', m[1]!)),
        `LOG.md points at reference/${m[1]} which does not exist`,
      ).toBe(true)
    }
  })
})

describe('the top-level records are a census (ADR 0221 rule 8)', () => {
  it('docs/studio/*.md is exactly the listed set', () => {
    const actual = readdirSync(resolve(REPO_ROOT, 'docs/studio'))
      .filter((name) => name.endsWith('.md'))
      .sort()
    const expected = [...TOP_LEVEL_RECORDS].sort()
    const unlisted = actual.filter((name) => !expected.includes(name as (typeof TOP_LEVEL_RECORDS)[number]))
    const missing = expected.filter((name) => !actual.includes(name))
    expect(
      unlisted,
      'a top-level record no ADR named. A new level of the hierarchy is an ADR first (ADR 0221 rule 8); anything else lives under reference/ with a reader, or in docs/_archive/<date>/',
    ).toEqual([])
    expect(missing, 'a level of the hierarchy is missing from docs/studio').toEqual([])
  })
})
