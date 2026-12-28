/**
 * MOVING A POST TO ANOTHER DAY BY HAND (ADR 0258), on the desk, a tablet and a phone alike.
 *
 * A mouse lifts a post once it moves; a finger lifts it by holding still for the platforms' own
 * half second (`shared/phone/useLongPress.ts`), so a finger that moves at once still scrolls. A post
 * held and let go where it was opens its menu. The day under the pointer is the one marked
 * `data-day`, and `none` is the place for posts with no day. One marked `data-fixed` stays on its day. Escape puts the post back.
 *
 * One listener on the view, for every post marked `data-post` in it, however many there are.
 *
 * Precedent: `reference/patterns/a-month-of-posts.md`, with the lift of
 * `reference/patterns/reordering-sections-by-drag.md` and `a-long-press-menu-on-a-row.md`.
 */
import { useEffect, useRef, useState, type RefObject } from 'react'
import { LONG_PRESS_MS } from '@/shared/phone/useLongPress'

export interface Drag {
  id: string
  x: number
  y: number
  /** The day under the pointer, null for the place of those with none; undefined over neither. */
  over: string | null | undefined
}

interface Options {
  /** The view the posts and the days are in. */
  root: RefObject<HTMLElement | null>
  /** Whether posts may move at all: a role that may not still holds one for its menu. */
  movable: boolean
  scroller: () => Element | null
  onDrop: (id: string, day: string | null) => void
  /** A post held and let go in its place, by a finger. */
  onHold: (id: string, at: { x: number; y: number }) => void
}

const SLOP = { mouse: 4, finger: 10 }
/** How near the edge of the view the page starts to scroll, and how far each frame. */
const EDGE = 48
const STEP = 12

export function useDayDrag({ root, movable, scroller, onDrop, onHold }: Options): { drag: Drag | null; wasDragged: () => boolean } {
  const [drag, setDrag] = useState<Drag | null>(null)
  const dragged = useRef(false)
  const now = useRef({ movable, scroller, onDrop, onHold })
  useEffect(() => {
    now.current = { movable, scroller, onDrop, onHold }
  })

  useEffect(() => {
    const view = root.current
    if (!view) return
    let start: { id: string; x: number; y: number; finger: boolean; fixed: boolean } | null = null
    let held: Drag | null = null
    let moved = false
    let timer: ReturnType<typeof setTimeout> | null = null
    let frame = 0

    const dayAt = (x: number, y: number) => {
      // Through a notice, which may lie over the day that a post is let go on.
      const day = document
        .elementsFromPoint(x, y)
        .find((at) => at.closest('[data-day]'))
        ?.closest<HTMLElement>('[data-day]')?.dataset.day
      return day === 'none' ? null : day
    }
    const put = (next: Drag | null) => {
      held = next
      setDrag(next)
    }
    const lift = (x: number, y: number) => {
      if (!start) return
      put({ id: start.id, x, y, over: dayAt(x, y) })
      frame = requestAnimationFrame(follow)
    }
    /** The page follows a post held near its edge. */
    const follow = () => {
      if (!held) return
      const port = now.current.scroller()
      if (port && moved) {
        const page = port === document.scrollingElement
        const box = page ? { top: 0, bottom: window.innerHeight } : port.getBoundingClientRect()
        const by = held.y < box.top + EDGE ? -STEP : held.y > box.bottom - EDGE ? STEP : 0
        const was = port.scrollTop
        if (by !== 0) port.scrollTop += by
        if (port.scrollTop !== was) put({ ...held, over: dayAt(held.x, held.y) })
      }
      frame = requestAnimationFrame(follow)
    }
    const end = () => {
      if (timer) clearTimeout(timer)
      timer = null
      cancelAnimationFrame(frame)
      start = null
      if (held) put(null)
    }

    const down = (event: PointerEvent) => {
      dragged.current = false
      moved = false
      end()
      const { post: id, fixed } = (event.target as Element).closest<HTMLElement>('[data-post]')?.dataset ?? {}
      if (!id || event.button !== 0 || !event.isPrimary) return
      start = { id, x: event.clientX, y: event.clientY, finger: event.pointerType !== 'mouse', fixed: fixed !== undefined }
      if (start.finger)
        timer = setTimeout(() => {
          dragged.current = true
          lift(event.clientX, event.clientY)
        }, LONG_PRESS_MS)
    }
    const move = (event: PointerEvent) => {
      if (!start) return
      const { clientX: x, clientY: y } = event
      const far = Math.hypot(x - start.x, y - start.y) > (start.finger ? SLOP.finger : SLOP.mouse)
      if (held) {
        moved ||= far
        if (now.current.movable && !start.fixed) put({ ...held, x, y, over: dayAt(x, y) })
      } else if (far && start.finger) end()
      else if (far && now.current.movable && !start.fixed) {
        dragged.current = true
        moved = true
        lift(x, y)
      }
    }
    const up = (event: PointerEvent) => {
      const last = held
      const wasMoved = moved
      end()
      if (!last) return
      if (!wasMoved) now.current.onHold(last.id, { x: event.clientX, y: event.clientY })
      else if (last.over !== undefined && now.current.movable) now.current.onDrop(last.id, last.over)
    }
    const key = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !held) return
      event.preventDefault()
      event.stopPropagation()
      end()
    }
    // A finger with a post in it moves the post and not the page.
    const touch = (event: TouchEvent) => {
      if (held && event.cancelable) event.preventDefault()
    }
    const click = (event: MouseEvent) => {
      if (!dragged.current) return
      dragged.current = false
      event.preventDefault()
      event.stopPropagation()
    }
    const menu = (event: Event) => {
      if (start?.finger || held) event.preventDefault()
    }

    view.addEventListener('pointerdown', down)
    view.addEventListener('click', click, true)
    view.addEventListener('contextmenu', menu, true)
    view.addEventListener('touchmove', touch, { passive: false })
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', end)
    window.addEventListener('keydown', key, true)
    return () => {
      end()
      view.removeEventListener('pointerdown', down)
      view.removeEventListener('click', click, true)
      view.removeEventListener('contextmenu', menu, true)
      view.removeEventListener('touchmove', touch)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', end)
      window.removeEventListener('keydown', key, true)
    }
  }, [root])

  return { drag, wasDragged: () => dragged.current }
}
