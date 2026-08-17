import { Fragment, type CSSProperties, type ReactNode, useMemo } from 'react'
import {
  formatHeldSeconds,
  heldBeatsForSection,
  reelSections,
  type StudioDocument,
  type TimelineLane,
} from '@katib/core'
import { Bidi } from '@katib/ui'

/** Labels belong beside their data, never in the pack: packs choose lanes, not chrome copy. */
const LANE_LABELS: Record<TimelineLane, string> = {
  sections: 'Sections',
  threads: 'Threads',
  promises: 'Promises',
  curves: 'Curves',
  reels: 'Reels',
  'held-beats': 'Held beats',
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
}

function SectionCard({ id, title, body, meta, onJump }: SectionCardProps) {
  const line = openingLine(body)
  return (
    <button type="button" className="ed-timeline-card" aria-label={`Open ${title}`} onClick={() => onJump(id)}>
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
export function TimelineLanes({ document, lanes, onJump, renderCurve }: TimelineLanesProps) {
  // A malformed third-party pack should not duplicate a lane, but its declaration order
  // otherwise remains authoritative.
  const declared = useMemo(
    () => [...new Set(lanes)].filter((lane) => Object.hasOwn(LANE_LABELS, lane)),
    [lanes],
  )
  const sectionsById = useMemo(() => new Map(document.sections.map((section) => [section.id, section])), [document.sections])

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
                    <SectionCard key={section.id} id={section.id} title={sectionTitle(section.title)} body={section.body} onJump={onJump} />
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
                <p className="w-empty ed-timeline-empty">No thread tags yet.</p>
              ) : (
                <div className="ed-timeline-track">
                  {tagged.map((section) => (
                    <SectionCard
                      key={section.id}
                      id={section.id}
                      title={sectionTitle(section.title)}
                      body={section.body}
                      onJump={onJump}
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
                      style={{ '--held-width': `${9 + Math.min(30, beat.durationSeconds) * 0.15}rem` } as CSSProperties}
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

        const reels = reelSections(document)
        return (
          <Lane key={lane} lane={lane}>
            {reels.length === 0 ? (
              <p className="w-empty ed-timeline-empty">No moments marked for reels yet.</p>
            ) : (
              <div className="ed-timeline-track">
                {reels.map((section) => (
                  <SectionCard key={section.id} id={section.id} title={sectionTitle(section.title)} body={section.body} onJump={onJump} />
                ))}
              </div>
            )}
          </Lane>
        )
      })}
    </div>
  )
}
