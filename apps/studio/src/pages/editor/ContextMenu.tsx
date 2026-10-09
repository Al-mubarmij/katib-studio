import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import type { MaterialItem, MaterialPassageLink } from '@katib/core'
import { cn } from '@katib/ui'
import { FLOAT_MARGIN as VIEWPORT_MARGIN, floatingMenuStyle } from '@/shared/floatingMenu'
import { Tooltip } from '@/shared/Tooltip'
import { useArrangement } from '@/shared/useCompactShell'
import type * as PhoneMenuModule from '@/pages/phone/menuOnAPhone'
import { MenuCheck, type MenuBarAction, type MenuBarItem } from './MenuBar'
// A phone's menu is drawn by `pages/phone/menuOnAPhone.tsx` and styled by
// `pages/phone/phoneMenu.css`, which that module brings, so the desk never downloads either.
import './menubar.css'

/**
 * The right-click menu, opened at the pointer.
 *
 * Precedent: the menu that opens on a right-click over selected text, copied from
 * `reference/patterns/the-text-context-menu.md` (Apple's HIG and Microsoft's
 * TextCommandBarFlyout table, with Docs and Word; ADR 0237 C-4). Its rows are that
 * record's rows, in its order, in its words, none of them carrying a shortcut
 * (`app/contextMenus.ts`, `manuscript`). What this file does is the record's Steps: it
 * opens where the pointer is and flips to the other side of it near an edge of the
 * window (Steps 2), shows no title (Steps 5), and closes on a choice, on Escape, which
 * gives the keyboard back to where the menu was opened from, and on a click outside it
 * (Steps 7). It also closes when the window scrolls or resizes under it, the studio's
 * own addition (`research/keyboard-and-popover-contracts.md`), so it never points at
 * words that have moved.
 *
 * It renders `MenuBarItem`s and wears `.ed-menu-drop` / `.ed-menuitem` / `.ed-menu-sep`,
 * the menu bar's own classes, on purpose: the record's Differences lay the menu out as
 * one vertical list in the menu bar's own row style (ADR 0033), rather than Microsoft's
 * row of icons. `buildContextMenu` builds the rows from the one command registry
 * (`app/contextMenus.ts` says why that matters).
 *
 * The same component draws the studio's other small menus: the tree, panel and
 * deliverable right-click menus, the toolbar's "More actions", the library's project
 * and new-project menus, the Inspector's menus and the stacked-marks chooser. Their rows
 * are not this record's; they keep the shortcuts and the ticks their own data hands in,
 * until each is recorded. Only a menu opened at the pointer flips (`opensAtPointer`); a
 * menu dropped from a button keeps sliding back inside the window, beside its button.
 *
 * Like `MenuBar`, this file RENDERS and decides nothing. It does not know what a
 * command is; it is handed rows and a point.
 *
 * NO SUBMENUS on the desk (the record's Steps 5: Microsoft, "Avoid using submenus").
 *
 * ON A PHONE (ADR 0247 point 2; the phone design's §3.3), the same menu, drawn for a finger:
 * one menu across sizes, as Apple's UIMenu and Material's menu are each one component. What
 * changes, chosen by the window's class (`useCompactShell`), and nothing else:
 *
 *  · A PULL-DOWN: 250px wide on the overlay colour, radius 14, the overlay's shadow; rows of
 *    48px at 17px with 16px of padding; groups parted by an 8px band of the sunken colour. It
 *    opens under its button with its trailing edge under the button's (`anchor`, a screen's
 *    More), beside the finger on a held row (`opensAtPointer`), and the screen behind is not
 *    dimmed; a tap outside closes it. A phone prints no desk shortcut in it (`the-overflow-
 *    menu.md` row 2).
 *  · A checked row shows a checkmark at its trailing end. A group row ("Language", "Export")
 *    shows a chevron, and, where its rows are one choice, the choice in force before it; it
 *    opens its rows in place with a first row "Back to [menu]" (the overflow record's row 3).
 *  · A dimmed row is the faint ink with its reason as a 13px second line (64px), the row's
 *    subtitle where the desk shows a tooltip (Apple, `UIMenuElement.subtitle`: "The subtitle
 *    to display alongside the menu element's title."). The reason is the row's description;
 *    its name stays its label.
 *  · A destructive row (`destructive`), last in its own group, is red (the overflow record's
 *    row 6).
 *  · A MENU SHEET when the rows do not fit under the button, more than eight of them (the
 *    overflow record's step 1), and for the create button (`sheet`): the same rows in a sheet
 *    from the bottom, as tall as its rows up to the large height, titled with its object in
 *    full (`label`), closed by "Close menu", a swipe down or the system back. A group opens as
 *    a page inside it, with Back and the group's name in its bar. The keyboard goes down while
 *    it is open. The sheet is `shared/phone/Sheet.tsx`.
 *  · A ROW'S MENU (`lift`, a row's ⋯ or a held row): the pull-down beside the row, the row
 *    lifted and the rest of the screen dimmed (Notes, Drive); a tap on the dim closes it.
 *  · A drop holds one browser history entry, so the system back closes it too.
 *
 * A phone's drawing is `PhoneMenu` in `pages/phone/menuOnAPhone.tsx`, fetched where a phone
 * first opens a menu: the same list and rows (`MenuList`, `MenuRow`) with the same keys and
 * focus (`useMenuWiring`) as the desk's, placed and framed for a finger.
 *
 * The desk renders and behaves exactly as it did.
 *
 * Precedent, on a phone: `reference/patterns/the-overflow-menu.md`, with
 * `reference/patterns/a-long-press-menu-on-a-row.md` and
 * `reference/patterns/a-create-button-and-its-menu.md` for where it opens, laid out by the
 * phone design's §3.3 (`reference/phone-design-2026-09-26/phone-design.md`).
 *
 * WHY THE POSITION IS PHYSICAL, in a codebase whose law is logical properties only:
 * this menu is anchored to a POINTER, and a pointer's position is physical — it does
 * not mirror when the chrome does. The two custom properties below are therefore
 * measured in JS from the correct edge for the document's direction (in RTL the menu
 * opens leftward from the pointer, so its inline-start is measured from the right), and
 * the stylesheet still only ever writes `inset-inline-start` / `inset-block-start`.
 */

