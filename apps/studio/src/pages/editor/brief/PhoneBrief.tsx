/**
 * THE BRIEF ON A PHONE (ADR 0247 P3E; the phone design's §7.13, mocks 59, 60, 71a-71c): the
 * profile's own fields, in order, labels above and help under while focused (`PhoneField`'s
 * own rule, the desk's `br-field__help` behaviour reached without redrawing it); a run of
 * `choice` fields as rows in one card, each answer's name or "Not decided yet", a tap pushing
 * that field's own answers (`ChoiceRow`/`OptionList`, the seam `PhonePublish.tsx` already
 * uses for "Delivery language" and "Package for"); the read-back's own field followed by
 * "Mark confirmed" or "Confirmed on [day]"; More's "Fill from a file…", the outcome opening
 * as its own window with "Done" (§7.13).
 *
 * GROUNDED (the owner's rule, 2026-09-28): this screen writes through the SAME door the desk's
 * `DeskBriefView` already uses — `onEdit` (`editProjectBrief`), `onImportFile`
 * (`importProjectBrief`) and `onConfirmReadBack` (`confirmReadBack`), all three, in
 * `StudioProvider.tsx`, funnelled through the ONE `commitSnapshot` every project edit rides
 * (undo, the manuscript's dirty flag, and — for a shared project — the per-record sync
 * ADR 0236 §4 already describes). Nothing here opens a second door: no new save path, no new
 * undo path, no new sync path: it calls the three functions the desk already calls, unchanged.
 *
 * Gone from the phone (§7.13): the runtime-target pointer and "It pins to the promise strip
 * while you write." — both a desk-only header note with nowhere to sit on a phone's column.
 *
 * Built on `InstrumentScreen`, the same idiom `PhonePackaging.tsx` set for a project-level
 * instrument (ADR 0247 P3C).
 */
import { Suspense, lazy, useCallback, useState } from 'react'
import { briefField, setBriefField } from '@katib/core'
import { type BriefField } from '@katib/packs'
import { Bidi, autoDir } from '@katib/ui'
import { type BriefFileImportOutcome } from '@/features/session/StudioProvider'
import { BRIEF_FILES, chooseFile } from '@/shared/chooseFile'
import { ChoiceRow, OptionList, PhoneField } from '@/shared/phone/controls'
import { backTo } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { Sheet } from '@/shared/phone/Sheet'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { InstrumentScreen, PlainHeading, menuAct } from '../deliverables/phoneInstrument'
import { readableDay, type BriefViewProps } from './BriefView'
import { useWrites } from '@/shared/projectLimit'

// Must say a line at a time, where the lines are owed by some kinds of piece (ADR 0259 point 6).
const PhoneMustSay = lazy(() => import('./PhoneMustSay').then((m) => ({ default: m.PhoneMustSay })))
const PhoneMustSayLine = lazy(() => import('./PhoneMustSay').then((m) => ({ default: m.PhoneMustSayLine })))

export interface PhoneBriefSeam {
  /** Back from the Brief: the project's own screen. */
  back: TopBarBack
}

export interface PhoneBriefProps extends BriefViewProps {
  phone: PhoneBriefSeam
}

type Screen = { kind: 'overview' } | { kind: 'choice'; fieldId: string } | { kind: 'line'; row: number } | { kind: 'fill'; state: FillState }
type FillState = { kind: 'running' } | { kind: 'done'; outcome: BriefFileImportOutcome }

interface FieldGroup {
  kind: 'choices' | 'text' | 'lines'
  fields: BriefField[]
}

/** Consecutive fields of the same shape share one group — a run of `choice` fields draws as
 *  one card of rows (mock 71b's "What the reader already knows" beside "How worn the claims
 *  are"), a run of `line`/`block` fields as one run of plain fields (`.phone-fields`). */
function groupFields(fields: readonly BriefField[], linesId: string | undefined): readonly FieldGroup[] {
  const groups: FieldGroup[] = []
  for (const field of fields) {
    const kind: FieldGroup['kind'] = field.id === linesId ? 'lines' : field.shape === 'choice' ? 'choices' : 'text'
    const last = groups.at(-1)
    if (last && last.kind === kind) last.fields.push(field)
    else groups.push({ kind, fields: [field] })
  }
  return groups
}

