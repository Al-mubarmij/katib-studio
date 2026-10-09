/**
 * A MENU ON A PHONE (ADR 0247 point 2; the phone design's §3.3), the studio's one menu drawn for
 * a finger: a pull-down under its button or beside a lifted row, the row lifted over the dimmed
 * screen; a group's row with the choice in force, opened in place behind a back row; a dimmed
 * row's reason line and a toggle's trailing tick; and the menu sheet a long menu becomes. Its
 * list, its rows, its keys and its focus are the menu's own (`pages/editor/ContextMenu.tsx`:
 * `MenuList`, `MenuRow`, `useMenuWiring`), whose head comment says what changes on a phone.
 * `ContextMenu` fetches this module only on a phone and draws nothing until it is here, so the
 * desk's first download never carries it (`.size-limit.json`, "entry JS").
 *
 * Precedent: `reference/patterns/the-overflow-menu.md` (the pull-down under its button) and
 * `reference/patterns/a-long-press-menu-on-a-row.md` (the row lifted, the rest dimmed).
 */
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@katib/ui'
import {
  MenuList,
  MenuRow,
  placeAlong,
  placeAt,
  useMenuWiring,
  type ContextMenuProps,
} from '@/pages/editor/ContextMenu'
import type { MenuBarAction, MenuBarItem, MenuBarSubmenu } from '@/pages/editor/MenuBar'
import { FLOAT_MARGIN, floatingMenuStyle } from '@/shared/floatingMenu'
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon } from '@/shared/icons'
import { HistoryLayer } from '@/shared/phone/historyStack'
import { backTo, CLOSE_MENU_LABEL } from '@/shared/phone/phoneWords'
import { Sheet } from '@/shared/phone/Sheet'
import { useCompactShell } from '@/shared/useCompactShell'
import type { SheetHeight } from '@/shared/phone/sheetDrag'
import './phoneMenu.css'

/** The gap between a phone's pull-down and what it hangs from, and a lifted row's inset. */
export const PHONE_GAP = 8

/** A phone's pull-down holds up to this many rows; more, and the menu is a sheet (§3.3). */
export const PULL_DOWN_MOST_ROWS = 8

/** How many rows a menu shows: its commands and its groups, not its separators. */
export function rowCountOf(items: readonly MenuBarItem[]): number {
  return items.filter((item) => item.kind !== 'separator').length
}

/** The back row's key, at the head of a group opened in place. */
const BACK_ROW = 'context-menu-back'
const NO_ROWS: readonly string[] = []

/**
 * Where a phone's pull-down goes: under its button with its trailing edge under the button's,
 * or beside a lifted row, under it where it fits and over it where it does not; always
 * `margin` inside the window (the menu's own, `floatingMenu.ts`). Physical pixels from the
 * inline-start edge and the top.
 */
export function placePullDown(
  from: { left: number; right: number; top: number; bottom: number },
  size: { width: number; height: number },
  room: { width: number; height: number },
  rtl: boolean,
  inset: number,
  margin: number,
): { inlineStart: number; blockStart: number } {
  // The menu's trailing edge under the button's (the right in left-to-right).
  const trailing = rtl ? from.left + inset : from.right - inset
  const physicalLeft = rtl ? trailing : trailing - size.width
  const left = Math.max(margin, Math.min(physicalLeft, room.width - size.width - margin))
  const below = from.bottom + (inset > 0 ? PHONE_GAP : 4)
  const above = from.top - PHONE_GAP - size.height
  const fitsBelow = below + size.height <= room.height - margin
  const top = fitsBelow || above < margin ? Math.min(below, room.height - size.height - margin) : above
  return {
    inlineStart: rtl ? room.width - (left + size.width) : left,
    blockStart: Math.max(margin, top),
  }
}

/**
 * The row a row's menu belongs to, lifted over the dim where it stood: a picture of the row
 * (its own elements, copied, out of reach of the keyboard and screen readers), as iOS lifts a
 * row's preview over its context menu.
 */