/**
 * Where the writer right-clicked. It lives HERE rather than beside the specs in
 * `app/contextMenus.ts` because of the layering law (ADR 0002): the app layer may read
 * the types of the screens below it, and nothing below may import from it. The editor
 * page needs to NAME a kind when it reports a right-click, so the name has to be on
 * this side of that line — exactly as `commands.ts` reaches down for `MenuBarMenu`.
 */
export type ContextMenuKind =
  | 'manuscript'
  | 'tree-document'
  | 'tree-section'
  /** A material child row (ADR 0040 second addendum): Open · Read beside · Remove. */
  | 'tree-material'
  | 'panel'
  | 'deliverable'
  /** The status bar's language (ADR 0243 §1): File ▸ Language's own rows. */
  | 'language'
  /** An Outline column's header (ADR 0250): View ▸ Outline columns' own rows. */
  | 'outline-columns'

/** One resolved menu: what it acts on, and the registry rows that act on it. */
export interface BuiltContextMenu {
  label: string
  items: MenuBarItem[]
  /** A phone's Insert sheet only: where the caret is, whose marks lead its rows. */
  atCaret?: CaretPlace
}

/**
 * Where a phone's caret is, as the editor page holds it, for the Insert sheet's first rows
 * (the phone design's §6.6), which `pages/phone/keyboardSheets.tsx` makes: the comment the
 * caret picked, and the passages linked to a material at it.
 */
export interface CaretPlace {
  caret: { sectionId: string; position: number } | null
  comment: string | null | undefined
  links: readonly MaterialPassageLink[] | undefined
  material: (id: string) => MaterialItem | null
  name: (material: MaterialItem) => string
  viewComment: (id: string) => void
  openLinked: (link: MaterialPassageLink) => void
}

