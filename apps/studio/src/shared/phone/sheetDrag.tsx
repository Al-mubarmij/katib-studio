/**
 * A SHEET'S GRABBER AND ITS HEIGHTS (ADR 0247 point 3): the short bar at a sheet's top edge.
 * Drag it to change the sheet's height or to close it, tap it to cycle the heights, and a
 * screen reader meets it as a button named "Drag handle" (the main session's ruling,
 * 2026-09-26: Material's own name for a bottom sheet's handle).
 *
 * A web button has one action, so the grabber's three for a screen reader are: activating it
 * expands a sheet at its medium height and collapses one at its large height (its
 * `aria-expanded` says which it is), and dismisses a sheet of one height; the arrow keys
 * expand (Up) and collapse (Down), and Down at the lowest height dismisses. The sheet's own
 * close control and Escape also close it.
 *
 * The drag follows the finger: down moves the sheet down, up grows it towards its large
 * height. On release it settles at the nearest height, and closes when it was dragged well
 * below its lowest (under 60% of it). A drag never becomes a tap.
 *
 * Shared by `Sheet` and by the studio's windows at phone width (`StudioWindow`), so a window
 * and a panel have one grabber.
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

/** A sheet's set heights: as tall as its content, about half the screen, or the full height. */
export type SheetHeight = 'content' | 'medium' | 'large'

/** Below this share of its lowest height, a sheet dragged down closes. */
const DISMISS_SHARE = 0.6
/** A finger that moves less than this has not dragged. */
const DRAG_SLOP = 6

/** The height a set height stands for, in pixels, in a window this tall. */
function pixelsOf(height: SheetHeight, contentPx: number, windowPx: number): number {
  if (height === 'medium') return windowPx * 0.5
  if (height === 'large') return windowPx
  return contentPx
}

interface Drag {
  pointerId: number
  startY: number
  startHeight: number
  moved: boolean
}

export interface SheetDrag {
  height: SheetHeight
  /** The sheet's style while a finger is dragging it; empty otherwise. */
  dragStyle: CSSProperties
  /** Spread on the grabber button. */
  grabber: {
    'aria-label': string
    'aria-expanded'?: boolean
    onClick: () => void
    onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => void
    onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => void
    onPointerMove: (event: ReactPointerEvent<HTMLButtonElement>) => void
    onPointerUp: (event: ReactPointerEvent<HTMLButtonElement>) => void
    onPointerCancel: () => void
  }
}

export function useSheetDrag(
  sheetRef: RefObject<HTMLElement | null>,
  heights: readonly SheetHeight[],
  onDismiss: () => void,
): SheetDrag {
  const [height, setHeight] = useState<SheetHeight>(heights[0] ?? 'content')
  const [dragging, setDragging] = useState<{ offset: number; startHeight: number } | null>(null)
  const drag = useRef<Drag | null>(null)
  const justDragged = useRef(false)
  const index = Math.max(0, heights.indexOf(height))
  const resizable = heights.length > 1

  const step = (by: 1 | -1) => {
    const next = index + by
    if (next < 0) {
      onDismiss()
      return
    }
    const target = heights[Math.min(next, heights.length - 1)]
    if (target) setHeight(target)
  }

  const settle = (dy: number, startHeight: number) => {
    const windowPx = window.innerHeight
    const wanted = startHeight - dy
    const candidates = heights.map((h) => ({ h, px: pixelsOf(h, startHeight, windowPx) }))
    const lowest = Math.min(...candidates.map((c) => c.px))
    if (dy > 0 && wanted < lowest * DISMISS_SHARE) {
      onDismiss()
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
          ? { blockSize: `${Math.min(window.innerHeight, dragging.startHeight - dragging.offset)}px` }
          : {}

  return {
    height,
    dragStyle,
    grabber: {
      'aria-label': 'Drag handle',
      'aria-expanded': resizable ? index === heights.length - 1 : undefined,
      onClick: () => {
        if (justDragged.current) {
          justDragged.current = false
          return
        }
        if (!resizable) onDismiss()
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
      onPointerDown: (event) => {
        const sheet = sheetRef.current
        if (!sheet) return
        justDragged.current = false
        drag.current = {
          pointerId: event.pointerId,
          startY: event.clientY,
          startHeight: sheet.getBoundingClientRect().height,
          moved: false,
        }
        // The finger keeps the grabber while it drags. A pointer the browser does not know
        // (a replayed event) cannot be captured; the drag still works without it.
        try {
          event.currentTarget.setPointerCapture(event.pointerId)
        } catch {
          // nothing to capture
        }
      },
      onPointerMove: (event) => {
        const current = drag.current
        if (!current || event.pointerId !== current.pointerId) return
        const dy = event.clientY - current.startY
        if (Math.abs(dy) > DRAG_SLOP) current.moved = true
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
    },
  }
}
