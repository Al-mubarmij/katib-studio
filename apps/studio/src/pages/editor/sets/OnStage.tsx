/**
 * ON STAGE (ADR 0262 SU-2, drawing 08): the names of the set in order, the next one largest, those told faint
 * above it. A tap anywhere, the space bar, the arrows and a clicker say that the next one has begun. The clock
 * starts with the first joke and stands beside the set's minutes; the screen stays awake.
 *
 * Closed or lost, it comes back at the same joke (`stagePlace.ts`). It is fetched with the set itself, since
 * a club's basement may have no connection.
 *
 * Precedent: `reference/patterns/a-set-on-stage.md`, on the screen of
 * `reference/patterns/points-one-at-a-time.md` (`typeViews/LineByLine.tsx`).
 */
import { useEffect, useRef, useState } from 'react'
import { formatLength } from '@katib/core'
import { autoDir, cn } from '@katib/ui'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { useType } from '../typeParts'
import { OneByOne, useSeconds } from '../typeViews/LineByLine'
import { keepPlace, placeOf } from './stagePlace'
import { useSet, type SetRow } from './useSet'
import './set.css'

export const ON_STAGE = 'On stage'

export function OnStage() {
  const set = useSet()
  const acts = useType()?.acts
  const jokes = set?.rows.filter(({ gone }) => !gone)
  if (!set?.ready || !jokes || jokes.length === 0) return null
  return <Stage key={set.set.id} id={set.set.id} name={set.name} jokes={jokes} minutes={set.minutes} onLeave={() => acts?.showOver(null)} />
}

function Stage({ id, name, jokes, minutes, onLeave }: { id: string; name: string; jokes: readonly SetRow[]; minutes: number | undefined; onLeave: () => void }) {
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
  return (
    <OneByOne
      label={`${ON_STAGE}: ${name}`}
      className="on-stage"
      at={told}
      first={0}
      last={jokes.length}
      onGo={go}
      onLeave={() => {
        keep(told, began, false)
        onLeave()
      }}
      clock={clock}
      aside={minutes === undefined ? null : formatLength(minutes * 60)}
      back={back && told > 0 ? { label: 'Start again', run: again } : undefined}
      next={began === null ? 'Start' : 'Next'}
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