/**
 * What the shell hands the editor page so a right-click can become a menu. The page
 * knows where the pointer is; only the shell can turn a kind into rows, because only
 * the shell holds the command context.
 */
/** A screen under 840 (ADR 0247): the phone's project and document screens, or the
 *  tablet's one screen of sidebar and page. */
export type EditorScreen = 'project' | 'document' | 'sidebar-and-page' | 'page-beside-sidebar'

/** The project screen's two menus besides its More (the phone design's Part 5): the create
 *  button's Add menu, and a document row's menu. */
export type ProjectScreenMenu = 'add' | 'document-row'

/** A document screen's top-bar buttons, as the registry's own rows (ADR 0247 point 2). */
export interface ScreenBarActs {
  undo: MenuBarAction
  redo: MenuBarAction
  save: MenuBarAction
  properties: MenuBarAction
}

export interface ContextMenuSeam {
  build: (kind: ContextMenuKind) => BuiltContextMenu
  /**
   * The manuscript toolbar's five selection-action rows (ADR 0136 + its addendum) —
   * rendered by the bar as its own icon buttons, and as the "More actions" kebab's
   * rows when a narrow bar collapses them. Built here for the same reason `build` is:
   * only the shell holds the command context, so the rows carry the same labels and
   * greyed-with-reason states as everywhere else.
   */
  buildToolbarOverflow: () => BuiltContextMenu
  /**
   * The "@" menu's rows (ADR 0145) — the sources this document has, and the marking
   * acts, resolved here for the same reason as the two above: only the shell holds the
   * command context, so a row typed at the caret is the SAME row as the one in the menu
   * bar, greyed-with-reason and all.
   */
  buildAtMenu: () => BuiltContextMenu
  /**
   * The "/" menu's rows (ADR 0145 addendum, register row 51) — the whole command
   * registry the current context can see, in the menu bar's own order, greyed-with-
   * reason intact. Resolved here for the same reason as `buildAtMenu` above.
   */
  buildSlashMenu: () => BuiltContextMenu
  /**
   * The acts Tab can open an INLINE ENTRY for (unit 2, ADR 0145 addendum 3) — shell
   * data (`contextMenus.ts`), handed down the same way the menus are.
   */
  entryActIds: readonly string[]
  /**
   * The section the COMMAND REGISTRY can currently see — not the one the page has
   * selected. The two differ for exactly one commit: right-clicking a tree row picks
   * that section, and the shell only learns about it after the page's bridge effect
   * has run. A menu drawn in that window would name the previously-selected section in
   * every one of its labels, which is precisely the thing a context menu must never do.
   * The page holds the menu back until these agree.
   */
  selectedSectionId: string | null
  /** The same fact, for a MATERIAL row (ADR 0040 second addendum) — `tree-material`'s
   *  own hold-back gate reads this instead of `selectedSectionId`. */
  selectedMaterialId: string | null
  /**
   * A screen's More under 840 (ADR 0247 point 2), and a document screen's top-bar buttons,
   * from the same registry, resolved here for the same reason as `build`: only the shell
   * holds the command context. Absent where no shell hands them in (a test's page).
   */
  buildMore?: (screen: EditorScreen, locals?: readonly MenuBarAction[]) => MenuBarItem[]
  buildBarActs?: () => ScreenBarActs | null
  /** The project screen's Add menu, with the page's own ways a material comes in, or a
   *  document row's menu. */
  buildProjectMenu?: (menu: ProjectScreenMenu, materials?: readonly MenuBarItem[]) => MenuBarItem[]
  /**
   * A phone heading's ⋯ (§6.7): the section's OWN menu (`app/phoneMenus.ts`'s
   * `buildPhoneSectionMenu`) — distinct from the desk's `tree-section` right-click row,
   * which holds a different set (no Properties, no Studio help). Resolved here for the
   * same reason as `buildMore`. Absent until a phone's menus have loaded.
   */
  buildSectionMenu?: () => BuiltContextMenu
  /** The bar on the keyboard's "+" (§6.6): `buildPhoneInsertMenu`. */
  buildInsertMenu?: () => BuiltContextMenu
  /** The Format sheet's Arabic rows (§6.6): `buildPhoneFormatArabic`. */
  buildArabicMenu?: () => BuiltContextMenu
}