function LiftedRow({ row, at }: { row: HTMLElement | null; at: DOMRect }) {
  const hostRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const host = hostRef.current
    if (!host || !row) return
    const copy = row.cloneNode(true) as HTMLElement
    for (const element of [copy, ...copy.querySelectorAll('[id]')]) element.removeAttribute('id')
    host.replaceChildren(copy)
    return () => host.replaceChildren()
  }, [row])
  // Measured from the inline-start edge, as the menu's own position is, and set 8px in from
  // each side of the row, as the lifted card is drawn (mock 05).
  const rtl = getComputedStyle(document.documentElement).direction === 'rtl'
  const inlineStart = (rtl ? window.innerWidth - at.right : at.left) + PHONE_GAP
  return (
    <div
      ref={hostRef}
      className="phone-lifted"
      inert
      style={
        {
          '--lift-block-start': `${at.top}px`,
          '--lift-inline-start': `${inlineStart}px`,
          '--lift-inline-size': `${Math.max(0, at.width - 2 * PHONE_GAP)}px`,
          '--lift-block-size': `${at.height}px`,
        } as CSSProperties
      }
    />
  )
}

/** A row's menu's layer: the screen dimmed, and the row lifted where it stood once measured. */
function LiftLayer({ row, at }: { row: HTMLElement | null; at: DOMRect | null }) {
  return createPortal(
    <div className="phone-menu-lift">
      <div className="phone-menu-dim" aria-hidden="true" />
      {at ? <LiftedRow row={row} at={at} /> : null}
    </div>,
    document.body,
  )
}

/**
 * The choice in force in a group whose rows are one choice (File ▸ Language): its label. A group
 * that holds anything else as well (View options: a switch, groups of its own) names no choice.
 */
export function chosenIn(group: MenuBarSubmenu): string | undefined {
  const rows = group.items.filter((item) => item.kind !== 'separator')
  const checkable = rows.filter((item): item is MenuBarAction => item.kind === 'action' && item.checked !== undefined)
  const ticked = checkable.filter((item) => item.checked === true)
  return checkable.length > 1 && checkable.length === rows.length && ticked.length === 1 ? ticked[0]?.label : undefined
}

/** How the menu drives a row it hands over: its ref for the roving focus, and its keys. */
interface RowWiring {
  rowRef: (element: HTMLButtonElement | null) => void
  onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => void
}

/** The row at the head of a group opened in a pull-down: "Back to [menu]", the chevron first. */
function BackRow({ label, onBack, rowRef, onKeyDown }: RowWiring & { label: string; onBack: () => void }) {
  return (
    <button
      type="button"
      role="menuitem"
      className="ed-menuitem ed-menu-item ed-menu-back"
      tabIndex={-1}
      aria-label={backTo(label)}
      ref={rowRef}
      onClick={onBack}
      onKeyDown={onKeyDown}
    >
      <span className="ed-menu-icon" aria-hidden="true">
        <ChevronLeftIcon size={20} />
      </span>
      <span className="ed-menu-label">{label}</span>
    </button>
  )
}

/** A group's row: its name, the choice in force trailing where it holds one, the chevron. A
 *  dimmed group's reason is its second line, as a dimmed row's is. */
function GroupRow({
  group,
  onOpen,
  rowRef,
  onKeyDown,
  reasonId,
}: RowWiring & { group: MenuBarSubmenu; onOpen: () => void; reasonId: string }) {
  const chosen = chosenIn(group)
  const reason = group.disabled ? group.disabledReason : undefined
  return (
    <button
      type="button"
      role="menuitem"
      className={cn('ed-menuitem ed-menu-item', reason && 'phone-menu__item--reasoned')}
      tabIndex={-1}
      aria-haspopup="menu"
      aria-disabled={group.disabled || undefined}
      aria-label={chosen ? `${group.label}, ${chosen}` : reason ? group.label : undefined}
      aria-describedby={reason ? reasonId : undefined}
      ref={rowRef}
      onClick={onOpen}
      onKeyDown={onKeyDown}
    >
      {group.icon ? (
        <span className="ed-menu-icon" aria-hidden="true">
          {group.icon}
        </span>
      ) : null}
      {reason ? <ReasonedLabel label={group.label} reason={reason} id={reasonId} /> : <span className="ed-menu-label">{group.label}</span>}
      {chosen ? (
        <span className="phone-menu__value" aria-hidden="true">
          {chosen}
        </span>
      ) : null}
      <span className="ed-menu-arrow" aria-hidden="true">
        <ChevronRightIcon size={18} />
      </span>
    </button>
  )
}

/** A dimmed row's label with its reason as the second line, which also describes the row. */
function ReasonedLabel({ label, reason, id }: { label: string; reason: string; id: string }) {
  return (
    <span className="ed-menu-label ed-menu-label--reasoned">
      <span>{label}</span>
      <span id={id} className="ed-menu-reason">
        {reason}
      </span>
    </span>
  )
}