function choiceAnswerLabel(field: BriefField, value: string): string {
  const chosen = (field.choices ?? []).find((choice) => choice.id === value)
  return chosen?.label ?? 'Not decided yet'
}

export function PhoneBrief(props: PhoneBriefProps) {
  const edits = useWrites()
  const { profile, brief, onEdit, onImportFile, readBackConfirmedOn, onConfirmReadBack, phone, prep } = props
  const [screen, setScreen] = useState<Screen>({ kind: 'overview' })

  const write = useCallback(
    (fieldId: string, text: string) => onEdit((current) => setBriefField(current, fieldId, text), `brief:${fieldId}`),
    [onEdit],
  )

  const runImport = useCallback(() => {
    void chooseFile(BRIEF_FILES).then((file) => {
      if (!file) return
      setScreen({ kind: 'fill', state: { kind: 'running' } })
      void onImportFile(file, profile.fields).then((outcome) => {
        setScreen({ kind: 'fill', state: { kind: 'done', outcome } })
      })
    })
  }, [onImportFile, profile.fields])

  const linesId = profile.mustSayKinds && profile.mustSayFieldId
  const linesLabel = profile.fields.find(({ id }) => id === linesId)?.label ?? ''
  if (screen.kind === 'line')
    return (
      <Suspense fallback={null}>
        <PhoneMustSayLine profile={profile} brief={brief} label={linesLabel} row={screen.row} onBack={() => setScreen({ kind: 'overview' })} />
      </Suspense>
    )

  if (screen.kind === 'choice') {
    const field = profile.fields.find((candidate) => candidate.id === screen.fieldId)
    const choices = field?.choices ?? []
    const back: TopBarBack = { accessibleName: backTo(profile.label), onBack: () => setScreen({ kind: 'overview' }) }
    return (
      <InstrumentScreen key="choice" title={field?.label ?? profile.label} back={back} helpTopic="brief" pushed>
        <OptionList
          legend={field?.label ?? profile.label}
          options={choices.map((choice) => ({ id: choice.id, label: choice.label, help: choice.help }))}
          value={field ? briefField(brief, field.id) || null : null}
          onChoose={(id) => {
            if (field) write(field.id, id)
            setScreen({ kind: 'overview' })
          }}
        />
      </InstrumentScreen>
    )
  }

  if (screen.kind === 'fill') {
    const running = screen.state.kind === 'running'
    const outcome = screen.state.kind === 'done' ? screen.state.outcome : null
    return (
      <Sheet
        open
        kind="window"
        title="Fill from a file"
        onClose={() => setScreen({ kind: 'overview' })}
        close={null}
        act={{ label: running ? 'Reading…' : 'Done', onAct: () => setScreen({ kind: 'overview' }), disabled: running }}
      >
        {outcome ? <FillOutcome outcome={outcome} /> : <p className="w-note phone-brief__reading">Reading…</p>}
      </Sheet>
    )
  }

  return (
    <InstrumentScreen
      title={profile.label}
      back={phone.back}
      helpTopic="brief"
      rows={[edits.row(menuAct('brief.fillFromFile', 'Fill from a file…', runImport)), ...(prep ? [menuAct('brief.prepSheet', 'Prep sheet', () => prep.onVisit({ ticked: [] }))] : [])]}
    >
      {groupFields(profile.fields, linesId).map((group, index) =>
        group.kind === 'lines' ? (
          <Suspense key="lines" fallback={null}>
            <PhoneMustSay profile={profile} brief={brief} label={linesLabel} onOpen={(row) => setScreen({ kind: 'line', row })} />
          </Suspense>
        ) : group.kind === 'choices' ? (
          <ListGroup key={`choices-${group.fields[0]?.id ?? index}`}>
            {group.fields.map((field) => (
              <ChoiceRow
                key={field.id}
                label={field.label}
                answer={choiceAnswerLabel(field, briefField(brief, field.id))}
                onPress={() => setScreen({ kind: 'choice', fieldId: field.id })}
              />
            ))}
          </ListGroup>
        ) : (
          <div className="phone-fields" key={`text-${group.fields[0]?.id ?? index}`}>
            {group.fields.map((field) => (
              <PhoneBriefField
                key={field.id}
                field={field}
                value={briefField(brief, field.id)}
                onChange={(text) => write(field.id, text)}
                readBack={
                  profile.readBackFieldId === field.id
                    ? { confirmedOn: readBackConfirmedOn, onConfirm: onConfirmReadBack }
                    : undefined
                }
              />
            ))}
          </div>
        ),
      )}
    </InstrumentScreen>
  )
}

