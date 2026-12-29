/** A button that opens a menu of what to make: New episode over a podcast's table, Start episode in
 *  an idea's row, Post over a Campaign's Calendar, Start post on a pillar.
 *
 *  Precedent: `reference/patterns/an-episode-template.md`. */
import { type ReactNode } from 'react'
import { cn } from '@katib/ui'
import { useKebabMenu } from '@/shared/overflowCollapse'
import { useWrites } from '@/shared/projectLimit'
import { ContextMenu } from '../ContextMenu'
import type { MenuBarItem } from '../MenuBar'
import './typeViews.css'

export function MenuButton({ name, className, children, items, off, reads = false }: { name: string; className?: string; children: ReactNode; items: () => MenuBarItem[]; off?: boolean; /** Some of its rows only look, so every role opens it. */ reads?: boolean }) {
  const edits = useWrites()
  const menu = useKebabMenu(true)
  return (
    <>
      <button type="button" ref={menu.buttonRef} className={cn('ed-control tv-choose', className)} aria-haspopup="menu" aria-expanded={menu.at !== null} onMouseDown={menu.onKebabMouseDown} {...(reads ? { onClick: menu.onKebabClick } : edits.press(menu.onKebabClick, off))}>
        {children}
      </button>
      {menu.at ? <ContextMenu key={`${menu.at.x}-${menu.at.y}`} label={name} items={items()} x={menu.at.x} y={menu.at.y} onClose={menu.close} /> : null}
    </>
  )
}
