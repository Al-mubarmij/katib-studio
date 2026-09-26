import {
  Fragment,
  lazy,
  Suspense,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@katib/ui'
import { floatingMenuStyle } from '@/shared/floatingMenu'
import { ChevronLeftIcon, ChevronRightIcon } from '@/shared/icons'
import { Tooltip } from '@/shared/Tooltip'
import { useCompactShell } from '@/shared/useCompactShell'
import { MenuCheck, type MenuBarAction, type MenuBarItem, type MenuBarSubmenu } from './MenuBar'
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
 * ON A PHONE (ADR 0247 point 2), the same menu, drawn for a finger: one menu across sizes, as
 * Apple's UIMenu and Material's menu are each one component. What changes, chosen by the
 * window's class (`useCompactShell`) and the pointer, and nothing else:
 *
 *  · Its rows are 48px under a coarse pointer (`menubar.css`; ADR 0247 point 9), and a phone
 *    prints no desk shortcut in them (`the-overflow-menu.md` row 2).
 *  · A dimmed row says why as its second line, the row's subtitle, where the desk shows a
 *    tooltip. Apple, `UIMenuElement.subtitle` (iOS 15): "The subtitle to display alongside
 *    the menu element's title."; Material's menus give an item no supporting text, so Apple's
 *    form is the one copied. The reason is the row's description; its name stays its label.
 *  · A group row ("View") opens its rows in place of the menu, one level deep, with a back row
 *    at their head, named "Back to [title]" (the overflow record's row 3).
 *  · Where it opens: below its button (`anchor`, a screen's More or a row's ⋮), and as a sheet
 *    from the bottom when it is too long for the room below (the overflow record's step 1);
 *    beside the finger on a held row (`opensAtPointer`, `a-long-press-menu-on-a-row.md`
 *    step 1); as a sheet from the bottom for the create button (`sheet`,
 *    `a-create-button-and-its-menu.md` step 1). The sheet is `shared/phone/Sheet.tsx`,
 *    fetched where a phone first draws one, closed by "Close menu", a swipe down or the
 *    system back. A drop holds one browser history entry, so the system back closes it too.
 *  · A destructive row (`destructive`), last, is drawn in red (the overflow record's row 6).
 *
 * The desk renders and behaves exactly as it did.
 *
 * Precedent, on a phone: `reference/patterns/the-overflow-menu.md`, with
 * `reference/patterns/a-long-press-menu-on-a-row.md` and
 * `reference/patterns/a-create-button-and-its-menu.md` for where it opens.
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

/** One resolved menu: what it acts on, and the registry rows that act on it. */
export interface BuiltContextMenu {
  label: string
  items: MenuBarItem[]
}

/**
 * What the shell hands the editor page so a right-click can become a menu. The page
 * knows where the pointer is; only the shell can turn a kind into rows, because only
 * the shell holds the command context.
 */
/** A screen under 840 (ADR 0247): the phone's project and document screens, or the
 *  tablet's one screen of sidebar and page. */
export type EditorScreen = 'project' | 'document' | 'sidebar-and-page'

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
  buildMore?: (screen: EditorScreen) => MenuBarItem[]
  buildBarActs?: () => ScreenBarActs | null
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
}

/** The phone's sheet and a drop's history entry, fetched where a phone first draws them. */
const MenuSheet = lazy(() => import('@/shared/phone/Sheet').then((module) => ({ default: module.Sheet })))
const HistoryLayer = lazy(() =>
  import('@/shared/phone/historyStack').then((module) => ({ default: module.HistoryLayer })),
)

const NO_ROWS: readonly string[] = []
/** The back row's key, at the head of a group opened in place on a phone. */
const BACK_ROW = 'context-menu-back'

/** Keep the whole menu on screen: never closer to an edge of the window than this. */
const VIEWPORT_MARGIN = 8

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

export function ContextMenu({
  label,
  items,
  x,
  y,
  onClose,
  opensAtPointer = false,
  anchor = null,
  sheet = false,
  destructive = NO_ROWS,
}: ContextMenuProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef(new Map<string, HTMLButtonElement | null>())
  const [placed, setPlaced] = useState<CSSProperties | null>(null)
  // On a phone (the head comment): the group opened in place, and whether a drop outgrew
  // the room below its button and became a sheet.
  const touch = useCompactShell()
  const [group, setGroup] = useState<MenuBarSubmenu | null>(null)
  const [tooLong, setTooLong] = useState(false)
  const asSheet = touch && (sheet || tooLong)
  const reasonBase = useId()
  const shown = group ? group.items : items

  // DISABLED ROWS INCLUDED (F4, C-041). They used to be filtered out, so the keyboard
  // could not reach a greyed row and therefore could never read why it is greyed —
  // WAI-ARIA's Menu pattern says a disabled item stays focusable and simply cannot be
  // activated, which `activate` already enforces. On a phone a group row and the back row
  // are rows too.
  const keys = (group ? [BACK_ROW] : []).concat(
    shown.filter((it) => it.kind === 'action' || (touch && it.kind === 'submenu')).map((it) => it.id),
  )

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
   * thing that can move it. `setPlaced` still compares before writing, so even an
   * unexpected re-run cannot start the loop again.
   *
   * A MENU OPENED AT THE POINTER FLIPS (the record's Steps 2). Near the bottom of the
   * window it opens above the pointer, and near the inline-end edge it opens before it,
   * rather than sliding along the edge to wherever it fits. Sliding is what made the
   * old 22-row menu jump: taller than the window, it was pinned to the top of it.
   */
  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el || asSheet) return
    const rtl = getComputedStyle(document.documentElement).direction === 'rtl'
    const { width, height } = el.getBoundingClientRect()
    // On a phone, a menu below its button that the room below cannot hold is a sheet.
    if (touch && !opensAtPointer && height > window.innerHeight - y - VIEWPORT_MARGIN) {
      setTooLong(true)
      return
    }

    // The pointer's distance from the INLINE-START edge, which is the right-hand edge
    // when the document runs right-to-left.
    const rawInline = rtl ? window.innerWidth - x : x
    const inlineStart = `${placeAlong(rawInline, width, window.innerWidth, opensAtPointer)}px`
    const blockStart = `${placeAlong(y, height, window.innerHeight, opensAtPointer)}px`

    setPlaced((previous) => {
      const current = previous as Record<string, string> | null
      if (
        current?.['--ctx-inline-start'] === inlineStart &&
        current['--ctx-block-start'] === blockStart
      ) {
        return previous
      }
      return {
        '--ctx-inline-start': inlineStart,
        '--ctx-block-start': blockStart,
      } as CSSProperties
    })
  }, [x, y, opensAtPointer, asSheet, touch])

  /**
   * The keyboard lands on the first runnable row, the way opening a menu from the bar
   * does — a menu you can open but not drive would fail the accessibility bar the menu
   * bar already meets. Once per opening: re-focusing on every render would drag the
   * caret back here while the writer was arrowing down the list.
   *
   * GATED ON `placed`, and that gate is the whole point. On the first commit the root
   * renders `visibility: hidden` (see the style below) so it is never seen at the wrong
   * point for a frame. `focus()` is a NO-OP on a `visibility: hidden` subtree in every
   * major browser — so focusing here on the first pass silently did nothing while still
   * latching the "done" flag, and because every row is `tabIndex={-1}` and the
   * container takes no tab stop, the menu could be opened and then not driven at all:
   * Arrow, Home, End and Enter were dead, and only the window-level Escape worked.
   * Waiting for `placed` means the element is visible by the time focus is asked for.
   */
  // Once per opening, and on a phone once more for each group opened in place; a sheet is
  // never hidden for a frame, so it needs no measure first.
  const focusedFor = useRef<string | null>(null)
  useLayoutEffect(() => {
    const view = group?.id ?? ''
    if (focusedFor.current === view || (placed === null && !asSheet)) return
    const first = keys[0]
    if (!first) return
    focusAndReveal(itemRefs.current.get(first))
    // Latch only if focus actually moved — never claim success on a no-op.
    if (document.activeElement === itemRefs.current.get(first)) focusedFor.current = view
  }, [keys, placed, group, asSheet])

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
  //
  // A sheet closes by its own means (its scrim, its close, a swipe, Escape, the system
  // back), and a phone's menu does not close when the window scrolls or resizes under it:
  // the browser's bars and the keyboard move the window on their own, and a sheet's rows
  // scroll inside it.
  useEffect(() => {
    if (asSheet) return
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
    if (touch) {
      return () => {
        document.removeEventListener('mousedown', onDown)
        window.removeEventListener('keydown', onKey)
      }
    }
    // Scrolling or resizing under an open menu would leave it pointing at nothing.
    window.addEventListener('resize', onClose)
    window.addEventListener('scroll', onClose, true)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onClose)
      window.removeEventListener('scroll', onClose, true)
    }
  }, [onClose, asSheet, anchor, touch])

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

  const menu = (
    // In the APG Menu pattern focus lives on the menu ITEMS, never on the container;
    // the container owns the roving tabindex rather than being a tab stop itself.
    // eslint-disable-next-line jsx-a11y/interactive-supports-focus
    <div
      ref={rootRef}
      className={cn(
        asSheet ? 'ed-context-menu--sheet' : 'ed-menu-drop ed-context-menu',
        touch && 'ed-context-menu--touch',
      )}
      role="menu"
      aria-label={group ? group.label : label}
      // A right-click ON the menu is a mis-aim, not a request for the browser's menu
      // about the menu. Swallow it and leave this one standing.
      onContextMenu={(event) => event.preventDefault()}
      // Hidden until placed, so it is never seen at the wrong point for one frame.
      style={asSheet ? undefined : floatingMenuStyle(placed)}
    >
      {group ? (
        <button
          type="button"
          role="menuitem"
          className="ed-menuitem ed-menu-item ed-menu-back"
          tabIndex={-1}
          aria-label={`Back to ${label}`}
          ref={rowRef(BACK_ROW)}
          onClick={() => setGroup(null)}
          onKeyDown={(e) => onItemKeyDown(BACK_ROW, () => setGroup(null), e)}
        >
          <span className="ed-menu-icon" aria-hidden="true">
            <ChevronLeftIcon size={16} />
          </span>
          <span className="ed-menu-label">{label}</span>
        </button>
      ) : null}
      {shown.map((item) => {
        if (item.kind === 'separator') {
          return <div key={item.id} className="ed-menu-sep" role="separator" />
        }
        if (item.kind === 'submenu') {
          // The desk draws no submenu here; a phone opens the group in place.
          if (!touch) return null
          const open = () => {
            if (!item.disabled) setGroup(item)
          }
          return (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              className="ed-menuitem ed-menu-item"
              tabIndex={-1}
              aria-haspopup="menu"
              aria-disabled={item.disabled || undefined}
              ref={rowRef(item.id)}
              onClick={open}
              onKeyDown={(e) => onItemKeyDown(item.id, open, e)}
            >
              <span className="ed-menu-label">{item.label}</span>
              <span className="ed-menu-arrow" aria-hidden="true">
                <ChevronRightIcon size={16} />
              </span>
            </button>
          )
        }
        const checkable = item.checked !== undefined
        // On a phone the reason is the row's second line and its description.
        const reason = touch && item.disabled ? item.disabledReason : undefined
        const reasonId = `${reasonBase}-${item.id}`
        const row = (
          <button
            type="button"
            role={checkable ? 'menuitemcheckbox' : 'menuitem'}
            aria-checked={checkable ? item.checked : undefined}
            aria-keyshortcuts={touch ? undefined : item.shortcut}
            className={cn('ed-menuitem ed-menu-item', destructive.includes(item.id) && 'ed-menu-item--destructive')}
            tabIndex={-1}
            // `aria-disabled`, not the `disabled` attribute: a natively disabled
            // button takes no pointer events, so the greyed reason never appears and
            // would be present and unreadable (F4, C-041). Same rule as the menu bar,
            // and one stylesheet rule greys both.
            aria-disabled={item.disabled || undefined}
            aria-label={reason ? item.label : undefined}
            aria-describedby={reason ? reasonId : undefined}
            ref={rowRef(item.id)}
            onClick={() => activate(item)}
            onKeyDown={(e) => onItemKeyDown(item.id, () => activate(item), e)}
          >
            {/* The menu bar's own tick, for the other menus' toggle rows; the text
                menu has none (`MenuCheck`). */}
            {checkable ? <MenuCheck checked={item.checked} /> : null}
            {item.icon ? (
              // Decorative reinforcement beside the row's own text (Material's menu-row
              // form) — the NAME stays the label, so the glyph is hidden from readers.
              <span className="ed-menu-icon" aria-hidden="true">
                {item.icon}
              </span>
            ) : null}
            {reason ? (
              <span className="ed-menu-label ed-menu-label--reasoned">
                <span>{item.label}</span>
                <span id={reasonId} className="ed-menu-reason">
                  {reason}
                </span>
              </span>
            ) : (
              <span className="ed-menu-label">{item.label}</span>
            )}
            {item.shortcut && !touch ? (
              <span className="w-meta ed-menu-shortcut" aria-hidden="true">
                {item.shortcut}
              </span>
            ) : null}
          </button>
        )
        return touch ? (
          <Fragment key={item.id}>{row}</Fragment>
        ) : (
          <Tooltip key={item.id} label={item.disabled ? item.disabledReason : item.help}>
            {row}
          </Tooltip>
        )
      })}
    </div>
  )

  if (!touch) return menu
  if (asSheet) {
    return (
      <Suspense fallback={null}>
        <MenuSheet open onClose={onClose} title={label} modal close={{ label: 'Close menu', form: 'glyph' }} opener={anchor}>
          {menu}
        </MenuSheet>
      </Suspense>
    )
  }
  // On a phone the drop floats over the page from the body, so no transformed row or
  // scrolling screen can carry or clip it, and holds one history entry while open.
  return (
    <>
      {createPortal(menu, document.body)}
      <Suspense fallback={null}>
        <HistoryLayer onBack={onClose} />
      </Suspense>
    </>
  )
}
