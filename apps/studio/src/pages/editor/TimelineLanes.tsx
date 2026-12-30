import { type CSSProperties, type ReactNode, useMemo } from 'react'
import { formatHeldSeconds, formatSeconds, type DocTakes, type Format, type StudioDocument, type TimelineLane } from '@katib/core'
import { Bidi, Words } from '@katib/ui'
import { Tooltip } from '@/shared/Tooltip'
import type { CanvasBodySelection } from './canvas/useProseCanvas'
import { exposureSpans, LANE_EMPTY, LANE_LABELS, laneCards } from './timelineCards'
import { useFetched } from './useFetched'

const loadMotifs = () => import('./motifsGroup')

/*
 * What each lane holds, in what order, in which words, and what an empty lane says are
 * `timelineCards.ts`, shared with a phone's Rhythm (`pages/phone/reviewSheet.tsx`), which lists
 * the same cards as rows. This file draws them as a timeline.
 */

/**
 * A CARD'S WIDTH IS ITS DURATION (N5, design audit §C).
 *
 * The audit's "underpowered" finding: every lane was a carousel of fixed 13rem cards,
 * so a forty-second section and a four-second one drew identically and the shelf read
 * as six stacked lists rather than as one instrument. A real timeline encodes the clock
 * in horizontal size — that is the single thing that makes it a timeline.
 *
 * Held Beats already did this (`--held-width`, the one lane that behaved), so this is
 * that precedent generalised rather than a new idea: ONE `--lane-width` property, one
 * ramp, one clamp in CSS. Nothing new is computed and nothing new is stored — the
 * seconds come from the speaking clock the studio already shows in the status bar and
 * the Inspector (`runtimeMinutesForText` at the Format's own tempo), so a card's width
 * and the document's runtime can never disagree.
 *
 * It is a PROPORTION, not a measurement: the ramp is clamped at both ends so a
 * one-word section is still readable and a very long one cannot run off the shelf. A
 * width is a reading aid here, never a number the writer is asked to trust — the honest
 * figure stays the labelled clock (ADR 0004).
 */
const LANE_WIDTH_MIN_REM = 9
const LANE_WIDTH_MAX_REM = 14
/** Seconds beyond which a card stops growing — past this, cards would only shrink text. */
const LANE_WIDTH_CAP_SECONDS = 120

function laneWidth(seconds: number): string {
  const span = LANE_WIDTH_MAX_REM - LANE_WIDTH_MIN_REM
  const share = Math.min(Math.max(seconds, 0), LANE_WIDTH_CAP_SECONDS) / LANE_WIDTH_CAP_SECONDS
  return `${(LANE_WIDTH_MIN_REM + span * share).toFixed(2)}rem`
}

interface TimelineLanesProps {
  /** The one live manuscript — lanes are derived, read-only views over it. */
  document: StudioDocument
  /** Declared by the active format; declaration order is the shelf order. */
  lanes: readonly TimelineLane[]
  /** The Editor page owns selection and scrolling; rows only use its established seam. */
  onJump: (sectionId: string) => void
  /** A motif's tick goes to its words (ADR 0257 VD-16). */
  onGoToWords?: (words: CanvasBodySelection) => void
  /** Curves already have a shipping derivation; the foundation only gives it a configured home. */
  renderCurve: () => ReactNode
  /**
   * The alternates, for the Takes lane. They live in their own store rather than on the
   * document, which is why this is a second prop and not another read off `document`.
   */
  takes: DocTakes
  /** The Format's spoken tempo — what turns a section's words into a card width. */
  tempoWpm: number
  /**
   * The ladder this Format declares, by id (`Format.sectionLadderId`, ADR 0216) — what
   * the `stages` lane resolves its rung labels through. A prop rather than another read
   * off `document`, for the Takes store's own reason: the rungs are pack data, not the
   * writer's manuscript, and this component keeps knowing nothing about any vocabulary
   * until it is handed one. Absent on every Format that declares no ladder.
   */
  ladderId?: string
  /** The document's Format, whose parts may have a length of their own (ADR 0238). */
  format?: Format | null
}

interface SectionCardProps {
  id: string
  title: string
  /** The card's opening line, empty when nothing is written (`openingLine` in `timelineCards.ts`). */
  line: string
  meta?: ReactNode
  onJump: (id: string) => void
  /** Seconds this card stands for. Omitted where a card is not a stretch of time. */
  seconds?: number
}

function SectionCard({ id, title, line, meta, onJump, seconds }: SectionCardProps) {
  // The card's WIDTH is the only place its duration lives (§ above) — a value encoded
  // purely as CSS is invisible to a screen reader, so it rides in the label too, the
  // same "value in the label" rule TensionStrip and the held-beats card already follow.
  const label = seconds === undefined ? `Open ${title}` : `Open ${title} — ${formatSeconds(seconds)}`
  return (
    <button
      type="button"
      className="ed-timeline-card"
      aria-label={label}
      // A card with no duration keeps the CSS default width — the property is simply
      // absent rather than set to a fallback, so the stylesheet stays the one place the
      // default lives.
      style={seconds === undefined ? undefined : ({ '--lane-width': laneWidth(seconds) } as CSSProperties)}
      onClick={() => onJump(id)}
    >
      <Words className="w-row-title ed-timeline-card-title">{title}</Words>
      {line ? <Words className="w-prose ed-timeline-card-line">{line}</Words> : <span className="w-empty ed-timeline-card-empty">Nothing written yet.</span>}
      {meta ? <span className="w-meta ed-timeline-card-meta">{meta}</span> : null}
    </button>
  )
}

