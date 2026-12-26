/** What a phone's list is narrowed to, chosen over it: the season and stage of a podcast's episodes,
 *  the platform and idea of a Campaign's posts.
 *
 *  Precedent: `reference/patterns/episodes-in-a-table.md` (a phone's rows). */
import { useState } from 'react'
import { ChevronDownIcon } from '@/shared/icons'
import { ContextMenu } from '../ContextMenu'
import type { MenuBarItem } from '../MenuBar'
import './typeViews.css'

export function Picker({ label, value, rows, onChoose }: { label: string; value: string; rows: readonly { id: string; label: string }[]; onChoose: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const [button, setButton] = useState<HTMLButtonElement | null>(null)
  const items: MenuBarItem[] = rows.map((row) => ({ kind: 'action', id: `ep-${label}-${row.id}`, label: row.label, checked: row.label === value, run: () => onChoose(row.id) }))
  return (
    <>
      <button ref={setButton} type="button" className="tv-phone__picker" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        {value}
        <ChevronDownIcon size={18} />
      </button>
      {open ? <ContextMenu label={label} items={items} x={0} y={0} anchor={button} onClose={() => setOpen(false)} /> : null}
    </>
  )
}
