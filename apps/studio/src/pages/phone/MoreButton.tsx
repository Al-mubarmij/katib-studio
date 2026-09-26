/**
 * A MORE BUTTON ON A PHONE (ADR 0247 point 2; the phone design's §1.5, §1.6 and §3.3): the
 * ⋯ at a screen's top bar, trailing, before the screen's primary act, named "More"; and the ⋯
 * at a row's end, named "More actions for [title]". Each opens its menu, and a second tap
 * closes it.
 *
 * The glyph is iOS's horizontal More, the kebab's three dots laid in a row (`MoreIcon`, turned
 * by `phoneMenu.css`, so the desk's first download carries no second glyph), 24px inside a
 * 48×48 target: in the
 * accent in a top bar, in the secondary ink at a row's end (mocks 01 and 04). The rows are
 * handed in, built from the registry by the shell (a screen's More, built as it opens, so its
 * rows are the command context's of that moment, `app/phoneMenus.ts`) or by the row that owns
 * them, and drawn by the studio's one menu (`ContextMenu`): a pull-down under the button when
 * its rows fit (eight at most), a sheet from the bottom titled with its object when they do
 * not (`menuLabel`, "The word for coffee"). A row's menu lifts its row over the dimmed screen
 * and hangs beside it.
 *
 * Precedent: `reference/patterns/the-overflow-menu.md` (Elements rows 1 and 2) and
 * `reference/patterns/a-long-press-menu-on-a-row.md` (row 4, the ⋯ on the row), laid out by
 * the phone design's §3.3 (`reference/phone-design-2026-09-26/phone-design.md`).
 */
import { useState } from 'react'
import { cn } from '@katib/ui'
import { ContextMenu, preloadPhoneMenu } from '@/pages/editor/ContextMenu'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import { MoreIcon } from '@/shared/icons'
import { Tooltip } from '@/shared/Tooltip'
import './phoneMenu.css'

// The menu's phone pieces come with the button, so its first pull-down opens at once.
void preloadPhoneMenu()

/** A menu's rows, or what builds them as the menu opens. */
export type MenuRows = readonly MenuBarItem[] | (() => readonly MenuBarItem[])

export interface MoreButtonProps {
  items: MenuRows
  /** Its accessible name: "More", or "More actions for [title]" on a row. */
  label?: string
  /** Its name on hover: "More", or the card's "More actions". */
  hint?: string
  /** The menu's own name, and a menu sheet's title: the object it acts on, in full. */
  menuLabel?: string
  destructive?: readonly string[]
  /** A top bar's More, or a row's ⋯ (its row lifted while the menu is open). */
  place?: 'bar' | 'row'
  className?: string
}

export function MoreButton({
  items,
  label = 'More',
  hint = label,
  menuLabel = label,
  destructive,
  place = 'bar',
  className,
}: MoreButtonProps) {
  const [open, setOpen] = useState(false)
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
  // The row a row's ⋯ belongs to: the list item it stands in.
  const row = place === 'row' ? (anchor?.closest<HTMLElement>('li') ?? null) : null
  return (
    <>
      <Tooltip label={hint}>
        <button
          ref={setAnchor}
          type="button"
          className={cn('phone-more', `phone-more--${place}`, className)}
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((was) => !was)}
        >
          <MoreIcon size={24} />
        </button>
      </Tooltip>
      {open ? (
        <ContextMenu
          label={menuLabel}
          items={typeof items === 'function' ? items() : items}
          x={0}
          y={0}
          anchor={anchor}
          lift={row}
          destructive={destructive}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  )
}
