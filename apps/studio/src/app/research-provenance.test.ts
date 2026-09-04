/**
 * Research-provenance guard (ADR 0159): every corpus entry says WHO WROTE IT.
 *
 * The corpus already records what a session must not lose — the sources, the date
 * checked, an honest verdict — and the owner's question on 2026-09-03 found the one
 * thing it never recorded: which MODEL produced the entry. A discovery pass run by a
 * cheap model echoes its brief back (the failure CLAUDE.md's 2026-08-23 rule names),
 * and a reader who cannot tell that pass from a careful one has to re-buy the research
 * to find out — which is exactly what the corpus exists to prevent.
 *
 * So every entry carries ONE line, near its title, in one of two shapes:
 *
 *   **Provenance:** <model> · <main session|subagent> · <YYYY-MM-DD>
 *   **Provenance:** …was not recorded — it predates the provenance rule…   (frozen)
 *
 * The second is the honest answer for the 97 entries that existed before this rule:
 * nothing in the repo or in git records their model, and inventing one would be worse
 * than saying so (ADR 0004). `LEGACY_ENTRY_COUNT` freezes that number, so a NEW entry
 * can never arrive wearing the legacy line — the count only ever goes down, and only
 * when a real provenance is genuinely known.
 *
 * This guard proves the line EXISTS and is well formed. It cannot prove the model named
 * is the model that ran — that is the writer's own honesty, the same limit every
 * `Precedent:` citation carries (ADR 0046 addendum).
 */
import { readdirSync, readFileSync } from 'node:fs'
import { resolve, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const CORPUS_DIR = join(REPO_ROOT, 'docs/studio/research')

/**
 * The frozen legacy line, character for character. It is deliberately a whole sentence
 * rather than a bare "not recorded": a reader who lands on one of these entries should
 * learn why the field is empty without opening this file.
 */
const LEGACY_LINE =
  '**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).'

/**
 * How many entries wore the legacy line when the rule landed. A new entry must carry a
 * real provenance, so this number can only FALL — and only in the commit that learns a
 * genuine model for one of them.
 */
const LEGACY_ENTRY_COUNT = 97

/** `**Provenance:** <model> · <role> · <date>` — the shape a new entry writes. */
const LIVE_LINE = /^\*\*Provenance:\*\* ([^·]+) · (main session|subagent) · (\d{4}-\d{2}-\d{2})$/

/** The line sits near the title, where a reader meets it before the findings. */
const LOOK_WITHIN_LINES = 6

function corpusEntries(): string[] {
  return readdirSync(CORPUS_DIR)
    .filter((name) => name.endsWith('.md') && name !== 'INDEX.md')
    .sort()
}

function provenanceLine(name: string): string | null {
  const lines = readFileSync(join(CORPUS_DIR, name), 'utf8').split('\n')
  return lines.slice(0, LOOK_WITHIN_LINES).find((line) => line.startsWith('**Provenance:**')) ?? null
}

describe('every research entry records which model wrote it (ADR 0159)', () => {
  it('has at least the entries the rule landed over', () => {
    expect(corpusEntries().length).toBeGreaterThanOrEqual(LEGACY_ENTRY_COUNT)
  })

  it.each(corpusEntries())('%s carries a provenance line', (name) => {
    const line = provenanceLine(name)
    expect(
      line,
      `docs/studio/research/${name} has no "**Provenance:**" line in its first ${LOOK_WITHIN_LINES} lines. Add one under the title: "**Provenance:** <model> · main session · <YYYY-MM-DD>" (ADR 0159).`,
    ).not.toBeNull()
  })

  it.each(corpusEntries())('%s provenance line is one of the two legal shapes', (name) => {
    const line = provenanceLine(name)
    if (line === null) return // reported by the test above; do not fail twice for one cause
    if (line === LEGACY_LINE) return
    const match = LIVE_LINE.exec(line)
    expect(
      match,
      `docs/studio/research/${name} has a provenance line that is neither the frozen legacy sentence nor "**Provenance:** <model> · main session|subagent · YYYY-MM-DD". It reads: ${line}`,
    ).not.toBeNull()
    // A model field that says nothing is the same as no line at all.
    const model = match?.[1]?.trim() ?? ''
    expect(model.length, `docs/studio/research/${name} names no model.`).toBeGreaterThan(0)
    expect(
      /not recorded/i.test(model),
      `docs/studio/research/${name} writes "not recorded" in the model field. A new entry must name its model; the legacy sentence is reserved for entries that predate the rule.`,
    ).toBe(false)
  })

  it('no new entry arrives wearing the legacy line', () => {
    const legacy = corpusEntries().filter((name) => provenanceLine(name) === LEGACY_LINE)
    expect(
      legacy.length,
      `${legacy.length} entries carry the frozen legacy provenance sentence; the rule landed over ${LEGACY_ENTRY_COUNT}. This number can only fall, and only when a real model is genuinely known for one of them — a NEW entry names its own model (ADR 0159).`,
    ).toBeLessThanOrEqual(LEGACY_ENTRY_COUNT)
  })
})