export interface ContextMenuProps {
  /** Names what the menu acts on, for screen readers: "Selection", "Section", … */
  label: string
  items: readonly MenuBarItem[]
  /** Viewport coordinates of the click — `clientX` / `clientY`, unmodified. */
  x: number
  y: number
  onClose: () => void
  /**
   * True for a menu a right-click opened at the pointer: near an edge of the window it
   * opens on the pointer's other side, above it or before it, the way the record's
   * Steps 2 gives it ("a context menu might open above or below it", Apple). False, the
   * default, for a menu dropped from a button, which is slid back inside the window so
   * it stays beside its button.
   */
  opensAtPointer?: boolean
  /**
   * The button that opened it, on a phone (a screen's More, a row's ⋮): a press on it is the
   * button's own to handle, and the keyboard goes back to it on close.
   */
  anchor?: HTMLElement | null
  /** On a phone, a sheet from the bottom from the first frame: the create button's menu. */
  sheet?: boolean
  /** Rows drawn in red, on a phone: a destructive act, last. */
  destructive?: readonly string[]
  /**
   * On a phone, the row whose menu this is (a row's ⋯, a held row): it is lifted over the
   * dimmed screen and the menu hangs beside it (the phone design's §3.3).
   */
  lift?: HTMLElement | null
}

const NO_ROWS: readonly string[] = []

/**
 * A phone's drawing of the menu (`pages/phone/menuOnAPhone.tsx`: its pull-down, its sheet, its
 * groups opened in place, a row lifted over the dimmed screen), fetched where a phone first
 * opens a menu, or earlier by a phone part that opens one (`preloadPhoneMenu`), so the desk's
 * first download never carries it (`.size-limit.json`, "entry JS").
 */
type PhoneMenuParts = typeof PhoneMenuModule
let phoneMenuParts: PhoneMenuParts | null = null
// One fetch, however many ask: a second request made while the first is still loading
// could otherwise be handed the module before it has finished running.
let phoneMenuLoad: Promise<PhoneMenuParts> | null = null
export const preloadPhoneMenu = (): Promise<PhoneMenuParts> =>
  (phoneMenuLoad ??= import('@/pages/phone/menuOnAPhone').then((module) => (phoneMenuParts = module)))

/**
 * Where a menu `size` long starts along one axis of a window `room` long, opened from
 * `at`. At the pointer when it fits after it; flipped to end at the pointer when it does
 * not and `flip` is set; and in either case kept at least `VIEWPORT_MARGIN` inside the
 * window, so a menu longer than the room on both sides starts at the margin and its own
 * scroll takes the rest (`.ed-menu-drop`'s `max-block-size`).
 */
export function placeAlong(at: number, size: number, room: number, flip: boolean): number {
  const fitsAfter = at + size <= room - VIEWPORT_MARGIN
  const start = fitsAfter || !flip ? at : at - size
  return Math.max(VIEWPORT_MARGIN, Math.min(start, room - size - VIEWPORT_MARGIN))
}

/**
 * The menu's place as its two custom properties, in pixels from the inline-start edge and the
 * top, for `setPlaced`: the same object while the menu has not moved, so a re-run of a
 * placement effect cannot start a render loop (the desk's placement effect says why).
 */
export const placeAt =
  (inlineStart: number, blockStart: number) =>
  (previous: CSSProperties | null): CSSProperties | null => {
    const current = previous as Record<string, string> | null
    const inline = `${inlineStart}px`
    const block = `${blockStart}px`
    if (current?.['--ctx-inline-start'] === inline && current['--ctx-block-start'] === block) return previous
    return { '--ctx-inline-start': inline, '--ctx-block-start': block } as CSSProperties
  }

