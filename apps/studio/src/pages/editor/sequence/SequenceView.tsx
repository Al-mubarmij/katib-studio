import { useWrites } from '@/shared/projectLimit'
import { Suspense, lazy } from 'react'
import { type SequenceRow } from '@katib/core'
import { type SequenceProfile } from '@katib/packs'
import { Bidi, fieldDir } from '@katib/ui'
import { Facts } from '@/shared/phone/rows'
import { useCompactShell } from '@/shared/useCompactShell'
import type { PhoneSequenceSeam } from './PhoneSequence'
import { useWhen } from './when'

const PhoneSequence = lazy(() => import('./PhoneSequence').then((m) => ({ default: m.PhoneSequence })))

/**
 * The SEQUENCE node's view (ADR 0205) — the order a job's emails are meant to be read
 * in, the writer's spacing between them, and why each one is there.
 *
 * It plans; it does not send. An email's own day, hour and readers are shown where it has them
 * (ADR 0259 point 11) and set on the email; there is no time zone and no button that puts anything in anyone's inbox. The studio's place is
 * BEFORE the work goes out (CLAUDE.md's de-personalization rule (b)), and the spacing a
 * writer sets is part of what they hand over.
 *
 * THE FORM, transcribed rather than composed. Real sequence software splits into two
 * families (research/email-sequence-surfaces.md): a flowchart canvas whose gap is its
 * own node (ActiveCampaign, Klaviyo, Mailchimp, HubSpot, MailerLite, Beehiiv), and a
 * plain ordered LIST whose gap is a field on the email that follows it (Kit's
 * Sequences). This view takes the LIST, and the reason is that the canvas family's
 * nodes exist to carry what the studio deliberately has none of — branching on a
 * reader's behaviour, sends, tags, SMS — so a canvas here would be a diagram of one
 * straight line. Kit's own field is "the number of days between this email and the one
 * before it", and only its first email may start at nothing; both are taken as they
 * stand.
 *
 * TWO CONVENTIONS, KEPT APART. The same entry found that "Day 0 / Day 3 / Day 7" is how
 * writers PLAN a sequence in prose and templates, while every shipped tool's own FIELD
 * is a relative gap — and warned a build brief not to conflate them. So the field the
 * writer fills is the relative gap, and "Day 3" is DERIVED beside it and never stored
 * (`sequence.ts`). Where a gap above has not been set, the day is simply not shown:
 * nothing here invents a number to fill a column (ADR 0004).
 *
 * NO TOTAL. No surveyed builder shows a standing "N emails over M days" figure — that
 * framing lives in blog guides about sequences, never inside one — and the same entry
 * records that as an honest absence. This view does not add one.
 *
 * An `<ol>` because the order is part of what this says, and no visible ordinal because
 * no surveyed tool numbers the emails in its list — the day is what a reader looks for.
 * The first step is asked for no gap at all: Kit's own rule is that the first email is
 * the one that may start at nothing, and "Day 0" beside it says so without a sentence.
 *
 * Precedent: research/email-sequence-surfaces.md — Kit's linear Sequences list, whose
 * per-email "days between this email and the one before it" field and first-email-only
 * zero this transcribes; the derived "Day N" label is that entry's planning convention,
 * named there as a different thing from the field.
 */
export interface SequenceViewProps {
  profile: SequenceProfile
  /** The job's steps, in the project's own document order, already derived. */
  rows: readonly SequenceRow[]
  onOpen: (documentId: string) => void
  /** Days after the step before it. `null` clears it back to unsaid. */
  onSetGap: (documentId: string, days: number | null) => void
  onSetReason: (documentId: string, reason: string) => void
  /** The phone's own screen (ADR 0247 P3F), the Brief's own seam. */
  phone?: PhoneSequenceSeam
}

export function SequenceView(props: SequenceViewProps) {
  const compact = useCompactShell()
  if (compact && props.phone) {
    return (
      <Suspense fallback={null}>
        <PhoneSequence {...props} phone={props.phone} />
      </Suspense>
    )
  }
  return <DeskSequenceView {...props} />
}

function DeskSequenceView({ profile, rows, onOpen, onSetGap, onSetReason }: SequenceViewProps) {
  const edits = useWrites()
  const whenOf = useWhen()
  return (
    <div className="sq-view">
      <header className="sq-head">
        <h1 className="w-page-title sq-head__title">Sequence</h1>
      </header>

      {rows.length === 0 ? (
        // The tree's own empty-branch sentence for the same list, word for word
        // (`projectTreeModel.ts`'s `EMPTY_NOTES`), so one fact is said one way.
        <p className="w-empty sq-empty">
          No {profile.stepNoun.many} yet — File &gt; Add document starts one.
        </p>
      ) : (
        <ol className="sq-list">
          {rows.map((row, index) => {
            const gapId = `sq-gap-${row.id}`
            const reasonId = `sq-reason-${row.id}`
            return (
              <li className="sq-step" key={row.id}>
                <button type="button" className="sq-step__open" onClick={() => onOpen(row.id)}>
                  <Bidi className="w-row-title sq-step__title">{row.title}</Bidi>
                </button>
                {whenOf(row).length === 0 ? null : (
                  <p className="w-meta sq-step__day">
                    <Facts facts={whenOf(row)} />
                  </p>
                )}

                <div className="sq-step__fields">
                  {index === 0 ? null : (
                    <p className="sq-field">
                      <label className="w-label sq-field__label" htmlFor={gapId}>
                        Days after the one before
                      </label>
                      <input
                        id={gapId}
                        className="ed-input ed-input--well sq-field__days"
                        type="number"
                        min={0}
                        step={1}
                        inputMode="numeric"
                        value={row.gapDays === undefined ? '' : String(row.gapDays)}
                        {...edits.type((event) => {
                          const raw = event.target.value.trim()
                          onSetGap(row.id, raw === '' ? null : Number(raw))
                        })}
                      />
                    </p>
                  )}

                  <p className="sq-field sq-field--reason">
                    <label className="w-label sq-field__label" htmlFor={reasonId}>
                      Why this one is here
                    </label>
                    <input
                      id={reasonId}
                      className="ed-input ed-input--well sq-field__reason"
                      type="text"
                      {...fieldDir(row.reason)}
                      value={row.reason}
                      {...edits.type((event) => onSetReason(row.id, event.target.value))}
                    />
                  </p>
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
