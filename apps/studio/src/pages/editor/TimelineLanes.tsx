import { Fragment, type CSSProperties, type ReactNode, useMemo } from 'react'
import {
  anchorForSection,
  derivedChapters,
  formatFrontTime,
  formatHeldSeconds,
  formatSeconds,
  heldBeatsForSection,
  keptTakesFor,
  reelSections,
  runtimeMinutesForText,
  type DocTakes,
  type StudioDocument,
  type TimelineLane,
} from '@katib/core'
import { ladderFor, ladderRungFor } from '@katib/packs'
import { Bidi } from '@katib/ui'
import { Tooltip } from '@/shared/Tooltip'
import { shotCoverage } from './preview'

/** Labels belong beside their data, never in the pack: packs choose lanes, not chrome copy. */
const LANE_LABELS: Record<TimelineLane, string> = {
  sections: 'Sections',
  threads: 'Keywords',
  promises: 'Promises',
  curves: 'Curves',
  // The lane id stays `reels`; the writer's word is "Shorts" (ADR 0030).
  reels: 'Shorts',
  'held-beats': 'Held beats',
  takes: 'Takes',
  // The awareness-ladder ribbon (ADR 0216). "Awareness" is the trade's own word for
  // this ladder and the word the Campaign brief already uses to a writer — "Advertising
  // calls these the stages of awareness" — so the lane, the Inspector's row and the
  // brief all say one thing (ADR 0039). Not "Stages": that would name the ladder's
  // rungs rather than what they are rungs OF, and it is the vaguer of the two.
  stages: 'Awareness',
  // Not "Coverage": that word is already the Coverage lens (sections linked to a
  // research Material, `CoverageView.tsx`) — a different fact entirely (ADR 0039,
  // ADR 0095). "Exposure" is the corpus's own settled name for this reading
  // (`research/coverage-and-exposure-views.md`) and collides with nothing shipped.
  exposure: 'Exposure',
}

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

/** The speaking clock for one section's words, in seconds, at the Format's tempo. */
function spokenSeconds(body: string, tempoWpm: number): number {
  return runtimeMinutesForText(body, tempoWpm) * 60
}

interface TimelineLanesProps {
  /** The one live manuscript — lanes are derived, read-only views over it. */
  document: StudioDocument
  /** Declared by the active format; declaration order is the shelf order. */
  lanes: readonly TimelineLane[]
  /** The Editor page owns selection and scrolling; rows only use its established seam. */
  onJump: (sectionId: string) => void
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
}

/** A short, neutral preview: enough to recognise a place without creating a second editor. */
function openingLine(body: string): string {
  const text = body.trim().replace(/\s+/g, ' ')
  if (!text) return ''
  const sentence = text.match(/^.*?[.!?](\s|$)/)?.[0]?.trim() ?? text
  const words = sentence.split(' ')
  return words.length > 12 ? `${words.slice(0, 12).join(' ')}…` : sentence
}

function sectionTitle(title: string): string {
  return title.trim() || 'Untitled section'
}

interface SectionCardProps {
  id: string
  title: string
  body: string
  meta?: ReactNode
  onJump: (id: string) => void
  /** Seconds this card stands for. Omitted where a card is not a stretch of time. */
  seconds?: number
}

