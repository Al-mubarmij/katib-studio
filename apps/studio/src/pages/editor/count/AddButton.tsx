/**
 * ONE MORE LIST (ADR 0261): the + of a phone's bar, and of the question's line at the desk.
 *
 * Precedent: `reference/patterns/a-number-and-its-pile.md`.
 */
import { LISTS_LIMIT, PILES_LIMIT } from '@katib/core/count'
import { sayDimmedReason } from '@/shared/dimmedReason'
import { PlusIcon } from '@/shared/icons'
import { useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'
import type { OpenCount } from './useCount'

export function AddButton({ count: { words, piles, lists }, phone, onAdd }: { count: OpenCount; phone: boolean; onAdd: () => void }) {
  const edits = useWrites()
  const full = lists.length >= LISTS_LIMIT ? words.fullLists(words.number(LISTS_LIMIT)) : piles.length >= PILES_LIMIT ? words.full(words.number(PILES_LIMIT)) : undefined
  return (
    <Tooltip label={full ?? words.add}>
      <button type="button" className={phone ? 'phone-bar__icon' : 'ed-control count-add'} aria-label={words.add} aria-disabled={full ? true : undefined} {...edits.press(() => (full ? sayDimmedReason(full) : onAdd()))}>
        <PlusIcon size={phone ? 24 : 18} />
      </button>
    </Tooltip>
  )
}
