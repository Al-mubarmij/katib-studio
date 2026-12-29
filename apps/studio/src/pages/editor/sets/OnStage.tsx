/**
 * ON STAGE (ADR 0262 SU-2, drawing 08): the names of the set in order, the next one largest, those told faint
 * above it. A tap anywhere, the space bar, the arrows and a clicker say that the next one has begun. The clock
 * starts with the first joke and stands beside the set's minutes; the screen stays awake.
 *
 * After the last joke, Done and Close make the gig of it and open it (SU-3). Closed or lost before that, it
 * comes back at the same joke (`stagePlace.ts`). It is fetched with the set itself, since
 * a club's basement may have no connection.
 *
 * Precedent: `reference/patterns/a-set-on-stage.md`, on the screen of
 * `reference/patterns/points-one-at-a-time.md` (`typeViews/LineByLine.tsx`).
 */
import { useEffect, useRef, useState } from 'react'
import { formatLength } from '@katib/core'
import { autoDir, cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { useWrites } from '@/shared/projectLimit'
import { newGig } from '../gigs/gigActs'
import { useType } from '../typeParts'
import { OneByOne, useSeconds } from '../typeViews/LineByLine'
import { keepPlace, placeOf } from './stagePlace'
import { useSet, type SetRow } from './useSet'
import './set.css'

export const ON_STAGE = 'On stage'

export function OnStage() {
  const set = useSet()
  const studio = useStudio()
  const acts = useType()?.acts
  const edits = useWrites()
  const jokes = set?.rows.filter(({ gone }) => !gone)
  if (!set?.ready || !jokes || jokes.length === 0) return null
  return <Stage key={set.set.id} id={set.set.id} name={set.name} jokes={jokes} minutes={set.minutes} onLeave={() => acts?.showOver(null)} onTold={acts && edits.limit === null ? async (began) => {
    // It stays black until the gig is there.
    await newGig(studio, acts, set.set, began)
    acts.showOver(null)
  } : undefined} />
}

function Stage({ id, name, jokes, minutes, onLeave, onTold }: { id: string; name: string; jokes: readonly SetRow[]; minutes: number | undefined; onLeave: () => void; onTold: ((began: number) => Promise<void>) | undefined }) {
  const { viewState } = useStudioStorage()
  const [held] = useState(() => placeOf(viewState, id))
  const [began, setBegan] = useState(held?.began ?? null)
  // How many have begun: the next one is the one after them.
  const [told, setTold] = useState(() => (held ? Math.max(0, jokes.findIndex(({ of }) => of === held.next)) : 0))
  const [back, setBack] = useState(held !== null && (!held.up || held.back === true))
  const clock = useSeconds(began)
  const next = useRef<HTMLLIElement>(null)
  // In braces: a new browser answers with a promise, which is not something to clean up.
  useEffect(() => {
    next.current?.scrollIntoView({ block: 'center' })
  }, [told])

  const keep = (at: number, since: number | null, up: boolean) => keepPlace(viewState, since === null || at >= jokes.length ? null : { set: id, began: since, next: jokes[at]!.of, up })
  const go = (to: number) => {
    const since = began ?? Date.now()
    setBegan(since)
    setTold(to)
    setBack(false)
    keep(to, since, true)
  }
  useEffect(() => {
    if (held && !held.up) keepPlace(viewState, { ...held, up: true, back: true })
  }, [held, viewState])
  const again = () => {
    setBegan(null)
    setTold(0)
    setBack(false)
    keepPlace(viewState, null)
  }
  const ending = useRef(false)
  const end = onTold && began !== null && told === jokes.length ? () => {
    if (ending.current) return
    ending.current = true
    keepPlace(viewState, null)
    void onTold(began)
  } : undefined
  return (
    <OneByOne
      label={`${ON_STAGE}: ${name}`}
      className="on-stage"
      at={told}
      first={0}
      last={jokes.length}
      onGo={go}
      onLeave={end ?? (() => {
        keep(told, began, false)
        onLeave()
      })}
      clock={clock}
      aside={minutes === undefined ? null : formatLength(minutes * 60)}
      back={back && told > 0 ? { label: 'Start again', run: again } : undefined}
      next={began === null ? 'Start' : 'Next'}
      end={end && { label: 'Done', run: end }}
    >
      <ol className="on-stage__names">
        {jokes.map((joke, index) => (
          <li key={joke.id} ref={index === told ? next : undefined} className={cn('on-stage__name', index < told && 'is-told', index === told && 'is-next')} aria-current={index === told ? 'step' : undefined} {...autoDir(joke.title)}>
            {joke.title}
          </li>
        ))}
      </ol>
    </OneByOne>
  )
}
