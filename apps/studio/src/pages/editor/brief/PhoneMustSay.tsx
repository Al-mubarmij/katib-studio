/**
 * MUST SAY ON A PHONE (ADR 0259 point 6): the Brief's lines as rows, each with the pieces that owe it, and a
 * line as a screen of its own: its words, a switch for each kind of piece, and the pages with whether each
 * says it.
 *
 * Precedent: `reference/patterns/a-line-and-the-pieces-that-owe-it.md`.
 */
import { useEffect, useRef } from 'react'
import type { Brief } from '@katib/core'
import type { BriefProfile } from '@katib/packs'
import { PhoneField, SwitchRow } from '@/shared/phone/controls'
import { backTo } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { useWrites } from '@/shared/projectLimit'
import { DESTRUCTIVE_ROWS, InstrumentScreen, menuAct, REMOVE_ROW } from '../deliverables/phoneInstrument'
import { useMustSay } from './mustSay'
import { OwedBy } from './OwedBy'

interface Props {
  profile: BriefProfile
  brief: Brief
}

/** `onOpen` is a press on a line, by its place; one past the last is a new line. */
export function PhoneMustSay({ profile, brief, label, onOpen }: Props & { label: string; onOpen: (row: number) => void }) {
  const { lines, namesOf } = useMustSay(profile, brief)
  return (
    <ListGroup heading={label}>
      {lines.map((line, row) => (line.trim() === '' ? null : <ListRow key={row} title={line} titleWraps detail={namesOf(line)} chevron onPress={() => onOpen(row)} />))}
      <ListRow title="Add a line" tone="act" writes onPress={() => onOpen(lines.length)} />
    </ListGroup>
  )
}

export function PhoneMustSayLine({ profile, brief, label, row, onBack }: Props & { label: string; row: number; onBack: () => void }) {
  const { lines, kinds, owes, tick, write } = useMustSay(profile, brief)
  const edits = useWrites()
  const field = useRef<HTMLInputElement | HTMLTextAreaElement>(null)
  const line = lines[row] ?? ''
  const said = line.trim()
  useEffect(() => {
    if (!field.current?.value) field.current?.focus()
  }, [])
  return (
    <InstrumentScreen
      key="line"
      title={label}
      back={{ accessibleName: backTo(profile.label), onBack }}
      helpTopic="brief"
      pushed
      rows={
        said
          ? [
              edits.row(
                menuAct(REMOVE_ROW, 'Remove this line', () => {
                  write((now) => now.filter((_, at) => at !== row))
                  onBack()
                }),
              ),
            ]
          : []
      }
      destructive={DESTRUCTIVE_ROWS}
    >
      <div className="phone-fields">
        <PhoneField
          label="Line"
          multiline
          inputRef={field}
          enterKeyHint="done"
          value={line}
          // One line: what is pasted from several stands in it as one.
          onChange={(text) => write((now) => [...now.slice(0, row), text.replace(/\s*\n\s*/gu, ' '), ...now.slice(row + 1)])}
          onReturn={() => field.current?.blur()}
        />
      </div>
      {said ? (
        <>
          <ListGroup>
            {kinds.map(({ id, label: name }) => (
              <SwitchRow key={id} label={name} checked={owes(line, id)} onChange={(on) => tick(line, id, on)} />
            ))}
          </ListGroup>
          <OwedBy profile={profile} line={line} phone />
        </>
      ) : null}
    </InstrumentScreen>
  )
}