function SectionCard({ id, title, body, meta, onJump, seconds }: SectionCardProps) {
  const line = openingLine(body)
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
      <Bidi className="w-row-title ed-timeline-card-title">{title}</Bidi>
      {line ? <Bidi className="w-prose ed-timeline-card-line">{line}</Bidi> : <span className="w-empty ed-timeline-card-empty">Nothing written yet.</span>}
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
  renderCurve,
  takes,
  tempoWpm,
  ladderId,
}: TimelineLanesProps) {
  // A malformed third-party pack should not duplicate a lane, but its declaration order
  // otherwise remains authoritative.
  const declared = useMemo(
    () => [...new Set(lanes)].filter((lane) => Object.hasOwn(LANE_LABELS, lane)),
    [lanes],
  )
  const sectionsById = useMemo(() => new Map(document.sections.map((section) => [section.id, section])), [document.sections])

  /**
   * EXPOSURE — the footage-coverage bar's own clock (P7 Feature B, ADR 0095). Computed
   * only when the lane is actually declared, so a Format without it pays nothing.
   *
   * The chapter list is the SAME derivation `previewChapters` (`./preview`) builds —
   * held silence folded in only when this Format also declares `held-beats`, mirrored
   * here from the already-declared `declared` list rather than a second `format` prop,
   * since the Shelf already threads exactly the lanes this Format declared. Reusing
   * `heldBeatsForSection` (already imported for the Held Beats lane above) keeps this
   * to ONE within-section arithmetic, not a second one.
   */
  const hasExposureLane = declared.includes('exposure')
  const exposureChapters = useMemo(
    () =>
      hasExposureLane
        ? derivedChapters(document, {
            speakingWpm: tempoWpm,
            heldSecondsForSection: (sectionId) =>
              declared.includes('held-beats')
                ? heldBeatsForSection(document, sectionId).reduce((total, beat) => total + beat.durationSeconds, 0)
                : 0,
          })
        : [],
    [hasExposureLane, document, tempoWpm, declared],
  )
  // `shotCoverage` is the one reader (ADR 0078) — not re-derived here.
  const exposureCoverage = useMemo(
    () => (hasExposureLane ? shotCoverage(document, exposureChapters, tempoWpm) : []),
    [hasExposureLane, document, exposureChapters, tempoWpm],
  )
  const exposureTotalSeconds = useMemo(() => {
    const last = exposureChapters.at(-1)
    return last ? last.startSeconds + last.durationSeconds : 0
  }, [exposureChapters])

  if (declared.length === 0) return null

  return (
    <div className="ed-timeline" aria-label="Timeline lanes">
      {declared.map((lane) => {
        if (lane === 'sections') {
          return (
            <Lane key={lane} lane={lane}>
              {document.sections.length === 0 ? (
                <p className="w-empty ed-timeline-empty">No sections yet.</p>
              ) : (
                <div className="ed-timeline-track">
                  {document.sections.map((section) => (
                    <SectionCard
                      key={section.id}
                      id={section.id}
                      title={sectionTitle(section.title)}
                      body={section.body}
                      onJump={onJump}
                      seconds={spokenSeconds(section.body, tempoWpm)}
                    />
                  ))}
                </div>
              )}
            </Lane>
          )
        }

        if (lane === 'threads') {
          const tagged = document.sections.filter((section) => (section.threads ?? []).length > 0)
          return (
            <Lane key={lane} lane={lane}>
              {tagged.length === 0 ? (
                <p className="w-empty ed-timeline-empty">No keywords yet.</p>
              ) : (
                <div className="ed-timeline-track">
                  {tagged.map((section) => (
                    <SectionCard
                      key={section.id}
                      id={section.id}
                      title={sectionTitle(section.title)}
                      body={section.body}
                      onJump={onJump}
                      seconds={spokenSeconds(section.body, tempoWpm)}
                      meta={(section.threads ?? []).map((thread) => <Bidi key={thread}>{thread}</Bidi>)}
                    />
                  ))}
                </div>
              )}
            </Lane>
          )
        }

        if (lane === 'promises') {
          const promises = [...(document.promises ?? [])].sort(
            (a, b) =>
              (document.sections.findIndex((section) => section.id === a.setupSectionId) + 1 || Number.MAX_SAFE_INTEGER) -
              (document.sections.findIndex((section) => section.id === b.setupSectionId) + 1 || Number.MAX_SAFE_INTEGER),
          )
          return (
            <Lane key={lane} lane={lane}>
              {promises.length === 0 ? (
                <p className="w-empty ed-timeline-empty">No promises marked yet.</p>
              ) : (
                <div className="ed-timeline-track">
                  {promises.map((promise) => {
                    const setup = sectionsById.get(promise.setupSectionId)
                    const payoff = promise.payoffSectionId ? sectionsById.get(promise.payoffSectionId) : undefined
                    if (!setup) {
                      return (
                        <Fragment key={promise.id}>
                          <div className="ed-timeline-card is-unavailable">
                            <span className="w-row-title ed-timeline-card-title">The setup section is gone.</span>
                            <Bidi className="w-prose ed-timeline-card-line">{promise.setupText}</Bidi>
                          </div>
                          {payoff ? (
                            <SectionCard
                              id={payoff.id}
                              title={`Payoff — ${sectionTitle(payoff.title)}`}
                              body={payoff.body}
                              onJump={onJump}
                              seconds={spokenSeconds(payoff.body, tempoWpm)}
                              meta="Payoff"
                            />
                          ) : null}
                        </Fragment>
                      )
                    }
                    return (
                      <Fragment key={promise.id}>
                        <SectionCard
                          id={setup.id}
                          title={`Setup — ${sectionTitle(setup.title)}`}
                          body={promise.setupText}
                          onJump={onJump}
                          seconds={spokenSeconds(setup.body, tempoWpm)}
                          meta={
                            payoff
                              ? 'Setup'
                              : promise.payoffSectionId
                                ? 'Payoff section is gone.'
                                : 'No payoff marked'
                          }
                        />
                        {payoff ? (
                          <SectionCard
                            id={payoff.id}
                            title={`Payoff — ${sectionTitle(payoff.title)}`}
                            body={payoff.body}
                            onJump={onJump}
                            seconds={spokenSeconds(payoff.body, tempoWpm)}
                            meta="Payoff"
                          />
                        ) : null}
                      </Fragment>
                    )
                  })}
                </div>
              )}
            </Lane>
          )
        }

        if (lane === 'curves') return <Lane key={lane} lane={lane}>{renderCurve()}</Lane>

        if (lane === 'held-beats') {
          const entries = document.sections.flatMap((section) =>
            heldBeatsForSection(document, section.id).map((beat) => ({ section, beat })),
          )
          return (
            <Lane key={lane} lane={lane}>
              {entries.length === 0 ? (
                <p className="w-empty ed-timeline-empty">No Held Beats added yet.</p>
              ) : (
                <div className="ed-timeline-track">
                  {entries.map(({ section, beat }) => (
                    <button
                      key={beat.id}
                      type="button"
                      className="ed-timeline-card ed-timeline-held"
                      // The lane that already worked this way, now on the shared
                      // property so every lane's width means the same thing. A held
                      // beat is EXACT declared silence rather than a spoken estimate,
                      // so it feeds its real seconds straight in (ADR 0017).
                      style={{ '--lane-width': laneWidth(beat.durationSeconds) } as CSSProperties}
                      aria-label={`Open ${sectionTitle(section.title)} — Held Beat ${formatHeldSeconds(beat.durationSeconds)}`}
                      onClick={() => onJump(section.id)}
                    >
                      <Bidi className="w-row-title ed-timeline-card-title">{sectionTitle(section.title)}</Bidi>
                      <span className="w-meta ed-timeline-held-duration" dir="ltr">
                        Held in this Section · {formatHeldSeconds(beat.durationSeconds)}
                      </span>
                      {beat.intention ? <Bidi className="w-prose ed-timeline-card-line">{beat.intention}</Bidi> : null}
                    </button>
                  ))}
                </div>
              )}
            </Lane>
          )
        }

        /**
         * TAKES — the alternates kept for each section, across the whole document (N5).
         *
         * The gap interaction QA finding 12 named exactly: threads, promises, held
         * beats and the Short mark all had a document-wide reading somewhere, and takes
         * had none — they were Inspector-only, one section at a time, so a writer could
         * not see where in the script they had been trying things out.
         *
         * It reads the same store the Inspector's own Takes group does, so there is no
         * second model of what a take is. Only KEPT takes are counted: a cut take is
         * still on disk and still restorable from the Inspector, but it is not an
         * alternate the writer is currently weighing, and a count that included them
         * would overstate what is in play. Sections with none are left out — this is a
         * lane about where the alternates ARE.
         */
        if (lane === 'takes') {
          const withTakes = document.sections
            .map((section) => {
              const anchor = anchorForSection(takes, section.id)
              return { section, kept: anchor ? keptTakesFor(takes, anchor.id) : [] }
            })
            .filter((row) => row.kept.length > 0)
          return (
            <Lane key={lane} lane={lane}>
              {withTakes.length === 0 ? (
                <p className="w-empty ed-timeline-empty">
                  No takes yet. File a take on a section to keep a version of it.
                </p>
              ) : (
                <div className="ed-timeline-track">
                  {withTakes.map(({ section, kept }) => (
                    <SectionCard
                      key={section.id}
                      id={section.id}
                      title={sectionTitle(section.title)}
                      body={section.body}
                      onJump={onJump}
                      seconds={spokenSeconds(section.body, tempoWpm)}
                      meta={`${kept.length} ${kept.length === 1 ? 'take' : 'takes'}`}
                    />
                  ))}
                </div>
              )}
            </Lane>
          )
        }

        /*
         * THE AWARENESS-LADDER RIBBON (ADR 0216) — the page's blocks in document order,
         * each showing the rung of the reader's ladder the writer marked it for.
         *
         * A long persuasive page is a stage-sequenced argument, and this is the reading
         * that shows the sequence: where the page starts, where it moves, and whether it
         * doubles back. The archive's own mapping of that overlay onto this studio is a
         * lane here rather than a new strip beside the writing
         * (`research-2026-08-11-copywriting-deliverables.md` line 183).
         *
         * A block the writer has NOT marked is left out, exactly as an untagged section
         * is left out of `threads` — this is a lane about where the marks ARE. Nothing
         * counts them, nothing says a rung is missing, and no order is called wrong: a
         * coverage meter over these marks is the one thing this lane refuses, because
         * the copywriting corpus found no real tool that scores a draft's structural
         * coverage and ADR 0004 forbids inventing one
         * (`research/copywriting-studio-features.md`).
         */
        if (lane === 'stages') {
          const ladder = ladderFor(ladderId)
          const marked = document.sections.filter((section) => section.stage !== undefined)
          return (
            <Lane key={lane} lane={lane}>
              {marked.length === 0 ? (
                <p className="w-empty ed-timeline-empty">
                  No blocks marked yet. Say who a block is written for in the Inspector.
                </p>
              ) : (
                <div className="ed-timeline-track">
                  {marked.map((section) => (
                    <SectionCard
                      key={section.id}
                      id={section.id}
                      title={sectionTitle(section.title)}
                      body={section.body}
                      onJump={onJump}
                      seconds={spokenSeconds(section.body, tempoWpm)}
                      // A rung this build cannot resolve shows its stored id rather than
                      // nothing: the writer's mark is still theirs, and a blank card
                      // would read as an unmarked block.
                      meta={ladderRungFor(ladder, section.stage)?.label ?? section.stage}
                    />
                  ))}
                </div>
              )}
            </Lane>
          )
        }

        if (lane === 'exposure') {
          return (
            <Lane key={lane} lane={lane}>
              {exposureCoverage.length === 0 || exposureTotalSeconds <= 0 ? (
                <p className="w-empty ed-timeline-empty">No footage marked yet.</p>
              ) : (
                <>
                  <p className="w-note ed-exposure-caption">
                    Where footage is already marked, across the video&rsquo;s estimated
                    runtime.
                  </p>
                  <div className="ed-exposure-bar" aria-label="Footage across the runtime">
                    {exposureCoverage.map((shot) => {
                      const left = Math.min(100, Math.max(0, (shot.coverage.start / exposureTotalSeconds) * 100))
                      const width = Math.min(100 - left, Math.max(0, (shot.coverage.duration / exposureTotalSeconds) * 100))
                      const what = shot.row.visual.trim() || 'Untitled shot'
                      // The same sentence rides in both the tooltip and the accessible
                      // name (ProjectBar's own "back" button does this) — the segment
                      // draws no visible text of its own, since most spans are too
                      // narrow to hold a label. Position carries the `~` (ADR 0004/0051):
                      // it is a cumulative estimate. Length does not — the studio's own
                      // established convention for a spoken-length figure (every other
                      // card's own `seconds` label above).
                      const sentence = `${what} — about ${formatFrontTime(shot.coverage.start)} into the video, about ${formatSeconds(shot.coverage.duration)} of footage`
                      return (
                        <Tooltip key={shot.id} label={sentence}>
                          <button
                            type="button"
                            className="ed-exposure-segment"
                            style={{ '--exposure-left': `${left.toFixed(3)}%`, '--exposure-width': `${width.toFixed(3)}%` } as CSSProperties}
                            aria-label={sentence}
                            onClick={() => onJump(shot.row.anchor.sectionId)}
                          />
                        </Tooltip>
                      )
                    })}
                  </div>
                </>
              )}
            </Lane>
          )
        }

        const reels = reelSections(document)
        return (
          <Lane key={lane} lane={lane}>
            {reels.length === 0 ? (
              <p className="w-empty ed-timeline-empty">Nothing marked as a Short yet.</p>
            ) : (
              <div className="ed-timeline-track">
                {reels.map((section) => (
                  <SectionCard
                    key={section.id}
                    id={section.id}
                    title={sectionTitle(section.title)}
                    body={section.body}
                    onJump={onJump}
                    seconds={spokenSeconds(section.body, tempoWpm)}
                  />
                ))}
              </div>
            )}
          </Lane>
        )
      })}
    </div>
  )
}
