import type { useWrites } from '@/shared/projectLimit'
import type { MenuBarItem } from '../MenuBar'
import { linesToTell, type GigRow, type OpenGig } from './useGig'

/** The rows of a joke's menu in a gig, on the desk and under a held finger. */
export function rowMenu(gig: OpenGig, row: GigRow, edits: ReturnType<typeof useWrites>): MenuBarItem[] {
  const tells = linesToTell(row.joke).flatMap(({ id, takes }): MenuBarItem[] => {
    const now = row.tells.find(({ line }) => line === id)?.take
    return [{ kind: 'separator', id: `take-break-${id}` }, ...takes.map((take, at) => edits.row({ kind: 'action', id: `${id} ${take.id}`, label: `Told take ${at + 1}`, detail: take.words, checked: take.id === now, run: () => gig.tell(row.id, id, { take: take.id, words: take.words }) } as const))]
  })
  return [
    { kind: 'action', id: 'open', label: 'Open joke', ...(row.joke ? {} : { disabled: true }), run: () => gig.open(row.of) },
    ...tells,
    { kind: 'separator', id: 'remove-break' },
    edits.row({ kind: 'action', id: 'remove', label: 'Remove from the gig', run: () => gig.remove(row.id) }),
  ]
}
