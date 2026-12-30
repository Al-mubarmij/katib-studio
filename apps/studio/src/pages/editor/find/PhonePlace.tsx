/**
 * One place of a list as a phone draws it: a tap ticks it, and the arrow after it goes there; one with no box
 * is gone to by the tap. Find in project and the list of what a change passed over both draw by it.
 *
 * Precedent: `reference/patterns/words-found-across-the-project.md`, in the forms of
 * `reference/patterns/rows-and-lists-on-a-phone.md`.
 */
import { apart } from '@/shared/words'
import type { ReactNode } from 'react'
import { ChevronRightIcon } from '@/shared/icons'
import { Facts, ListRow } from '@/shared/phone/rows'
import { useWrites } from '@/shared/projectLimit'
import { Line } from './Line'
import type { PlaceRow } from './placeRows'
import './find.css'

interface PhonePlaceProps {
  row: PlaceRow
  ticked: boolean
  put: string | null
  onTick: (on: boolean) => void
  onOpen: () => void
  /** What a tap on one with no box does, where it is not to go there. */
  onPress?: () => void
  /** An act of its own, at its end. */
  act?: ReactNode
}

export function PhonePlace({ row, ticked, put, onTick, onOpen, onPress = onOpen, act }: PhonePlaceProps) {
  const { limit } = useWrites()
  const { place, name } = row
  const can = row.can && limit === null
  return (
    <ListRow
      className="fp-phone-row"
      title={name}
      detail={<Line place={place} put={put} />}
      detailText={place.line}
      detailWraps
      extra={<Under row={row} />}
      checked={row.can ? ticked : undefined}
      checkAt="leading"
      onPress={can ? () => onTick(!ticked) : onPress}
      trailing={
        can ? (
          <button type="button" className="fp-phone-go" aria-label={`Open “${name}”`} onClick={onOpen}>
            <ChevronRightIcon size={18} />
          </button>
        ) : act
      }
      chevron={!can && !act}
    />
  )
}

/** Under the words: what they are, and who makes them again, before the facts of their page. */
export function Under({ row: { where, row, by, made, facts } }: { row: PlaceRow }) {
  const at = [apart([where, row]), by].filter((one): one is string => Boolean(one))
  if (!made) return <Facts facts={[...at, ...facts]} />
  return (
    <>
      <span className="fp-made fp-phone-made">
        <Facts facts={at} />
      </span>
      <Facts facts={facts} />
    </>
  )
}