/**
 * Focus `el`, then reveal it — the same `scrollIntoView({ block: 'nearest' })` reveal
 * MenuBar.tsx's own `focusMenuItem` uses (ADR 0096): this menu reuses that file's
 * `.ed-menu-drop` (`max-block-size` + `overflow-y: auto`, `menubar.css`), so a browser
 * does not reliably bring a newly focused row into view here either. One small helper
 * for every IN-MENU focus site below, rather than four inline copies of the same call.
 * The close-time focus RESTORE deliberately does not use it: a restore must never
 * scroll (see the return-focus effect).
 */
function focusAndReveal(el: HTMLElement | null | undefined): void {
  if (!el) return
  el.focus()
  el.scrollIntoView({ block: 'nearest' })
}

/** How a drawing of the menu drives its rows: their refs for the roving focus, their keys. */
export interface MenuWiring {
  rowRef: (id: string) => (element: HTMLButtonElement | null) => void
  onItemKeyDown: (id: string, act: () => void, event: ReactKeyboardEvent<HTMLButtonElement>) => void
  activate: (item: MenuBarAction) => void
}

/**
 * The menu's keys and focus: one implementation for the desk's drawing and a phone's.
 *
 * `keys` are the rows the keyboard walks, in order. DISABLED ROWS INCLUDED (F4, C-041). They
 * used to be filtered out, so the keyboard could not reach a greyed row and therefore could
 * never read why it is greyed — WAI-ARIA's Menu pattern says a disabled item stays focusable
 * and simply cannot be activated, which `activate` already enforces.
 *
 * `view` names what the menu shows (a phone's group opened in place is a new one, and its
 * first row takes the keyboard); `ready`, whether the menu can take focus yet; `closesOutside`,
 * whether a press outside it or Escape closes it (a phone's sheet closes by its own means);
 * `closesOnMove`, whether a scroll or a resize under it does.
 */
