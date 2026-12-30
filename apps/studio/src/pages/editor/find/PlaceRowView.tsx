/**
 * One place of a list as the desk draws it: its box, its page and part, the line with the words lit, and what
 * they are or why they are left. Find in project draws its places by it, and the list of what a change passed
 * over (`NotChanged.tsx`) in each of the three acts that have one.
 *
 * Precedent: `reference/patterns/words-found-across-the-project.md`.
 */
import { memo, type KeyboardEvent, type ReactNode } from 'react'
import { autoDir, cn, Words } from '@katib/ui'
import { Facts } from '@/shared/phone/rows'
import { useWrites } from '@/shared/projectLimit'
import { Line } from './Line'
import type { PlaceRow } from './placeRows'
import './find.css'

interface RowProps {
  row: PlaceRow
  ticked: boolean
  put: string | null
  selected?: boolean
  /** Whether the keyboard stops at it; every row of a short list does. */
  stop?: boolean
  onTick: (row: PlaceRow, ticked: boolean) => void
  onPress: (row: PlaceRow) => void
  onDoubleClick?: (row: PlaceRow) => void
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void
  /** An act of the row's own, at its end. */
  children?: ReactNode
}

export const Row = memo(
  function Row({ row, ticked, put, selected = false, stop = true, onTick, onPress, onDoubleClick, onKeyDown, children }: RowProps) {
    const edits = useWrites()
    const { place, can, name, where } = row
    const tab = stop ? 0 : -1
    return (
      <li data-place={place.id} className={cn('fp-row', selected && 'is-selected', !!children && 'fp-row--act')}>
        {can ? <input type="checkbox" tabIndex={tab} aria-label={[name, where, place.line].filter(Boolean).join(', ')} checked={ticked} onKeyDown={onKeyDown} {...edits.tick(() => onTick(row, !ticked))} /> : <span />}
        <button type="button" tabIndex={tab} className="fp-row__go" aria-current={selected || undefined} onClick={() => onPress(row)} onDoubleClick={onDoubleClick && (() => onDoubleClick(row))} onKeyDown={onKeyDown}>
          <Cells row={row} put={put} />
        </button>
        {children}
      </li>
    )
  },
  // What it calls is made again at every letter typed and does the same thing.
  (was, now) => was.row === now.row && was.ticked === now.ticked && was.put === now.put && was.selected === now.selected && was.stop === now.stop && was.children === now.children,
)

export function Cells({ row, put }: { row: PlaceRow; put: string | null }) {
  const { place, name, facts, where, made, row: at, by } = row
  return (
    <>
      <span className="fp-row__page">
        <Words className="fp-row__name">{name}</Words>
        {facts.length > 0 ? (
          <span className="w-meta">
            <Facts facts={facts} />
          </span>
        ) : null}
      </span>
      <span className="fp-row__line" {...autoDir(place.line)}>
        {place.found || put !== null ? <Line place={place} put={put} /> : place.line}
      </span>
      <span className="w-meta fp-row__where">
        <span className={cn(made && 'fp-made')}>{where}</span>
        {at ? (
          <>
            {where ? ', ' : null}
            <Words className="fp-row__at">{at}</Words>
          </>
        ) : null}
        {by ? <span className="fp-row__by">{by}</span> : null}
      </span>
    </>
  )
}
