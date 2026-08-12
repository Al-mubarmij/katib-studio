import { type ReactNode } from 'react'
import {
  countWords,
  formatMinutes,
  runtimeMinutesForText,
  type DocStatus,
  type Format,
  type Section,
} from '@katib/core'
import { Bidi, cn } from '@katib/ui'

/**
 * The Inspector tab — the context-sensitive Properties body (the After Effects
 * "Properties" / Premiere "Effect Controls" convention). It reads the SELECTED
 * section (the writer's caret/last deliberate pick — not the scroll position) and
 * shows plain, labelled facts about it, then the whole-document overview beneath.
 * No scores, no colour verdicts (ADR 0004) — every value is an honest, labelled proxy.
 */
interface InspectorTabProps {
  /** The selected section (caret/binder pick, scroll as fallback), or null. */
  section: Section | null
  format: Format | null
  status: DocStatus
  /** The document's status choices, in order — a labelled value, no colour (ADR 0004). */
  statuses: readonly DocStatus[]
  /** Set the document status (the same explicit action the toolbar used to hold). */
  onSetStatus: (status: DocStatus) => void
  /** The document-wide length readout (already Format-aware). */
  readout: string
  createdAt: string
  updatedAt: string
  /** Speaking/reading tempo for the per-section runtime proxy. */
  tempo: number
}

const capitalize = (s: string): string => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)

/** Title-case a hyphenated internal id ('cold-open' -> 'Cold Open') — the fallback
    for a role that has no Format-defined label. */
const titleCase = (s: string): string =>
  s
    .split('-')
    .filter(Boolean)
    .map(capitalize)
    .join(' ')

/**
 * A section's `role` is the internal slot id from the Format's structure
 * template (e.g. 'hook', 'cold-open') — never fit to show a writer as-is. Look
 * up the Format's own human label for that slot; if the Format is missing or the
 * role isn't one of its slots, fall back to title-casing the id rather than ever
 * rendering the raw lowercase value.
 */
const roleLabel = (role: string, format: Format | null): string =>
  format?.structureTemplate.find((slot) => slot.role === role)?.label ?? titleCase(role)

const formatDate = (iso: string): string => {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="ed-insp-row">
      <span className="ed-insp-key">{label}</span>
      <span className="ed-insp-val">{children}</span>
    </div>
  )
}

export function InspectorTab({
  section,
  format,
  status,
  statuses,
  onSetStatus,
  readout,
  createdAt,
  updatedAt,
  tempo,
}: InspectorTabProps) {
  return (
    <div className="ed-insp">
      <section className="ed-insp-card" aria-label="Selected section">
        <h3 className="ed-insp-card-title">Section</h3>
        {section ? (
          <>
            <div className="ed-insp-section-name">
              <Bidi>{section.title || 'Untitled section'}</Bidi>
            </div>
            {section.role ? <Row label="Role">{roleLabel(section.role, format)}</Row> : null}
            <Row label="Words">{countWords(section.body).toLocaleString('en-US')}</Row>
            <Row label="Runtime">≈ {formatMinutes(runtimeMinutesForText(section.body, tempo))}</Row>
          </>
        ) : (
          <p className="ed-insp-empty">No section selected. Scroll to or click a section.</p>
        )}
      </section>

      <section className="ed-insp-card" aria-label="Document">
        <h3 className="ed-insp-card-title">Document</h3>
        <Row label="Format">{format?.label ?? 'Document'}</Row>
        <div className="ed-insp-row">
          <span className="ed-insp-key">Status</span>
          <div className="ed-status" role="radiogroup" aria-label="Status">
            {statuses.map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                className={cn('ed-status-btn', s === status && 'is-active')}
                aria-checked={s === status}
                onClick={() => onSetStatus(s)}
              >
                {capitalize(s)}
              </button>
            ))}
          </div>
        </div>
        <Row label="Length">{readout}</Row>
        <Row label="Created">{formatDate(createdAt)}</Row>
        <Row label="Updated">{formatDate(updatedAt)}</Row>
      </section>
    </div>
  )
}