function PhoneBriefField({
  field,
  value,
  onChange,
  readBack,
}: {
  field: BriefField
  value: string
  onChange: (text: string) => void
  readBack?: { confirmedOn: string | null; onConfirm: () => void }
}) {
  return (
    <>
      <PhoneField
        label={field.label}
        value={value}
        onChange={onChange}
        multiline={field.shape === 'block'}
        help={field.help}
        placeholder={field.placeholder}
      />
      {/* Nothing appears until there is something to have agreed to (the desk's own rule,
          `BriefView.tsx`'s `ReadBackMark`) — an empty restatement has no confirming in it. */}
      {readBack && value.trim() !== '' ? <ReadBackRow confirmedOn={readBack.confirmedOn} onConfirm={readBack.onConfirm} /> : null}
    </>
  )
}

/** "Mark confirmed", then "Confirmed on [day]" once pressed — the desk's own two states
 *  (`BriefView.tsx`'s `ReadBackMark`), as an act row rather than a bordered pill button, the
 *  shape a phone act already takes (`PhoneScreenNotes.tsx`'s "Pull the source's exact
 *  words"). Nothing here undoes it: ⌘Z and a rewritten restatement already do (the desk's
 *  own note, unchanged — this row only draws the two states, same as the desk's). */
function ReadBackRow({ confirmedOn, onConfirm }: { confirmedOn: string | null; onConfirm: () => void }) {
  return (
    <ListGroup>
      {confirmedOn === null ? (
        <ListRow title="Mark confirmed" tone="act" writes onPress={onConfirm} />
      ) : (
        <ListRow title={`Confirmed on ${readableDay(confirmedOn)}`} />
      )}
    </ListGroup>
  )
}

/**
 * The file's own facts, in the desk's own words (`BriefView.tsx`'s `BriefFileImport`, copied
 * rather than redrawn a second time, ADR 0046): what filled, what did not cross, and every
 * passage with no field to go to, under its own heading (§7.13).
 */
function FillOutcome({ outcome }: { outcome: BriefFileImportOutcome }) {
  if (!outcome.ok) return <p className="w-note phone-brief__fill-note">{outcome.reason}</p>
  return (
    <>
      <p className="w-note phone-brief__fill-note">
        {outcome.placed.length === 0
          ? 'Nothing in that file matched a field here.'
          : `Filled ${outcome.placed.length === 1 ? '1 field' : `${outcome.placed.length} fields`}: ${outcome.placed
              .map((row) => row.heading)
              .join(', ')}.`}
      </p>
      {outcome.left.length > 0 ? (
        <p className="w-note phone-brief__fill-note">Not brought across: {outcome.left.join('; ')}.</p>
      ) : null}
      {outcome.unplaced.length > 0 ? (
        <div className="phone-brief__unplaced">
          <PlainHeading>These have no field here. They are yours to place.</PlainHeading>
          {outcome.unplaced.map((row, index) => (
            <div className="phone-brief__unplaced-row" key={`${row.heading}-${index}`}>
              <p className="w-value phone-brief__unplaced-heading">
                <Bidi>{row.heading}</Bidi>
              </p>
              {row.reason === 'field-already-written' ? (
                <p className="w-note">You have already written this field.</p>
              ) : null}
              <p className="w-note phone-brief__unplaced-text" {...autoDir(row.text)}>
                {row.text}
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </>
  )
}
