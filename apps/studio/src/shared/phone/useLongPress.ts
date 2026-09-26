/**
 * TOUCH AND HOLD (ADR 0247 point 9): a finger held on a row opens the row's menu, the same
 * menu its ⋮ opens, where the finger is.
 *
 * A finger's gesture only (`pointerType` touch or pen): a mouse has its button and the ⋮,
 * and a desk is never reached by this. The hold is 500ms, the platforms' own long-press time
 * (UIKit's `UILongPressGestureRecognizer.minimumPressDuration` default is 0.5s; Android's
 * `ViewConfiguration.getLongPressTimeout()` is 400 to 500ms). A finger that moves more than a
 * few pixels is scrolling, not holding, and a finger lifted early is a tap.
 *
 * Once the menu has opened, the lift's click is swallowed, so the held row does not also open.
 * The browser's own long-press menu and callout are kept off the row (`contextmenu` is
 * cancelled for a finger; the row's stylesheet sets `-webkit-touch-callout: none`, the
 * record's own requirement).
 *
 * One implementation, on the element's own listeners (`attachLongPress`): the phone's rows
 * take it through `useLongPress`, a ref; the desk's card on a touch screen fetches this module
 * and attaches it, so a desk with no touch screen never downloads it. The swallowed click
 * stops at the element, before React's own listener at the root sees it.
 *
 * Precedent: `reference/patterns/a-long-press-menu-on-a-row.md` (Steps 1 and 2; HIG Gestures,
 * "Touch and hold").
 */
import { useCallback, useEffect, useRef } from 'react'

/** The platforms' long-press time. */
export const LONG_PRESS_MS = 500
/** A finger that moves further than this is not holding still. */
const HOLD_SLOP = 10
/** How long after the lift its click can still arrive. */
const CLICK_AFTER_LIFT_MS = 400

type Point = { x: number; y: number }

const isFinger = (event: Event) => {
  const type = (event as PointerEvent).pointerType
  return type === 'touch' || type === 'pen'
}

/** Listen for a held finger on `element`; returns what stops listening. */
export function attachLongPress(element: HTMLElement, onLongPress: (point: Point) => void): () => void {
  let timer: ReturnType<typeof setTimeout> | null = null
  let start: Point | null = null
  let fired = false
  let fingerDown = false

  const cancel = () => {
    if (timer !== null) clearTimeout(timer)
    timer = null
    start = null
  }
  const down = (event: Event) => {
    if (!isFinger(event)) return
    cancel()
    fired = false
    fingerDown = true
    const { clientX, clientY } = event as PointerEvent
    const point = { x: clientX, y: clientY }
    start = point
    timer = setTimeout(() => {
      timer = null
      fired = true
      onLongPress(point)
    }, LONG_PRESS_MS)
  }
  const move = (event: Event) => {
    const { clientX, clientY } = event as PointerEvent
    if (start && timer !== null && Math.hypot(clientX - start.x, clientY - start.y) > HOLD_SLOP) cancel()
  }
  const up = () => {
    fingerDown = false
    cancel()
    // The lift's own click comes at once, if the browser sends one at all; a click later than
    // this is a new tap and opens the row.
    if (fired) setTimeout(() => (fired = false), CLICK_AFTER_LIFT_MS)
  }
  const lost = () => {
    fingerDown = false
    cancel()
  }
  const click = (event: Event) => {
    if (!fired) return
    fired = false
    event.preventDefault()
    event.stopPropagation()
  }
  const menu = (event: Event) => {
    if (fingerDown || fired) event.preventDefault()
  }

  const listeners: [string, (event: Event) => void, boolean][] = [
    ['pointerdown', down, false],
    ['pointermove', move, false],
    ['pointerup', up, false],
    ['pointercancel', lost, false],
    ['click', click, true],
    ['contextmenu', menu, false],
  ]
  for (const [type, listener, capture] of listeners) element.addEventListener(type, listener, capture)
  return () => {
    cancel()
    for (const [type, listener, capture] of listeners) element.removeEventListener(type, listener, capture)
  }
}

/** Touch and hold on the element this ref is given. */
export function useLongPress(onLongPress: (point: Point) => void): (element: HTMLElement | null) => (() => void) | undefined {
  const onLongPressRef = useRef(onLongPress)
  useEffect(() => {
    onLongPressRef.current = onLongPress
  })
  return useCallback((element: HTMLElement | null) => {
    if (!element) return undefined
    return attachLongPress(element, (point) => onLongPressRef.current(point))
  }, [])
}
