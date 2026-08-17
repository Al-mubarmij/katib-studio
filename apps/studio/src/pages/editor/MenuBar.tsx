import {
  useEffect,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
} from 'react'
import { cn } from '@katib/ui'
import './menubar.css'

/**
 * The application menu bar — the standard, familiar menu every document editor has
 * (modelled on Google Docs / Word): File · Edit · View · Tools. It is the conventional
 * pattern, deliberately unsurprising:
 *
 *  - click a top-level menu to open its dropdown; clicking another switches to it,
 *    and while one is open, simply MOVING THE POINTER onto another switches to that
 *    one (the universal menu-bar behaviour on macOS and Windows alike),
 *  - click-outside or Escape closes,
 *  - Up/Down move within a menu, Left/Right move between menus, Enter/Space activate,
 *  - a submenu (New ▸, Export ▸) opens with Right/Enter and closes with Left,
 *  - items that don't apply are disabled (greyed), never hidden,
 *  - each row shows its keyboard shortcut in a quiet trailing column.
 *
 * This file RENDERS; it decides nothing. The rows — their labels, their greyed-out
 * state, their ✓ toggles, their already-formatted shortcuts and what they do — are
 * handed in as plain data, built from the one command registry (`app/commands.ts`)
 * so the same bar serves the library and the editor and can never drift from the
 * keyboard.
 */

/** One runnable row. `shortcut` is already formatted for this platform (⌘S / Ctrl+S). */
export interface MenuBarAction {
  kind: 'action'
  id: string
  label: string
  shortcut?: string
  disabled?: boolean
  /** When defined the row renders as a checkable toggle (a ✓ when true). */
  checked?: boolean
  run: () => void
}

/** A row that opens a flyout of further rows (New ▸, Export ▸). */
export interface MenuBarSubmenu {
  kind: 'submenu'
  id: string
  label: string
  items: MenuBarAction[]
  disabled?: boolean
}

export interface MenuBarSeparator {
  kind: 'separator'
  id: string
}

export type MenuBarItem = MenuBarAction | MenuBarSubmenu | MenuBarSeparator

/** One top-level menu and everything under it. */
export interface MenuBarMenu {
  id: string
  label: string
  items: MenuBarItem[]
}

interface MenuBarProps {
  menus: MenuBarMenu[]
  /**
   * Told whenever a menu opens or closes, so the app-wide keyboard listener can stand
   * aside while a menu has the keyboard (menus run their own key handling).
   */
  onOpenChange?: (open: boolean) => void
}

