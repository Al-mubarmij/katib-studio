/**
 * THE CREATE BUTTON ON A PHONE (ADR 0247 point 4): a plus in a rounded square at the bottom
 * trailing corner, in the thumb's reach, staying put while the list scrolls; its name and its
 * hover label are the desk's act ("New project" in the library; "Add document" in a project).
 * In a project its menu opens as a sheet from the bottom, the kinds first and then the ways
 * to bring work in, in the desk's words; a kind makes one and opens it. In the library it
 * opens the New project window instead (`onPress`; ADR 0243), a sheet of its own.
 *
 * The rows are handed in, built from the one command registry by the screen that owns the
 * button; the studio's one menu (`ContextMenu`) draws them, and this part decides nothing.
 *
 * Precedent: `reference/patterns/a-create-button-and-its-menu.md` (Material 3 FAB menu, Docs
 * and Drive on Android).
 */
import { useState } from 'react'
import { ContextMenu } from '@/pages/editor/ContextMenu'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import { PlusIcon } from '@/shared/icons'
import { Tooltip } from '@/shared/Tooltip'
import './phoneMenu.css'

/** The desk's act ("New project", "Add document"), and either the menu's rows or the window
 *  the button opens. */
export type CreateButtonProps = { label: string } & (
  | { items: readonly MenuBarItem[]; onPress?: never }
  | { onPress: () => void; items?: never }
)

export function CreateButton({ label, items, onPress }: CreateButtonProps) {
  const [open, setOpen] = useState(false)
  const [button, setButton] = useState<HTMLButtonElement | null>(null)
  if (onPress) {
    return (
      <Tooltip label={label}>
        <button type="button" className="phone-create" aria-label={label} aria-haspopup="dialog" onClick={onPress}>
          <PlusIcon size={24} />
        </button>
      </Tooltip>
    )
  }
  return (
    <>
      <Tooltip label={label}>
        <button
          ref={setButton}
          type="button"
          className="phone-create"
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((was) => !was)}
        >
          <PlusIcon size={24} />
        </button>
      </Tooltip>
      {open && items ? (
        <ContextMenu label={label} items={items} x={0} y={0} sheet anchor={button} onClose={() => setOpen(false)} />
      ) : null}
    </>
  )
}