export function useMenuWiring(
  rootRef: RefObject<HTMLDivElement | null>,
  {
    keys,
    onClose,
    anchor,
    view,
    ready,
    closesOutside,
    closesOnMove,
  }: {
    keys: readonly string[]
    onClose: () => void
    anchor: HTMLElement | null
    view: string
    ready: boolean
    closesOutside: boolean
    closesOnMove: boolean
  },
): MenuWiring {
  const itemRefs = useRef(new Map<string, HTMLButtonElement | null>())

  /**
   * The keyboard lands on the first runnable row, the way opening a menu from the bar
   * does — a menu you can open but not drive would fail the accessibility bar the menu
   * bar already meets. Once per opening: re-focusing on every render would drag the
   * caret back here while the writer was arrowing down the list.
   *
   * GATED ON `ready`, and that gate is the whole point. On the first commit a floating
   * menu renders `visibility: hidden` (`floatingMenuStyle`) so it is never seen at the
   * wrong point for a frame. `focus()` is a NO-OP on a `visibility: hidden` subtree in
   * every major browser — so focusing here on the first pass silently did nothing while
   * still latching the "done" flag, and because every row is `tabIndex={-1}` and the
   * container takes no tab stop, the menu could be opened and then not driven at all:
   * Arrow, Home, End and Enter were dead, and only the window-level Escape worked.
   * Waiting until the menu is placed means the element is visible by the time focus is
   * asked for.
   */
  const focusedFor = useRef<string | null>(null)
  useLayoutEffect(() => {
    if (focusedFor.current === view || !ready) return
    const first = keys[0]
    if (!first) return
    focusAndReveal(itemRefs.current.get(first))
    // Latch only if focus actually moved — never claim success on a no-op.
    if (document.activeElement === itemRefs.current.get(first)) focusedFor.current = view
  }, [keys, ready, view])

  /**
   * Give the keyboard back where it came from — but ONLY when it would otherwise be
   * stranded. Closing a menu must not leave focus on `<body>`, which is where it falls
   * when the focused row unmounts — the writer's next keystroke would go nowhere and
   * they would have to click back into the page.
   *
   * THE RESTORE YIELDS TO A COMMAND'S OWN FOCUS MOVE (register row 46, 2026-08-27;
   * ADR 0033 addendum). This cleanup used to restore unconditionally, and the comment
   * here claimed that was safe because "activate() closes BEFORE it runs, so the
   * restore happens first". Measured in real Chromium, that claim was false:
   * `onClose()` only QUEUES the state update, so the menu's unmount and the command's
   * own mounts share ONE React commit — and in that commit a field the command focuses
   * on mount (Add comment's composer textarea, via `autoFocus`) takes focus during the
   * commit phase, while this cleanup, a passive effect, runs AFTER it. The
   * unconditional restore therefore stole the keyboard straight back out of the field
   * the writer had just asked for. Worse than a flicker: with the document selection
   * no longer in the editor, Chromium answers the contenteditable's re-focus by
   * putting the caret at its START and scrolling the manuscript to the top — the
   * "first right-click annotate jumps the page" bug. The second try never jumped
   * because the composer was already mounted and `autoFocus` fires only on mount,
   * which is exactly why the defect read as intermittent. So: if focus already sits
   * somewhere real when this cleanup runs, the command put it there on purpose, and
   * the restore stands down.
   *
   * AND THE RESTORE ITSELF NEVER SCROLLS. The menu closes on any scroll, so the
   * element focus returns to cannot have left the screen; `preventScroll` (and no
   * reveal call) makes "closing a menu never moves the page" a guarantee instead of
   * an assumption.
   */
  const returnFocusTo = useRef<HTMLElement | null>(null)
  const anchorRef = useRef(anchor)
  useEffect(() => {
    // The button that opened it, when it has one: Safari never focuses a tapped button, so
    // what had the keyboard may be nothing.
    returnFocusTo.current =
      anchorRef.current ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null)
    return () => {
      const active = document.activeElement
      const stranded =
        !(active instanceof HTMLElement) || active === document.body || !active.isConnected
      if (!stranded) return
      const back = returnFocusTo.current
      // Only if it is still in the document — a row the menu just deleted is not
      // somewhere to put the caret.
      if (back && back.isConnected) back.focus({ preventScroll: true })
    }
  }, [])

  /**
   * Click-outside and Escape close — the familiar dismissal. `mousedown` rather than
   * `click`, so the menu is gone before whatever sits underneath reacts.
   *
   * There is deliberately NO `contextmenu` listener here, and that is a fix rather than
   * an omission. Adding one closed the menu on the very event that had just opened it:
   * React flushes this effect before the real browser event has finished bubbling to
   * `document`, so the listener existed in time to hear its own opening right-click and
   * shut the menu in the same gesture. It never appeared. (It was invisible in a
   * synthetic `dispatchEvent` test, which completes propagation before effects run —
   * only a real right-click showed it.)
   *
   * Nothing is lost by dropping it: a right-click somewhere else fires `mousedown`
   * first, which closes this menu, and the `contextmenu` that follows opens the next
   * one. One gesture, one menu, no race.
   */
  useEffect(() => {
    if (!closesOutside) return
    const onDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (rootRef.current && !rootRef.current.contains(target) && !anchor?.contains(target)) onClose()
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    // Scrolling or resizing under an open menu would leave it pointing at nothing.
    if (closesOnMove) {
      window.addEventListener('resize', onClose)
      window.addEventListener('scroll', onClose, true)
    }
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onClose)
      window.removeEventListener('scroll', onClose, true)
    }
  }, [rootRef, onClose, closesOutside, anchor, closesOnMove])

  const move = (currentId: string, dir: 1 | -1) => {
    if (keys.length === 0) return
    const i = keys.indexOf(currentId)
    const n = i === -1 ? 0 : (i + dir + keys.length) % keys.length
    const key = keys[n]
    if (key) focusAndReveal(itemRefs.current.get(key))
  }

  const activate = (item: MenuBarAction) => {
    if (item.disabled) return
    // Close FIRST: several of these commands move the focus on purpose (Add comment
    // opens the composer and puts the caret in it), and a menu still on screen would
    // take it straight back.
    onClose()
    item.run()
  }

  const onItemKeyDown = (id: string, act: () => void, e: ReactKeyboardEvent<HTMLButtonElement>) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        move(id, 1)
        break
      case 'ArrowUp':
        e.preventDefault()
        move(id, -1)
        break
      case 'Home':
        e.preventDefault()
        if (keys[0]) focusAndReveal(itemRefs.current.get(keys[0]))
        break
      case 'End':
        e.preventDefault()
        if (keys.at(-1)) focusAndReveal(itemRefs.current.get(keys.at(-1)!))
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        act()
        break
      default:
        break
    }
  }

  const rowRef = (id: string) => (el: HTMLButtonElement | null) => {
    itemRefs.current.set(id, el)
  }

  return { rowRef, onItemKeyDown, activate }
}

