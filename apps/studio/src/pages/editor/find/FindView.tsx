/**
 * FIND IN PROJECT (ADR 0258 point 13), Edit ▸ Find in project: every place the project writes some
 * words, those that can still change apart from those that are out. The pages it finds are put on hold
 * before a word is rewritten; then the new words go in at the places ticked.
 *
 * A NUMBER AND ITS NOUN change together in Arabic («89 ريالًا», «109 ريالات»). Each way the number is
 * written is a line under the fields, with what it becomes, which the writer can type over. One left
 * empty is left as it is written.
 *
 * WHAT IS IN A PICTURE OR A FILM changes on its page and is then made again by somebody: those places
 * are listed first after a replacing, with who that is, and Copy takes them to send.
 *
 * THE KEYBOARD: the arrows go from place to place and choose, Space ticks on the box, Return goes to
 * the place. The list is one stop, at the place chosen.
 *
 * Precedent: `reference/patterns/words-found-across-the-project.md` (Scrivener's Project Search, Visual
 * Studio Code's replace across files, and Rename in every document).
 */
import { Suspense, lazy, memo, useEffect, useRef, type KeyboardEvent } from 'react'
import { Bidi, autoDir, cn } from '@katib/ui'
import { Facts } from '@/shared/phone/rows'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { useWrites } from '@/shared/projectLimit'
import { useCompactShell } from '@/shared/useCompactShell'
import { useType } from '../typeParts'
import { goToPlace } from './goToPlace'
import { Line } from './Line'
import type { Group, PlaceRow } from './placeRows'
import { useCopyAgain, Writings } from './shared'
import { useDrawn } from '../typeViews/useDrawn'
import { useFind, type Find } from './useFind'
import '../typeViews/typeViews.css'
import './find.css'

const PhoneFind = lazy(() => import('./PhoneFind').then((m) => ({ default: m.PhoneFind })))

export function FindView({ phone }: { phone: { back: TopBarBack } }) {
  return useCompactShell() ? (
    <Suspense fallback={null}>
      <PhoneFind back={phone.back} />
    </Suspense>
  ) : (
    <DeskFind />
  )
}

