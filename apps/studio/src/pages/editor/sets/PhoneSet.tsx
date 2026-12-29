/**
 * A SET ON A PHONE (ADR 0262 SU-2, drawing 08): the jokes in order, each with its start, its length and the
 * handle it is moved by. A tap opens the joke, a held press has its menu. Add jokes lists every joke to tick.
 * On stage stands at the foot, where a thumb is.
 *
 * Precedent: `reference/patterns/a-set-against-its-minutes.md` (a phone's rows).
 */
import { useId, useRef, useState } from 'react'
import { formatLength, MAX_TARGET_MINUTES } from '@katib/core'
import { cn } from '@katib/ui'
import { factsLine } from '@/shared/FactsDot'
import { MoreButton } from '@/pages/phone/MoreButton'
import { NumberRow } from '@/pages/phone/propertiesSheet'
import { useRowReorder } from '@/shared/phone/rowReorder'
import { ListGroup, ListRow, PlainList } from '@/shared/phone/rows'
import { TopBar } from '@/shared/phone/TopBar'
import { useWrites } from '@/shared/projectLimit'
import { ContextMenu } from '../ContextMenu'
import { useType } from '../typeParts'
import { DAY_WORDS } from '../gigs/dayWords'
import { OrderRow } from '../typeViews/OrderRow'
import { AddJokes } from '../jokes/AddJokes'
import { CallWords } from './CallWords'
import { PhoneNextGig } from './NextGig'
import { ON_STAGE } from './OnStage'
import { rowMenu } from './rowMenu'
import { isRight } from '../jokes/jokeName'
import { NO_JOKES, type SetPhone } from './SetView'
import { TIME } from './SetFacts'
import type { OpenSet, SetRow } from './useSet'
import { shown } from './useSet'

export function PhoneSet({ set, phone }: { set: OpenSet; phone: SetPhone }) {
  const edits = useWrites()
  const acts = useType()?.acts
  const list = useRef<HTMLDivElement>(null)
  const [held, setHeld] = useState<{ row: SetRow; element: HTMLElement } | null>(null)
  const [adding, setAdding] = useState(false)
  const { rows, ready } = set
  const reorder = useRowReorder({ rows, listRef: list, onMove: set.move, scroller: () => document.scrollingElement })
  const none = rows.every(({ gone }) => gone)
  const when = [set.place.trim(), set.day && DAY_WORDS.day(set.day), set.minutes === undefined ? '' : formatLength(set.minutes * 60)].filter(Boolean).join(' · ')
  return (
    <div className="phone-list-screen st-phone">
      <TopBar title={set.name} titleField={phone.titleField} back={phone.back} actions={phone.more ? <MoreButton items={phone.more} /> : undefined} />
      {when ? <p className="st-phone__when">{factsLine(when)}</p> : null}
      <div ref={list} className={cn(reorder.drag && 'is-dragging')}>
        {ready && rows.length === 0 ? <p className="w-empty st-none">{NO_JOKES}</p> : null}
        {ready && rows.length > 0 ? (
          <PlainList label="Jokes in the set">
            {rows.map((row, index) => {
              const out = row.calls.find(({ told }) => told !== 'before') ?? row.calls[0]
              const calls = out && (
                <span className={cn('st-call', out.told !== 'before' && 'is-out', isRight(row.title) && 'is-right')}>
                  <CallWords call={out} />
                </span>
              )
              const facts = row.facts.length > 0 ? <span className={cn('st-call', isRight(row.title) && 'is-right')}>{factsLine(row.facts.join(' · '))}</span> : undefined
              return (
                <OrderRow
                  key={row.id}
                  id={row.id}
                  name={row.title}
                  index={index}
                  count={rows.length}
                  reorder={reorder}
                  editing={false}
                  always={edits.limit === null && rows.length > 1}
                  onHold={(element) => setHeld({ row, element })}
                  className={cn('st-row', row.gone && 'st-gone')}
                  glyph={<span className="st-row__start">{row.start}</span>}
                  title={row.title}
                  detail={calls ?? facts}
                  detailText={(calls ?? facts) ? 'Calls' : undefined}
                  extra={calls && facts}
                  label={[row.start, row.title, row.length ?? 'No length', ...row.facts, ...row.calls.map(({ name, told }) => `Calls back to ${name}${told === 'later' ? ', told later' : told === 'absent' ? ', not in this set' : ''}`)].join(', ')}
                  value={<span className="st-row__length">{shown(row.length)}</span>}
                  onPress={row.gone ? undefined : () => set.open(row.of)}
                />
              )
            })}
          </PlainList>
        ) : null}
      </div>
      {ready && rows.length > 0 ? (
        <p className="st-phone__ends">
          <span className="st-phone__time">{set.ends}</span> ends
          {set.left ? <span className={cn('st-left', set.left.over && 'is-out')}>{`${set.left.time} ${set.left.over ? 'over' : 'left'}`}</span> : null}
        </p>
      ) : null}
      <ListGroup>
        <ListRow title="Add jokes" tone="act" writes onPress={() => setAdding(true)} />
        <Minutes set={set} />
      </ListGroup>
      <PhoneNextGig set={set} />
      <div className="st-phone__foot">
        <button type="button" className="st-phone__stage" disabled={none} onClick={() => acts?.showOver(ON_STAGE)}>
          {ON_STAGE}
        </button>
      </div>
      <p className="w-visually-hidden" aria-live="polite">
        {reorder.said}
      </p>
      {held ? <ContextMenu label={held.row.title} items={rowMenu(set, held.row, edits)} x={0} y={0} lift={held.element} onClose={() => setHeld(null)} /> : null}
      {adding ? <AddJokes jokes={set.jokes} has={set.has} onPress={(joke) => (set.has(joke.id) ? set.remove(joke.id) : set.add(joke.id))} value={(joke) => shown(set.lengthOf(joke))} onClose={() => setAdding(false)} /> : null}
    </div>
  )
}

/** On the screen, and in Properties over it: two fields at once, so each has its own id. */
function Minutes({ set }: { set: OpenSet }) {
  return <NumberRow id={useId()} label={TIME} unit="minutes" value={set.minutes} placeholder="" min={1} max={MAX_TARGET_MINUTES} onChange={set.setMinutes} />
}

/** In Properties, beside its name and its acts on the screen itself. */
export function PhoneSetFacts({ set }: { set: OpenSet }) {
  return (
    <>
      <ListGroup>
        <Minutes set={set} />
        <ListRow title="Jokes" value={set.ends} />
        {set.left ? <ListRow title={set.left.over ? 'Over' : 'Left'} value={set.left.time} /> : null}
      </ListGroup>
      <PhoneNextGig set={set} />
    </>
  )
}