/**
 * The menu itself, for either drawing. In the APG Menu pattern focus lives on the menu ITEMS,
 * never on the container; the container owns the roving tabindex rather than being a tab stop
 * itself. A right-click ON the menu is a mis-aim, not a request for the browser's menu about
 * the menu: it is swallowed and this one left standing.
 */
export function MenuList({
  rootRef,
  label,
  className,
  style,
  children,
}: {
  rootRef: RefObject<HTMLDivElement | null>
  label: string
  className: string
  style?: CSSProperties
  children: ReactNode
}) {
  return (
    // eslint-disable-next-line jsx-a11y/interactive-supports-focus
    <div
      ref={rootRef}
      className={className}
      role="menu"
      aria-label={label}
      onContextMenu={(event) => event.preventDefault()}
      style={style}
    >
      {children}
    </div>
  )
}

/**
 * One command's row, for either drawing: `before` it the desk's tick, then its icon, then what
 * the drawing puts in it. `aria-disabled`, not the `disabled` attribute: a natively disabled
 * button takes no pointer events, so the greyed reason never appears and would be present and
 * unreadable (F4, C-041). Same rule as the menu bar, and one stylesheet rule greys both. The
 * rest of its props reach the button, as a tooltip's do.
 */
export function MenuRow({
  item,
  wiring,
  before,
  className,
  children,
  ...rest
}: {
  item: MenuBarAction
  wiring: MenuWiring
  before?: ReactNode
  className?: string | false
  children: ReactNode
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>) {
  const checkable = item.checked !== undefined
  const act = () => wiring.activate(item)
  return (
    <button
      {...rest}
      type="button"
      role={checkable ? 'menuitemcheckbox' : 'menuitem'}
      aria-checked={checkable ? item.checked : undefined}
      className={cn('ed-menuitem ed-menu-item', className)}
      tabIndex={-1}
      aria-disabled={item.disabled || undefined}
      ref={wiring.rowRef(item.id)}
      onClick={act}
      onKeyDown={(event) => wiring.onItemKeyDown(item.id, act, event)}
    >
      {before}
      {item.icon ? (
        // Decorative reinforcement beside the row's own text (Material's menu-row
        // form) — the NAME stays the label, so the glyph is hidden from readers.
        <span className="ed-menu-icon" aria-hidden="true">
          {item.icon}
        </span>
      ) : null}
      {children}
    </button>
  )
}

/** The desk's drawing: at the pointer or beside its button, each row's help or reason its tooltip. */
function DeskMenu({
  label,
  items,
  x,
  y,
  onClose,
  opensAtPointer = false,
  anchor = null,
  destructive = NO_ROWS,
}: ContextMenuProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [placed, setPlaced] = useState<CSSProperties | null>(null)
  const wiring = useMenuWiring(rootRef, {
    keys: items.filter((it) => it.kind === 'action').map((it) => it.id),
    onClose,
    anchor,
    view: '',
    ready: placed !== null,
    closesOutside: true,
    closesOnMove: true,
  })

  /**
   * Place AFTER mount, because placing correctly needs the RENDERED size: a menu opened
   * near the bottom or the trailing edge has to come back inside the viewport, and no
   * arithmetic on the click point alone can know how tall the rows came out.
   *
   * The dependency list is the POINT (and whether it flips) and nothing else, deliberately. `items` is rebuilt
   * from the command registry on every render, so it is a new array identity every
   * time; depending on it here meant this effect re-ran, called `setPlaced` with a
   * fresh object, re-rendered, and ran again — "Maximum update depth exceeded", found
   * in the browser the first time this menu was opened. A menu is anchored to where it
   * was opened, so a new point (or a fresh mount — the caller keys it) is the only
   * thing that can move it. `placeAt` still compares before writing, so even an
   * unexpected re-run cannot start the loop again.
   *
   * A MENU OPENED AT THE POINTER FLIPS (the record's Steps 2). Near the bottom of the
   * window it opens above the pointer, and near the inline-end edge it opens before it,
   * rather than sliding along the edge to wherever it fits. Sliding is what made the
   * old 22-row menu jump: taller than the window, it was pinned to the top of it.
   */
  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const rtl = getComputedStyle(document.documentElement).direction === 'rtl'
    const { width, height } = el.getBoundingClientRect()
    // The pointer's distance from the INLINE-START edge, which is the right-hand edge
    // when the document runs right-to-left.
    const rawInline = rtl ? window.innerWidth - x : x
    setPlaced(
      placeAt(
        placeAlong(rawInline, width, window.innerWidth, opensAtPointer),
        placeAlong(y, height, window.innerHeight, opensAtPointer),
      ),
    )
  }, [x, y, opensAtPointer])

  return (
    <MenuList
      rootRef={rootRef}
      label={label}
      className="ed-menu-drop ed-context-menu"
      // Hidden until placed, so it is never seen at the wrong point for one frame.
      style={floatingMenuStyle(placed)}
    >
      {items.map((item) => {
        if (item.kind === 'separator') {
          return <div key={item.id} className="ed-menu-sep" role="separator" />
        }
        // NO SUBMENUS on the desk (the head comment); a phone opens a group in place.
        if (item.kind === 'submenu') return null
        return (
          <Tooltip key={item.id} label={item.disabled ? item.disabledReason : item.help}>
            <MenuRow
              item={item}
              wiring={wiring}
              className={destructive.includes(item.id) && 'ed-menu-item--destructive'}
              aria-keyshortcuts={item.shortcut}
              // The menu bar's own tick, for the other menus' toggle rows; the text menu
              // has none (`MenuCheck`).
              before={item.checked !== undefined ? <MenuCheck checked={item.checked} /> : null}
            >
              <span className="ed-menu-label">{item.label}</span>
              {item.shortcut ? (
                <span className="w-meta ed-menu-shortcut" aria-hidden="true">
                  {item.shortcut}
                </span>
              ) : null}
            </MenuRow>
          </Tooltip>
        )
      })}
    </MenuList>
  )
}

/** The menu: the desk's drawing, or a phone's (the head comment), by the window's class. */
export function ContextMenu(props: ContextMenuProps) {
  // A tablet's menus are the phone's part too (the tablet design's Part 4.6): under their
  // button, 48px rows, where the desk's drawing opens at a pointer a finger does not have.
  const touch = useArrangement() !== 'desk'
  const [phone, setPhone] = useState(() => phoneMenuParts)
  useEffect(() => {
    if (touch && !phone) void preloadPhoneMenu().then(setPhone)
  }, [touch, phone])
  if (!touch) return <DeskMenu {...props} />
  // On a phone the menu waits for its drawing, a moment on its first opening only.
  return phone ? <phone.PhoneMenu {...props} /> : null
}
