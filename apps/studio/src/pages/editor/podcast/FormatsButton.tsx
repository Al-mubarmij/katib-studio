/** A button that asks which Format an episode is written in, and starts it: New episode over the
 *  table, Start episode in an idea's row.
 *
 *  Precedent: `reference/patterns/an-episode-template.md`. */
import { type ReactNode } from 'react'
import { cn } from '@katib/ui'
import { useKebabMenu } from '@/shared/overflowCollapse'
import { useWrites } from '@/shared/projectLimit'
import { ContextMenu } from '../ContextMenu'
import { formatRows } from './startEpisode'

export function FormatsButton({ name, className, children, onChoose }: { name: string; className?: string; children: ReactNode; onChoose: (formatId: string) => void }) {
  const edits = useWrites()
  const menu = useKebabMenu(true)
  return (
    <>
      <button type="button" ref={menu.buttonRef} className={cn('ed-control ep-choose', className)} aria-haspopup="menu" aria-expanded={menu.at !== null} onMouseDown={menu.onKebabMouseDown} {...edits.press(menu.onKebabClick)}>
        {children}
      </button>
      {menu.at ? <ContextMenu key={`${menu.at.x}-${menu.at.y}`} label={name} items={formatRows(onChoose)} x={menu.at.x} y={menu.at.y} onClose={menu.close} /> : null}
    </>
  )
}
