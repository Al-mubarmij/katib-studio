import { useMemo } from 'react'
import { openingLikeness } from '@katib/core'
import { Bidi } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import './tension.css'

/**
 * The OPENING strip — a second row beneath the sentence-rhythm bars in the shelf's
 * Rhythm tab (ADR 0015). One block per section, its height showing how much of that
 * section's wording it shares with the piece's own opening.
 *
 * It is the SAME visual language as the rhythm strip above it: one soft colour for
 * every block, only height varies, sections running left to right, the plain number
 * beneath. And it is a LABELLED PROXY, never a verdict (ADR 0004) — the caption says
 * what was counted and says out loud that it is not a judgment. A section can read
 * nothing like the opening because it drifted, or because it is the turn the piece
 * needed; the strip counts, the writer decides.
 *
 * The maths is `openingLikeness` in @katib/core — the very same Dice similarity the
 * app already trusts to re-anchor Takes, pointed at a new question. Nothing new was
 * invented for it.
 *
 * It reads the open document straight off `useStudio()` (the same shortcut the
 * Inspector's Takes and Promises groups take), so nothing new has to be threaded down
 * through the Shelf.
 */

/** The track a block stands in. Short on purpose: the shelf now holds two rows. */
const TRACK_PX = 44
/** A visible tick even at a score of zero — an empty column would read as "missing". */
const MIN_PX = 3

function blockHeight(score: number): string {
  return `${Math.max(MIN_PX, Math.round(score * TRACK_PX))}px`
}

const percent = (score: number): number => Math.round(score * 100)

export function TensionStrip() {
  const { activeDocument } = useStudio()
  const strip = useMemo(
    () => (activeDocument ? openingLikeness(activeDocument) : null),
    [activeDocument],
  )

  const caption = 'How close each part reads to your opening — a rough proxy, not a judgment.'

  if (!strip || strip.openingWords === 0 || strip.sections.length === 0) {
    return (
      <div className="ed-tension is-empty">
        <p className="w-note ed-tension-caption">{caption}</p>
        <p className="w-empty ed-tension-empty">
          Write a little of the opening to compare the rest of the piece with it.
        </p>
      </div>
    )
  }

  return (
    <div className="ed-tension">
      <p className="w-note ed-tension-caption">{caption}</p>
      <div className="ed-tension-row">
        {strip.sections.map((entry) => {
          const title = entry.title.trim() || 'Untitled section'
          const value = percent(entry.score)
          return (
            <section
              key={entry.sectionId}
              className="ed-tension-section"
              aria-label={`${title} — ${value}% of its wording is shared with the opening`}
            >
              <span className="ed-tension-track" aria-hidden="true">
                <span className="ed-tension-block" style={{ blockSize: blockHeight(entry.score) }} />
              </span>
              <span className="w-meta ed-tension-value">
                {value}%{entry.isOpening ? ' · the opening' : ''}
              </span>
              <h4 className="w-row-title ed-tension-title">
                <Bidi>{title}</Bidi>
              </h4>
            </section>
          )
        })}
      </div>
      <p className="w-note ed-tension-method">
        Counted as shared wording between each part&rsquo;s first {strip.windowWords} words and
        the opening&rsquo;s (the title plus the first section). It measures words, not quality.
      </p>
    </div>
  )
}