function Lane({ lane, children }: { lane: TimelineLane; children: ReactNode }) {
  return (
    <section className={`ed-timeline-lane ed-timeline-lane--${lane}`} data-timeline-lane={lane}>
      <h3 className="w-card-title ed-timeline-lane-title">{LANE_LABELS[lane]}</h3>
      {children}
    </section>
  )
}

/**
 * The Shelf's deliberately thin Timeline foundation. It adds no writer state, controls,
 * filters, or ordering: every lane is a compact, jumpable reading of existing document
 * data, and a format can expose only the lanes it explicitly declares.
 */
export function TimelineLanes({
  document,
  lanes,
  onJump,
  onGoToWords,
  renderCurve,
  takes,
  tempoWpm,
  ladderId,
  format,
}: TimelineLanesProps) {
  // A malformed third-party pack should not duplicate a lane, but its declaration order
  // otherwise remains authoritative.
  const declared = useMemo(
    () => [...new Set(lanes)].filter((lane) => Object.hasOwn(LANE_LABELS, lane)),
    [lanes],
  )

  /**
   * EXPOSURE — the footage-coverage bar's own clock (P7 Feature B, ADR 0095). Computed
   * only when the lane is actually declared, so a Format without it pays nothing. Held
   * silence is folded in only when this Format also declares `held-beats`, read from the
   * already-declared list rather than a second `format` prop (`exposureSpans`).
   */
  const hasExposureLane = declared.includes('exposure')
  const exposure = useMemo(
    () => (hasExposureLane ? exposureSpans(document, { tempoWpm, heldDeclared: declared.includes('held-beats') }) : null),
    [hasExposureLane, document, tempoWpm, declared],
  )

  const marked = declared.includes('motifs') && !!document.motifs
  const motifs = useFetched(marked, loadMotifs)

  if (declared.length === 0) return null
  const context = { takes, tempoWpm, ladderId, format }

  return (
    <div className="ed-timeline" aria-label="Timeline lanes">
      {declared.map((lane) => {
        if (lane === 'curves') return <Lane key={lane} lane={lane}>{renderCurve()}</Lane>

        if (lane === 'motifs') {
          return (
            <Lane key={lane} lane={lane}>
              {marked ? motifs && <motifs.MotifsLane onGo={onGoToWords} /> : <p className="w-empty ed-timeline-empty">{LANE_EMPTY.motifs}</p>}
            </Lane>
          )
        }

        if (lane === 'exposure') {
          const spans = exposure?.spans ?? []
          return (
            <Lane key={lane} lane={lane}>
              {spans.length === 0 ? (
                <p className="w-empty ed-timeline-empty">{LANE_EMPTY.exposure}</p>
              ) : (
                <>
                  <p className="w-note ed-exposure-caption">
                    Where footage is already marked, across the video&rsquo;s estimated
                    runtime.
                  </p>
                  <div className="ed-exposure-bar" aria-label="Footage across the runtime">
                    {spans.map((span) => (
                      // The same sentence rides in both the tooltip and the accessible name
                      // (ProjectBar's own "back" button does this) — the segment draws no
                      // visible text of its own, since most spans are too narrow to hold a label.
                      <Tooltip key={span.id} label={span.sentence}>
                        <button
                          type="button"
                          className="ed-exposure-segment"
                          style={{ '--exposure-left': `${span.left.toFixed(3)}%`, '--exposure-width': `${span.width.toFixed(3)}%` } as CSSProperties}
                          aria-label={span.sentence}
                          onClick={() => onJump(span.sectionId)}
                        />
                      </Tooltip>
                    ))}
                  </div>
                </>
              )}
            </Lane>
          )
        }

        const cards = laneCards(document, lane, context)
        return (
          <Lane key={lane} lane={lane}>
            {cards.length === 0 ? (
              <p className="w-empty ed-timeline-empty">{LANE_EMPTY[lane]}</p>
            ) : (
              <div className="ed-timeline-track">
                {cards.map((card) => {
                  if (card.kind === 'unavailable') {
                    return (
                      <div key={card.key} className="ed-timeline-card is-unavailable">
                        <span className="w-row-title ed-timeline-card-title">The setup section is gone.</span>
                        <Words className="w-prose ed-timeline-card-line">{card.line}</Words>
                      </div>
                    )
                  }
                  if (card.kind === 'held') {
                    return (
                      <button
                        key={card.key}
                        type="button"
                        className="ed-timeline-card ed-timeline-held"
                        // The lane that already worked this way, now on the shared property so
                        // every lane's width means the same thing. A held beat is EXACT declared
                        // silence rather than a spoken estimate, so it feeds its real seconds
                        // straight in (ADR 0017).
                        style={{ '--lane-width': laneWidth(card.seconds) } as CSSProperties}
                        aria-label={`Open ${card.title} — Held Beat ${formatHeldSeconds(card.seconds)}`}
                        onClick={() => onJump(card.sectionId)}
                      >
                        <Words className="w-row-title ed-timeline-card-title">{card.title}</Words>
                        <span className="w-meta ed-timeline-held-duration" dir="ltr">
                          Held in this Section · {formatHeldSeconds(card.seconds)}
                        </span>
                        {card.intention ? <Words className="w-prose ed-timeline-card-line">{card.intention}</Words> : null}
                      </button>
                    )
                  }
                  return (
                    <SectionCard
                      key={card.key}
                      id={card.sectionId}
                      // A promise's two ends say which they are before the title ("Setup — …").
                      title={card.end ? `${card.end} — ${card.title}` : card.title}
                      line={card.line}
                      onJump={onJump}
                      seconds={card.seconds}
                      meta={card.keywords ? card.keywords.map((keyword) => <Bidi key={keyword}>{keyword}</Bidi>) : card.meta}
                    />
                  )
                })}
              </div>
            )}
          </Lane>
        )
      })}
    </div>
  )
}
