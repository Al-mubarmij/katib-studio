import type { useWrites } from '@/shared/projectLimit'
import type { MenuBarItem } from '../MenuBar'
import type { OpenSet, SetRow } from './useSet'

/** The rows of a joke's menu in a set, on the desk and under a held finger. */
export function rowMenu(set: OpenSet, row: SetRow, edits: ReturnType<typeof useWrites>): MenuBarItem[] {
  // By its id: the rows may have been read again since the press.
  const at = set.rows.findIndex(({ id }) => id === row.id)
  const move = (id: string, label: string, to: SetRow | undefined) => edits.row({ kind: 'action', id, label, ...(to ? {} : { disabled: true }), run: () => to && set.move(row.id, to.id) })
  return [
    { kind: 'action', id: 'open', label: 'Open joke', ...(row.gone ? { disabled: true } : {}), run: () => set.open(row.of) },
    { kind: 'separator', id: 'move-break' },
    move('up', 'Move up', set.rows[at - 1]),
    move('down', 'Move down', set.rows[at + 1]),
    { kind: 'separator', id: 'remove-break' },
    edits.row({ kind: 'action', id: 'remove', label: 'Remove from the set', run: () => set.remove(row.of) }),
  ]
}
