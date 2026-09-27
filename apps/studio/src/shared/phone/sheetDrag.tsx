/**
 * A SHEET'S GRABBER AND ITS HEIGHTS (ADR 0247 point 3; the phone design's §3.2): the short
 * bar at a panel's top edge, 36×5 drawn inside a 44×44 target. Drag it to change the sheet's
 * height or to close it, tap it to cycle the heights, and a screen reader meets it as a button
 * named "Drag handle" (Material's own name for a bottom sheet's handle).
 *
 * A web button has one action, so the grabber's three for a screen reader are: activating it
 * expands a sheet at its medium height and collapses one at its large height (its
 * `aria-expanded` says which it is), and dismisses a sheet of one height; the arrow keys
 * expand (Up) and collapse (Down), and Down at the lowest height dismisses. The sheet's own
 * close control and Escape also close it.
 *
 * The drag follows the finger: down moves the sheet down, up grows it towards its large
 * height. On release it settles at the nearest height, and closes when it was dragged well
 * below its lowest (under 60% of it). A drag never becomes a tap. The sheet's bar is a drag
 * region too (`region`), so a window, which has no grabber, still closes on a swipe down (HIG
 * Sheets, "Support swiping to dismiss"); a press that starts on a control in the bar is that
 * control's. A sheet holding typed words not yet sent (`hold`) springs back instead of closing
 * (HIG Modality), and its Cancel stays the way out.
 *
 * Shared by `Sheet` and by the studio's windows at phone width, so a window and a panel have
 * one drag.
 *
 * Precedent: `reference/patterns/a-sheet-and-its-heights.md` (Elements row 1; Apple HIG
 * Sheets, "Include a grabber… tap it to cycle through the detents… works with VoiceOver";
 * Material's drag handle, which "cycles the preset heights").
 */
import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react'
import { visualViewportHeight } from './visualViewportFrame'

/**
 * A sheet's set heights (the phone design's §3.2): as tall as its content (a menu, up to the
 * large height); medium, half of the visual viewport; large, the visual viewport less 12px, so
 * the screen behind shows at the top.
 */
export type SheetHeight = 'content' | 'medium' | 'large'

/** What the large height leaves of the screen behind, at the top. */
export const LARGE_GAP = 12

/** Below this share of its lowest height, a sheet dragged down closes. */
const DISMISS_SHARE = 0.6
/** A finger that moves less than this has not dragged. */
const DRAG_SLOP = 6

/** The height a set height stands for, in pixels, in a visual viewport this tall. */
export function pixelsOf(height: SheetHeight, contentPx: number, viewportPx: number): number {
  if (height === 'medium') return viewportPx * 0.5
  if (height === 'large') return viewportPx - LARGE_GAP
  return Math.min(contentPx, viewportPx - LARGE_GAP)
}

interface Drag {
  pointerId: number
  startY: number
  startHeight: number
  moved: boolean
  /** The element that holds the pointer once the drag has begun. */
  target: Element
}

type PointerHandlers<T extends Element> = {
  onPointerDown: (event: ReactPointerEvent<T>) => void
  onPointerMove: (event: ReactPointerEvent<T>) => void
  onPointerUp: (event: ReactPointerEvent<T>) => void
  onPointerCancel: () => void
}

export interface SheetDrag {
  height: SheetHeight
  /** The sheet's style while a finger is dragging it; empty otherwise. */
  dragStyle: CSSProperties
  /** Spread on the grabber button. */
  grabber: PointerHandlers<HTMLButtonElement> & {
    'aria-label': string
    'aria-expanded'?: boolean
    onClick: () => void
    onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => void
  }
  /** Spread on the sheet's bar: a swipe that starts there drags the sheet. */
  region: PointerHandlers<HTMLDivElement>
}

/** The grabber's name to a screen reader (Material 3, Bottom sheets). */
export const DRAG_HANDLE_LABEL = 'Drag handle'

/** A press on one of these in the bar is the control's, not the start of a drag. */
const CONTROL = 'button, a[href], input, textarea, select, [role="tab"], [contenteditable="true"]'

