/**
 * NOT CHANGED (ADR 0259 point 8): the second part of what a change across the project shows, where it is not
 * Find in project's own list: each place it passes over, in its sentence, with why. The same words in other
 * capitals have a box, and a press on any of them goes there. It is not drawn where nothing is passed over.
 *
 * Precedent: `reference/patterns/what-a-change-passed-over.md` (Word's Match case, said place by place).
 */
import { useWrites } from '@/shared/projectLimit'
import { PlainHeading } from '../deliverables/phoneInstrument'
import { PlainList } from '@/shared/phone/rows'
import { PhonePlace } from './PhonePlace'
import { Row } from './PlaceRowView'
import type { PlaceRow } from './placeRows'
import './find.css'

/** One act of a row: its word, what it is called to a screen reader, and what it does. */
export interface PlaceAct {
  word: string
  label: string
  run: () => void
}
/** The acts at the end of a row, one under another on a phone, where the line beside them keeps its width. */
export function PlaceActs({ acts, phone }: { acts: readonly PlaceAct[]; phone: boolean }) {
  const edits = useWrites()
  return (
    <span className={phone ? 'fp-row-acts fp-row-acts--phone' : 'fp-row-acts'}>
      {acts.map(({ word, label, run }) => (
        <button key={word} type="button" className="ed-control" aria-label={label} {...edits.press(run)}>
          {word}
        </button>
      ))}
    </span>
  )
}

export interface NotChangedProps {
  rows: readonly PlaceRow[]
  phone: boolean
  isTicked?: (row: PlaceRow) => boolean
  /** What will stand at a place that is ticked. */
  put?: (row: PlaceRow) => string | null
  onTick?: (row: PlaceRow, on: boolean) => void
  onOpen: (row: PlaceRow) => void
  /** What a row of its own can do. */
  acts?: (row: PlaceRow) => readonly PlaceAct[]
}

export function NotChanged({ rows, phone, isTicked = () => false, put = () => null, onTick = () => undefined, onOpen, acts = () => [] }: NotChangedProps) {
  if (rows.length === 0) return null
  const each = (row: PlaceRow) => {
    const ticked = row.can && isTicked(row)
    return { row, ticked, put: ticked ? put(row) : null }
  }
  const actsOf = (row: PlaceRow) => {
    const its = acts(row)
    return its.length > 0 ? <PlaceActs acts={its} phone={phone} /> : undefined
  }
  if (phone)
    return (
      <section aria-label="Not changed">
        <PlainHeading>Not changed</PlainHeading>
        <PlainList label="Not changed">
          {rows.map((row) => (
            <PhonePlace key={row.place.id} {...each(row)} onTick={(on) => onTick(row, on)} onOpen={() => onOpen(row)} act={actsOf(row)} />
          ))}
        </PlainList>
      </section>
    )
  return (
    <section className="fp-view fp-passed" aria-label="Not changed">
      <div className="fp-head">
        <span />
        <h2 className="w-card-title">Not changed</h2>
      </div>
      <ul className="fp-list">
        {rows.map((row) => (
          <Row key={row.place.id} {...each(row)} onTick={onTick} onPress={onOpen}>
            {actsOf(row)}
          </Row>
        ))}
      </ul>
    </section>
  )
}
