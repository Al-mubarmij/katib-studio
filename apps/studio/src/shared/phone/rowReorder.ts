/**
 * REORDERING A LIST BY TOUCH (the phone design's §3.4 and §6.10): in Edit, a handle stands at
 * each row's trailing end; a drag on it lifts the row, a line shows where it will land, the
 * sheet's list scrolls when the finger nears its top or its foot, and the drop moves it. A row
 * dropped where it was moves nothing. One implementation for every list a phone reorders: the
 * Outline's sections (§6.10) and a section's Held Beats in Properties (§6.12).
 *
 * The drop is said once in the list's live region, "“[title]”, 3 of 6", as iOS's VoiceOver says
 * where a moved row landed.
 *
 * Precedent: `reference/patterns/reordering-in-a-list-by-touch.md` (Apple HIG Lists and tables,
 * "Edit mode" and the reorder control; Material 3 Lists, drag to reorder).
 */
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react'

/** How near the list's top or bottom a dragged row scrolls it, and by how much a frame. */
const EDGE = 48
const EDGE_STEP = 8

export interface RowDrag {
  id: string
  pointerId: number
  startY: number
  /** The scroller's offset when the drag began, to follow its scroll. */
  startScroll: number
  /** Where it would land: before the row at this index of the rows (their length for last). */
  gap: number
  dy: number
}

export interface ReorderRow {
  id: string
  /** The row's words, as the drop is said: its title. */
  title: string
}

export interface RowReorderOptions {
  rows: readonly ReorderRow[]
  /** The list the rows stand in; each row carries `data-reorder-row="[id]"`. */
  listRef: RefObject<HTMLElement | null>
  /**
   * Move the row: to where `toId` stands, which is after it when the row comes from above
   * (`reorderSections`' and `reorderHeldBeat`'s own rule).
   */
  onMove: (id: string, toId: string) => void
  /** What scrolls the list where it is not a sheet. A long list goes on scrolling while the row
   *  is held at its edge. */
  scroller?: () => Element | null
}

export interface RowReorder {
  drag: RowDrag | null
  /** What the list's live region says after a drop. */
  said: string
  /** The handle's pointer events, for the row `id`. */
  handle: (id: string) => {
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void
    onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void
    onPointerUp: (event: ReactPointerEvent<HTMLElement>) => void
    onPointerCancel: () => void
  }
  /** Whether the landing line stands just before the row at `index`. */
  landsBefore: (index: number) => boolean
  /** Whether it stands after the last row. */
  landsLast: boolean
}

export function useRowReorder({ rows, listRef, onMove, scroller: given }: RowReorderOptions): RowReorder {
  const [drag, setDrag] = useState<RowDrag | null>(null)
  const [said, setSaid] = useState('')
  const frame = useRef(0)

  const scrollerOf = () => given?.() ?? listRef.current?.closest<HTMLElement>('.phone-sheet__body') ?? null

  /** The gap a row dragged to this height would land in. */
  const gapFor = (id: string, clientY: number): number => {
    const list = listRef.current
    if (!list) return 0
    const items = [...list.querySelectorAll<HTMLElement>('[data-reorder-row]')].filter((item) => item.dataset.reorderRow !== id)
    let gap = items.length
    for (let index = 0; index < items.length; index++) {
      const box = items[index]!.getBoundingClientRect()
      if (clientY < box.top + box.height / 2) {
        gap = index
        break
      }
    }
    return gap
  }

  /** The dragged row follows the finger, and the list scrolls when it is near an edge. */
  const follow = (clientY: number) => {
    if (!drag) return
    const scroller = scrollerOf()
    const was = scroller?.scrollTop
    if (scroller) {
      // The page's own scroller is as tall as the page: its edges are the window's, under the bar.
      const box = scroller === document.scrollingElement ? { top: EDGE, bottom: window.innerHeight } : scroller.getBoundingClientRect()
      if (clientY < box.top + EDGE) scroller.scrollTop -= EDGE_STEP
      else if (clientY > box.bottom - EDGE) scroller.scrollTop += EDGE_STEP
    }
    const scrolled = (scroller?.scrollTop ?? 0) - drag.startScroll
    setDrag({ ...drag, dy: clientY - drag.startY + scrolled, gap: gapFor(drag.id, clientY) })
    cancelAnimationFrame(frame.current)
    if (given && scroller?.scrollTop !== was) frame.current = requestAnimationFrame(() => followNow.current(clientY))
  }
  const followNow = useRef(follow)
  useEffect(() => {
    followNow.current = follow
  })
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const handle = (id: string) => ({
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
      event.preventDefault()
      try {
        event.currentTarget.setPointerCapture(event.pointerId)
      } catch {
        // a replayed pointer cannot be captured; the drag still works
      }
      setDrag({
        id,
        pointerId: event.pointerId,
        startY: event.clientY,
        startScroll: scrollerOf()?.scrollTop ?? 0,
        gap: rows.findIndex((row) => row.id === id),
        dy: 0,
      })
    },
    onPointerMove: (event: ReactPointerEvent<HTMLElement>) => {
      if (drag?.pointerId === event.pointerId) follow(event.clientY)
    },
    onPointerUp: (event: ReactPointerEvent<HTMLElement>) => {
      if (!drag || drag.pointerId !== event.pointerId) return
      const moving = drag
      setDrag(null)
      const others = rows.filter((row) => row.id !== moving.id)
      const from = rows.findIndex((row) => row.id === moving.id)
      // Dropped in its own place: nothing moves.
      if (moving.gap === from || others.length === 0) return
      const toId =
        moving.gap >= others.length
          ? others[others.length - 1]!.id
          : moving.gap > from
            ? others[moving.gap - 1]!.id
            : others[moving.gap]!.id
      onMove(moving.id, toId)
      const title = rows[from]?.title ?? ''
      setSaid(`“${title}”, ${Math.min(moving.gap, others.length) + 1} of ${rows.length}`)
    },
    onPointerCancel: () => setDrag(null),
  })

  const from = drag ? rows.findIndex((row) => row.id === drag.id) : -1
  const landsBefore = (index: number): boolean => {
    if (!drag || rows[index]?.id === drag.id) return false
    const at = rows.filter((row) => row.id !== drag.id).findIndex((row) => row.id === rows[index]?.id)
    return at === drag.gap && drag.gap !== from
  }
  const landsLast = drag !== null && drag.gap >= rows.length - 1 && from !== rows.length - 1

  return { drag, said, handle, landsBefore, landsLast }
}
