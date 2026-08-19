import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from 'react'
import { createPortal } from 'react-dom'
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

/**
 * THE ESCAPE HATCH for the two dropdown panels below (fix-up after ADR 0044).
 *
 * `.ed-menubar` became a horizontal scroll container so a narrow window keeps every
 * menu title reachable (its own `overflow-x: auto` in menubar.css) — but a scroll
 * container clips ANY descendant that overflows its box, dropdown included, and the
 * dropdown is far taller than the bar. `SelectionCommentBar` already solves exactly
 * this shape ("a floating thing that must escape its container") with a portal onto
 * `document.body`; both panels here do the same, measured from their own trigger's
 * `getBoundingClientRect()` the way `ContextMenu` measures from a pointer.
 *
 * The measured position still goes through `inset-inline-start` / `inset-block-start`
 * — never raw `left`/`top` — via two custom properties JS sets, `ContextMenu`'s own
 * technique for staying logical while the position itself has to be physical.
 */
const FLOAT_MARGIN = 8
/** Matches the drop's own former `calc(100% + 4px)` (menubar.css). */
const DROP_GAP = 4
/** Matches the flyout's own former `margin-inline-start: var(--w-space-1)`. */
const FLYOUT_GAP = 4
/** Matches the flyout's own former `inset-block-start: calc(-1 * var(--w-space-1))`. */
const FLYOUT_BLOCK_OFFSET = 4

type FloatMode = 'below' | 'beside'

function useFloatStyle(
  anchorEl: HTMLElement | null,
  mode: FloatMode,
  dropRef: RefObject<HTMLDivElement | null>,
): CSSProperties | null {
  const [placed, setPlaced] = useState<CSSProperties | null>(null)

  // Placed AFTER mount, because placing correctly needs the RENDERED size — a menu
  // near the trailing or bottom edge has to come back inside the viewport, and no
  // arithmetic on the trigger's rect alone can know how tall the rows came out.
  // The caller remounts this on every open (conditionally rendered), so `[]`-shaped
  // behaviour is exactly what a fresh `[anchorEl, mode]` dependency list gives.
  useLayoutEffect(() => {
    const el = dropRef.current
    if (!anchorEl || !el) return
    const rtl = getComputedStyle(document.documentElement).direction === 'rtl'
    const anchor = anchorEl.getBoundingClientRect()
    const { width, height } = el.getBoundingClientRect()

    // The PHYSICAL left edge the box would take read left-to-right: `below` mirrors
    // the old `inset-inline-start: 0` (start edges aligned to the trigger); `beside`
    // mirrors the old `inset-inline-start: 100%` plus the flyout's own gap (opens
    // after the row).
    const physicalLeft =
      mode === 'below'
        ? rtl
          ? anchor.right - width
          : anchor.left
        : rtl
          ? anchor.left - FLYOUT_GAP - width
          : anchor.right + FLYOUT_GAP

    // Converted to "distance from the viewport's OWN inline-start edge" — the value
    // `inset-inline-start` expects — so RTL still opens from the right edge inward.
    const rawInlineStart = rtl ? window.innerWidth - (physicalLeft + width) : physicalLeft
    const rawBlockStart =
      mode === 'below' ? anchor.bottom + DROP_GAP : anchor.top - FLYOUT_BLOCK_OFFSET

    const clamp = (value: number, max: number) => Math.max(FLOAT_MARGIN, Math.min(value, max))

    setPlaced({
      '--mb-inline-start': `${clamp(rawInlineStart, window.innerWidth - width - FLOAT_MARGIN)}px`,
      '--mb-block-start': `${clamp(rawBlockStart, window.innerHeight - height - FLOAT_MARGIN)}px`,
    } as CSSProperties)
  }, [anchorEl, mode, dropRef])

  return placed
}

interface MenuDropPortalProps {
  anchorEl: HTMLElement | null
  mode: FloatMode
  className: string
  label: string
  children: ReactNode
}

/** The portal itself — hidden for one frame until `useFloatStyle` has measured it,
 *  exactly like `ContextMenu`'s own `style={placed ?? { visibility: 'hidden' }}`. */
function MenuDropPortal({ anchorEl, mode, className, label, children }: MenuDropPortalProps) {
  const dropRef = useRef<HTMLDivElement>(null)
  const placed = useFloatStyle(anchorEl, mode, dropRef)
  return createPortal(
    <div
      ref={dropRef}
      className={className}
      role="menu"
      aria-label={label}
      style={placed ?? { visibility: 'hidden' }}
    >
      {children}
    </div>,
    document.body,
  )
}

/**
 * True while `target` sits inside the bar itself OR inside one of its portalled
 * drops — both count as "still in the menu" for click-outside and blur-out. The
 * drops are no longer DOM descendants of the bar (that is the whole fix above), so a
 * plain `rootEl.contains(target)` would say a click INSIDE an open menu was outside
 * it, closing the menu on its own row.
 */
function isWithinMenuBar(rootEl: HTMLElement | null, target: Node | null): boolean {
  if (!target) return false
  if (rootEl?.contains(target)) return true
  const drops = document.querySelectorAll('.ed-menu-drop--float')
  for (const drop of drops) {
    if (drop.contains(target)) return true
  }
  return false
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
  // The drops now render through a portal, so "outside" has to mean outside the BAR
  // AND outside whichever drop is open — see `isWithinMenuBar`.
  useEffect(() => {
    if (openTop === null) return
    const onDown = (e: MouseEvent) => {
      if (!isWithinMenuBar(rootRef.current, e.target as Node)) {
        setOpenTop(null)
        setOpenSub(null)
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [openTop])

  // Tabbing out of the whole menu bar closes it too. Moving focus INTO a portalled
  // drop (e.g. the arrow-key-driven `requestFocus`) fires this same blur — through
  // the React tree, portals bubble to their component ancestors regardless of where
  // they sit in the DOM — so the relatedTarget check has to recognise the drop too.
  const onRootBlur = (e: ReactFocusEvent<HTMLDivElement>) => {
    if (!isWithinMenuBar(rootRef.current, e.relatedTarget)) close()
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
          <MenuDropPortal
            anchorEl={itemRefs.current.get(key) ?? null}
            mode="beside"
            className="ed-menu-drop ed-menu-flyout ed-menu-drop--float"
            label={item.label}
          >
            {item.items.map((sub) => renderAction(topId, item.id, sub))}
          </MenuDropPortal>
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
              <MenuDropPortal
                anchorEl={topRefs.current.get(menu.id) ?? null}
                mode="below"
                className="ed-menu-drop ed-menu-drop--float"
                label={menu.label}
              >
                {menu.items.map((item) => renderItem(menu.id, item))}
              </MenuDropPortal>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
