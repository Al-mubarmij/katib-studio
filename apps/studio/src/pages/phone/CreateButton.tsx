/**
 * THE CREATE BUTTON ON A PHONE (ADR 0247 point 4; the phone design's §1.5 and §3.6): the one
 * way to make something new in a list, at the bottom trailing corner. 56px round, the
 * accent's fill, a 24px "+" in the ink that sits on the accent, the overlay's shadow; 16px from
 * the trailing edge and 16px above the bottom safe area (in Safari, above Safari's bar). It is
 * named on hover and to screen readers with its act ("New project", "Add", "Add a material",
 * "Add a term", "Add a word"). It hides while the keyboard is up, and the list under it ends
 * with 88px of room, drawn here, so the button never covers the last row. A notice rises above
 * it (`noticeToast.css`).
 *
 * Its menu is a sheet from the bottom with its own title (Drive's New: "New", "Add"), drawn by
 * the studio's one menu (`ContextMenu`) from rows the screen hands in, built from the one
 * command registry; a button with one act opens it straight away (`onPress`).
 *
 * Precedent: `reference/patterns/a-create-button-and-its-menu.md` (Material 3 FAB and FAB menu,
 * Docs and Drive on Android), laid out by the phone design's §3.6
 * (`reference/phone-design-2026-09-26/phone-design.md`).
 */
import { useState } from 'react'
import { ContextMenu } from '@/pages/editor/ContextMenu'
import { PlusIcon } from '@/shared/icons'
import { useWrites } from '@/shared/projectLimit'
import { useVisualViewportFrame } from '@/shared/phone/visualViewportFrame'
import { Tooltip } from '@/shared/Tooltip'
import type { MenuRows } from './MoreButton'
import './phoneMenu.css'

/** The button's act ("New project", "Add"), and either its menu (its rows, or what builds them
 *  as it opens, and its sheet's title) or the one act it runs. */
export type CreateButtonProps = { label: string } & (
  | { items: MenuRows; menuTitle: string; onPress?: never }
  | { onPress: () => void; items?: never; menuTitle?: never }
)

export function CreateButton({ label, items, menuTitle, onPress }: CreateButtonProps) {
  const { limit, marks } = useWrites()
  // The rows of a menu each say it for themselves; with none, the button is the act.
  const limited = limit !== null && onPress !== undefined
  const [open, setOpen] = useState(false)
  const [button, setButton] = useState<HTMLButtonElement | null>(null)
  // It stands down while the keyboard is up, so it follows the visual viewport.
  useVisualViewportFrame(true)
  return (
    <>
      {/* The list's last 88px: the button never covers the last row. */}
      <div className="phone-create-room" aria-hidden="true" />
      <Tooltip label={label}>
        <button
          ref={setButton}
          type="button"
          className="phone-create"
          {...(limited ? marks : {})}
          aria-label={label}
          aria-haspopup={onPress ? 'dialog' : 'menu'}
          aria-expanded={onPress ? undefined : open}
          onClick={() => {
            if (limited) return
            if (onPress) onPress()
            else setOpen((was) => !was)
          }}
        >
          <PlusIcon size={24} />
        </button>
      </Tooltip>
      {open && items ? (
        <ContextMenu
          label={menuTitle}
          items={typeof items === 'function' ? items() : items}
          x={0}
          y={0}
          sheet
          anchor={button}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  )
}
