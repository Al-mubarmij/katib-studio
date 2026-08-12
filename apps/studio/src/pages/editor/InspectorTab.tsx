import { type ReactNode } from 'react'
import {
  anchorForSection,
  countWords,
  cutTakesFor,
  formatMinutes,
  lostTakes,
  runtimeMinutesForText,
  takePreview,
  type DocStatus,
  type Format,
  type Section,
  type Take,
} from '@katib/core'
import { Bidi, cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import './takes.css'
import './clips.css'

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
 *
 * Exported because the manuscript's section heading needs the very same answer:
 * it only shows the role marker when the writer's title says something DIFFERENT
 * from it (see `SectionBlock`), and "different" can only be judged against the
 * human label, never the raw id.
 */
export const roleLabel = (role: string, format: Format | null): string =>
  format?.structureTemplate.find((slot) => slot.role === role)?.label ?? titleCase(role)

/**
 * "3 minutes ago" — a plain relative time, computed at render (no live ticking).
 * Mirrors the Cuts tray's readout, so every "when did this happen" line in the
 * docks reads the same way.
 */
function relativeTime(iso: string): string {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''
  const seconds = Math.round((Date.now() - then) / 1000)
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
  if (seconds < 60) return rtf.format(-seconds, 'second')
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return rtf.format(-minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (hours < 24) return rtf.format(-hours, 'hour')
  const days = Math.round(hours / 24)
  return rtf.format(-days, 'day')
}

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

/**
 * The TAKES group — the studio's take folder (surface brief 001), living as a group
 * inside the Inspector rather than as a tab of its own (ADR 0013: new selection
 * capabilities arrive as groups here).
 *
 * What a writer sees: the version of this section that is live right now, the other
 * versions stacked under it (newest first, first line, how long ago), and one action —
 * "Add take" — that keeps the current version and lets them carry on writing over it.
 * Clicking a stacked version puts it in the section; whatever it replaced joins the
 * stack, so trying an alternative can never cost you the one you had.
 *
 * Nothing here is ceremonial: every action is one ⌘Z step, removing a take keeps its
 * words, and a section with only one version shows nothing but the button.
 */
function TakesGroup({ section }: { section: Section | null }) {
  const { takes, takesForSection, addTake, chooseTake, removeTake, restoreTake } = useStudio()

  const anchor = section ? anchorForSection(takes, section.id) : undefined
  const alternates = section ? takesForSection(section.id) : []
  const removed = anchor ? cutTakesFor(takes, anchor.id) : []
  // Takes whose section is gone. They belong to no selection, so they are shown
  // whatever is selected — never quietly dropped (ADR 0008: never silent).
  const orphaned = lostTakes(takes)

  // Nothing to select and nothing adrift: the group leaves no residue at all.
  if (!section && orphaned.length === 0) return null

  const liveLabel = section ? takePreview(section.body) : ''

  return (
    <section className="ed-insp-card" aria-label="Takes">
      <h3 className="ed-insp-card-title">Takes</h3>

      {section ? (
        <>
          {alternates.length > 0 && (
            <ul className="ed-takes-list">
              <li className="ed-takes-item is-live">
                <span className="ed-takes-live-tag">In the section now</span>
                <span className="ed-takes-preview" dir="auto">
                  {liveLabel || 'Empty'}
                </span>
              </li>
              {alternates.map((take) => (
                <li key={take.id} className="ed-takes-item">
                  <button
                    type="button"
                    className="ed-takes-pick"
                    title="Use this take"
                    aria-label={`Use this take: ${take.preview}`}
                    onClick={() => chooseTake(section.id, take.id)}
                  >
                    <span className="ed-takes-preview" dir="auto">
                      {take.preview || '—'}
                    </span>
                    <span className="ed-takes-when">{relativeTime(take.createdAt)}</span>
                  </button>
                  <button
                    type="button"
                    className="ed-takes-drop"
                    aria-label={`Remove take: ${take.preview}`}
                    onClick={() => removeTake(take.id)}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            className="ed-takes-add"
            disabled={section.body.trim().length === 0}
            onClick={() => addTake(section.id)}
          >
            Add take
          </button>

          {removed.length > 0 && (
            <>
              <p className="ed-takes-sub">Removed</p>
              <ul className="ed-takes-list">
                {removed.map((take) => (
                  <li key={take.id} className="ed-takes-item">
                    <span className="ed-takes-preview is-muted" dir="auto">
                      {take.preview || '—'}
                    </span>
                    <button
                      type="button"
                      className="ed-takes-drop"
                      aria-label={`Put back take: ${take.preview}`}
                      onClick={() => restoreTake(take.id)}
                    >
                      Put back
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      ) : (
        <p className="ed-insp-empty">No section selected.</p>
      )}

      {orphaned.length > 0 && (
        <div className="ed-takes-adrift">
          <p className="ed-takes-sub">Lost their place</p>
          <p className="ed-takes-note">
            The section these belonged to is gone. Their text is kept here — select a
            section to put one back into the page.
          </p>
          <ul className="ed-takes-list">
            {orphaned.map((take) => (
              <LostTakeRow
                key={take.id}
                take={take}
                sectionId={section?.id ?? null}
                onUse={chooseTake}
                onRemove={removeTake}
              />
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

/** One take that lost its section: readable, recoverable into whatever is selected. */
function LostTakeRow({
  take,
  sectionId,
  onUse,
  onRemove,
}: {
  take: Take
  sectionId: string | null
  onUse: (sectionId: string, takeId: string) => void
  onRemove: (takeId: string) => void
}) {
  return (
    <li className="ed-takes-item">
      <span className="ed-takes-preview" dir="auto">
        {take.preview || '—'}
      </span>
      <button
        type="button"
        className="ed-takes-drop"
        disabled={sectionId === null}
        aria-label={`Use this take in the selected section: ${take.preview}`}
        onClick={() => sectionId && onUse(sectionId, take.id)}
      >
        Use here
      </button>
      <button
        type="button"
        className="ed-takes-drop"
        aria-label={`Remove take: ${take.preview}`}
        onClick={() => onRemove(take.id)}
      >
        Remove
      </button>
    </li>
  )
}

/**
 * The REEL row (surface brief 002) — "this moment could stand on its own". One plain
 * labelled value and one button, the way a marker panel works in Premiere: the row says
 * whether this section is marked, and the button does the one thing there is to do.
 *
 * It reads `toggleReel` straight off `useStudio()` (the same shortcut the Takes group
 * takes), so nothing new has to be threaded down through the Properties dock. The mark
 * is a labelled value, never a coloured dot (ADR 0004), and flipping it is one ⌘Z step.
 */
function ReelRow({ section }: { section: Section }) {
  const { toggleReel } = useStudio()
  const marked = section.reel === true
  const name = section.title.trim() || 'this section'
  return (
    <div className="ed-insp-row">
      <span className="ed-insp-key">Reel</span>
      <span className="ed-insp-val ed-reel-val">
        <span className="ed-reel-state">{marked ? 'Marked' : 'Not marked'}</span>
        <button
          type="button"
          className="ed-reel-toggle"
          aria-pressed={marked}
          aria-label={marked ? `Remove the reel mark from ${name}` : `Mark ${name} for reel`}
          onClick={() => toggleReel(section.id)}
        >
          {marked ? 'Remove mark' : 'Mark for reel'}
        </button>
      </span>
    </div>
  )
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
            <ReelRow section={section} />
          </>
        ) : (
          <p className="ed-insp-empty">No section selected. Scroll to or click a section.</p>
        )}
      </section>

      <TakesGroup section={section} />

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
