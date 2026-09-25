import { useMemo } from 'react'
import { coverageForDocument } from '@katib/core'
import { autoDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { roleLabel } from './InspectorTab'
import './coverage.css'

/**
 * The COVERAGE lens — which parts of the piece rest on a source, and which don't.
 *
 * It is the other half of the Material↔Section link (ADR 0008: a capability ships with
 * its complement). Linking one section to one material is a fact about that section; the
 * only place you can SEE the shape of your research is a view of the whole page at
 * once. That is this.
 *
 * It is a lens, not a mode (ADR 0003 / ADR 0013 container 2): a derived read view over
 * the same continuous page, mounted exactly the way Skim and Reels are, and clicking any
 * row leaves it and drops the writer into that section.
 *
 * WHAT IT REFUSES TO BE (ADR 0004, and salvage.md's own words for this feature —
 * "presence, not a score"):
 *  · no percentage, no ratio dressed up as a grade, no colour verdict;
 *  · a section with no source is drawn in the SAME muted ink an empty state uses —
 *    quiet, not alarming. Plenty of good writing rests on nothing: an argument, a
 *    joke, an opinion. The lens says what is there, and the writer decides what it means.
 *
 * Precedent: research/research-materials-and-reference-readers.md — its per-material
 * used/unused finding, extended here to per-section coverage.
 */
interface CoverageViewProps {
  /** Leave the lens and reveal this section in the editable manuscript. */
  onPick: (id: string) => void
}

export function CoverageView({ onPick }: CoverageViewProps) {
  // Read the live document straight off the session, the same shortcut the Reels lens
  // takes, so what is on screen can never drift out of step with the page.
  const { activeDocument, activeFormat } = useStudio()

  const coverage = useMemo(
    () => (activeDocument ? coverageForDocument(activeDocument) : null),
    [activeDocument],
  )
  // Material titles by id, so a row can NAME its sources rather than just count them.
  const titles = useMemo(() => {
    const map = new Map<string, string>()
    for (const m of activeDocument?.materials ?? []) {
      map.set(m.id, m.title.trim() || 'Untitled material')
    }
    return map
  }, [activeDocument])

  if (!activeDocument || !coverage) return null

  if (coverage.sections.length === 0) {
    return <p className="ed-cov-none">Nothing to cover yet — this page has no sections.</p>
  }

  const noMaterials = (activeDocument.materials ?? []).length === 0

  return (
    <div className="ed-cov">
      <div className="w-meta ed-cov-head">
        <span>
          {coverage.linked} of {coverage.sections.length}{' '}
          {coverage.sections.length === 1 ? 'section' : 'sections'} linked to a source
        </span>
      </div>
      <p className="w-meta ed-cov-caption">
        Which parts rest on a source, and which don’t — presence, not a verdict.
      </p>
      {noMaterials && (
        <p className="w-meta ed-cov-caption">
          No sources yet. Keep research in Materials, then paste from one — the link
          makes itself.
        </p>
      )}

      {coverage.sections.map((entry) => {
        const label = entry.title.trim() || 'Untitled section'
        const role = entry.role ? roleLabel(entry.role, activeFormat) : null
        // The role marker earns its place only when the writer's own title says
        // something different — the same rule the manuscript heading follows.
        const showRole =
          role !== null && role.trim().toLowerCase() !== entry.title.trim().toLowerCase()
        const sources = entry.materialIds.map((id) => titles.get(id) ?? 'Untitled material')
        return (
          <button
            key={entry.sectionId}
            type="button"
            className={entry.linked ? 'ed-cov-row' : 'ed-cov-row is-bare'}
            aria-label={
              entry.linked
                ? `Open ${label} — linked to ${sources.join(', ')}`
                : `Open ${label} — no source linked`
            }
            onClick={() => onPick(entry.sectionId)}
          >
            <span className="ed-cov-head-line">
              {showRole ? <span className="ed-section-marker">{role}</span> : null}
              <span className="w-view-title ed-cov-title" {...autoDir(label)}>
                {label}
              </span>
            </span>
            {entry.linked ? (
              <span className="w-meta ed-cov-sources" {...autoDir(sources.join(' · '))}>
                {sources.join(' · ')}
              </span>
            ) : (
              <span className="w-meta ed-cov-sources is-bare">No source linked</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
