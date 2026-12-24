/**
 * A ROW'S SWIPE ACT (ADR 0247 point 9): a finger swipes a row towards the leading edge, the
 * row slides, and its act's button shows at the trailing end, as tall as the row; a tap on it
 * acts, and a full swipe runs the last, end-aligned act at once (Material: "A full swipe
 * triggers this action, clearing the list item").
 *
 * A row whose last act cannot be undone (the Trash's Delete forever, which keeps its confirm)
 * opens on a full swipe instead of acting: `fullSwipe` is false there.
 *
 * The acts are the row's own, never the only way to them: every swiped row also has its ⋮
 * (Material: "Swipeable list items should include alternative ways to access hidden actions,
 * such as a more icon"), so the acts sit out of the keyboard's and a screen reader's way
 * (`inert`) until the row is open. One row open at a time: a touch anywhere else, or a
 * scroll, closes it. A finger's gesture only; a vertical move is the list's scroll, and the
 * row's `touch-action: pan-y` leaves that to the browser.
 *
 * The events are read on the row itself, so a swipe that starts anywhere on it counts.
 *
 * Precedent: `reference/patterns/swipe-actions-on-a-row.md` (Apple HIG Lists; Material 3
 * Lists and Gestures).
 */
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { cn } from '@katib/ui'
import { useWrites } from '../projectLimit'
import './phone.css'

export interface SwipeAct {
  id: string
  /** The act's word, the desk's: "Move to trash", "Restore", "Delete forever". */
  label: string
  onAct: () => void
  destructive?: boolean
}

export interface SwipeRowProps {
  acts: readonly SwipeAct[]
  /** Whether a full swipe runs the last act at once. */
  fullSwipe: boolean
  className?: string
  /** The row's ref, for a caller that places a menu beside it. */
  rowRef?: (el: HTMLLIElement | null) => void
  children: ReactNode
  /** A line under the row that does not slide with it: why its act did not go through. */
  after?: ReactNode
}

const NO_ACTS: readonly SwipeAct[] = []
/** A horizontal move past this decides the gesture is a swipe. */
const SWIPE_SLOP = 8
/** Past this share of the row's width, a swipe is a full swipe. */
const FULL_SHARE = 0.6

const isFinger = (pointerType: string) => pointerType === 'touch' || pointerType === 'pen'

interface Gesture {
  pointerId: number
  x: number
  y: number
  /** How far open the row was when the finger came down. */
  from: number
  width: number
  actsWidth: number
  rtl: boolean
  axis: 'undecided' | 'row' | 'list'
}

export function SwipeRow({ acts: given, fullSwipe, className, rowRef, children, after }: SwipeRowProps) {
  // A swipe's acts all change the project: a role that may not has them greyed in the row's ⋯.
  const acts = useWrites().limit === null ? given : NO_ACTS
  const rowEl = useRef<HTMLLIElement | null>(null)
  const actsEl = useRef<HTMLDivElement | null>(null)
  const gesture = useRef<Gesture | null>(null)
  const swiped = useRef(false)
  /** How far the row has slid, in pixels towards the leading edge; 0 shut. */
  const [offset, setOffset] = useState(0)
  const [open, setOpen] = useState(false)
  const [dragging, setDragging] = useState(false)

  const shut = () => {
    setOpen(false)
    setOffset(0)
  }

  // One row open at a time: a touch anywhere else, or a scroll, shuts this one.
  useEffect(() => {
    if (!open) return
    const onDown = (event: PointerEvent) => {
      if (rowEl.current && !rowEl.current.contains(event.target as Node)) shut()
    }
    const onScroll = () => shut()
    document.addEventListener('pointerdown', onDown, true)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      document.removeEventListener('pointerdown', onDown, true)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [open])

  const onPointerDown = (event: ReactPointerEvent<HTMLLIElement>) => {
    if (!isFinger(event.pointerType) || !rowEl.current || acts.length === 0) return
    const actsWidth = actsEl.current?.getBoundingClientRect().width ?? 0
    gesture.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      from: open ? actsWidth : 0,
      width: rowEl.current.getBoundingClientRect().width,
      actsWidth,
      rtl: getComputedStyle(rowEl.current).direction === 'rtl',
      axis: 'undecided',
    }
    swiped.current = false
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLLIElement>) => {
    const g = gesture.current
    if (!g || event.pointerId !== g.pointerId) return
    // Towards the leading edge is left in a left-to-right row, right in a right-to-left one.
    const toward = g.rtl ? event.clientX - g.x : g.x - event.clientX
    const down = Math.abs(event.clientY - g.y)
    if (g.axis === 'undecided') {
      if (Math.abs(toward) > SWIPE_SLOP && Math.abs(toward) > down) {
        g.axis = 'row'
        setDragging(true)
        try {
          event.currentTarget.setPointerCapture(event.pointerId)
        } catch {
          // a pointer the browser does not know cannot be captured; the swipe still works
        }
      } else if (down > SWIPE_SLOP) {
        g.axis = 'list'
      }
    }
    if (g.axis !== 'row') return
    swiped.current = true
    setOffset(Math.max(0, Math.min(g.width, g.from + toward)))
  }

  const onPointerUp = (event: ReactPointerEvent<HTMLLIElement>) => {
    const g = gesture.current
    gesture.current = null
    setDragging(false)
    if (!g || event.pointerId !== g.pointerId || g.axis !== 'row') return
    const toward = g.rtl ? event.clientX - g.x : g.x - event.clientX
    const reach = Math.max(0, g.from + toward)
    const last = acts[acts.length - 1]
    if (fullSwipe && last && reach > g.width * FULL_SHARE) {
      shut()
      last.onAct()
      return
    }
    if (reach > g.actsWidth / 2) {
      setOpen(true)
      setOffset(g.actsWidth)
    } else {
      shut()
    }
  }

  const onPointerCancel = () => {
    gesture.current = null
    setDragging(false)
    setOffset(open ? (actsEl.current?.getBoundingClientRect().width ?? 0) : 0)
  }

  // A swipe is not a tap: the click its lift may send does not open the row.
  const onClickCapture = (event: ReactMouseEvent<HTMLLIElement>) => {
    if (!swiped.current) return
    swiped.current = false
    if (actsEl.current?.contains(event.target as Node)) return
    event.preventDefault()
    event.stopPropagation()
  }

  const slide: CSSProperties = offset === 0 ? {} : ({ '--swipe-offset': `${offset}px` } as CSSProperties)

  return (
    // The swipe is a finger's shortcut to acts the row's ⋮ also holds; the row itself is a
    // list item, and its controls are its own buttons.
    <li
      ref={(el) => {
        rowEl.current = el
        rowRef?.(el)
      }}
      className={cn('swipe-row', className, open && 'is-open', dragging && 'is-dragging', offset > 0 && 'is-sliding')}
      style={slide}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onClickCapture={onClickCapture}
    >
      <div className="swipe-row__content">{children}</div>
      <div className="swipe-row__acts" ref={actsEl} inert={!open}>
        {acts.map((act) => (
          <button
            key={act.id}
            type="button"
            className={cn('swipe-row__act', act.destructive && 'swipe-row__act--destructive')}
            onClick={() => {
              shut()
              act.onAct()
            }}
          >
            {act.label}
          </button>
        ))}
      </div>
      {after}
    </li>
  )
}
