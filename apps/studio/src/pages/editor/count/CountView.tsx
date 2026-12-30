/**
 * A COUNT'S PAGE (ADR 0261), in place of the writing: the lists, then one example at a time, then what
 * each pile came to. Where it opens is read from the work and never chosen: a pile with an example still
 * to answer goes on from there, a list whose counting has not started is shown, and with neither it is
 * the end. From the end a further list is added, or one is counted again, and Back comes back to it.
 * A pile that has been counted again is closed, so what is still to answer in it is never gone on to.
 *
 * More piles than one can also come of two people who each brought a list at the same moment. Every
 * list is on the list's page and every pile at the end, however many there are.
 *
 * On a phone each is a screen of its own, with the bar every screen has. The whole page turns with the
 * question, the bar with it: in Arabic it runs from the right.
 *
 * Precedent: `reference/patterns/a-list-brought-in.md`, `reference/patterns/one-example-at-a-time.md`
 * and `reference/patterns/a-number-and-its-pile.md`.
 */
import { useRef, useState, type DragEvent, type ReactNode } from 'react'
import { countedOf, examplesIn, nextToAsk, type Pile } from '@katib/core/count'
import { cn } from '@katib/ui'
import { useHistoryLayer } from '@/shared/phone/historyStack'
import { TopBar, type TopBarBack } from '@/shared/phone/TopBar'
import { useWrites } from '@/shared/projectLimit'
import { useCompactShell } from '@/shared/useCompactShell'
import { MoreButton } from '@/pages/phone/MoreButton'
import { usePlaceFound } from '../find/placeFound'
import { askedAgain } from './again'
import type { MenuBarItem } from '../MenuBar'
import { AddButton } from './AddButton'
import { AskPage } from './AskPage'
import { EndPage } from './EndPage'
import { ListPage, startOf } from './ListPage'
import { useAsking } from './useAsking'
import { useCount, type Into, type OpenCount } from './useCount'
import './count.css'

interface Phone {
  back: TopBarBack
  more?: () => MenuBarItem[]
  titleField?: ReactNode
}

/** Where the writer is. */
type Place =
  /** The lists, with the place for one more where an id is given for it, which may be a pile counted
   *  again (`follows`), at an example of one. */
  | { on: 'lists'; add?: string; follows?: string; show?: string }
  /** A pile, at the first example still to answer, or at the one given. */
  | { on: 'pile'; id: string; at?: string }
  | { on: 'end' }

export function CountView({ phone }: { phone: Phone }) {
  const count = useCount()
  const compact = useCompactShell()
  return <Open key={count.doc.id} count={count} phone={compact ? phone : null} />
}

function Open({ count, phone }: { count: OpenCount; phone: Phone | null }) {
  const reads = useWrites().limit !== null
  const { doc, piles, closed } = count
  const lists = piles.filter(({ day }) => !day)
  const started = piles.filter(({ day }) => day)
  const unfinished = () => started.find(({ id }) => !closed.has(id) && nextToAsk(examplesIn(doc, id), null) !== null)
  // The number is the turn: a page gone to again opens afresh.
  const [[place, turn], setPlace] = useState<[Place, number]>(() => {
    const open = reads ? undefined : unfinished()
    return [open ? { on: 'pile', id: open.id } : started.length === 0 || (!reads && lists.length > 0) ? { on: 'lists' } : { on: 'end' }, 0]
  })
  const go = (to: Place) => setPlace(([, last]) => [to, last + 1])
  usePlaceFound(doc.id, (id) => {
    const again = piles.find((one) => one.id === askedAgain(id))
    // A list brought for it already is the one to go on with.
    if (again) return go({ on: 'lists', ...(again.day ? { add: crypto.randomUUID(), follows: again.id } : { add: again.id }) })
    const pile = piles.find((one) => one.id === id)?.id ?? countedOf(doc).find((one) => one.id === id)?.pile
    if (pile && lists.some((one) => one.id === pile)) go({ on: 'lists', show: id! })
    else go(pile && id !== pile ? { on: 'pile', id: pile, at: id! } : { on: 'end' })
  })

  const listing = started.length === 0 || (place.on === 'lists' && (place.add !== undefined || lists.length > 0))
  // A list whose Start was taken back is a list again.
  if (listing || (place.on === 'pile' && lists.some(({ id }) => id === place.id))) {
    const { add, follows } = place.on === 'lists' ? place : {}
    const to = add ?? lists.at(-1)?.id
    return (
      <Lists
        count={count}
        lists={lists}
        to={to === undefined ? undefined : { id: to, follows }}
        show={place.on === 'lists' ? place.show : undefined}
        phone={phone}
        onBack={started.length > 0 ? () => go({ on: 'end' }) : undefined}
        onStarted={() => go({ on: 'pile', id: (lists.find(({ id }) => id === add) ?? lists[0])!.id })}
      />
    )
  }
  const pile = (place.on === 'pile' ? started.find(({ id }) => id === place.id) : place.on === 'lists' ? unfinished() : undefined) ?? started[0]!
  return (
    <Started
      key={`${turn} ${pile.id}`}
      count={count}
      pile={pile}
      first={place.on === 'end' || reads ? (place.on === 'pile' && place.at) || null : place.on === 'pile' ? place.at : undefined}
      phone={phone}
      onGo={(id, at) => go({ on: 'pile', id, at })}
      onLists={() => go({ on: 'lists' })}
      onAdd={() => go({ on: 'lists', add: crypto.randomUUID() })}
    />
  )
}

