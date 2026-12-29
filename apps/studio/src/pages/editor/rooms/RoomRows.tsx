/**
 * THE ROOM A STRING HAS (ADR 0259 point 11), in the Inspector and in a phone's Properties: the number, and how
 * its words stand to it in each language they are written in.
 *
 * Precedent: `reference/patterns/room-for-a-string.md` (Lokalise's character limit, set on the key and held
 * against every language), in the Inspector's own rows.
 */
import { useId } from 'react'
import type { Section } from '@katib/core'
import { roomOf, setRoom } from '@katib/core/room'
import { useStudio } from '@/features/session/StudioProvider'
import { ChoiceRow, FactRow, PhoneField } from '@/shared/phone/controls'
import { useWrites } from '@/shared/projectLimit'
import type { TypeRowProps } from '../typeParts'
import { Row } from '../typeViews/facts'
import { lengthsOf } from './strings'

const ROOM = 'Room'
const OWN = 'Length'

function useRoom(section: Section) {
  const { activeDocument, changeDocument } = useStudio()
  return {
    value: String(roomOf(section) ?? ''),
    keep: (typed: string) => {
      const digits = typed.replace(/[^\d]/g, '')
      if (activeDocument) void changeDocument(activeDocument.id, (doc) => setRoom(doc, section.id, digits === '' ? null : Number(digits)), `room:${section.id}`)
    },
  }
}

function RoomPage({ section }: TypeRowProps) {
  return section ? <RoomField section={section} /> : null
}
function RoomField({ section }: { section: Section }) {
  const { value, keep } = useRoom(section)
  return (
    <div className="phone-properties__form">
      <PhoneField label={ROOM} labelHidden inputMode="numeric" enterKeyHint="done" value={value} onChange={keep} />
    </div>
  )
}

export function RoomRows({ document, section, push }: TypeRowProps & { section: Section }) {
  const edits = useWrites()
  const id = useId()
  const { value, keep } = useRoom(section)
  const lengths = lengthsOf(document, section)
  if (push)
    return (
      <>
        <ChoiceRow label={ROOM} answer={value} onPress={() => push({ title: ROOM, Page: RoomPage })} />
        {lengths.map(({ language, said }) => (
          <FactRow key={language ?? ''} label={language ?? OWN} value={said} />
        ))}
      </>
    )
  return (
    <>
      <Row label={ROOM} htmlFor={id}>
        <input id={id} type="text" inputMode="numeric" className="w-value ed-insp-number" autoComplete="off" value={value} {...edits.type((event) => keep(event.target.value))} />
      </Row>
      {lengths.map(({ language, said }) => (
        <Row key={language ?? ''} label={language ?? OWN}>
          <span className="w-value">{said}</span>
        </Row>
      ))}
    </>
  )
}
