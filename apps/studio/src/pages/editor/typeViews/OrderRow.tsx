/**
 * A ROW A PHONE PUTS IN ORDER (ADR 0238): the season's episodes and the parts of a run of show. A
 * tap opens it, a held press its menu, and while the list is edited it has the handle at its end. A set of
 * jokes, which is there to be put in order, has the handle `always`.
 *
 * Precedent: `reference/patterns/reordering-in-a-list-by-touch.md`, as the Outline on a phone has
 * it (`OutlineSheet.tsx`).
 */
import { useEffect, useRef } from 'react'
import { cn } from '@katib/ui'
import { ReorderIcon } from '@/shared/phone/icons'
import type { RowReorder } from '@/shared/phone/rowReorder'
import { ListRow, type ListRowProps } from '@/shared/phone/rows'
import { attachLongPress } from '@/shared/phone/useLongPress'

interface OrderRowProps extends ListRowProps {
  id: string
  /** Its name, for its handle. */
  name: string
  index: number
  count: number
  reorder: RowReorder
  editing: boolean
  always?: boolean
  onHold: (row: HTMLElement) => void
}

export function OrderRow({ id, name, index, count, reorder, editing, always = false, onHold, onPress, chevron, ...row }: OrderRowProps) {
  const element = useRef<HTMLLIElement | null>(null)
  const hold = useRef(onHold)
  useEffect(() => {
    hold.current = onHold
  })
  useEffect(() => {
    const held = element.current
    if (!held || editing) return
    return attachLongPress(held, () => hold.current(held))
  }, [editing])
  const dragged = reorder.drag?.id === id
  return (
    <ListRow
      {...row}
      rowRef={(item) => {
        element.current = item
        if (!item) return
        item.dataset.reorderRow = id
        item.style.translate = dragged ? `0 ${reorder.drag!.dy}px` : ''
      }}
      className={cn(row.className, dragged && 'is-lifted', reorder.landsBefore(index) && 'lands-before', !dragged && index === count - 1 && reorder.landsLast && 'lands-after')}
      chevron={chevron && !editing}
      onPress={editing ? undefined : onPress}
      trailing={
        editing || always ? (
          <button type="button" className="phone-reorder__handle" aria-label={`Reorder “${name}”`} {...reorder.handle(id)}>
            <ReorderIcon size={24} />
          </button>
        ) : undefined
      }
    />
  )
}