/** A toggle row's tick, at its trailing end; an unticked row keeps the tick's room. */
function TickTrail({ checked }: { checked: boolean | undefined }) {
  return (
    <span className={checked ? 'phone-menu__check' : 'phone-menu__check is-off'} aria-hidden="true">
      <CheckIcon size={20} />
    </span>
  )
}

/** A menu sheet is as tall as its rows, up to the large height (§3.3). */
const MENU_SHEET_HEIGHTS: readonly SheetHeight[] = ['content']

/**
 * A menu too long for a pull-down, as a sheet from the bottom titled with its object, its
 * close glyph "Close menu"; a group opens as a page inside it, Back and the group's name in
 * its bar.
 */
function MenuSheetFrame({
  title,
  back,
  anchor,
  onClose,
  children,
}: {
  title: string
  back?: { label: string; onBack: () => void }
  anchor: HTMLElement | null
  onClose: () => void
  children: ReactNode
}) {
  return (
    <Sheet
      open
      onClose={onClose}
      title={title}
      modal
      heights={MENU_SHEET_HEIGHTS}
      close={{ label: CLOSE_MENU_LABEL }}
      back={back ? { accessibleName: backTo(back.label), onBack: back.onBack } : undefined}
      opener={anchor}
      className="phone-menu-sheet"
    >
      {children}
    </Sheet>
  )
}

/**
 * A pull-down floats over the page from the body, so no transformed row or scrolling screen
 * can carry or clip it, and holds one history entry while open; a row's menu lifts its row
 * over a dimmed screen.
 */
function PullDownLayer({
  menu,
  lift,
  liftedAt,
  onClose,
}: {
  menu: ReactNode
  lift: HTMLElement | null
  liftedAt: DOMRect | null
  onClose: () => void
}) {
  return (
    <>
      {lift ? <LiftLayer row={lift} at={liftedAt} /> : null}
      {createPortal(menu, document.body)}
      <HistoryLayer onBack={onClose} />
    </>
  )
}

/**
 * The menu on a phone (the head comment of `ContextMenu.tsx`, "ON A PHONE"): a pull-down under
 * its button, beside a held row or at the finger; a sheet when it is the create button's, has
 * more than eight rows or outgrows the room below its button; its groups opened in place.
 */
