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

export interface NotChangedProps {
  rows: readonly PlaceRow[]
  phone: boolean
  isTicked?: (row: PlaceRow) => boolean
  /** What will stand at a place that is ticked. */
  put?: (row: PlaceRow) => string | null
  onTick?: (row: PlaceRow, on: boolean) => void
  onOpen: (row: PlaceRow) => void
  /** Replace, for a row of its own: what it does, and what it is called to a screen reader. */
  replace?: (row: PlaceRow) => { label: string; run: () => void } | null
}

export function NotChanged({ rows, phone, isTicked = () => false, put = () => null, onTick = () => undefined, onOpen, replace }: NotChangedProps) {
  const edits = useWrites()
  if (rows.length === 0) return null
  const each = (row: PlaceRow) => {
    const ticked = row.can && isTicked(row)
    return { row, ticked, put: ticked ? put(row) : null }
  }
  const actOf = (row: PlaceRow, className?: string) => {
    const act = replace?.(row)
    return act ? (
      <button type="button" className={className ?? 'ed-control'} aria-label={act.label} {...edits.press(act.run)}>
        Replace
      </button>
    ) : undefined
  }
  if (phone)
    return (
      <section aria-label="Not changed">
        <PlainHeading>Not changed</PlainHeading>
        <PlainList label="Not changed">
          {rows.map((row) => (
            <PhonePlace key={row.place.id} {...each(row)} onTick={(on) => onTick(row, on)} onOpen={() => onOpen(row)} act={actOf(row, 'ed-control fp-phone-act')} />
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
            {actOf(row)}
          </Row>
        ))}
      </ul>
    </section>
  )
}
