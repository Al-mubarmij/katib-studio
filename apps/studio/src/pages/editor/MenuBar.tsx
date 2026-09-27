import {
  useCallback,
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
import { floatingMenuStyle, isPlacedForFocus } from '@/shared/floatingMenu'
import { Tooltip } from '@/shared/Tooltip'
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
 *  - a submenu (New ▸, Export ▸) opens with Right/Enter and closes with Left, and a
 *    submenu's own row may itself be a further submenu (File ▸ Add document ▸ Add
 *    document from Script ▸, ADR 0135's 2026-08-27 addendum) — the same Right/Enter/
 *    Left mechanics apply one level deeper,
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
  /**
   * Why it is greyed, in the writer's own words — "Open a project first", never "No
   * editor context" (F4, C-041). Built from the command's own `whyDisabled`, which
   * `commands.ts` makes impossible to omit.
   */
  disabledReason?: string
  /**
   * The act's rule in one sentence, shown on the available row the way the reason is
   * shown on a greyed one (ADR 0242 §4). From the command's own `help`.
   */
  help?: string
  /** When defined the row renders as a checkable toggle (a ✓ when true). */
  checked?: boolean
  /**
   * A decorative leading glyph for the row (Material's own menu-row form: the icon
   * reinforces the row's text, never replaces it). Rendered `aria-hidden` by
   * `ContextMenu` (ADR 0138 — the library card's Download row wears one); the menu
   * bar's own drops carry no icons today and simply ignore it.
   */
  icon?: ReactNode
  /**
   * An act that deletes or discards, drawn in red on a phone, last in its menu (the overflow
   * record's row 6). Set by the row's builder (`app/phoneMenus.ts`); the desk draws it as any
   * other row.
   */
  destructive?: boolean
  run: () => void
}

/**
 * The tick column of a checkable row: a ✓ when it is on, empty when it is off. One
 * implementation for the menu bar's drops and the small menus `ContextMenu` draws (the
 * panel menu's view toggles, a material's Read beside), so a toggle row looks the same
 * in both. The text menu over selected words, which `ContextMenu` copies from its
 * pattern record, has no toggle row, and so no tick.
 */
export function MenuCheck({ checked }: { checked: boolean | undefined }) {
  return (
    <span className="ed-menu-check" aria-hidden="true">
      {checked ? '✓' : ''}
    </span>
  )
}

/**
 * A row that opens a flyout of further rows (New ▸, Export ▸).
 *
 * `items` is `MenuBarItem[]`, not `MenuBarAction[]` — ADR 0135's 2026-08-27 addendum
 * merged the File menu's two creation entries under one "Add document ▸" parent that
 * holds a plain leaf row AND a further-nested submenu ("Add document from Script ▸"),
 * so a submenu's own rows can themselves be a submenu. Nothing else declares a menu
 * path three deep today; the type (and `MenuBar`'s rendering below) is general because
 * the DATA that builds it already is (`buildMenus`, `commands.ts`), not because more
 * nesting is expected.
 */
export interface MenuBarSubmenu {
  kind: 'submenu'
  id: string
  label: string
  items: MenuBarItem[]
  disabled?: boolean
  /** Why the whole submenu is greyed — built from its children (F4, C-041). */
  disabledReason?: string
  /** A decorative leading glyph, as an action row's (`MenuBarAction.icon`): a phone's
   *  create-button menu gives each of its rows one (the phone design's §3.6, mock 10). */
  icon?: ReactNode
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
  /**
   * True while an aria-modal dialog is open over the shell (ADR 0126): the bar becomes
   * `inert` — unfocusable and hidden from assistive tech — because a keydown Tab-trap
   * alone provably does not hold in WebKit, whose native Tab policy visits only text
   * fields and tabindexed elements and so steps around the trap's wrap boundary.
   */
  inert?: boolean
  /**
   * A control cluster pinned to the bar's trailing end (S-4: the account corner) —
   * optional, so every existing caller of `buildMenus`/this component stays unchanged
   * when nothing is passed. Handed in as a node, not decided here, for
   * the same reason the menus themselves are: this file renders, it does not decide.
   */
  corner?: ReactNode
}