export function PhoneMenu({
  label,
  items,
  x,
  y,
  onClose,
  opensAtPointer = false,
  anchor = null,
  sheet = false,
  destructive = NO_ROWS,
  lift = null,
}: ContextMenuProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [placed, setPlaced] = useState<CSSProperties | null>(null)
  // The groups opened in place, the innermost last (View options ▸ Text size).
  const [groups, setGroups] = useState<readonly MenuBarSubmenu[]>([])
  const group = groups.at(-1) ?? null
  // What Back returns to: the group one out, or the menu itself.
  const backLabel = groups.at(-2)?.label ?? label
  // A drop past eight rows, or one the room below its button cannot hold, is a sheet on a
  // phone. On a tablet a menu is a popover whatever its length, and scrolls inside itself
  // (HIG, Popovers: for the wide windows; the tablet design's Part 4.6).
  const phone = useCompactShell()
  const [tooLong, setTooLong] = useState(() => phone && rowCountOf(items) > PULL_DOWN_MOST_ROWS)
  const asSheet = sheet || tooLong
  // A row's menu: the row lifted over a dimmed screen, where it stood.
  const lifted = !asSheet && lift !== null
  const [liftedAt, setLiftedAt] = useState<DOMRect | null>(null)
  const reasonBase = useId()
  const shown = group ? group.items : items
  const wiring = useMenuWiring(rootRef, {
    // A group row is a row too, and so is the back row of a group opened in a pull-down; in a
    // sheet, Back is the sheet's bar's.
    keys: (group && !asSheet ? [BACK_ROW] : []).concat(
      shown.filter((item) => item.kind !== 'separator').map((item) => item.id),
    ),
    onClose,
    anchor,
    // Each group opened in place gives its first row the keyboard.
    view: groups.map((opened) => opened.id).join('/'),
    // A sheet is never hidden for a frame, so it needs no measure first.
    ready: asSheet || placed !== null,
    // A sheet closes by its own means (its scrim, its close, a swipe, Escape, the system
    // back); a pull-down stays when the window scrolls or resizes under it, since the
    // browser's bars and the keyboard move the window on their own.
    closesOutside: !asSheet,
    closesOnMove: false,
  })

  // Placed after mount, from its rendered size, as the desk's menu is (`ContextMenu.tsx`).
  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el || asSheet) return
    const rtl = getComputedStyle(document.documentElement).direction === 'rtl'
    const { width, height } = el.getBoundingClientRect()
    const room = { width: window.innerWidth, height: window.innerHeight }
    if (phone && !opensAtPointer && !lift && anchor && height > room.height - anchor.getBoundingClientRect().bottom - FLOAT_MARGIN) {
      setTooLong(true)
      return
    }
    const hangsFrom = lift ?? anchor
    if (hangsFrom) {
      const from = hangsFrom.getBoundingClientRect()
      const at = placePullDown(from, { width, height }, room, rtl, lift ? PHONE_GAP : 0, FLOAT_MARGIN)
      if (lift) setLiftedAt(from)
      setPlaced(placeAt(at.inlineStart, at.blockStart))
      return
    }
    // At the finger, as the desk's is at the pointer.
    setPlaced(
      placeAt(
        placeAlong(rtl ? room.width - x : x, width, room.width, opensAtPointer),
        placeAlong(y, height, room.height, opensAtPointer),
      ),
    )
  }, [x, y, opensAtPointer, asSheet, anchor, lift, phone])

  const closeGroup = () => setGroups((opened) => opened.slice(0, -1))

  const menu = (
    <MenuList
      rootRef={rootRef}
      label={group ? group.label : label}
      className={cn(
        asSheet ? 'ed-context-menu--sheet' : 'ed-menu-drop ed-context-menu',
        'ed-context-menu--touch phone-menu',
        !asSheet && 'phone-menu--pull-down',
        !asSheet && !phone && 'phone-menu--popover',
      )}
      // Hidden until placed, so it is never seen at the wrong point for one frame.
      style={asSheet ? undefined : floatingMenuStyle(placed)}
    >
      {group && !asSheet ? (
        <BackRow
          label={backLabel}
          onBack={closeGroup}
          rowRef={wiring.rowRef(BACK_ROW)}
          onKeyDown={(e) => wiring.onItemKeyDown(BACK_ROW, closeGroup, e)}
        />
      ) : null}
      {shown.map((item) => {
        if (item.kind === 'separator') {
          return <div key={item.id} className="ed-menu-sep" role="separator" />
        }
        if (item.kind === 'submenu') {
          const open = () => {
            if (!item.disabled) setGroups((opened) => [...opened, item])
          }
          return (
            <GroupRow
              key={item.id}
              group={item}
              reasonId={`${reasonBase}-${item.id}`}
              onOpen={open}
              rowRef={wiring.rowRef(item.id)}
              onKeyDown={(e) => wiring.onItemKeyDown(item.id, open, e)}
            />
          )
        }
        // A dimmed row's reason is its second line and its description.
        const reason = item.disabled ? item.disabledReason : undefined
        const reasonId = `${reasonBase}-${item.id}`
        return (
          <MenuRow
            key={item.id}
            item={item}
            wiring={wiring}
            className={cn(
              (item.destructive === true || destructive.includes(item.id)) && 'ed-menu-item--destructive',
              reason && 'phone-menu__item--reasoned',
            )}
            aria-label={reason ? item.label : undefined}
            aria-describedby={reason ? reasonId : undefined}
          >
            {reason ? (
              <ReasonedLabel label={item.label} reason={reason} id={reasonId} />
            ) : (
              <span className="ed-menu-label">{item.label}</span>
            )}
            {item.checked !== undefined ? <TickTrail checked={item.checked} /> : null}
          </MenuRow>
        )
      })}
    </MenuList>
  )

  if (asSheet) {
    // A group opens as a page inside the sheet: Back and the group's name in its bar.
    return (
      <MenuSheetFrame
        title={group ? group.label : label}
        back={group ? { label: backLabel, onBack: closeGroup } : undefined}
        anchor={anchor}
        onClose={onClose}
      >
        {menu}
      </MenuSheetFrame>
    )
  }
  return <PullDownLayer menu={menu} lift={lifted ? lift : null} liftedAt={liftedAt} onClose={onClose} />
}
