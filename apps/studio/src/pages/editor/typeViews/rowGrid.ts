/**
 * THE ROWS OF A TABLE THE WRITER PUTS IN ORDER (ADR 0238): the season's episodes, and the parts of
 * a run of show with those that go first. One stop on the keyboard; the arrow keys, Home and End
 * move the row, Return opens it, and Alt and an arrow moves the thing itself (WCAG 2.5.7). The
 * mouse picks a row up once it moves; a finger has the row's handle.
 *
 * Precedent: `reference/patterns/episodes-in-a-table.md`, whose drag is
 * `reference/patterns/reordering-sections-by-drag.md`'s.
 */
import { useEffect, useLayoutEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { cn } from '@katib/ui'
import { useRowReorder, type ReorderRow } from '@/shared/phone/rowReorder'
import './rowGrid.css'

export interface RowGridOptions<R extends ReorderRow> {
  rows: readonly R[]
  movable: boolean
  onMove: (id: string, toId: string) => void
  scroller: () => Element | null
  /** Where a row landed, for a screen reader. */
  say: (words: string) => void
  onPick: (id: string) => void
  onOpen: (id: string) => void
}

/** What has a press of its own in a row, and never picks the row up. */
const OWN = 'select, input, .ep-handle'

export function useRowGrid<R extends ReorderRow>({ rows, movable, onMove, scroller, say, onPick, onOpen }: RowGridOptions<R>) {
  const body = useRef<HTMLTableSectionElement>(null)
  const start = useRef<{ x: number; y: number; id: string } | null>(null)
  // A drag that moved a row is not also a click on it.
  const dragged = useRef(false)
  // The row to give the keyboard back to once it is drawn in another place than this one, which in
  // a shared project is when the server has answered.
  const follow = useRef<{ id: string; from: number } | null>(null)
  const reorder = useRowReorder({ rows, listRef: body, onMove, scroller })
  const { said } = reorder
  useEffect(() => {
    if (said) say(said)
  }, [said, say])
  useLayoutEffect(() => {
    const moved = follow.current
    if (moved === null || rows.findIndex(({ id }) => id === moved.id) === moved.from) return
    const row = body.current?.querySelector<HTMLElement>(`[data-reorder-row="${CSS.escape(moved.id)}"]`)
    if (row && row !== document.activeElement) row.focus()
    follow.current = null
  })

  const onKey = (item: R) => (event: KeyboardEvent<HTMLTableRowElement>) => {
    // The row's own keys; the controls in it have theirs.
    if (event.target !== event.currentTarget || event.metaKey || event.ctrlKey || event.shiftKey) return
    if (event.key === 'Enter' && !event.altKey) {
      event.preventDefault()
      onOpen(item.id)
      return
    }
    const by = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (event.altKey) {
      const to = rows[rows.indexOf(item) + by]
      if (by === 0) return
      event.preventDefault()
      if (!to || !movable) return
      follow.current = { id: item.id, from: rows.indexOf(item) }
      // The row that moves is the row the keyboard is in, whichever part the Inspector had.
      onPick(item.id)
      onMove(item.id, to.id)
      say(`“${item.title}”, ${rows.indexOf(to) + 1} of ${rows.length}`)
      return
    }
    follow.current = null
    const all = [...(event.currentTarget.closest('table')?.querySelectorAll<HTMLElement>('[data-reorder-row]') ?? [])]
    const target = by !== 0 ? all[all.indexOf(event.currentTarget) + by] : event.key === 'Home' ? all[0] : event.key === 'End' ? all.at(-1) : undefined
    if (!target) return
    event.preventDefault()
    onPick(target.dataset.reorderRow!)
    target.focus()
  }

  /** The mouse's drag; a finger's is the handle's own and passes through here without a second drop. */
  const pointer = (id: string) => {
    const handle = reorder.handle(id)
    const lift = (event: PointerEvent<HTMLElement>) => {
      start.current = null
      dragged.current = true
      handle.onPointerDown(event)
    }
    return {
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        dragged.current = false
        if (movable && event.pointerType === 'mouse' && event.button === 0 && !(event.target as Element).closest(OWN)) start.current = { x: event.clientX, y: event.clientY, id }
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        if (dragged.current) handle.onPointerMove(event)
        else if (start.current?.id === id && Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y) > 4) lift(event)
      },
      onPointerUp: (event: PointerEvent<HTMLElement>) => {
        start.current = null
        if (dragged.current) handle.onPointerUp(event)
      },
      onPointerCancel: () => {
        start.current = null
        handle.onPointerCancel()
      },
      // Carried off so fast that no move was seen over the row itself.
      onPointerLeave: (event: PointerEvent<HTMLElement>) => {
        if (start.current?.id === id && event.buttons === 1) lift(event)
        else if (!dragged.current) start.current = null
      },
    }
  }

  const lifted = reorder.drag?.id
  return {
    body,
    dragging: reorder.drag !== null,
    handle: reorder.handle,
    /** Whether the press that has just ended moved a row. */
    wasDragged: () => dragged.current,
    /** Everything a row of the table wears but what is its own. */
    row: (item: R, index: number, current: boolean, selected: boolean) => ({
      'data-reorder-row': item.id,
      tabIndex: current ? 0 : -1,
      'aria-selected': selected,
      className: cn(
        'ep-row',
        selected && 'is-selected',
        lifted === item.id && 'is-lifted',
        reorder.landsBefore(index) && 'lands-before',
        reorder.landsLast && index === rows.length - 1 && lifted !== item.id && 'lands-after',
      ),
      onKeyDown: onKey(item),
      onClick: () => {
        if (!dragged.current) onPick(item.id)
      },
      ...pointer(item.id),
    }),
  }
}
