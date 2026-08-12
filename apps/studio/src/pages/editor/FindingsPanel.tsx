import { useMemo, useState } from 'react'
import { type CheckFinding, type CheckId } from '@katib/core'
import { Bidi, cn } from '@katib/ui'

/**
 * Findings — every writing check in ONE flat, filterable list, each row jumping to the
 * place it was found (ADR 0013, the bottom shelf). This is the VS Code "Problems"
 * grammar, and it is why Review stopped being a tab: twelve future checks share this
 * one home instead of asking for twelve tabs.
 *
 * A finding is an honest observation, never a grade (ADR 0004): a plain kind, a plain
 * sentence, the offending words, and where they are. No scores, no colour verdicts —
 * the chips count, they do not judge.
 */

/** Short, plain names for the kinds. The internal check ids never render. */
const CHECK_LABELS: Record<CheckId, string> = {
  filler: 'Filler',
  echo: 'Echoes',
  cliche: 'Clichés',
  'filter-word': 'Filter words',
  number: 'Numbers',
  'weak-opening': 'Weak openings',
  coverage: 'Coverage',
}

/** The chip order — declaration order of the labels above. */
const CHECK_ORDER = Object.keys(CHECK_LABELS) as CheckId[]

interface FindingsPanelProps {
  /** null until the checks have been run at least once for this view. */
  findings: CheckFinding[] | null
  onRun: () => void
  onJump: (sectionId: string) => void
}

export function FindingsPanel({ findings, onRun, onJump }: FindingsPanelProps) {
  const [filter, setFilter] = useState<CheckId | 'all'>('all')

  const { counts, kinds } = useMemo(() => {
    const tally = new Map<CheckId, number>()
    for (const f of findings ?? []) tally.set(f.check, (tally.get(f.check) ?? 0) + 1)
    return { counts: tally, kinds: CHECK_ORDER.filter((k) => tally.has(k)) }
  }, [findings])

  // A filter whose kind has since gone (the writer fixed every one of them, then
  // re-ran) falls back to "all" — never an empty list with no way to read it.
  const active = filter !== 'all' && counts.has(filter) ? filter : 'all'
  const shown = useMemo(
    () => (active === 'all' ? (findings ?? []) : (findings ?? []).filter((f) => f.check === active)),
    [findings, active],
  )

  const total = findings?.length ?? 0

  return (
    <div className="ed-findings">
      <div className="ed-findings-bar">
        <span className="ed-findings-count">
          {findings === null
            ? 'Not run yet'
            : total === 0
              ? 'Nothing flagged'
              : `${total} to look at`}
        </span>
        <button type="button" className="ed-findings-run" onClick={onRun}>
          {findings === null ? 'Run' : 'Run again'}
        </button>
      </div>

      {kinds.length > 0 && (
        <div className="ed-findings-filters" role="group" aria-label="Filter findings">
          <button
            type="button"
            className={cn('ed-findings-chip', active === 'all' && 'is-active')}
            aria-pressed={active === 'all'}
            onClick={() => setFilter('all')}
          >
            All
            <span className="ed-findings-chip-count">{total}</span>
          </button>
          {kinds.map((kind) => (
            <button
              key={kind}
              type="button"
              className={cn('ed-findings-chip', active === kind && 'is-active')}
              aria-pressed={active === kind}
              onClick={() => setFilter(kind)}
            >
              {CHECK_LABELS[kind]}
              <span className="ed-findings-chip-count">{counts.get(kind)}</span>
            </button>
          ))}
        </div>
      )}

      {findings === null ? (
        <p className="ed-findings-empty">Run the writing checks to see what to look at.</p>
      ) : shown.length === 0 ? (
        <p className="ed-findings-empty">Nothing flagged. Clean pass.</p>
      ) : (
        <ul className="ed-findings-list">
          {shown.map((f, i) => (
            <li key={`${f.check}-${f.sectionId}-${i}`}>
              <button
                type="button"
                className="ed-findings-row"
                onClick={() => onJump(f.sectionId)}
              >
                <span className="ed-findings-kind">{CHECK_LABELS[f.check]}</span>
                <Bidi className="ed-findings-msg">{f.message}</Bidi>
                {f.snippet ? (
                  <Bidi className="ed-findings-snippet">“{f.snippet}”</Bidi>
                ) : (
                  <span className="ed-findings-snippet" />
                )}
                <Bidi className="ed-findings-where">
                  {f.sectionTitle || 'Untitled section'}
                </Bidi>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
