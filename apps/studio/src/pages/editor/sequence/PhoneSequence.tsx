/**
 * THE SEQUENCE ON A PHONE (ADR 0247 P3F; the phone design's §7.18, mocks 69, 70): a plain
 * list of the job's steps in order, each row the title, the derived "Day N" and the reason
 * (`ListRow`'s three lines); no create button, the rows come from the job's own documents
 * the way the desk's `<ol>` does. A step's own record: "Open '[title]'" pushes to the
 * document itself; "Days after the one before" as a `Stepper` row, asked of every step but
 * the first (Kit's own rule, `SequenceView.tsx`); "Why this one is here" as a field;
 * "Previous [step] · Next [step]" at the foot, the pack's own word for a step
 * (`profile.stepNoun`), never the Campaign's alone. Built on `InstrumentScreen`,
 * `PhonePronunciation.tsx`'s own idiom for a project-level list-and-record; the numeric
 * control is `PhoneScreenNotes.tsx`'s own `Stepper`-in-a-row.
 *
 * GROUNDED (the owner's rule, 2026-09-28): `onSetGap`/`onSetReason` are `setSequenceStep`
 * (ADR 0205) — the SAME job-wide two-branch write P3F already traced for Names and terms
 * and Keywords: the open document's own step goes through the ordinary edit door, so Undo
 * reaches it; every other step is saved straight to the repository with its own restorable
 * version. Nothing here opens a second save or undo path; a step's gap and reason are read
 * back from `rows`, never held in a draft of their own, so what shows is always what the
 * documents say.
 */
import { useState } from 'react'
import { type SequenceRow } from '@katib/core'
import { type SequenceProfile } from '@katib/packs'
import { PhoneField, Stepper } from '@/shared/phone/controls'
import { DockedToolbar } from '@/shared/phone/DockedToolbar'
import { backTo } from '@/shared/phone/phoneWords'
import { Facts, ListGroup, ListRow, PlainList } from '@/shared/phone/rows'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { EmptyLine, InstrumentScreen } from '../deliverables/phoneInstrument'
import type { SequenceViewProps } from './SequenceView'
import { useWhen } from './when'

export interface PhoneSequenceSeam {
  /** Back from the list: the project's own screen. */
  back: TopBarBack
}

export interface PhoneSequenceProps extends SequenceViewProps {
  phone: PhoneSequenceSeam
}

export function PhoneSequence({ profile, rows, onOpen, onSetGap, onSetReason, phone }: PhoneSequenceProps) {
  const [openId, setOpenId] = useState<string | null>(null)
  const whenOf = useWhen()
  const index = rows.findIndex((row) => row.id === openId)

  if (index >= 0) {
    const row = rows[index]!
    return (
      <SequenceStep
        key="record"
        row={row}
        stepNoun={profile.stepNoun}
        first={index === 0}
        last={index === rows.length - 1}
        onOpen={() => onOpen(row.id)}
        onStep={(by) => setOpenId(rows[index + by]?.id ?? row.id)}
        onClose={() => setOpenId(null)}
        onSetGap={(days) => onSetGap(row.id, days)}
        onSetReason={(reason) => onSetReason(row.id, reason)}
      />
    )
  }

  return (
    <InstrumentScreen title="Sequence" back={phone.back} helpTopic="sequence">
      {rows.length === 0 ? (
        // The tree's own empty-branch sentence for the same list, word for word
        // (`projectTreeModel.ts`'s `EMPTY_NOTES`), the desk's own words (ADR 0046).
        <EmptyLine>No {profile.stepNoun.many} yet — File &gt; Add document starts one.</EmptyLine>
      ) : (
        <PlainList>
          {rows.map((row) => (
            <ListRow
              key={row.id}
              title={row.title}
              detail={whenOf(row).length > 0 ? <Facts facts={whenOf(row)} /> : undefined}
              extra={row.reason || undefined}
              chevron
              onPress={() => setOpenId(row.id)}
            />
          ))}
        </PlainList>
      )}
    </InstrumentScreen>
  )
}

interface SequenceStepProps {
  row: SequenceRow
  stepNoun: SequenceProfile['stepNoun']
  first: boolean
  last: boolean
  onOpen: () => void
  onStep: (by: -1 | 1) => void
  onClose: () => void
  onSetGap: (days: number | null) => void
  onSetReason: (reason: string) => void
}

function SequenceStep({ row, stepNoun, first, last, onOpen, onStep, onClose, onSetGap, onSetReason }: SequenceStepProps) {
  const gap = row.gapDays ?? 0

  return (
    <InstrumentScreen
      key="record"
      title={row.title}
      back={{ accessibleName: backTo('Sequence'), onBack: onClose }}
      helpTopic="sequence"
      pushed
    >
      <PlainList>
        <ListRow title={`Open “${row.title}”`} chevron onPress={onOpen} />
      </PlainList>

      {first ? null : (
        <ListGroup>
          <ListRow
            title="Days after the one before"
            trailing={
              <Stepper
                value={row.gapDays === undefined ? 'Not set' : String(row.gapDays)}
                decrementLabel="Fewer days after the one before"
                incrementLabel="More days after the one before"
                canDecrement={gap > 0}
                onDecrement={() => onSetGap(Math.max(0, gap - 1))}
                onIncrement={() => onSetGap(gap + 1)}
              />
            }
          />
        </ListGroup>
      )}

      <div className="phone-fields">
        <PhoneField label="Why this one is here" multiline enterKeyHint="done" value={row.reason} onChange={onSetReason} />
      </div>

      <DockedToolbar
        label={row.title}
        start={{ label: `Previous ${stepNoun.one}`, onPress: () => onStep(-1), disabled: first }}
        end={{ label: `Next ${stepNoun.one}`, onPress: () => onStep(1), disabled: last }}
      />
    </InstrumentScreen>
  )
}
