/**
 * A GIG ON A PHONE (ADR 0262 SU-3, drawing 08): each joke with how it went under it in three presses the size
 * of a thumb. No keyboard comes up until the pencil is pressed. It is dark for as long as it is that night.
 *
 * Precedent: `reference/patterns/a-gig-and-what-came-of-it.md` (a phone's rows).
 */
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { autoDir, fieldDir } from '@katib/ui'
import { MoreButton } from '@/pages/phone/MoreButton'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { TopBar } from '@/shared/phone/TopBar'
import { attachLongPress } from '@/shared/phone/useLongPress'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { useWrites } from '@/shared/projectLimit'
import { DayField, PickerRow } from '../calendar/DayField'
import { ContextMenu } from '../ContextMenu'
import { usePlaceFound } from '../find/placeFound'
import { AddJokes } from '../jokes/AddJokes'
import { DAY_WORDS } from './dayWords'
import { gigPlaceOf, isTonight, keepGigPlace } from './gigPlace'
import { NO_JOKES, THE_NIGHT, type GigPhone } from './GigView'
import { Marks } from './Marks'
import { NewLines, WriteButton } from './NewLines'
import { PlaceNames } from './PlaceNames'
import { rowMenu } from './rowMenu'
import { SetSelect } from './SetSelect'
import type { GigRow, OpenGig } from './useGig'

export function PhoneGig({ gig, phone }: { gig: OpenGig; phone: GigPhone }) {
  const edits = useWrites()
  const { viewState } = useStudioStorage()
  const { id } = gig.gig
  const list = useRef<HTMLUListElement>(null)
  const [writing, setWriting] = useState<string | null>(null)
  const [held, setHeld] = useState<{ row: GigRow; element: HTMLElement } | null>(null)
  const [adding, setAdding] = useState(false)
  const { rows, ready, own } = gig
  const goTo = (row: string | null) => row !== null && list.current?.querySelector(`[data-row="${CSS.escape(row)}"]`)?.scrollIntoView({ block: 'center' })
  usePlaceFound(id, goTo)
  const drawn = ready && rows.length > 0
  useEffect(() => {
    if (!drawn) return
    const row = gigPlaceOf(viewState, id)?.row ?? null
    goTo(row)
    keepGigPlace(viewState, { gig: id, at: Date.now(), row })
  }, [drawn, id, viewState])
  // Dark, with its menus and its sheets, whatever the studio's own theme: she is on her way home. The page stays
  // behind the project's screen, which is as light as it was.
  const [tonight] = useState(() => isTonight(gig.gig))
  useLayoutEffect(() => {
    const { dataset } = document.documentElement
    const was = dataset.theme
    if (!tonight || phone.away || was === 'ink') return
    dataset.theme = 'ink'
    return () => void (dataset.theme = was)
  }, [tonight, phone.away])
  const touch = (row: string) => keepGigPlace(viewState, { gig: id, at: Date.now(), row })
  return (
    // Said on the page as well: WebKit draws one that is only just there in the theme the studio had.
    <div className="phone-list-screen gg-phone" data-theme={tonight ? 'ink' : undefined}>
      <TopBar
        title={gig.name}
        titleField={phone.titleField}
        back={{
          ...phone.back,
          onBack: () => {
            keepGigPlace(viewState, null)
            phone.back.onBack()
          },
        }}
        actions={phone.more ? <MoreButton items={phone.more} /> : undefined}
      />
      {ready && rows.length === 0 ? <p className="w-empty gg-none">{NO_JOKES}</p> : null}
      {drawn ? (
        <ul ref={list} className="gg-rows" aria-label="Jokes told">
          {rows.map((row) => (
            <Row key={row.id} row={row} onHold={(element) => setHeld({ row, element })}>
              <div className="gg-top">
                <h2 className="gg-name" {...autoDir(row.name)}>
                  {row.name}
                </h2>
                <WriteButton
                  label={`Write what was new in “${row.name}”`}
                  onPress={() => {
                    touch(row.id)
                    setWriting(row.id)
                  }}
                />
              </div>
              <Marks
                row={row}
                onMark={(outcome) => {
                  touch(row.id)
                  gig.mark(row.id, outcome)
                }}
              />
              <NewLines gig={gig} row={row.row} joke={row.joke} lines={row.lines} label={`What was new in “${row.name}”`} writing={writing === row.id} onWriting={(on) => setWriting(on ? row.id : null)} />
            </Row>
          ))}
        </ul>
      ) : null}
      <div className="gg-night">
        <NewLines gig={gig} row={own} joke={null} lines={gig.ownLines} label={THE_NIGHT} writing={writing === THE_NIGHT} onWriting={(on) => setWriting(on ? THE_NIGHT : null)} />
      </div>
      <ListGroup>
        {gig.ownLines.length === 0 && writing !== THE_NIGHT ? <ListRow title={THE_NIGHT} tone="act" writes onPress={() => setWriting(THE_NIGHT)} /> : null}
        <ListRow title="Add jokes" tone="act" writes onPress={() => setAdding(true)} />
      </ListGroup>
      <PhoneGigFacts gig={gig} />
      {held ? <ContextMenu label={held.row.name} items={rowMenu(gig, held.row, edits)} x={0} y={0} lift={held.element} onClose={() => setHeld(null)} /> : null}
      {adding ? (
        <AddJokes
          jokes={gig.jokes}
          has={gig.has}
          onPress={(joke) => {
            const on = rows.find(({ of }) => of === joke.id)
            if (on) gig.remove(on.id)
            else gig.add(joke)
          }}
          onClose={() => setAdding(false)}
        />
      ) : null}
    </div>
  )
}

function Row({ row, onHold, children }: { row: GigRow; onHold: (element: HTMLElement) => void; children: ReactNode }) {
  const element = useRef<HTMLLIElement>(null)
  const hold = useRef(onHold)
  useEffect(() => {
    hold.current = onHold
  })
  useEffect(() => {
    const held = element.current
    return held ? attachLongPress(held, () => hold.current(held)) : undefined
  }, [])
  return (
    <li ref={element} data-row={row.id} className="gg-row">
      {children}
    </li>
  )
}

/** Where, when and which set, under the jokes and in Properties. */
export function PhoneGigFacts({ gig }: { gig: OpenGig }) {
  const id = useId()
  return (
    <ListGroup>
      <PlaceRow id={`${id}-place`} value={gig.gig.title} places={gig.nights.places} onChange={gig.setPlace} />
      <PickerRow label="Day" htmlFor={`${id}-day`}>
        <DayField id={`${id}-day`} value={gig.day} words={DAY_WORDS} onChange={gig.setDay} />
      </PickerRow>
      <PickerRow label="Set" htmlFor={`${id}-set`}>
        <SetSelect id={`${id}-set`} gig={gig} />
      </PickerRow>
    </ListGroup>
  )
}

/** A place typed in its row, the ones she has played offered. */
export function PlaceRow({ id, value, places, onChange }: { id: string; value: string; places: readonly string[]; onChange: (place: string) => void }) {
  const edits = useWrites()
  return (
    <li className="phone-item phone-item--1">
      <label className="phone-item__main phone-properties__number" htmlFor={id}>
        <span className="phone-item__line1">Place</span>
        <input id={id} className="gg-place-field" type="text" autoComplete="off" enterKeyHint="done" list={`${id}-places`} value={value} {...fieldDir(value)} {...edits.type((event) => onChange(event.target.value))} />
        <PlaceNames id={`${id}-places`} places={places} />
      </label>
    </li>
  )
}