/**
 * THE ESCAPE HATCH for the two dropdown panels below (fix-up after ADR 0044).
 *
 * `.ed-menubar` became a horizontal scroll container so a narrow window keeps every
 * menu title reachable (its own `overflow-x: auto` in menubar.css) — but a scroll
 * container clips ANY descendant that overflows its box, dropdown included, and the
 * dropdown is far taller than the bar. Both panels here solve "a floating thing that
 * must escape its container" with a portal onto `document.body`, measured from their
 * own trigger's `getBoundingClientRect()` the way `ContextMenu` measures from a pointer.
 *
 * The measured position still goes through `inset-inline-start` / `inset-block-start`
 * — never raw `left`/`top` — via two custom properties JS sets, `ContextMenu`'s own
 * technique for staying logical while the position itself has to be physical.
 */
/**
 * The class both portalled drops carry. Named ONCE because three separate places ask
 * "is this a floating drop?" — the click-outside test, the focus gate and the drops
 * themselves — and a fourth spelling of it would fail silently in all three.
 */
const FLOAT_DROP_CLASS = 'ed-menu-drop--float'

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

    const clamp = (value: number, max: number) => Math.max(FLOAT_MARGIN, Math.min(value, max))

    // The two modes bound the vertical axis differently. A top-level drop ('below')
    // NEVER rises over the bar that opened it — no OS menu covers its own trigger —
    // so its top stays put at the anchor's bottom and the HEIGHT takes the viewport
    // bound instead, handing the excess to the drop's own internal scroll (ADR 0096's
    // convention; before this, the position-clamp slid a viewport-tall File menu up
    // to 8px and painted it over the whole bar). A flyout ('beside') keeps the
    // slide-up clamp: a submenu near the bottom edge opens upward on every platform
    // rather than shrinking to a scrolling sliver.
    if (mode === 'below') {
      const blockStart = anchor.bottom + DROP_GAP
      setPlaced({
        '--mb-inline-start': `${clamp(rawInlineStart, window.innerWidth - width - FLOAT_MARGIN)}px`,
        '--mb-block-start': `${blockStart}px`,
        '--mb-max-block': `${Math.max(0, window.innerHeight - blockStart - FLOAT_MARGIN)}px`,
      } as CSSProperties)
      return
    }

    const rawBlockStart = anchor.top - FLYOUT_BLOCK_OFFSET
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
  /**
   * Called once this drop has been measured and is no longer `visibility: hidden`.
   *
   * This exists because the hiding below has a cost nobody noticed when the portal
   * landed: a `visibility: hidden` subtree cannot take focus, and the bar asks for
   * focus in a passive effect that runs BEFORE `useFloatStyle`'s layout-effect
   * placement has been committed. So every keyboard entry into a freshly opened menu
   * silently focused nothing. The drop now says when it is ready, and the bar's
   * standing focus request is made again at that moment (F4).
   */
  onPlaced?: () => void
  children: ReactNode
}

/** The portal itself — hidden for one frame until `useFloatStyle` has measured it,
 *  exactly like `ContextMenu`'s own `style={floatingMenuStyle(placed)}`. */
