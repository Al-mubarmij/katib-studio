/**
 * WORD COUNT AND THE COUNTER ON A PHONE (ADR 0247; the phone design's §6.14 and Part 2,
 * decisions 3 and 24): the desk's status bar, which does not fit a phone, as Pages for iPhone
 * shows its statistics.
 *
 * WORD COUNT is a panel sheet titled by the document's format ("Video script"), as tall as its
 * rows, so the page stays in view above it. Its rows are plain, the label leading and the value
 * trailing (Settings' form), 48px each: the project's language, the save state (the one place it
 * shows while nothing is wrong), the length in the format's own unit, the words, and the reading
 * and speaking times and the runtime target where the format has them. With words selected, the
 * rows count the selection and the sheet reads "Selection" (Pages: "the count updates to reflect
 * only the selected text"). It opens from More ▸ Word count, the Outline's head line, or the
 * counter. The rows are the page's to build, in the desk's words; this part decides nothing.
 *
 * THE COUNTER is off until the writer turns it on (View options ▸ Show Word Count): the lead
 * figure, the format's own unit, as a 13px counter in a 32px pill inside a 44px target, near the
 * bottom of the page. A tap opens Word count. The writer drags it to any corner, and it stays
 * where it was put ("you can drag it to a corner to reposition it", Pages). It is hidden while
 * the keyboard is up, when the bar on the keyboard holds that edge.
 *
 * Precedent: `reference/patterns/a-status-readout.md` (Pages for iPhone, "Show word count and
 * other statistics"), its sheet `reference/patterns/a-sheet-and-its-heights.md`, laid out by the
 * phone design's §6.14 (`reference/phone-design-2026-09-26/phone-design.md`).
 */
import { useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { cn } from '@katib/ui'
import { PlainList, ListRow } from './rows'
import { Sheet } from './Sheet'
import { CLOSE_LABEL } from './phoneWords'
import type { CounterPlace } from './wordCounterChoice'
import './statusReadout.css'

export { isCounterPlace, type CounterPlace } from './wordCounterChoice'

/** One row of Word count: its label and, where it has one, its value. */
export interface WordCountRow {
  label: string
  value?: string
}

export interface WordCountSheetProps {
  open: boolean
  onClose: () => void
  /** The document's format ("Video script"), or "Selection" while words are selected. */
  title: string
  rows: readonly WordCountRow[]
  /** What opened it, for the keyboard to go back to. */
  opener?: HTMLElement | null
}

/** Word count: a nonmodal sheet as tall as its rows. */
export function WordCountSheet({ open, onClose, title, rows, opener }: WordCountSheetProps) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={title}
      modal={false}
      heights={CONTENT}
      close={{ label: CLOSE_LABEL }}
      opener={opener}
      className="phone-word-count"
    >
      <PlainList>
        {rows.map((row) => (
          <ListRow key={row.label} title={row.label} value={row.value} />
        ))}
      </PlainList>
    </Sheet>
  )
}

const CONTENT = ['content'] as const

/**
 * The place nearest a point, in the window's own coordinates: the top corners above the
 * window's middle, the bottom corners and the bottom's middle below it, a third of the width
 * from each side being a corner's.
 */
export function nearestPlace(x: number, y: number, width: number, height: number, rtl: boolean): CounterPlace {
  const third = width / 3
  const side: 'left' | 'middle' | 'right' = x < third ? 'left' : x > width - third ? 'right' : 'middle'
  const start = rtl ? 'right' : 'left'
  if (y < height / 2) return side === 'middle' ? (x < width / 2 === !rtl ? 'top-start' : 'top-end') : side === start ? 'top-start' : 'top-end'
  if (side === 'middle') return 'bottom'
  return side === start ? 'bottom-start' : 'bottom-end'
}

/** A finger that moves less than this has tapped, not dragged. */
const DRAG_SLOP = 6

export interface WordCounterProps {
  /** The lead figure: the format's own unit ("4 min run"). */
  figure: string
  place: CounterPlace
  onPlace: (place: CounterPlace) => void
  /** Whether Word count is open. */
  expanded: boolean
  onOpen: (button: HTMLButtonElement) => void
}

/** The counter: the lead figure near the bottom of the page, dragged to any corner. */
export function WordCounter({ figure, place, onPlace, expanded, onOpen }: WordCounterProps) {
  const drag = useRef<{ pointerId: number; x: number; y: number; moved: boolean } | null>(null)
  const dragged = useRef(false)
  const [offset, setOffset] = useState<{ x: number; y: number } | null>(null)

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    dragged.current = false
    drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
  }
  const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const current = drag.current
    if (!current || current.pointerId !== event.pointerId) return
    const dx = event.clientX - current.x
    const dy = event.clientY - current.y
    if (!current.moved && Math.hypot(dx, dy) > DRAG_SLOP) {
      current.moved = true
      try {
        event.currentTarget.setPointerCapture(event.pointerId)
      } catch {
        // a replayed pointer cannot be captured; the drag still works
      }
    }
    if (current.moved) setOffset({ x: dx, y: dy })
  }
  const onPointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const current = drag.current
    drag.current = null
    setOffset(null)
    if (!current || current.pointerId !== event.pointerId || !current.moved) return
    dragged.current = true
    const rtl = getComputedStyle(document.documentElement).direction === 'rtl'
    onPlace(nearestPlace(event.clientX, event.clientY, window.innerWidth, window.innerHeight, rtl))
  }

  const style: CSSProperties | undefined = offset ? { translate: `${offset.x}px ${offset.y}px` } : undefined
  return (
    <button
      type="button"
      className={cn('phone-counter', `phone-counter--${place}`, offset && 'is-dragging')}
      style={style}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        drag.current = null
        setOffset(null)
      }}
      onClick={(event) => {
        // A drag that moved the counter is not also a tap that opens Word count.
        if (dragged.current) {
          dragged.current = false
          return
        }
        onOpen(event.currentTarget)
      }}
    >
      <span className="phone-counter__pill">{figure}</span>
    </button>
  )
}
