/**
 * WHERE A SET IS TOLD NEXT (ADR 0262 SU-3, drawing 07): the place and the day, the jokes of it that room has
 * heard, and the gig itself, made from the set as it stands. Beside the set, and under its jokes on a phone.
 *
 * Precedent: `reference/patterns/a-gig-and-what-came-of-it.md`.
 */
import { useId } from 'react'
import { Bidi, fieldDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { useWrites } from '@/shared/projectLimit'
import { DayField, PickerRow } from '../calendar/DayField'
import { DAY_WORDS } from '../gigs/dayWords'
import { newGig } from '../gigs/gigActs'
import { PlaceRow } from '../gigs/PhoneGig'
import { PlaceNames } from '../gigs/PlaceNames'
import { useType } from '../typeParts'
import { Row } from '../typeViews/facts'
import type { OpenSet } from './useSet'

const NEXT = 'Next gig'
const NEW = 'New gig'

function useNewGig(set: OpenSet) {
  const studio = useStudio()
  const acts = useType()?.acts
  return () => acts && void newGig(studio, acts, set.set)
}

export function NextGig({ set }: { set: OpenSet }) {
  const id = useId()
  const edits = useWrites()
  const make = useNewGig(set)
  const heard = set.rows.filter(({ heard }) => heard)
  return (
    <section className="ed-insp-card" aria-label={NEXT}>
      <h3 className="w-card-title ed-insp-card-title">{NEXT}</h3>
      <Row label="Place" htmlFor={`${id}-place`}>
        <input id={`${id}-place`} type="text" className="w-value ed-insp-number st-place" autoComplete="off" placeholder="None" list={`${id}-places`} value={set.place} {...fieldDir(set.place)} {...edits.type((event) => set.setPlace(event.target.value))} />
        <PlaceNames id={`${id}-places`} places={set.places} />
      </Row>
      <Row label="Day" htmlFor={`${id}-day`}>
        <DayField id={`${id}-day`} value={set.day} words={DAY_WORDS} onChange={set.setDay} />
      </Row>
      {heard.length > 0 ? (
        <Row label="Told here before">
          <ul className="w-value ed-insp-val st-heard">
            {heard.map(({ id: row, title }) => (
              <li key={row}>
                <Bidi>{title}</Bidi>
              </li>
            ))}
          </ul>
        </Row>
      ) : null}
      <div className="st-acts">
        <button type="button" className="ed-control" {...edits.press(make)}>
          {NEW}
        </button>
      </div>
    </section>
  )
}

export function PhoneNextGig({ set }: { set: OpenSet }) {
  const id = useId()
  const make = useNewGig(set)
  return (
    <ListGroup heading={NEXT}>
      <PlaceRow id={`${id}-place`} value={set.place} places={set.places} onChange={set.setPlace} />
      <PickerRow label="Day" htmlFor={`${id}-day`}>
        <DayField id={`${id}-day`} value={set.day} words={DAY_WORDS} onChange={set.setDay} />
      </PickerRow>
      <ListRow title={NEW} tone="act" writes onPress={make} />
    </ListGroup>
  )
}