function MenuDropPortal({ anchorEl, mode, className, label, onPlaced, children }: MenuDropPortalProps) {
  const dropRef = useRef<HTMLDivElement>(null)
  const placed = useFloatStyle(anchorEl, mode, dropRef)
  // A ref, so a new inline callback each render cannot re-fire this.
  const onPlacedRef = useRef(onPlaced)
  onPlacedRef.current = onPlaced
  useEffect(() => {
    if (placed) onPlacedRef.current?.()
  }, [placed])
  return createPortal(
    <div
      ref={dropRef}
      className={className}
      role="menu"
      aria-label={label}
      style={floatingMenuStyle(placed)}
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
  const drops = document.querySelectorAll(`.${FLOAT_DROP_CLASS}`)
  for (const drop of drops) {
    if (drop.contains(target)) return true
  }
  return false
}

/**
 * Focus `el`, then reveal it if it sits inside a menu that now scrolls internally
 * (`.ed-menu-drop`'s own `max-block-size` + `overflow-y: auto`, `menubar.css`). A
 * browser does not scroll a newly focused element into view on its own inside every
 * scroll container reliably enough to depend on, so the roving keyboard focus below
 * asks for it explicitly — the same `scrollIntoView({ block: 'nearest' })` reveal
 * `ScreenNotesView.tsx`'s own reveal-and-focus effect already uses for a freshly
 * created card, applied here so `End`/arrow keys can reach a File-menu row the fold now
 * hides (P10, ADR 0096).
 */
function focusMenuItem(el: HTMLButtonElement): void {
  el.focus()
  el.scrollIntoView({ block: 'nearest' })
}

export function MenuBar({ menus, onOpenChange, inert, corner }: MenuBarProps) {
  const [openTop, setOpenTop] = useState<string | null>(null)
  // The chain of open submenu ids below the top level, outermost first. `[]` means
  // none open; `['add-document']` means one flyout open; `['add-document',
  // 'add-document-from-script']` means a flyout open INSIDE that flyout — the nested
  // shape ADR 0135's 2026-08-27 addendum added. A single id used to be enough because
  // a submenu could only ever hold plain actions; now a submenu's own row can be
  // another submenu, so "what is open" is a PATH, not one id.
  const [openSubPath, setOpenSubPath] = useState<string[]>([])
  // Which top menu is the menu bar's single tab stop (roving tabindex).
  const [tabStop, setTabStop] = useState<string>(() => menus[0]?.id ?? '')

  const rootRef = useRef<HTMLDivElement>(null)
  const topRefs = useRef(new Map<string, HTMLButtonElement | null>())
  const itemRefs = useRef(new Map<string, HTMLButtonElement | null>())

  // Focus-after-render: opening a menu/submenu changes the DOM, so we record the
  // item key to focus and apply it in an effect once the new items have rendered.
  // A bump counter guarantees the effect re-fires even when the same key repeats.
  //
  // The request STANDS until it is actually honoured. Rendering an item is not the
  // same as that item being able to take focus: a drop that has just mounted is still
  // `visibility: hidden` while `useFloatStyle` measures it, and a hidden element
  // ignores `focus()` in silence. That is why ArrowDown on a closed menu title opened
  // the menu and left the keyboard behind on the title, and why ArrowRight opened a
  // submenu the arrow keys could then never reach (F4). `document.activeElement` is
  // the one answer that does not depend on guessing which styles make an element
  // focusable — if the call did not take, the request is left standing for the drop's
  // own `onPlaced` to make again.
  const focusKeyRef = useRef<string | null>(null)
  const [focusBump, setFocusBump] = useState(0)
  const requestFocus = (key: string | null) => {
    focusKeyRef.current = key
    setFocusBump((n) => n + 1)
  }
  const applyPendingFocus = useCallback(() => {
    const key = focusKeyRef.current
    if (!key) return
    const el = itemRefs.current.get(key)
    if (!el) return
    // An unplaced drop is `visibility: hidden` and cannot take focus at all, so leave
    // the request standing and let `onPlaced` make it again a moment later. The
    // question is asked through `shared/floatingMenu`, which owns both halves of this
    // hazard — the style that creates it and the test that avoids it.
    if (!isPlacedForFocus(el, FLOAT_DROP_CLASS)) return
    focusKeyRef.current = null
    focusMenuItem(el)
  }, [])
  useEffect(() => {
    applyPendingFocus()
  }, [focusBump, applyPendingFocus])

  useEffect(() => {
    onOpenChange?.(openTop !== null)
  }, [openTop, onOpenChange])

  const menuById = (id: string): MenuBarMenu | undefined => menus.find((m) => m.id === id)
  const adjacentTop = (id: string, dir: 1 | -1): string => {
    const i = menus.findIndex((m) => m.id === id)
    const n = (i + dir + menus.length) % menus.length
    return menus[n]?.id ?? id
  }

  /** One item's roving-focus key, at whatever depth it sits: `topId` alone for a
   *  top-level row, `topId/path…/itemId` for a row inside one or more submenus. */
  const keyFor = (topId: string, path: readonly string[], itemId: string): string =>
    [topId, ...path, itemId].join('/')

  /** The items array that sits at `path` (the top-level menu itself when `path` is
   *  empty), walking down through however many nested submenus the path names. */
  const itemsAt = (topId: string, path: readonly string[]): MenuBarItem[] => {
    const menu = menuById(topId)
    if (!menu) return []
    let items: MenuBarItem[] = menu.items
    for (const segId of path) {
      const sub = items.find(
        (it): it is MenuBarSubmenu => it.kind === 'submenu' && it.id === segId,
      )
      if (!sub) return []
      items = sub.items
    }
    return items
  }

  /**
   * The ordered keys of the focusable items at a level — DISABLED ROWS INCLUDED.
   *
   * They used to be filtered out, which meant the keyboard could not reach a greyed
   * row at all and therefore could never read the reason it is greyed (F4, C-041).
   * WAI-ARIA's Menu pattern says a disabled item is focusable and simply cannot be
   * activated, which is what `activate` and the two open-a-submenu paths now enforce.
   * Separators are still skipped: they are not items.
   */
  const levelKeys = (topId: string, path: readonly string[] = []): string[] =>
    itemsAt(topId, path)
      .filter((it) => it.kind !== 'separator')
      .map((it) => keyFor(topId, path, it.id))

  const close = () => {
    setOpenTop(null)
    setOpenSubPath([])
  }

  const openTopMenu = (id: string, toLast = false) => {
    const keys = levelKeys(id)
    setOpenTop(id)
    setOpenSubPath([])
    setTabStop(id)
    requestFocus(toLast ? (keys[keys.length - 1] ?? null) : (keys[0] ?? null))
  }

  /**
   * Open the submenu named `subId`, one level below wherever `path` already is.
   *
   * Re-entering a trigger whose own flyout (or a flyout nested inside IT) is already
   * open is a no-op on the path — otherwise the pointer sliding back onto "Add
   * document" while "Add document from Script ▸" is showing beside it would collapse
   * that inner flyout for no reason, which no real menu does. Switching to a
   * DIFFERENT submenu at the same level still replaces the path outright, closing
   * whatever was open under the old one — the same hover-to-switch rule the top-level
   * bar already follows.
   */
  const openSubmenu = (
    topId: string,
    path: readonly string[],
    subId: string,
    focusFirst = true,
  ) => {
    const nextPath = [...path, subId]
    setOpenSubPath((current) =>
      current.length >= nextPath.length && nextPath.every((id, i) => current[i] === id)
        ? current
        : nextPath,
    )
    if (focusFirst) requestFocus(levelKeys(topId, nextPath)[0] ?? null)
  }

  const activate = (topId: string, item: MenuBarAction) => {
    if (item.disabled) return
    close()
    // Return focus to the menu bar before running — actions that move focus on
    // purpose (Rename → the title field) then land in the right place.
    topRefs.current.get(topId)?.focus()
    item.run()
  }

  /**
   * Walking a PARENT level closes any flyout open deeper than it — the same rule the
   * pointer already follows (`onMouseEnter` on a plain row does exactly this). Without
   * it the keyboard could leave two levels open at once, with focus in one and a stray
   * flyout hanging beside the other (WAI-ARIA APG's Menubar pattern: moving to another
   * item in the parent closes the submenu). Generalized from "close the one open
   * submenu" to "close anything open past THIS level", so it holds at any depth: at
   * the top level (`path` = `[]`) it behaves exactly as it always did.
   */
  const truncateOpenPath = (path: readonly string[]) => {
    setOpenSubPath((current) => (current.length > path.length ? [...path] : current))
  }

  const moveWithin = (
    topId: string,
    path: readonly string[],
    currentKey: string,
    dir: 1 | -1,
  ) => {
    const keys = levelKeys(topId, path)
    if (keys.length === 0) return
    const i = keys.indexOf(currentKey)
    const n = i === -1 ? 0 : (i + dir + keys.length) % keys.length
    const key = keys[n]
    if (!key) return
    truncateOpenPath(path)
    const el = itemRefs.current.get(key)
    if (el) focusMenuItem(el)
  }

  const moveEdge = (topId: string, path: readonly string[], edge: 'first' | 'last') => {
    const keys = levelKeys(topId, path)
    const key = edge === 'first' ? keys[0] : keys[keys.length - 1]
    if (!key) return
    truncateOpenPath(path)
    const el = itemRefs.current.get(key)
    if (el) focusMenuItem(el)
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

  /** Close the deepest open submenu and return focus to ITS OWN trigger — Escape's
   *  and ArrowLeft's shared "step back one level" move, at whatever depth. */
  const stepOutOneLevel = (topId: string, path: readonly string[]) => {
    const parentPath = path.slice(0, -1)
    const closingId = path[path.length - 1]!
    setOpenSubPath(parentPath)
    requestFocus(keyFor(topId, parentPath, closingId))
  }

  const onItemKeyDown = (
    ctx: { topId: string; path: readonly string[]; item: MenuBarAction | MenuBarSubmenu },
    e: ReactKeyboardEvent<HTMLButtonElement>,
  ) => {
    const { topId, path, item } = ctx
    const currentKey = keyFor(topId, path, item.id)
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        moveWithin(topId, path, currentKey, 1)
        break
      case 'ArrowUp':
        e.preventDefault()
        moveWithin(topId, path, currentKey, -1)
        break
      case 'Home':
        e.preventDefault()
        moveEdge(topId, path, 'first')
        break
      case 'End':
        e.preventDefault()
        moveEdge(topId, path, 'last')
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        if (item.disabled) break
        if (item.kind === 'submenu') openSubmenu(topId, path, item.id)
        else activate(topId, item)
        break
      case 'Escape':
        e.preventDefault()
        if (path.length > 0) {
          stepOutOneLevel(topId, path)
        } else {
          close()
          topRefs.current.get(topId)?.focus()
        }
        break
      case 'ArrowRight':
        e.preventDefault()
        if (item.kind === 'submenu') {
          if (!item.disabled) openSubmenu(topId, path, item.id)
        } else {
          openTopMenu(adjacentTop(topId, 1))
        }
        break
      case 'ArrowLeft':
        e.preventDefault()
        if (path.length > 0) {
          stepOutOneLevel(topId, path)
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
        setOpenSubPath([])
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

  const renderAction = (topId: string, path: readonly string[], item: MenuBarAction) => {
    const key = keyFor(topId, path, item.id)
    const checkable = item.checked !== undefined
    return (
      <Tooltip key={item.id} label={item.disabled ? item.disabledReason : item.help}>
        <button
          type="button"
          role={checkable ? 'menuitemcheckbox' : 'menuitem'}
          aria-checked={checkable ? item.checked : undefined}
          aria-keyshortcuts={item.shortcut}
          className="ed-menuitem ed-menu-item"
          tabIndex={-1}
          // `aria-disabled`, NOT the `disabled` attribute (F4, C-041). A natively
          // disabled button takes no pointer events at all, so the greyed reason never
          // appears and a screen reader skips past it — the reason would be present
          // and unreadable, which is the defect over again. WAI-ARIA's Menu pattern
          // asks for exactly this: a disabled item stays focusable and discoverable,
          // and cannot be activated (`activate` already refuses).
          aria-disabled={item.disabled || undefined}
          ref={(el) => {
            itemRefs.current.set(key, el)
          }}
          onClick={() => activate(topId, item)}
          onKeyDown={(e) => onItemKeyDown({ topId, path, item }, e)}
          onMouseEnter={() => truncateOpenPath(path)}
        >
          {checkable ? <MenuCheck checked={item.checked} /> : null}
          <span className="ed-menu-label">{item.label}</span>
          {/* The accelerator column. Rows without a shortcut simply leave it empty —
              the label takes the space, so nothing shifts. */}
          {item.shortcut ? (
            <span className="w-meta ed-menu-shortcut" aria-hidden="true">
              {item.shortcut}
            </span>
          ) : null}
        </button>
      </Tooltip>
    )
  }

  const renderSubmenu = (topId: string, path: readonly string[], item: MenuBarSubmenu) => {
    const key = keyFor(topId, path, item.id)
    const childPath = [...path, item.id]
    // This submenu is open when the live path is at least one deeper than THIS one's
    // own context and names this id at that depth — true whether nothing, or a
    // further-nested submenu of its own, is open past it.
    const isOpen = openSubPath.length > path.length && openSubPath[path.length] === item.id
    return (
      <div
        key={item.id}
        className="ed-submenu"
        onMouseEnter={() => {
          if (!item.disabled) openSubmenu(topId, path, item.id, false)
        }}
      >
        <Tooltip label={item.disabled ? item.disabledReason : undefined}>
          <button
            type="button"
            role="menuitem"
            aria-haspopup="menu"
            aria-expanded={isOpen}
            className={cn('ed-menuitem', 'ed-menu-item', 'has-sub', isOpen && 'is-open')}
            tabIndex={-1}
            aria-disabled={item.disabled || undefined}
            ref={(el) => {
              itemRefs.current.set(key, el)
            }}
            onClick={() => {
              if (!item.disabled) openSubmenu(topId, path, item.id)
            }}
            onKeyDown={(e) => onItemKeyDown({ topId, path, item }, e)}
          >
            <span className="ed-menu-label">{item.label}</span>
            <span className="ed-menu-arrow" aria-hidden="true">
              ▸
            </span>
          </button>
        </Tooltip>
        {isOpen ? (
          <MenuDropPortal
            anchorEl={itemRefs.current.get(key) ?? null}
            mode="beside"
            className={`ed-menu-drop ed-menu-flyout ${FLOAT_DROP_CLASS}`}
            label={item.label}
            onPlaced={applyPendingFocus}
          >
            {item.items.map((child) => renderItem(topId, childPath, child))}
          </MenuDropPortal>
        ) : null}
      </div>
    )
  }

  const renderItem = (
    topId: string,
    path: readonly string[],
    item: MenuBarItem,
  ): ReactElement => {
    switch (item.kind) {
      case 'separator':
        return <div key={item.id} className="ed-menu-sep" role="separator" />
      case 'submenu':
        return renderSubmenu(topId, path, item)
      case 'action':
        return renderAction(topId, path, item)
    }
  }

  return (
    <div
      ref={rootRef}
      className="ed-menubar"
      role="menubar"
      aria-label="Main menu"
      inert={inert}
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
                  setOpenSubPath([])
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
                setOpenSubPath([])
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
                className={`ed-menu-drop ${FLOAT_DROP_CLASS}`}
                label={menu.label}
                onPlaced={applyPendingFocus}
              >
                {menu.items.map((item) => renderItem(menu.id, [], item))}
              </MenuDropPortal>
            ) : null}
          </div>
        )
      })}
      {corner ? <div className="ed-menubar__corner">{corner}</div> : null}
    </div>
  )
}
