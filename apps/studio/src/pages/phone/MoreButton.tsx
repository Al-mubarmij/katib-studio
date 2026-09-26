/**
 * A MORE BUTTON ON A PHONE (ADR 0247 point 2): the last button of a screen's top bar, named
 * "More", and a row's ⋮, named "More actions for [title]"; each opens its menu below it, and
 * a second tap closes it.
 *
 * The glyph is the studio's one kebab (`MoreIcon`), Material's overflow form; its name on
 * hover is the desk's ("More", the library card's "More actions"). The rows are handed in,
 * built from the registry by the shell (a screen's More, built as it opens, so its rows are
 * the command context's of that moment) or by the row that owns them, and
 * drawn by the studio's one menu (`ContextMenu`), below the button, as the desk card's ⋯
 * opens it (`ProjectRow.tsx`'s `CardMenu`).
 *
 * Precedent: `reference/patterns/the-overflow-menu.md` (Elements rows 1 and 2) and
 * `reference/patterns/a-long-press-menu-on-a-row.md` (row 4, the ⋮ on the row).
 */
import { useState } from 'react'
import { cn } from '@katib/ui'
import { ContextMenu } from '@/pages/editor/ContextMenu'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import { MoreIcon } from '@/shared/icons'
import { Tooltip } from '@/shared/Tooltip'
import './phoneMenu.css'

/** A menu's rows, or what builds them as the menu opens. */
export type MenuRows = readonly MenuBarItem[] | (() => readonly MenuBarItem[])

export interface MoreButtonProps {
  items: MenuRows
  /** Its accessible name: "More", or "More actions for [title]" on a row. */
  label?: string
  /** Its name on hover: "More", or the card's "More actions". */
  hint?: string
  /** The menu's own name: "More", or "Project" for a project's row. */
  menuLabel?: string
  destructive?: readonly string[]
  className?: string
}

export function MoreButton({ items, label = 'More', hint = label, menuLabel = label, destructive, className }: MoreButtonProps) {
  // Where the menu hangs: the button's start edge, just below it (`CardMenu`'s own form).
  const [at, setAt] = useState<{ x: number; y: number } | null>(null)
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
  return (
    <>
      <Tooltip label={hint}>
        <button
          ref={setAnchor}
          type="button"
          className={cn('phone-more', className)}
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={at !== null}
          onClick={() => {
            if (at !== null || !anchor) {
              setAt(null)
              return
            }
            const rect = anchor.getBoundingClientRect()
            const rtl = getComputedStyle(document.documentElement).direction === 'rtl'
            setAt({ x: rtl ? rect.right : rect.left, y: rect.bottom + 4 })
          }}
        >
          <MoreIcon size={20} />
        </button>
      </Tooltip>
      {at ? (
        <ContextMenu
          label={menuLabel}
          items={typeof items === 'function' ? items() : items}
          x={at.x}
          y={at.y}
          anchor={anchor}
          destructive={destructive}
          onClose={() => setAt(null)}
        />
      ) : null}
    </>
  )
}
