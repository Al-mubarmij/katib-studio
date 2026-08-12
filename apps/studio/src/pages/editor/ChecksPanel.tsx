import { type CheckFinding } from '@katib/core'
import './checks.css'

/**
 * Plain results panel for the deterministic checks. Lists each finding (its plain
 * label + message + snippet), click to jump to the section. No scores, no colour
 * verdicts (ADR 0004) — just honest observations. Styling is minimal on purpose;
 * the look pass comes later.
 */
export function ChecksPanel({
  findings,
  onClose,
  onJump,
}: {
  findings: CheckFinding[]
  onClose: () => void
  onJump: (sectionId: string) => void
}) {
  return (
    <aside className="ed-checks" aria-label="Checks">
      <div className="ed-checks-head">
        <span>Checks · {findings.length}</span>
        <button type="button" onClick={onClose} aria-label="Close checks">
          ×
        </button>
      </div>
      {findings.length === 0 ? (
        <p className="ed-checks-empty">Nothing flagged. Clean pass.</p>
      ) : (
        <ul className="ed-checks-list">
          {findings.map((f, i) => (
            <li key={`${f.check}-${f.sectionId}-${i}`} className="ed-checks-item">
              <button type="button" className="ed-checks-jump" onClick={() => onJump(f.sectionId)}>
                <span className="ed-checks-label">
                  {f.label} · {f.sectionTitle || 'Untitled section'}
                </span>
                <span className="ed-checks-msg">{f.message}</span>
                {f.snippet ? <span className="ed-checks-snippet">“{f.snippet}”</span> : null}
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  )
}