export function MenuBar({ menus, onOpenChange }: MenuBarProps) {
  const [openTop, setOpenTop] = useState<string | null>(null)
  const [openSub, setOpenSub] = useState<string | null>(null)
  // Which top menu is the menu bar's single tab stop (roving tabindex).
  const [tabStop, setTabStop] = useState<string>(() => menus[0]?.id ?? '')

  const rootRef = useRef<HTMLDivElement>(null)
  const topRefs = useRef(new Map<string, HTMLButtonElement | null>())
  const itemRefs = useRef(new Map<string, HTMLButtonElement | null>())

  // Focus-after-render: opening a menu/submenu changes the DOM, so we record the
  // item key to focus and apply it in an effect once the new items have rendered.
  // A bump counter guarantees the effect re-fires even when the same key repeats.
  const focusKeyRef = useRef<string | null>(null)
  const [focusBump, setFocusBump] = useState(0)
  const requestFocus = (key: string | null) => {
    focusKeyRef.current = key
    setFocusBump((n) => n + 1)
  }
  useEffect(() => {
    const key = focusKeyRef.current
    if (key) itemRefs.current.get(key)?.focus()
  }, [focusBump])

  useEffect(() => {
    onOpenChange?.(openTop !== null)
  }, [openTop, onOpenChange])

  const menuById = (id: string): MenuBarMenu | undefined => menus.find((m) => m.id === id)
  const adjacentTop = (id: string, dir: 1 | -1): string => {
    const i = menus.findIndex((m) => m.id === id)
    const n = (i + dir + menus.length) % menus.length
    return menus[n]?.id ?? id
  }

  // The ordered keys of the focusable (non-separator, enabled) items at a level.
  const levelKeys = (topId: string, subId?: string): string[] => {
    const menu = menuById(topId)
    if (!menu) return []
    if (subId) {
      const sub = menu.items.find(
        (it): it is MenuBarSubmenu => it.kind === 'submenu' && it.id === subId,
      )
      if (!sub) return []
      return sub.items.filter((it) => !it.disabled).map((it) => `${topId}/${subId}/${it.id}`)
    }
    return menu.items
      .filter((it) => it.kind !== 'separator' && !it.disabled)
      .map((it) => `${topId}/${it.id}`)
  }

  const close = () => {
    setOpenTop(null)
    setOpenSub(null)
  }

  const openTopMenu = (id: string, toLast = false) => {
    const keys = levelKeys(id)
    setOpenTop(id)
    setOpenSub(null)
    setTabStop(id)
    requestFocus(toLast ? (keys[keys.length - 1] ?? null) : (keys[0] ?? null))
  }

  const openSubmenu = (topId: string, subId: string, focusFirst = true) => {
    setOpenSub(subId)
    if (focusFirst) requestFocus(levelKeys(topId, subId)[0] ?? null)
  }

  const activate = (topId: string, item: MenuBarAction) => {
    if (item.disabled) return
    close()
    // Return focus to the menu bar before running — actions that move focus on
    // purpose (Rename → the title field) then land in the right place.
    topRefs.current.get(topId)?.focus()
    item.run()
  }

  const moveWithin = (
    topId: string,
    subId: string | undefined,
    currentKey: string,
    dir: 1 | -1,
  ) => {
    const keys = levelKeys(topId, subId)
    if (keys.length === 0) return
    const i = keys.indexOf(currentKey)
    const n = i === -1 ? 0 : (i + dir + keys.length) % keys.length
    const key = keys[n]
    if (key) itemRefs.current.get(key)?.focus()
  }

  const moveEdge = (topId: string, subId: string | undefined, edge: 'first' | 'last') => {
    const keys = levelKeys(topId, subId)
    const key = edge === 'first' ? keys[0] : keys[keys.length - 1]
    if (key) itemRefs.current.get(key)?.focus()
  }

  const onTopKeyDown = (topId: string, e: ReactKeyboardEvent<HTMLButtonElement>) => {
    switch (e.key) {
      case 'ArrowDown':
      case 'Enter':
      case ' ':
        e.preventDefault()
        openTopMenu(topId)
        break
      case 'ArrowUp':
        e.preventDefault()
        openTopMenu(topId, true)
        break
      case 'ArrowRight':
      case 'ArrowLeft': {
        e.preventDefault()
        const next = adjacentTop(topId, e.key === 'ArrowRight' ? 1 : -1)
        if (openTop !== null) {
          openTopMenu(next)
        } else {
          setTabStop(next)
          topRefs.current.get(next)?.focus()
        }
        break
      }
      case 'Escape':
        if (openTop !== null) {
          e.preventDefault()
          close()
        }
        break
      default:
        break
    }
  }

  const onItemKeyDown = (
    ctx: { topId: string; subId?: string; item: MenuBarAction | MenuBarSubmenu },
    e: ReactKeyboardEvent<HTMLButtonElement>,
  ) => {
    const { topId, subId, item } = ctx
    const currentKey = subId ? `${topId}/${subId}/${item.id}` : `${topId}/${item.id}`
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        moveWithin(topId, subId, currentKey, 1)
        break
      case 'ArrowUp':
        e.preventDefault()
        moveWithin(topId, subId, currentKey, -1)
        break
      case 'Home':
        e.preventDefault()
        moveEdge(topId, subId, 'first')
        break
      case 'End':
        e.preventDefault()
        moveEdge(topId, subId, 'last')
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        if (item.kind === 'submenu') openSubmenu(topId, item.id)
        else activate(topId, item)
        break
      case 'Escape':
        e.preventDefault()
        if (subId) {
          setOpenSub(null)
          requestFocus(`${topId}/${subId}`)
        } else {
          close()
          topRefs.current.get(topId)?.focus()
        }
        break
      case 'ArrowRight':
        e.preventDefault()
        if (!subId && item.kind === 'submenu') openSubmenu(topId, item.id)
        else openTopMenu(adjacentTop(topId, 1))
        break
      case 'ArrowLeft':
        e.preventDefault()
        if (subId) {
          setOpenSub(null)
          requestFocus(`${topId}/${subId}`)
        } else {
          openTopMenu(adjacentTop(topId, -1))
        }
        break
      default:
        break
    }
  }

  // Click-outside closes (the familiar dismissal). Only listens while open.
  useEffect(() => {
    if (openTop === null) return
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpenTop(null)
        setOpenSub(null)
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [openTop])

  // Tabbing out of the whole menu bar closes it too.
  const onRootBlur = (e: ReactFocusEvent<HTMLDivElement>) => {
    if (rootRef.current && !rootRef.current.contains(e.relatedTarget)) close()
  }

  const renderAction = (topId: string, subId: string | undefined, item: MenuBarAction) => {
    const key = subId ? `${topId}/${subId}/${item.id}` : `${topId}/${item.id}`
    const checkable = item.checked !== undefined
    return (
      <button
        key={item.id}
        type="button"
        role={checkable ? 'menuitemcheckbox' : 'menuitem'}
        aria-checked={checkable ? item.checked : undefined}
        aria-keyshortcuts={item.shortcut}
        className="ed-menuitem ed-menu-item"
        tabIndex={-1}
        disabled={item.disabled}
        ref={(el) => {
          itemRefs.current.set(key, el)
        }}
        onClick={() => activate(topId, item)}
        onKeyDown={(e) => onItemKeyDown({ topId, subId, item }, e)}
        onMouseEnter={() => {
          if (!subId) setOpenSub(null)
        }}
      >
        {checkable ? (
          <span className="ed-menu-check" aria-hidden="true">
            {item.checked ? '✓' : ''}
          </span>
        ) : null}
        <span className="ed-menu-label">{item.label}</span>
        {/* The accelerator column. Rows without a shortcut simply leave it empty —
            the label takes the space, so nothing shifts. */}
        {item.shortcut ? (
          <span className="w-meta ed-menu-shortcut" aria-hidden="true">
            {item.shortcut}
          </span>
        ) : null}
      </button>
    )
  }

  const renderSubmenu = (topId: string, item: MenuBarSubmenu) => {
    const key = `${topId}/${item.id}`
    const isOpen = openSub === item.id
    return (
      <div
        key={item.id}
        className="ed-submenu"
        onMouseEnter={() => {
          if (!item.disabled) openSubmenu(topId, item.id, false)
        }}
      >
        <button
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          aria-expanded={isOpen}
          className={cn('ed-menuitem', 'ed-menu-item', 'has-sub', isOpen && 'is-open')}
          tabIndex={-1}
          disabled={item.disabled}
          ref={(el) => {
            itemRefs.current.set(key, el)
          }}
          onClick={() => openSubmenu(topId, item.id)}
          onKeyDown={(e) => onItemKeyDown({ topId, item }, e)}
        >
          <span className="ed-menu-label">{item.label}</span>
          <span className="ed-menu-arrow" aria-hidden="true">
            ▸
          </span>
        </button>
        {isOpen ? (
          <div className="ed-menu-drop ed-menu-flyout" role="menu" aria-label={item.label}>
            {item.items.map((sub) => renderAction(topId, item.id, sub))}
          </div>
        ) : null}
      </div>
    )
  }

  const renderItem = (topId: string, item: MenuBarItem): ReactElement => {
    switch (item.kind) {
      case 'separator':
        return <div key={item.id} className="ed-menu-sep" role="separator" />
      case 'submenu':
        return renderSubmenu(topId, item)
      case 'action':
        return renderAction(topId, undefined, item)
    }
  }

  return (
    <div
      ref={rootRef}
      className="ed-menubar"
      role="menubar"
      aria-label="Main menu"
      onBlur={onRootBlur}
    >
      {menus.map((menu) => {
        const isOpen = openTop === menu.id
        return (
          <div key={menu.id} className="ed-menu">
            <button
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded={isOpen}
              className={cn('ed-menuitem', 'ed-menuitem--top', 'ed-menu-top', isOpen && 'is-open')}
              tabIndex={menu.id === tabStop ? 0 : -1}
              ref={(el) => {
                topRefs.current.set(menu.id, el)
              }}
              onFocus={() => setTabStop(menu.id)}
              onClick={() => {
                if (isOpen) close()
                else {
                  setOpenTop(menu.id)
                  setOpenSub(null)
                  setTabStop(menu.id)
                }
              }}
              onMouseEnter={() => {
                // Hover-to-switch, the universal menu-bar behaviour: once ANY menu is
                // open, sliding the pointer along the bar walks through them. (With
                // nothing open, hovering is just hovering.)
                if (openTop === null || openTop === menu.id) return
                // Move the keyboard cursor with the pointer FIRST. The menu we are
                // leaving is about to unmount, and if focus were still sitting inside
                // it, losing it would look like "tabbed out of the menu bar" and shut
                // the whole thing again.
                topRefs.current.get(menu.id)?.focus()
                setOpenTop(menu.id)
                setOpenSub(null)
                setTabStop(menu.id)
              }}
              onKeyDown={(e) => onTopKeyDown(menu.id, e)}
            >
              {menu.label}
            </button>
            {isOpen ? (
              <div className="ed-menu-drop" role="menu" aria-label={menu.label}>
                {menu.items.map((item) => renderItem(menu.id, item))}
              </div>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
