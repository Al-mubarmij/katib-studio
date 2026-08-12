import { type CheckFinding } from '@katib/core'

/**
 * The Review tab — the deterministic writing checks, re-homed from the old slide-in
 * panel into the Properties dock. Lists each finding (plain label + message +
 * snippet); click one to jump to its section. A Run / Refresh control runs the
 * checks on demand. No scores, no colour verdicts (ADR 0004) — honest observations.
 */
interface ReviewTabProps {
  /** null until the checks have been run at least once for this view. */
  findings: CheckFinding[] | null
  onRun: () => void
  onJump: (sectionId: string) => void
}

export function ReviewTab({ findings, onRun, onJump }: ReviewTabProps) {
  return (
    <div className="ed-review">
      <div className="ed-review-bar">
        <span className="ed-review-count">
          {findings === null ? 'Not run yet' : `${findings.length} to review`}
        </span>
        <button type="button" className="ed-review-run" onClick={onRun}>
          {findings === null ? 'Run' : 'Refresh'}
        </button>
      </div>

      {findings === null ? (
        <p className="ed-review-empty">Run the checks to review this draft.</p>
      ) : findings.length === 0 ? (
        <p className="ed-review-empty">Nothing flagged. Clean pass.</p>
      ) : (
        <ul className="ed-review-list">
          {findings.map((f, i) => (
            <li key={`${f.check}-${f.sectionId}-${i}`} className="ed-review-item">
              <button
                type="button"
                className="ed-review-jump"
                onClick={() => onJump(f.sectionId)}
              >
                <span className="ed-review-label">
                  {f.label} · {f.sectionTitle || 'Untitled section'}
                </span>
                <span className="ed-review-msg">{f.message}</span>
                {f.snippet ? <span className="ed-review-snippet">“{f.snippet}”</span> : null}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
