import {
  DEFAULT_WPM,
  formatTickerReadout,
  reelRuntimeMinutes,
  reelSections,
  reelWordCount,
} from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { roleLabel } from './InspectorTab'
import './clips.css'

/**
 * The Reels lens (surface brief 002) — the other half of a reel mark. A marker you
 * cannot play back is half a feature (ADR 0008), so marking a moment and READING the
 * marked material end to end ship together.
 *
 * It is the Skim lens's sibling: a derived read view over the one continuous page
 * (ADR 0003), never a mode that gates editing. Where Skim collapses every section to
 * its shape, Reels does the opposite — it drops every section that ISN'T marked and
 * reads the ones that are, in document order, in full, as one continuous piece. That
 * is the honest answer to "what would the short actually be?".
 *
 * The header carries the same two facts the status bar carries, measured over the
 * marked material only: how many words, and how long it runs at the format's own
 * tempo. Both come from the core's length engine — the same proxy, never a score
 * (ADR 0004).
 *
 * Each clip's heading has a quiet "Open" that leaves the lens and drops the writer into
 * that section in the editable page, so a read-through can turn straight back into work.
 */
interface ReelsLensProps {
  /** Leave the lens and reveal this section in the editable manuscript. */
  onPick: (id: string) => void
}

export function ReelsLens({ onPick }: ReelsLensProps) {
  // The lens reads the live document straight off the session (the same shortcut the
  // Inspector's Takes group and the Cuts tray take), so the marked set can never drift
  // out of step with the page — there is one copy of the truth.
  const { activeDocument, activeFormat } = useStudio()
  if (!activeDocument) return null

  const clips = reelSections(activeDocument)

  if (clips.length === 0) {
    return (
      <p className="ed-reels-none">
        Nothing marked for reels yet. Mark a moment from the Inspector, and it will read
        through here.
      </p>
    )
  }

  const tempo = activeFormat?.tempoWpm ?? DEFAULT_WPM
  const unit = activeFormat?.lengthUnit ?? 'read-min'
  const readout = formatTickerReadout(
    reelWordCount(activeDocument),
    reelRuntimeMinutes(activeDocument, tempo, activeFormat),
    unit,
  )

  return (
    <div className="ed-reels">
      <div className="w-meta ed-reels-head">
        <span>
          {clips.length} marked {clips.length === 1 ? 'moment' : 'moments'}
        </span>
        <span className="ed-reels-readout">{readout}</span>
      </div>

      {clips.map((section) => {
        const label = section.title.trim() || 'Untitled section'
        return (
          <article key={section.id} className="ed-reels-clip">
            <div className="ed-reels-heading">
              {/* The Format's own human label for the slot, never the raw internal id
                  — the same answer the manuscript's heading gives. */}
              {section.role ? (
                <span className="ed-section-marker">{roleLabel(section.role, activeFormat)}</span>
              ) : null}
              <h2 className="w-view-title ed-reels-title" dir="auto">
                {label}
              </h2>
              <button
                type="button"
                className="ed-control ed-reels-open"
                aria-label={`Open ${label} in the page`}
                onClick={() => onPick(section.id)}
              >
                Open
              </button>
            </div>
            {section.body.trim() ? (
              <p className="ed-reels-body" dir="auto">
                {section.body}
              </p>
            ) : (
              <p className="ed-reels-body is-empty">Nothing written here yet.</p>
            )}
          </article>
        )
      })}
    </div>
  )
}