export function useSheetDrag(
  sheetRef: RefObject<HTMLElement | null>,
  heights: readonly SheetHeight[],
  onDismiss: () => void,
  hold = false,
  /** The height it opens at, where that is not its lowest (the Outline opens large, §6.10). */
  openAt?: SheetHeight,
): SheetDrag {
  const [height, setHeight] = useState<SheetHeight>(openAt !== undefined && heights.includes(openAt) ? openAt : (heights[0] ?? 'content'))
  const [dragging, setDragging] = useState<{ offset: number; startHeight: number } | null>(null)
  const drag = useRef<Drag | null>(null)
  const justDragged = useRef(false)
  const index = Math.max(0, heights.indexOf(height))
  const resizable = heights.length > 1

  const dismiss = () => {
    if (!hold) onDismiss()
  }

  const step = (by: 1 | -1) => {
    const next = index + by
    if (next < 0) {
      dismiss()
      return
    }
    const target = heights[Math.min(next, heights.length - 1)]
    if (target) setHeight(target)
  }

  const settle = (dy: number, startHeight: number) => {
    const viewportPx = visualViewportHeight()
    const wanted = startHeight - dy
    const candidates = heights.map((h) => ({ h, px: pixelsOf(h, startHeight, viewportPx) }))
    const lowest = Math.min(...candidates.map((c) => c.px))
    if (dy > 0 && wanted < lowest * DISMISS_SHARE) {
      dismiss()
      return
    }
    let best = candidates[0]
    for (const candidate of candidates) {
      if (best === undefined || Math.abs(candidate.px - wanted) < Math.abs(best.px - wanted)) best = candidate
    }
    if (best) setHeight(best.h)
  }

  const end = () => {
    drag.current = null
    setDragging(null)
  }

  const dragStyle: CSSProperties =
    dragging === null
      ? {}
      : dragging.offset > 0
        ? { transform: `translateY(${dragging.offset}px)` }
        : resizable
          ? { blockSize: `${Math.min(visualViewportHeight() - LARGE_GAP, dragging.startHeight - dragging.offset)}px` }
          : {}

  /** The pointer handlers, for the grabber (which takes the pointer at once) or the bar
   *  (which takes it only once the finger has moved, so a tap stays a tap). */
  const pointer = <T extends Element>(captureAtOnce: boolean): PointerHandlers<T> => ({
    onPointerDown: (event) => {
      const sheet = sheetRef.current
      if (!sheet) return
      if (!captureAtOnce && event.target instanceof Element && event.target.closest(CONTROL)) return
      justDragged.current = false
      drag.current = {
        pointerId: event.pointerId,
        startY: event.clientY,
        startHeight: sheet.getBoundingClientRect().height,
        moved: false,
        target: event.currentTarget,
      }
      // The finger keeps the grabber while it drags. A pointer the browser does not know
      // (a replayed event) cannot be captured; the drag still works without it.
      if (captureAtOnce) capture(event.currentTarget, event.pointerId)
    },
    onPointerMove: (event) => {
      const current = drag.current
      if (!current || event.pointerId !== current.pointerId) return
      const dy = event.clientY - current.startY
      if (!current.moved && Math.abs(dy) > DRAG_SLOP) {
        current.moved = true
        if (!captureAtOnce) capture(current.target, event.pointerId)
      }
      if (current.moved) setDragging({ offset: dy, startHeight: current.startHeight })
    },
    onPointerUp: (event) => {
      const current = drag.current
      if (!current || event.pointerId !== current.pointerId) return
      const dy = event.clientY - current.startY
      const moved = current.moved || Math.abs(dy) > DRAG_SLOP
      end()
      if (!moved) return
      justDragged.current = true
      settle(dy, current.startHeight)
    },
    onPointerCancel: end,
  })

  return {
    height,
    dragStyle,
    grabber: {
      ...pointer<HTMLButtonElement>(true),
      'aria-label': DRAG_HANDLE_LABEL,
      'aria-expanded': resizable ? index === heights.length - 1 : undefined,
      onClick: () => {
        if (justDragged.current) {
          justDragged.current = false
          return
        }
        if (!resizable) dismiss()
        else setHeight(index === heights.length - 1 ? (heights[0] ?? height) : (heights[index + 1] ?? height))
      },
      onKeyDown: (event) => {
        if (event.key === 'ArrowUp') {
          event.preventDefault()
          step(1)
        } else if (event.key === 'ArrowDown') {
          event.preventDefault()
          step(-1)
        }
      },
    },
    region: pointer<HTMLDivElement>(false),
  }
}

function capture(target: Element, pointerId: number) {
  try {
    target.setPointerCapture(pointerId)
  } catch {
    // nothing to capture
  }
}
