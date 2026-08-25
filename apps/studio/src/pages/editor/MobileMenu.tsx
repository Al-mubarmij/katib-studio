import { useEffect, useRef, useState } from 'react'
import { cn } from '@katib/ui'
import { CloseIcon } from '@/shared/icons'
import type { MenuBarAction, MenuBarItem, MenuBarMenu, MenuBarSubmenu } from './MenuBar'
import './mobileMenu.css'

/**
 * The mobile menu — the phone home for the desktop menu bar's commands (ADR 0110 Phase 5). A
 * single "Menu" button collapses File / Edit / Insert / Markers / View / Help into ONE overflow
 * entry point; tapping it opens a sheet listing the SAME commands, still GROUPED by their
 * original category (never flattened), read from the same `commands.ts` registry the desktop bar
 * reads — so a mobile command can never drift from its menu-bar twin.
 *
 * Precedent: the three-tier menu-bar → mobile pattern — research/mobile-app-shell-and-navigation.md
 * (Addendum GAP 1: one grouped "More"/overflow entry point, contents kept in their original
 * category — Apple's grouping rule + Google Docs mobile's surviving "File menu"), presented as a
 * bottom sheet because a menu adapts to a sheet at compact width (GAP 2). The command palette
 * stays the supplementary "search all commands" route, not rebuilt here.
 *
 * It reuses the desktop `MenuBar`'s own data model (`MenuBarMenu[]`) verbatim. Submenus render as
 * inline nested groups (New ▸ …, Export ▸ …) rather than a second drill level — a phone has the
 * vertical room to show them, and one less tap beats a faithful copy of the desktop flyout.
 * Disabled rows stay visible and carry their reason (ADR 0047), never hidden. It is a
 * `role="dialog"` (a summoned, transient surface with a scrim), not a `role="menu"`: the grouped,
 * headed list is a dialog of command buttons, not the flat menuitem run a menu role requires.
 */
interface MobileMenuProps {
  menus: MenuBarMenu[]
  /** Told when the sheet opens/closes, so the app-wide keyboard listener stands aside. */
  onOpenChange?: (open: boolean) => void
}

export function MobileMenu({ menus, onOpenChange }: MobileMenuProps) {
  const [open, setOpen] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    onOpenChange?.(open)
  }, [open, onOpenChange])

  // Escape closes (the studio's standing "return to the document" contract); focus the close
  // control on open so the keyboard / screen reader lands inside the sheet.
  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const runAction = (item: MenuBarAction) => {
    if (item.disabled) return
    setOpen(false)
    item.run()
  }

  const renderAction = (item: MenuBarAction, nested: boolean) => {
    const checkable = item.checked !== undefined
    return (
      <button
        key={item.id}
        type="button"
        // A checkable View-menu row is a toggle button (aria-pressed); everything else is a
        // plain command button. aria-disabled, not the attribute, so the greyed reason stays
        // readable (ADR 0047).
        aria-pressed={checkable ? item.checked : undefined}
        aria-disabled={item.disabled || undefined}
        title={item.disabled ? item.disabledReason : undefined}
        className={cn('mobile-menu__item', nested && 'mobile-menu__item--nested')}
        onClick={() => runAction(item)}
      >
        {checkable ? (
          <span className="mobile-menu__check" aria-hidden="true">
            {item.checked ? '✓' : ''}
          </span>
        ) : null}
        <span className="mobile-menu__label">{item.label}</span>
        {item.shortcut ? (
          <span className="w-meta mobile-menu__shortcut" aria-hidden="true">
            {item.shortcut}
          </span>
        ) : null}
      </button>
    )
  }

  const renderSubmenu = (sub: MenuBarSubmenu) => (
    <div key={sub.id} className="mobile-menu__subgroup">
      <h4 className="mobile-menu__subhead">{sub.label}</h4>
      {sub.items.map((item) => renderAction(item, true))}
    </div>
  )

  const renderItem = (item: MenuBarItem) => {
    switch (item.kind) {
      case 'separator':
        return <div key={item.id} className="mobile-menu__sep" aria-hidden="true" />
      case 'submenu':
        return renderSubmenu(item)
      case 'action':
        return renderAction(item, false)
    }
  }

  return (
    <>
      {/* The top row, in place of the desktop menu bar — same bar material so the frame reads
          as one thing (it is the app-shell's first child on a phone, as MenuBar is on desktop). */}
      <div className="mobile-menu__bar">
        <button
          type="button"
          className="mobile-menu__trigger"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          Menu
        </button>
      </div>
      {open ? (
        <div className="mobile-menu">
          {/* The scrim: a menu is a transient, modal invocation (unlike the non-modal Inspector
              sheet), so tapping outside it closes it. */}
          <button
            type="button"
            className="mobile-menu__scrim"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={() => setOpen(false)}
          />
          <div className="mobile-menu__sheet" role="dialog" aria-modal="true" aria-label="Menu">
            <header className="mobile-menu__head">
              <span className="mobile-menu__grabber" aria-hidden="true" />
              <h2 className="mobile-menu__title">Menu</h2>
              <button
                ref={closeRef}
                type="button"
                className="mobile-menu__close"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
              >
                <CloseIcon size={18} />
              </button>
            </header>
            <div className="mobile-menu__body">
              {menus.map((menu) => (
                <div key={menu.id} className="mobile-menu__group">
                  <h3 className="mobile-menu__grouphead">{menu.label}</h3>
                  {menu.items.map((item) => renderItem(item))}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