function DeskFind() {
  const find = useFind()
  const edits = useWrites()
  const acts = useType()?.acts
  const list = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const [drawn, more] = useDrawn(find.typed)
  useEffect(() => field.current?.focus(), [])

  // A row is drawn again only when what it shows changes, so it asks for the rest as it is now.
  const latest = useRef({ find, acts })
  useEffect(() => {
    latest.current = { find, acts }
  })
  const go = (id: string | undefined) => {
    const now = latest.current
    const place = now.find.rows.find((row) => row.place.id === id)?.place
    if (place && now.acts) goToPlace(now.acts, place, now.find.pageOf(place.pageId))
  }
  const current = find.selected?.place.id ?? find.rows[0]?.place.id
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const from = event.currentTarget.closest<HTMLElement>('[data-place]')!
    const onBox = event.currentTarget.tagName === 'INPUT'
    if (event.key === 'Enter' && !onBox) {
      event.preventDefault()
      go(from.dataset.place)
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const rows = [...list.current!.querySelectorAll<HTMLElement>('[data-place]')]
    const to = rows[rows.indexOf(from) + (event.key === 'ArrowDown' ? 1 : -1)]
    if (!to) return
    find.see({ selected: to.dataset.place! })
    ;((onBox && to.querySelector('input')) || to.querySelector('button'))?.focus()
  }

  let left = drawn
  return (
    <div className="tv-view fp-view">
      <h1 className="w-visually-hidden">Find in project</h1>
      <div className="fp-fields" role="search">
        <input ref={field} type="text" className="ed-input ed-input--well fp-field" aria-label="Find" placeholder="Find" autoComplete="off" {...autoDir(find.typed)} value={find.typed} onChange={(event) => find.type(event.target.value)} />
        <input type="text" className="ed-input ed-input--well fp-field" aria-label="Replace with" placeholder="Replace with" autoComplete="off" {...autoDir(find.to)} value={find.to} {...edits.type((event) => find.see({ to: event.target.value }))} />
        <button type="button" className="ed-control" {...edits.press(find.replace, find.replacing === 0)}>
          Replace
        </button>
      </div>
      <Writings find={find} />
      <div className="fp-bar">
        <select className="ed-control fp-scope" aria-label="Look in" value={find.scope} onChange={(event) => find.see({ scope: event.target.value })}>
          {find.scopes.map(({ id, label }) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <span className="w-meta fp-count" role="status">
          {find.count}
        </span>
        {find.holds ? (
          <button type="button" className="ed-control ed-control--accent" {...edits.press(find.hold, find.toHold === 0)}>
            {find.toHold > 0 ? `Put ${find.toHold} on hold` : 'Put on hold'}
          </button>
        ) : null}
      </div>
      <Again find={find} />
      <div ref={list}>
        {find.groups.map((group) => {
          const rows = group.rows.slice(0, Math.max(0, left))
          left -= group.rows.length
          return rows.length === 0 ? null : (
            <section key={group.id} aria-label={group.name}>
              <GroupHead group={group} find={find} />
              <ul className="fp-list">
                {rows.map((row) => {
                  const { place } = row
                  const ticked = row.can && find.isTicked(place)
                  return <Row key={place.id} row={row} ticked={ticked} put={ticked ? find.put(place) : null} selected={find.selected?.place.id === place.id} stop={place.id === current} find={find} go={go} onKeyDown={onKeyDown} />
                })}
              </ul>
            </section>
          )
        })}
        {left < 0 ? <div ref={more} className="fp-more" /> : null}
      </div>
    </div>
  )
}

function Again({ find }: { find: Find }) {
  const copy = useCopyAgain(find)
  if (find.again.length === 0) return null
  return (
    <section aria-label="To make again">
      <div className="fp-head">
        <span />
        <h2 className="w-card-title">To make again</h2>
        <button type="button" className="ed-control" onClick={() => void copy()}>
          Copy
        </button>
      </div>
      <ul className="fp-list">
        {find.again.map((row) => (
          <li key={row.place.id} className="fp-row">
            <span />
            <span className="fp-row__go">
              <Cells row={row} put={null} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** A group's name, with one box for all of it. */
function GroupHead({ group, find }: { group: Group; find: Find }) {
  const edits = useWrites()
  const places = group.rows.flatMap(({ can, place }) => (can ? [place] : []))
  const ticked = places.filter(find.isTicked).length
  const some = ticked > 0 && ticked < places.length
  return (
    <div className="fp-head">
      {places.length > 0 ? (
        <input
          type="checkbox"
          aria-label={`All of ${group.name}`}
          ref={(box) => {
            if (box) box.indeterminate = some
          }}
          checked={ticked === places.length}
          {...edits.tick(() => find.tick(places, ticked < places.length))}
        />
      ) : (
        <span />
      )}
      <h2 className="w-card-title">{group.typed ? <Bidi>{group.name}</Bidi> : group.name}</h2>
    </div>
  )
}

interface RowProps {
  row: PlaceRow
  ticked: boolean
  put: string | null
  selected: boolean
  /** The keyboard's one stop in the list. */
  stop: boolean
  find: Find
  go: (id: string) => void
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void
}

const Row = memo(
  function Row({ row, ticked, put, selected, stop, find, go, onKeyDown }: RowProps) {
    const edits = useWrites()
    const { place, can, name, where } = row
    const tab = stop ? 0 : -1
    return (
      <li data-place={place.id} className={cn('fp-row', selected && 'is-selected')}>
        {can ? <input type="checkbox" tabIndex={tab} aria-label={[name, where, place.line].filter(Boolean).join(', ')} checked={ticked} onKeyDown={onKeyDown} {...edits.tick(() => find.tick([place], !ticked))} /> : <span />}
        <button type="button" tabIndex={tab} className="fp-row__go" aria-current={selected || undefined} onClick={() => find.see({ selected: place.id })} onDoubleClick={() => go(place.id)} onKeyDown={onKeyDown}>
          <Cells row={row} put={put} />
        </button>
      </li>
    )
  },
  // What it calls is made again at every letter typed and does the same thing.
  (was, now) => was.row === now.row && was.ticked === now.ticked && was.put === now.put && was.selected === now.selected && was.stop === now.stop,
)

function Cells({ row, put }: { row: PlaceRow; put: string | null }) {
  const { place, name, facts, where, made, row: at, by } = row
  return (
    <>
      <span className="fp-row__page">
        <Bidi className="fp-row__name">{name}</Bidi>
        {facts.length > 0 ? (
          <span className="w-meta">
            <Facts facts={facts} />
          </span>
        ) : null}
      </span>
      <span className="fp-row__line" {...autoDir(place.line)}>
        {place.found || put !== null ? <Line place={place} put={put} /> : place.line}
      </span>
      <span className="w-meta fp-row__where">
        <span className={cn(made && 'fp-made')}>{where}</span>
        {at ? (
          <>
            {where ? ', ' : null}
            <Bidi className="fp-row__at">{at}</Bidi>
          </>
        ) : null}
        {by ? <span className="fp-row__by">{by}</span> : null}
      </span>
    </>
  )
}
