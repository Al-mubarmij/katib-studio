/** Beside a set, in the Inspector and in a phone's Properties: its minutes, what its jokes take, what is left,
 *  and its two acts; and for the row pressed, what that joke calls back to. */
import { useId } from 'react'
import { MAX_TARGET_MINUTES } from '@katib/core'
import { Bidi } from '@katib/ui'
import { Calls } from '../jokes/CallsCard'
import { useType, type TypePage } from '../typeParts'
import { Row } from '../typeViews/facts'
import { useWrites } from '@/shared/projectLimit'
import { NightsCard } from '../gigs/NightsCard'
import { NextGig } from './NextGig'
import { ON_STAGE } from './OnStage'
import { PhoneSetFacts } from './PhoneSet'
import { printList } from './printList'
import { shown, useSet } from './useSet'
import './set.css'

export const TIME = 'Time on stage'
export const PRINT = 'Print list'

export function SetFacts({ push }: { push?: (page: TypePage) => void }) {
  const set = useSet()
  const acts = useType()?.acts
  const edits = useWrites()
  const id = useId()
  if (!set) return null
  if (push) return <PhoneSetFacts set={set} />
  const { selected, rows } = set
  const joke = selected && set.jokes.find((one) => one.id === selected.of)
  const none = rows.every(({ gone }) => gone)
  return (
    <div className="ed-insp">
      <section className="ed-insp-card" aria-label="Set">
        <h3 className="w-card-title ed-insp-card-title">Set</h3>
        <p className="w-row-title ed-insp-section-name">
          <Bidi>{set.name}</Bidi>
        </p>
        <Row label={TIME} htmlFor={`${id}-minutes`}>
          <span className="w-value ed-insp-val ed-insp-target">
            <input
              id={`${id}-minutes`}
              className="w-value ed-insp-number"
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_TARGET_MINUTES}
              step={1}
              placeholder="—"
              value={set.minutes ?? ''}
              {...edits.type((event) => {
                const typed = event.target.value.trim()
                set.setMinutes(typed === '' ? null : Number(typed))
              })}
            />
            <span className="w-meta ed-insp-unit">minutes</span>
          </span>
        </Row>
        {rows.length > 0 ? (
          <Row label="Jokes">
            <span className="w-value ed-insp-val">{set.ends}</span>
          </Row>
        ) : null}
        {set.left ? (
          <Row label={set.left.over ? 'Over' : 'Left'}>
            <span className="w-value ed-insp-val">{set.left.time}</span>
          </Row>
        ) : null}
        <div className="st-acts">
          <button type="button" className="ed-control ed-control--accent" disabled={none} onClick={() => acts?.showOver(ON_STAGE)}>
            {ON_STAGE}
          </button>
          <button type="button" className="ed-control" disabled={none} onClick={() => printList(set.name, set.rows)}>
            {PRINT}
          </button>
        </div>
      </section>
      <NextGig set={set} />
      {joke ? (
        <>
          <section className="ed-insp-card" aria-label="Joke">
            <h3 className="w-card-title ed-insp-card-title">Joke</h3>
            <p className="w-row-title ed-insp-section-name">
              <Bidi>{selected.title}</Bidi>
            </p>
            <Row label="Starts">
              <span className="w-value ed-insp-val">{selected.start}</span>
            </Row>
            <Row label="Length">
              <span className="w-value ed-insp-val">{shown(selected.length)}</span>
            </Row>
          </section>
          <NightsCard nights={set.nightsOf(joke.id)} />
          <Calls joke={joke} jokes={set.jokes} onCall={(to, calls) => set.call(joke.id, to, calls)} />
        </>
      ) : null}
    </div>
  )
}
