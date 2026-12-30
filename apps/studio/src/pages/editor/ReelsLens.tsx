import {
  directionOfText,
  formatChapterStamp,
  formatFrontTime,
  formatLengthFigure,
  formatSeconds,
  paceBasis,
  paceValueBasis,
  reelRuntimeMinutes,
  reelSections,
  marksOf,
  reelWordCount,
  sectionFrontTimeSeconds,
  sectionPlayableRuntimeMinutes,
  spokenWpm,
} from '@katib/core'
import { deliverablesProfileFor, projectTypeFor } from '@katib/packs'
import { promotedShortSectionIds, projectTypeIdOf } from '@katib/core'
import { autoDir, passageLang, Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { BasisCard } from '@/shared/BasisCard'
import { MarkedText } from '@/shared/MarkedText'
import { Tooltip } from '@/shared/Tooltip'
import { roleLabel } from './InspectorTab'
import './clips.css'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { useWrites } from '@/shared/projectLimit'

/**
 * The Shorts lens (surface brief 002) — the other half of a Short mark. A marker you
 * cannot play back is half a feature (ADR 0008), so marking a moment and READING the
 * marked material end to end ship together. The module and its symbols keep the `reel`
 * id; every word a writer reads here says "Short" (ADR 0030, label-only).
 *
 * It is the Outline's sibling: a derived read view over the one continuous page
 * (ADR 0003), never a mode that gates editing. Where the Outline collapses every section
 * to a row, Reels does the opposite — it drops every section that ISN'T marked and
 * reads the ones that are, in document order, in full, as one continuous piece. That
 * is the honest answer to "what would the short actually be?".
 *
 * The header carries the same two facts the status bar carries, measured over the
 * marked material only: how many words, and how long it runs at the format's own
 * tempo. Both come from the core's length engine — the same proxy, never a score
 * (ADR 0004). Each clip then carries its OWN estimated duration beside its heading,
 * because a writer comparing four marked shorts cannot do it from one total (QA 17);
 * the per-clip figures are the same function the header's total reduces over, so the
 * parts always add up to the whole (ADR 0030).
 *
 * Each clip's heading has a quiet "Open" that leaves the lens and drops the writer into
 * that section in the editable page, so a read-through can turn straight back into work.
 *
 * Precedent: research/marker-panels-and-selects-reels.md — the editorial "stringout" /
 * "selects reel" (marked moments played back continuous, in order), the form this
 * lens transcribes.
 */
interface ReelsLensProps {
  /** Leave the lens and reveal this section in the editable manuscript. */
  onPick: (id: string) => void
}

export function ReelsLens({ onPick }: ReelsLensProps) {
  const edits = useWrites()
  // The lens reads the live document straight off the session (the same shortcut the
  // Inspector's Takes group and the Cuts tray take), so the marked set can never drift
  // out of step with the page — there is one copy of the truth.
  const { activeDocument, activeFormat, activeProject, documents, promoteShort, projectLanguage } = useStudio()
  // The writer's own pace, before any early return — a hook may not sit behind a
  // conditional. The clips below and the header above them use the same value.
  const { pace } = usePreferences()
  if (!activeDocument) return null

  const clips = reelSections(activeDocument)

  /**
   * Making a Short its own document (ADR 0037 §4) — offered here because this is the
   * surface that already shows one marked short as a whole thing: its words, its
   * length, and (through the Clips panel beside it) its title, cover line and caption.
   *
   * The Format it becomes and the words on the button are pack DATA, so a production
   * kind that promotes nowhere simply shows no button rather than one that fails.
   */
  const projectType = projectTypeFor(activeProject ? projectTypeIdOf(activeProject) : null)
  const shortDocument = deliverablesProfileFor(projectType.deliverablesProfileId)?.shortDocument
  // Read from the documents themselves, so deleting a promoted Short makes its section
  // promotable again with nothing to clean up.
  const alreadyPromoted = promotedShortSectionIds(activeDocument.id, documents)

  if (clips.length === 0) {
    return (
      <p className="ed-reels-none">
        Nothing marked as a Short yet. Mark a moment from the Inspector, and it will read
        through here.
      </p>
    )
  }

  // The pace the whole document is spoken at: the writer's own where they set one, and
  // otherwise the Format's labelled speaking clock. The header's total and each clip's
  // own figure below are counted at the SAME pace, so they cannot disagree (ADR 0030).
  const tempo = spokenWpm(activeDocument, activeFormat, pace)
  // The header is measured in the SHORTS' own unit — mm:ss — not the document's. The
  // document's Format says "run-min", which rounded a real 24 seconds of marked
  // material to "0 min run" while the clips beneath it read 0:21 and 0:03. A total
  // that disagrees with its own parts is the same defect QA 17 reported one level up,
  // and mm:ss is the unit the packs already give a short (`format.short-video`).
  // Led by that unit, as every length the studio states is (the phone design's Part 2,
  // decision 3): "0:45 · 112 words".
  const readout = formatLengthFigure(
    reelWordCount(activeDocument),
    reelRuntimeMinutes(activeDocument, tempo, activeFormat),
    'sec',
  )
  // The honest clock (ADR 0042 §1): the SAME sentence every other pace-bearing surface
  // states — `basis.wpm` always equals `tempo` above. Promoted from a hover-only
  // tooltip to a basis card (ADR 0079, IDE-039): the total was previously invisible on
  // touch and undiscoverable, exactly the disclosure gap the spreadsheet formula bar
  // convention closes.
  const basis = paceBasis(activeDocument, activeFormat, pace)

  return (
    <div className="ed-reels">
      <div className="w-meta ed-reels-head">
        <span>
          {clips.length} {clips.length === 1 ? 'Short' : 'Shorts'} marked
        </span>
        <BasisCard basis={paceValueBasis(basis)} label="Shorts total">
          <span className="ed-reels-readout">{readout}</span>
        </BasisCard>
      </div>

      {clips.map((section) => {
        const label = section.title.trim() || 'Untitled section'
        // The role's word is the page's, in the project's language, and a role that
        // language's structure names no part for has none (ADR 0243 §2).
        const roleWord = section.role ? roleLabel(section.role, activeFormat, projectLanguage.language) : ''
        // WHERE this short appears in the video (ADR 0051): front time — the sum of the
        // estimated lengths of every section before it, at the SAME pace the duration
        // beside it uses. An estimate stacked on estimates, so it wears a `~` and says so.
        const positionSeconds = sectionFrontTimeSeconds(
          activeDocument,
          section,
          tempo,
          activeFormat,
        )
        const positionStamp = formatChapterStamp(positionSeconds)
        return (
          <article key={section.id} className="ed-reels-clip">
            <div className="ed-reels-heading" dir={directionOfText(section.title || section.body) ?? undefined}>
              {/* The Format's own human label for the slot, never the raw internal id
                  — the same answer the manuscript's heading gives. */}
              {roleWord ? (
                <span className="ed-section-marker" lang={passageLang(roleWord)}>
                  {roleWord}
                </span>
              ) : null}
              <Words as="h2" className="w-view-title ed-reels-title">
                {label}
              </Words>
              {/* THIS clip's estimated length, so four marked moments can be compared
                  side by side instead of one at a time from the Inspector (QA 17). */}
              <span className="w-stamp ed-reels-clock">
                {formatSeconds(
                  sectionPlayableRuntimeMinutes(activeDocument, section, tempo, activeFormat) * 60,
                )}
              </span>
              {/* …and WHERE it appears — front time, the rundown convention (ADR 0051). */}
              <span
                className="w-stamp ed-reels-position"
                title={`Estimated position — about ${positionStamp} into the video. It adds up the estimated lengths of the sections before it, so the further down the script, the rougher.`}
                aria-label={`Appears at about ${positionStamp} into the video`}
              >
                {formatFrontTime(positionSeconds)}
              </span>
              <button
                type="button"
                className="ed-control ed-reels-open"
                aria-label={`Open ${label} in the page`}
                onClick={() => onPick(section.id)}
              >
                Open
              </button>
              {/* Greyed, never hidden, once this short already has a document — the
                  command registry's own rule for an action that does not apply
                  (ADR 0013). Hiding it would make the writer wonder where it went. */}
              {shortDocument ? (
                <Tooltip
                  label={
                    alreadyPromoted.has(section.id)
                      ? 'This short already has its own document in this project.'
                      : shortDocument.note
                  }
                >
                  <button
                    type="button"
                    className="ed-control ed-reels-open"
                    aria-label={`${shortDocument.action}: ${label}`}
                    {...edits.press(() => void promoteShort(section.id), alreadyPromoted.has(section.id))}
                  >
                    {alreadyPromoted.has(section.id) ? 'Already a document' : shortDocument.action}
                  </button>
                </Tooltip>
              ) : null}
            </div>
            {section.body.trim() ? (
              /* A read view of the writer's own words shows the writer's own formatting
                 (ADR 0035 §6) — the same rule the prompter and the handoff preview keep. */
              <p className="ed-reels-body" {...autoDir(section.body)}>
                <MarkedText text={section.body} marks={marksOf(section)} />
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
