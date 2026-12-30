/**
 * A GIG (ADR 0262 SU-3, drawing 09), in place of the writing: the place and the day, what the night was like,
 * and its jokes in the order they were told, each with how it went and what came out new under it.
 *
 * Precedent: `reference/patterns/a-gig-and-what-came-of-it.md`.
 */
import { useId, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { autoDir, cn, fieldDir } from '@katib/ui'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { useWrites } from '@/shared/projectLimit'
import { useCompactShell } from '@/shared/useCompactShell'
import { when } from '@/shared/when'
import { factsLine } from '@/shared/FactsDot'
import { ContextMenu } from '../ContextMenu'
import { usePlaceFound } from '../find/placeFound'
import type { MenuBarItem } from '../MenuBar'
import { Marks } from './Marks'
import { NewLines, WriteButton } from './NewLines'
import { PhoneGig } from './PhoneGig'
import { PlaceNames } from './PlaceNames'
import { isRight } from '../jokes/jokeName'
import { rowMenu } from './rowMenu'
import { useGig, type GigRow, type OpenGig } from './useGig'
import '../typeViews/typeViews.css'
import './gig.css'

export interface GigPhone {
  back: TopBarBack
  more?: () => MenuBarItem[]
  titleField?: ReactNode
  away?: boolean
}

export const NO_JOKES = 'No jokes yet.'
export const THE_NIGHT = 'About the night'
const LONG_DAY = { weekday: 'long', day: 'numeric', month: 'long' } as const

export function GigView({ phone }: { phone: GigPhone }) {
  const gig = useGig()
  const compact = useCompactShell()
  if (!gig) return null
  return compact ? <PhoneGig key={gig.gig.id} gig={gig} phone={phone} /> : <DeskGig key={gig.gig.id} gig={gig} />
}

function DeskGig({ gig }: { gig: OpenGig }) {
  const edits = useWrites()
  const places = useId()
  const list = useRef<HTMLUListElement>(null)
  const [writing, setWriting] = useState<string | null>(null)
  const [menu, setMenu] = useState<{ row: GigRow; element: HTMLElement; x: number; y: number } | null>(null)
  const { rows, ready, own, day } = gig
  usePlaceFound(gig.gig.id, (id) => {
    if (id === null) return
    gig.pick(id)
    list.current?.querySelector(`[data-row="${CSS.escape(id)}"]`)?.scrollIntoView({ block: 'center' })
  })
  const openMenu = (row: GigRow) => (event: MouseEvent<HTMLElement>) => {
    if ((event.target as Element).closest('textarea')) return
    event.preventDefault()
    gig.pick(row.id)
    const box = event.currentTarget.getBoundingClientRect()
    const fromKeys = event.clientX === 0 && event.clientY === 0
    setMenu({ row, element: event.target as HTMLElement, x: fromKeys ? box.left : event.clientX, y: fromKeys ? box.bottom : event.clientY })
  }
  const facts = [day && when(`${day}T00:00:00`, LONG_DAY), gig.set?.title.trim()].filter(Boolean).join(' · ')
  return (
    <>
      <div className="tv-view gg-view" role="region" aria-label={gig.longName}>
        <header className="gg-head">
          <input
            className="w-page-title tv-title gg-place"
            aria-label="Place"
            placeholder="Place"
            list={places}
            autoComplete="off"
            value={gig.gig.title}
            {...fieldDir(gig.gig.title)}
            {...edits.type((event) => gig.setPlace(event.target.value))}
          />
          <PlaceNames id={places} places={gig.nights.places} />
          {facts ? <p className={cn('w-meta gg-facts', isRight(gig.gig.title) && 'is-right')}>{factsLine(facts)}</p> : null}
          <div className={cn('gg-night', isRight(gig.gig.title) && 'is-right')}>
            <NewLines gig={gig} row={own} joke={null} lines={gig.ownLines} label={THE_NIGHT} writing={writing === THE_NIGHT} onWriting={(on) => setWriting(on ? THE_NIGHT : null)} />
            {writing !== THE_NIGHT && gig.ownLines.length === 0 ? (
              <button type="button" className="gg-night__write" {...edits.press(() => setWriting(THE_NIGHT))}>
                {THE_NIGHT}
              </button>
            ) : null}
          </div>
        </header>
        {ready && rows.length === 0 ? <p className="w-empty gg-none">{NO_JOKES}</p> : null}
        {ready && rows.length > 0 ? (
          <ul ref={list} className="gg-rows" aria-label="Jokes told">
            {rows.map((row) => {
              const { id, name, joke } = row
              return (
                // A press on the row's own space picks it, as the focus in it does.
                // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events
                <li key={id} data-row={id} className={cn('gg-row', gig.selected?.id === id && 'is-selected')} onClick={() => gig.pick(id)} onFocus={() => gig.pick(id)} onContextMenu={openMenu(row)}>
                  <div className="gg-top">
                    <h2 className={cn('w-subject gg-name', isRight(name) && 'is-right')} {...autoDir(name)}>
                      {joke ? (
                        <button type="button" className="ep-open" onClick={() => gig.open(row.of)}>
                          {name}
                        </button>
                      ) : (
                        name
                      )}
                    </h2>
                    <WriteButton label={`Write what was new in “${name}”`} onPress={() => setWriting(id)} />
                    <Marks row={row} onMark={(outcome) => gig.mark(id, outcome)} />
                  </div>
                  <NewLines gig={gig} row={row.row} joke={joke} lines={row.lines} label={`What was new in “${name}”`} writing={writing === id} onWriting={(on) => setWriting(on ? id : null)} />
                </li>
              )
            })}
          </ul>
        ) : null}
      </div>
      {menu ? <ContextMenu label={menu.row.name} items={rowMenu(gig, menu.row, edits)} x={menu.x} y={menu.y} opensAtPointer onClose={() => setMenu(null)} /> : null}
    </>
  )
}
