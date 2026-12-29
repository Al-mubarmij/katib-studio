/**
 * WHERE A JOKE HAS BEEN (ADR 0262 SU-3, drawing 06): its gigs, the last first, each with how it went. On the
 * Jokes page for the joke she is in, and beside a set and a gig for the row pressed. A press opens the gig.
 *
 * Precedent: `reference/patterns/a-gig-and-what-came-of-it.md`.
 */
import { useState } from 'react'
import { outcomeOf, tellsOf, type NightOfPart } from '@katib/core/nights'
import { dayOf } from '@katib/core/posts'
import { dayShort } from '@/shared/when'
import { factsLine } from '@/shared/FactsDot'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { useType } from '../typeParts'
import { GIG_VIEW } from './gigActs'
import { markWords } from './useNights'
import './nights.css'

const GIGS = 'Gigs'
/** A season of a weekly night: more than these are asked for. */
const SHOWN = 10

export function NightsCard({ nights, phone, here }: { nights: readonly NightOfPart[]; phone?: boolean; here?: string }) {
  const acts = useType()?.acts
  const [all, setAll] = useState(false)
  // The gig that is open says it already.
  if (nights.every(({ night }) => night.id === here)) return null
  const shown = all ? nights : nights.slice(0, SHOWN)
  const open = (id: string) => (id === here ? undefined : () => acts?.goToView(id, GIG_VIEW))
  const more = nights.length > shown.length ? `Show all ${nights.length}` : null
  const facts = ({ night }: NightOfPart) => {
    const day = dayOf(night)
    return [day && dayShort(day), night.title.trim()].filter((fact) => fact) as string[]
  }
  if (phone)
    return (
      <ListGroup heading={GIGS}>
        {shown.map((one) => {
          const [first = 'Untitled gig', place] = facts(one)
          return <ListRow key={one.row.id} title={place ?? first} detail={place ? first : undefined} value={markWords(outcomeOf(one.row))} onPress={open(one.night.id)} />
        })}
        {more ? <ListRow title={more} tone="act" onPress={() => setAll(true)} /> : null}
      </ListGroup>
    )
  return (
    <section className="ed-insp-card" aria-label={GIGS}>
      <h3 className="w-card-title ed-insp-card-title">{GIGS}</h3>
      <ul className="ni-list">
        {shown.map((one) => {
          const press = open(one.night.id)
          const name = <span className="ni-name">{factsLine(facts(one).join(' · ')) || 'Untitled gig'}</span>
          return (
            <li key={one.row.id} className="ni-row">
              {press ? (
                <button type="button" className="w-value ni-open" onClick={press}>
                  {name}
                </button>
              ) : (
                <span className="w-value ni-open">{name}</span>
              )}
              <span className="w-value ni-mark">{markWords(outcomeOf(one.row))}</span>
            </li>
          )
        })}
      </ul>
      {more ? (
        <button type="button" className="ed-control" onClick={() => setAll(true)}>
          {more}
        </button>
      ) : null}
    </section>
  )
}

/** Under a take: the days it was told, by how it went, the last first. */
export function takeNights(nights: readonly NightOfPart[], take: string): string {
  const days = new Map<string, string[]>()
  for (const { night, row } of nights) {
    const day = dayOf(night)
    if (!day || outcomeOf(row) === 'not-told' || !tellsOf(row).some((told) => told.take === take)) continue
    const mark = markWords(outcomeOf(row)).toLowerCase()
    days.set(mark, [...(days.get(mark) ?? []), dayShort(day)])
  }
  return [...days].map(([mark, all]) => [all.join(', '), mark].filter(Boolean).join(' · ')).join('; ')
}
