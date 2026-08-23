import { compareVersions, type DiffPart, type DocumentVersion, type TextDifference } from '@katib/core'
import { isMilestone } from './VersionsTab'

interface VersionComparisonLensProps {
  before: DocumentVersion
  after: DocumentVersion
  onReturn: () => void
}

/**
 * A/B honestly (P10, ADR 0096). `version.label` defaults to the raw ISO `createdAt`
 * string for a plain auto-save, so printing it unconditionally showed a machine
 * timestamp on one line and the SAME moment humanised (`toLocaleString()`) two lines
 * below it — two readings of one fact, one of them unreadable. `isMilestone` is the
 * Versions tab's own already-correct check (`VersionsTab.tsx`); a named milestone still
 * shows its name, an auto-save shows only the one, human date.
 *
 * Precedent: research/trash-and-version-history-patterns.md — GitHub's unified diff
 * view and the HTML `<ins>`/`<del>` convention, the inline two-version diff this
 * lens transcribes.
 */
function versionFact(version: DocumentVersion, label: 'A' | 'B') {
  return (
    <div className="ed-version-compare-fact">
      <strong>{label}</strong>
      {isMilestone(version) && <span dir="auto">{version.label}</span>}
      <time dateTime={version.createdAt}>{new Date(version.createdAt).toLocaleString()}</time>
    </div>
  )
}

function DiffText({ difference }: { difference: TextDifference }) {
  return (
    <pre className="ed-version-compare-text" dir="auto">
      {difference.parts.map((part: DiffPart, index) => {
        if (part.kind === 'addition') {
          return <ins key={index} className="ed-version-compare-addition" aria-label={`Added text: ${part.text}`}>{part.text}</ins>
        }
        if (part.kind === 'deletion') {
          return <del key={index} className="ed-version-compare-deletion" aria-label={`Deleted text: ${part.text}`}>{part.text}</del>
        }
        return <span key={index}>{part.text}</span>
      })}
    </pre>
  )
}

function WholeSection({ section, kind }: { section: { title: string; body: string }; kind: 'addition' | 'deletion' }) {
  return (
    <article className={`ed-version-compare-section is-${kind}`}>
      <p className="ed-version-compare-change">{kind === 'addition' ? 'Added section' : 'Removed section'}</p>
      <h3 dir="auto">{section.title || 'Untitled section'}</h3>
      {section.body && <pre className="ed-version-compare-text" dir="auto">{section.body}</pre>}
    </article>
  )
}

/** A temporary centre read lens. It receives snapshots only, never a write callback. */
export function VersionComparisonLens({ before, after, onReturn }: VersionComparisonLensProps) {
  const comparison = compareVersions(before, after)
  return (
    <section className="ed-version-compare" aria-label="Version comparison">
      <header className="ed-version-compare-header">
        <div>
          <p className="ed-version-compare-kicker">Read-only comparison</p>
          <h2>History: A → B</h2>
        </div>
        <button type="button" className="ed-version-compare-return" onClick={onReturn}>Return to manuscript</button>
      </header>
      <div className="ed-version-compare-facts">
        {versionFact(before, 'A')}
        {versionFact(after, 'B')}
      </div>
      {comparison.kind === 'unsafe' ? (
        <p className="w-note ed-version-compare-unsafe">{comparison.reason}</p>
      ) : (
        <div className="ed-version-compare-results">
          {comparison.addedSections.map((section) => <WholeSection key={`added-${section.id}`} section={section} kind="addition" />)}
          {comparison.removedSections.map((section) => <WholeSection key={`removed-${section.id}`} section={section} kind="deletion" />)}
          {comparison.changedSections.map((section) => (
            <article key={section.id} className="ed-version-compare-section">
              <p className="ed-version-compare-change">Changed section</p>
              {section.title && <><h3>Title</h3><DiffText difference={section.title} /></>}
              {section.body && <><h3>Body</h3><DiffText difference={section.body} /></>}
            </article>
          ))}
          {comparison.addedSections.length === 0 && comparison.removedSections.length === 0 && comparison.changedSections.length === 0 && <p className="w-empty ed-version-compare-empty">No section or text additions and deletions.</p>}
        </div>
      )}
    </section>
  )
}