/** The page round whichever shows, and the bar of a phone's screen. */
function Frame({ count: { words }, phone, bar, asks = false, onFile, children }: { count: OpenCount; phone: Phone | null; bar: ReactNode; asks?: boolean; onFile?: (file: File | null | undefined) => Promise<void>; children: ReactNode }) {
  const files = (event: DragEvent) => onFile !== undefined && event.dataTransfer.types.includes('Files')
  return (
    <div
      className={cn('count', phone && 'count--phone', asks && 'count--asks')}
      dir={words.dir}
      lang={words.lang}
      onDragOver={(event) => {
        if (!files(event)) return
        event.preventDefault()
        event.stopPropagation()
      }}
      onDrop={(event) => {
        if (!files(event)) return
        event.preventDefault()
        event.stopPropagation()
        void onFile!(event.dataTransfer.files[0])
      }}
    >
      {phone ? bar : null}
      {children}
    </div>
  )
}

const more = (phone: Phone | null) => (phone?.more ? <MoreButton items={phone.more} /> : undefined)

/** A phone's Back: to the end, where the page was come to from there, and out of the count otherwise. */
function useBack({ doc }: OpenCount, phone: Phone | null, end: (() => void) | undefined): TopBarBack | undefined {
  useHistoryLayer(phone !== null && end !== undefined, end ?? (() => undefined))
  return end ? { accessibleName: `Back to ${doc.title.trim() || 'Untitled'}`, onBack: end } : phone?.back
}

function Lists({ count, lists, to, show, phone, onBack, onStarted }: { count: OpenCount; lists: readonly Pile[]; to: Into | undefined; show?: string; phone: Phone | null; onBack?: () => void; onStarted: () => void }) {
  const edits = useWrites()
  const starting = startOf(count, lists)
  const start = () => {
    onStarted()
    starting.start()
  }
  const into = (): Into => to ?? { id: crypto.randomUUID() }
  const bringFile = (file: File | null | undefined) => count.bringFile(into(), file)
  const back = useBack(count, phone, onBack)
  return (
    <Frame
      count={count}
      phone={phone}
      onFile={edits.limit === null ? bringFile : undefined}
      bar={
        <TopBar
          title={count.doc.title}
          titleField={phone?.titleField ?? <span className="count-bar__space" />}
          back={back}
          actions={more(phone)}
          primary={{ label: count.words.start, onPress: start, disabled: edits.limit !== null || starting.reason !== undefined, reason: edits.limit ?? starting.reason }}
        />
      }
    >
      <ListPage count={count} lists={lists} to={to} show={show} phone={phone !== null} reason={starting.reason} onStart={start} onBack={onBack} onBring={(raw) => count.bring(into(), raw)} onFile={bringFile} />
    </Frame>
  )
}

interface StartedProps {
  count: OpenCount
  pile: Pile
  first: string | null | undefined
  phone: Phone | null
  onGo: (pile: string, at?: string) => void
  onLists: () => void
  onAdd: () => void
}

function Started({ count, pile, first, phone, onGo, onLists, onAdd }: StartedProps) {
  const asking = useAsking(count, pile, first)
  const asked = useRef(false)
  if (asking.at !== null) asked.current = true
  const toEnd = count.piles.length > 1 || asking.at === null ? () => asking.go(null) : undefined
  const back = useBack(count, phone, asking.at === null ? undefined : toEnd)
  const add = <AddButton count={count} phone={phone !== null} onAdd={onAdd} />
  return (
    <Frame
      count={count}
      phone={phone}
      asks={asking.at !== null}
      bar={
        <TopBar
          className="count-bar"
          titleWraps={asking.at !== null}
          title={count.doc.title}
          titleField={phone?.titleField}
          back={back}
          actions={
            asking.at === null ? (
              <>
                {add}
                {more(phone)}
              </>
            ) : undefined
          }
        />
      }
    >
      {asking.at !== null ? (
        <AskPage count={count} pile={pile} asking={asking} phone={phone !== null} onEnd={toEnd} />
      ) : (
        <EndPage count={count} pile={pile} asking={asking} phone={phone !== null} add={add} arrives={asked.current} onGo={(to, at) => (to === pile.id ? asking.go(at ?? nextToAsk(asking.examples, null)) : onGo(to, at))} onLists={onLists} />
      )}
    </Frame>
  )
}
