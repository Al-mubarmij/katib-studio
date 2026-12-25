/**
 * THE BAR ABOVE THE KEYBOARD, AND ITS FORMAT AND INSERT SHEETS (ADR 0247; the phone design's
 * §6.4 and §6.6).
 *
 * `KeyboardToolbar` is the bar itself — `FormattingToolbar.tsx`'s head comment, "ON A PHONE"
 * section, owns its design story. `FormattingToolbar` lazy-imports it (`React.lazy`, the same
 * seam it used for the two sheets below) so the desk's chunk never carries a phone's keyboard
 * bar (ADR 0129, ADR 0247 point 8: the desk never downloads the phone's parts) — a module
 * lives in one chunk, and `FormattingToolbar.tsx` is the desk's own, statically imported by
 * `ProseCanvas.tsx`. `KeyboardBar` and `KeyboardFormatSheet` stay DEFINED in
 * `FormattingToolbar.tsx`, imported here as types only: `startupChunks.test.ts`'s import walk
 * reads the source text, not the built graph, so it cannot tell a type-only import from a real
 * one — a value flowing the OTHER way, from this phone module back into the desk file, would
 * wrongly mark this whole module reachable from the desk's own start.
 *
 * "Aa" and "+" open `FormatSheet`/`InsertSheet` in the keyboard's own place: the keyboard goes
 * down, the sheet fills from the bar to the screen's foot, the bar stays where it stood and the
 * page does not move. Both are now this module's own components, called directly — the same
 * chunk as the bar that opens them, so there is no second fetch to await.
 *
 * Neither sheet is `shared/phone/Sheet.tsx`: that component rises over part of the page (a
 * panel) or fills it modally (a window), and both keep a grabber or a close glyph. This is the
 * studio's own mechanism for a THIRD place a sheet can stand — the keyboard's — with neither
 * (principle 7; `FormattingToolbar.tsx`'s head comment).
 *
 * Format is one list, no tabs, the desk toolbar's own order and words (§6.6): the four plain
 * marks (`FormatMarkControls`, `only`), Emphasis mark, Highlight and Text colour as rows that
 * push the six swatches and "No colour" (`shared/phone/controls.tsx`'s `OptionList`), the
 * direction pair, Clear text formatting, and Arabic ▸ — the registry's own `edit.arabic.*`
 * rows (`app/phoneMenus.ts`), drawn with the same `MenuList`/`MenuRow`/`useMenuWiring` the
 * desk's context menu and a phone's overflow menu already share (ADR 0046).
 *
 * Insert is the desk's Insert and Edit menus' groups and words (`app/phoneMenus.ts`'s
 * `buildPhoneInsertMenu`), the same three primitives, one list. A group's row (a type's own:
 * `typeParts.ts`) pushes its rows, as Format's Arabic does.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { cn } from '@katib/ui'
import { swatchesFor, type ParagraphDirection, type TextMarkKind } from '@katib/core'
import { type ControlAvailability } from '@/shared/commandFacts'
import { sayDimmedReason } from '@/shared/dimmedReason'
import { FormatMarkControls } from '@/pages/editor/canvas/FormatMarkControls'
import type { KeyboardBar, KeyboardFormatSheet } from '@/pages/editor/canvas/FormattingToolbar'
import { type SwatchMemory } from '@/pages/editor/canvas/swatches'
import { NO_COLOUR } from '@/pages/editor/canvas/swatches'
import {
  MenuList,
  MenuRow,
  useMenuWiring,
  type BuiltContextMenu,
  type CaretPlace,
  type MenuWiring,
} from '@/pages/editor/ContextMenu'
import type { MenuBarItem, MenuBarSubmenu } from '@/pages/editor/MenuBar'
import { CheckIcon, ChevronLeftIcon } from '@/shared/icons'
import { CommentIcon, PlusIcon } from '@/shared/icons'
import { KeyboardIcon, RedoIcon, UndoIcon } from '@/shared/phone/icons'
import { ChoiceRow, OptionList, SwitchRow } from '@/shared/phone/controls'
import { usePageHasFocus } from '@/shared/phone/pageHasFocus'
import { KEYBOARD_AT_LEAST } from '@/shared/phone/visualViewportFrame'
import { backTo } from '@/shared/phone/phoneWords'
import { Tooltip } from '@/shared/Tooltip'
import { toastFoot } from '@/shared/phone/toastFoot'
import { GroupRow, ReasonedLabel } from './menuOnAPhone'
import './keyboardSheets.css'

/** The four marks the Format sheet draws itself; Highlight and Text colour are rows (below). */
const SHEET_MARKS: readonly TextMarkKind[] = ['bold', 'italic', 'underline', 'strikethrough']

const DIRECTION_ROWS: readonly { dir: ParagraphDirection; label: string }[] = [
  { dir: 'rtl', label: 'Right-to-left text direction' },
  { dir: 'ltr', label: 'Left-to-right text direction' },
]

export interface KeyboardToolbarProps {
  activeMarks: readonly { kind: TextMarkKind; value?: string }[]
  onToggleMark: (kind: TextMarkKind, value?: string) => void
  onAddComment?: () => void
  /** The seven marks: any real selection will do, section break or not. */
  marks: ControlAvailability
  /** Comment: a selection inside ONE section — the registry's own condition. */
  anchored: ControlAvailability
  selectionToken?: string
  lastSwatch?: SwatchMemory
  onSwatchPicked?: (kind: TextMarkKind, id: string) => void
  emphasisAllowed?: boolean
  emphasisOffered?: boolean
  direction?: {
    value: ParagraphDirection | null
    availability: ControlAvailability
    onSet: (dir: ParagraphDirection | null) => void
  }
  keyboard: KeyboardBar
  formatSheet?: KeyboardFormatSheet
  onSheetOpenChange?: (open: boolean) => void
  registerEndKeyboardSheet?: (end: (() => void) | null) => void
  /** The roving tab stop `FormattingToolbar.tsx` already computes — passed through, not
   *  duplicated, so Tab and the arrow keys behave exactly as the desk bar's own (APG Toolbar). */
  rootRef: React.RefObject<HTMLDivElement | null>
  onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => void
  makeCurrent: (target: EventTarget) => void
}

/** A press that keeps the writer's selection and the keyboard: every button on this bar. */
const keepSelection = (event: { preventDefault: () => void }) => event.preventDefault()

/** An iPhone's keyboard, with its row of suggestions. */
const KEYBOARD_HEIGHT = 336

/** The marks that stay on the bar itself, beside "Aa"; the Format sheet draws the rest. */
const KEYBOARD_BAR_MARKS: readonly TextMarkKind[] = ['bold', 'italic']

/**
 * THE BAR ABOVE THE KEYBOARD (`FormattingToolbar.tsx`'s head comment, "ON A PHONE" section).
 * `FormattingToolbar` renders this lazily, in its own `<Suspense>`, whenever its `keyboard`
 * prop is set — which `ProseCanvas.tsx` only ever does on a phone.
 */
export function KeyboardToolbar({
  activeMarks,
  onToggleMark,
  onAddComment,
  marks,
  anchored,
  selectionToken,
  lastSwatch,
  onSwatchPicked,
  emphasisAllowed,
  emphasisOffered,
  direction,
  keyboard,
  formatSheet,
  onSheetOpenChange,
  registerEndKeyboardSheet,
  rootRef,
  onKeyDown,
  makeCurrent,
}: KeyboardToolbarProps) {
  // Whether the writing has the focus (the keyboard is up): the bar's own `shown`
  // (`shared/phone/pageHasFocus.ts`, shared with the top bar's Reading/Writing state).
  const pageHasFocus = usePageHasFocus()
  // Which of the bar's two sheets stands in the keyboard's place.
  const [sheet, setSheet] = useState<'format' | 'insert' | null>(null)
  // The bar's own position the moment a sheet opens, so it stays put while the sheet fills
  // the room the keyboard leaves behind (`FormattingToolbar.tsx`'s head comment).
  const [frozenTop, setFrozenTop] = useState<number | null>(null)
  const layerRef = useRef<HTMLDivElement | null>(null)
  const foot = useCallback((layer: HTMLDivElement | null) => {
    layerRef.current = layer
    return toastFoot(layer)
  }, [])

  // A sheet stands in the keyboard's place: the page gives up the keyboard as it opens, and
  // the bar's own position is remembered so it does not jump once the real keyboard goes down
  // (head comment).
  const openSheet = (which: 'format' | 'insert') => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    const bar = layerRef.current?.getBoundingClientRect()
    const screen = window.innerHeight
    // With a hardware keyboard no room is given back: the sheet takes a keyboard's height itself.
    const room = bar && screen - bar.bottom < KEYBOARD_AT_LEAST ? Math.min(KEYBOARD_HEIGHT, screen / 2) : 0
    setFrozenTop(bar ? bar.top - room : null)
    setSheet(which)
    onSheetOpenChange?.(true)
  }
  // Show keyboard, or a sheet's own row ran: the sheet goes, the real keyboard and the caret
  // come back.
  const closeSheet = () => {
    setSheet(null)
    setFrozenTop(null)
    onSheetOpenChange?.(false)
    formatSheet?.onReturn()
  }
  // The top bar's Done while a sheet is open (`registerEndKeyboardSheet` below): the sheet
  // goes, but unlike `closeSheet` the keyboard does NOT come back — Done means typing ends,
  // the same as it does for the writing itself.
  const dismissSheet = () => {
    setSheet(null)
    setFrozenTop(null)
    onSheetOpenChange?.(false)
  }
  // Deliberately no dependency array, the same as `FormattingToolbar.tsx`'s own tab-stop
  // effect: the parent's register callback is stable in practice (`useCallback` at its own
  // end), and re-running this on every render costs nothing a phone's dozen nodes would notice.
  useEffect(() => {
    if (!registerEndKeyboardSheet) return
    registerEndKeyboardSheet(dismissSheet)
    return () => registerEndKeyboardSheet(null)
  })

  const acts = keyboard.acts?.() ?? null
  const commentPicked = keyboard.commentPicked === true
  const commentLabel = commentPicked ? 'View comment' : 'Add comment'
  const commentAvailable = commentPicked ? true : anchored.enabled

  return (
    <div
      ref={foot}
      className={cn('pc-keyboard-bar-layer', sheet && 'pc-keyboard-bar-layer--frozen')}
      style={frozenTop !== null ? ({ '--pc-frozen-top': `${frozenTop}px` } as CSSProperties) : undefined}
    >
      <div
        className="pc-toolbar pc-keyboard-bar"
        role="toolbar"
        aria-label="Formatting"
        hidden={(!pageHasFocus && !sheet && keyboard.shownWithoutKeyboard !== true) || keyboard.away === true}
        ref={rootRef}
        onKeyDown={onKeyDown}
        onFocus={(event) => makeCurrent(event.target)}
        onMouseDown={(event) => makeCurrent(event.target)}
      >
        {formatSheet && (
          <Tooltip label="Format">
            <button
              type="button"
              className="pc-toolbar-btn pc-toolbar-btn--face"
              aria-label="Format"
              aria-haspopup="dialog"
              aria-expanded={sheet === 'format'}
              onMouseDown={keepSelection}
              onClick={() => openSheet('format')}
            >
              Aa
            </button>
          </Tooltip>
        )}
        <FormatMarkControls
          activeMarks={activeMarks}
          onToggleMark={onToggleMark}
          availability={marks}
          selectionToken={selectionToken}
          lastSwatch={lastSwatch}
          onSwatchPicked={onSwatchPicked}
          emphasisAllowed={emphasisAllowed}
          emphasisOffered={emphasisOffered}
          only={KEYBOARD_BAR_MARKS}
          onDimmedPress={sayDimmedReason}
        />
        {onAddComment && (
          <Tooltip label={commentAvailable ? commentLabel : anchored.whyDisabled}>
            <button
              type="button"
              className="pc-toolbar-btn"
              aria-label={commentLabel}
              aria-disabled={!commentAvailable || undefined}
              onMouseDown={keepSelection}
              onClick={() => {
                if (!commentAvailable) sayDimmedReason(anchored.whyDisabled)
                else if (commentPicked) keyboard.onViewComment?.()
                else onAddComment()
              }}
            >
              <CommentIcon />
            </button>
          </Tooltip>
        )}
        {keyboard.insertMenu && (
          <Tooltip label="Insert">
            <button
              type="button"
              className="pc-toolbar-btn"
              aria-label="Insert"
              aria-haspopup="dialog"
              aria-expanded={sheet === 'insert'}
              onMouseDown={keepSelection}
              onClick={() => openSheet('insert')}
            >
              <PlusIcon />
            </button>
          </Tooltip>
        )}
        {acts &&
          (
            [
              [acts.undo, UndoIcon],
              [acts.redo, RedoIcon],
            ] as const
          ).map(([row, Glyph]) => (
            <Tooltip key={row.id} label={row.disabled ? (row.disabledReason ?? row.label) : row.label}>
              <button
                type="button"
                className="pc-toolbar-btn"
                aria-label={row.label}
                aria-disabled={row.disabled || undefined}
                onMouseDown={keepSelection}
                onClick={() => {
                  if (row.disabled) sayDimmedReason(row.disabledReason)
                  else row.run()
                }}
              >
                <Glyph />
              </button>
            </Tooltip>
          ))}
      </div>
      {sheet === 'format' && formatSheet && (
        <FormatSheet
          activeMarks={activeMarks}
          onToggleMark={formatSheet.onToggleMarkQuietly}
          availability={marks}
          selectionToken={selectionToken}
          lastSwatch={lastSwatch ?? {}}
          onSwatchPicked={onSwatchPicked}
          emphasisAllowed={emphasisAllowed ?? true}
          emphasisOffered={emphasisOffered ?? true}
          direction={
            direction && {
              value: direction.value,
              availability: direction.availability,
              onSet: formatSheet.onSetDirectionQuietly,
            }
          }
          onClearFormatting={formatSheet.onClearFormattingQuietly}
          arabicMenu={formatSheet.arabicMenu}
          onReturn={closeSheet}
        />
      )}
      {sheet === 'insert' && keyboard.insertMenu && <InsertSheet menu={keyboard.insertMenu} onClose={closeSheet} />}
    </div>
  )
}

/** The sheet's own 48px bar: a leading Back on a pushed page, the name, "Show keyboard" last. */
function KeyboardPlaceBar({
  title,
  back,
  onShowKeyboard,
}: {
  title: string
  back?: { to: string; onBack: () => void }
  onShowKeyboard: () => void
}) {
  return (
    <div className="pc-keyboard-place__bar">
      {back ? (
        <button
          type="button"
          className="pc-keyboard-place__back"
          aria-label={backTo(back.to)}
          onClick={back.onBack}
        >
          <ChevronLeftIcon size={20} />
        </button>
      ) : null}
      <h2 className="pc-keyboard-place__title">{title}</h2>
      <button
        type="button"
        className="pc-keyboard-place__show"
        aria-label="Show keyboard"
        onClick={onShowKeyboard}
      >
        <KeyboardIcon size={20} />
      </button>
    </div>
  )
}

/** The sheet itself: no grabber, no close glyph — its bar's Back and "Show keyboard" are it. */
function KeyboardPlace({
  title,
  back,
  onShowKeyboard,
  children,
}: {
  title: string
  back?: { to: string; onBack: () => void }
  onShowKeyboard: () => void
  children: ReactNode
}) {
  return (
    <div className="pc-keyboard-place" role="dialog" aria-label={title}>
      <KeyboardPlaceBar title={title} back={back} onShowKeyboard={onShowKeyboard} />
      <div className="pc-keyboard-place__body">{children}</div>
    </div>
  )
}

/**
 * A command row, dimmed with its reason as a second line unless the label already gives it
 * (`app/phoneMenus.ts`'s own rule), with `pages/phone/menuOnAPhone.tsx`'s own group row and
 * reasoned label. The list is local: that file's own is wired to its group-and-sheet machinery,
 * which this embedded one does not have.
 */
function KeyboardMenuRows({
  items,
  wiring,
  onOpen,
  destructive = [],
}: {
  items: readonly MenuBarItem[]
  wiring: MenuWiring
  onOpen?: (group: MenuBarSubmenu) => void
  destructive?: readonly string[]
}) {
  return (
    <>
      {items.map((item) => {
        if (item.kind === 'separator') return <div key={item.id} className="ed-menu-sep" role="separator" />
        if (item.kind === 'submenu') {
          const open = () => {
            if (!item.disabled) onOpen?.(item)
          }
          return (
            <GroupRow
              key={item.id}
              group={item}
              reasonId={`${item.id}-reason`}
              onOpen={open}
              rowRef={wiring.rowRef(item.id)}
              onKeyDown={(event) => wiring.onItemKeyDown(item.id, open, event)}
            />
          )
        }
        const reason = item.disabled ? item.disabledReason : undefined
        const reasonId = `${item.id}-reason`
        return (
          <MenuRow
            key={item.id}
            item={item}
            wiring={wiring}
            className={cn(
              destructive.includes(item.id) && 'ed-menu-item--destructive',
              reason && 'phone-menu__item--reasoned',
            )}
            aria-label={reason ? item.label : undefined}
            aria-describedby={reason ? reasonId : undefined}
          >
            {reason ? <ReasonedLabel label={item.label} reason={reason} id={reasonId} /> : <span className="ed-menu-label">{item.label}</span>}
            {item.checked !== undefined && <RowTick checked={item.checked} />}
          </MenuRow>
        )
      })}
    </>
  )
}

/** A list of rows embedded in a sheet's body, sized for its own content, not floating. */
function EmbeddedMenu({
  label,
  items,
  onClose,
  view,
  onOpen,
  destructive,
}: {
  label: string
  items: readonly MenuBarItem[]
  onClose: () => void
  view: string
  onOpen?: (group: MenuBarSubmenu) => void
  destructive?: readonly string[]
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const wiring = useMenuWiring(rootRef, {
    keys: items.filter((item) => item.kind !== 'separator').map((item) => item.id),
    onClose,
    anchor: null,
    view,
    ready: true,
    // This list never floats and never overlays the page, so nothing outside it can
    // mis-click it closed, and nothing beneath it can scroll or resize under it.
    closesOutside: false,
    closesOnMove: false,
  })
  return (
    // `phone-menu` alongside this list's own `pc-keyboard-menu` (mock 15, §6.6): the phone's
    // own row shape — 48px, a hairline parting them, text starting 16px from the edge
    // (`pages/phone/phoneMenu.css`'s `.phone-menu .ed-menu-item`) — the same rule the
    // section's menu already draws by (it opens through `PhoneMenu`, `menuOnAPhone.tsx`,
    // which wears this class itself); without it, `MenuRow` falls back to the desk's own
    // `menubar.css` sizing. `phoneMenu.css` is loaded well before a writer can reach this
    // sheet: `documentScreen.tsx` imports `MoreButton`, whose own module preloads it
    // (`ContextMenu.tsx`'s `preloadPhoneMenu`) the moment a phone document mounts.
    <MenuList rootRef={rootRef} label={label} className={cn('pc-keyboard-menu', 'phone-menu')}>
      <KeyboardMenuRows items={items} wiring={wiring} onOpen={onOpen} destructive={destructive} />
    </MenuList>
  )
}

/** A row's tick, at its trailing end; an unticked row keeps the tick's room. */
function RowTick({ checked }: { checked: boolean }) {
  return (
    <span className={cn('phone-item__check', !checked && 'is-off')} aria-hidden="true">
      <CheckIcon size={20} />
    </span>
  )
}

/** A direction row: the label, a trailing check when it is the paragraph's own. */
function DirectionRow({
  label,
  checked,
  disabled,
  onPress,
}: {
  label: string
  checked: boolean
  disabled: boolean
  onPress: () => void
}) {
  return (
    <li className="phone-item">
      <button
        type="button"
        className="phone-item__main"
        aria-pressed={checked}
        aria-disabled={disabled || undefined}
        onClick={() => {
          if (!disabled) onPress()
        }}
      >
        <span className="phone-item__text">
          <span className="phone-item__line1">{label}</span>
        </span>
        <RowTick checked={checked} />
      </button>
    </li>
  )
}

export interface FormatSheetProps {
  activeMarks: readonly { kind: TextMarkKind; value?: string }[]
  /** Already the QUIET route (`useProseCanvas`'s `toggleMark(kind, value, { quiet: true })`):
   *  the keyboard stays down while this sheet stands in its place. */
  onToggleMark: (kind: TextMarkKind, value?: string) => void
  availability: ControlAvailability
  selectionToken?: string
  lastSwatch: SwatchMemory
  onSwatchPicked?: (kind: TextMarkKind, id: string) => void
  emphasisAllowed: boolean
  emphasisOffered: boolean
  direction?: {
    value: ParagraphDirection | null
    availability: ControlAvailability
    /** Already the quiet route, `setParagraphDirection`'s. */
    onSet: (dir: ParagraphDirection | null) => void
  }
  onClearFormatting: () => void
  /** Format ▸ Arabic's rows, resolved live (`app/phoneMenus.ts`'s `buildPhoneFormatArabic`). */
  arabicMenu: () => BuiltContextMenu
  /** "Show keyboard", or an Arabic row ran: the whole sheet goes, the keyboard comes back. */
  onReturn: () => void
}

type FormatPage = 'root' | 'highlight' | 'color' | 'arabic'

/** The label a colour row's answer trails with: the chosen swatch's name, or "No colour". */
function swatchAnswer(kind: TextMarkKind, activeMarks: FormatSheetProps['activeMarks']): string {
  const value = activeMarks.find((mark) => mark.kind === kind)?.value
  const swatch = value ? swatchesFor(kind).find((candidate) => candidate.id === value) : undefined
  return swatch?.label ?? 'No colour'
}

/** Format ▸ Highlight or ▸ Text colour: the six swatches and "No colour", a checked list. */
function ColourPage({
  kind,
  activeMarks,
  onToggleMark,
  onSwatchPicked,
  onBack,
  onReturn,
}: {
  kind: 'highlight' | 'color'
  activeMarks: FormatSheetProps['activeMarks']
  onToggleMark: FormatSheetProps['onToggleMark']
  onSwatchPicked: FormatSheetProps['onSwatchPicked']
  onBack: () => void
  onReturn: () => void
}) {
  const title = kind === 'highlight' ? 'Highlight' : 'Text colour'
  const value = activeMarks.find((mark) => mark.kind === kind)?.value ?? NO_COLOUR
  return (
    <KeyboardPlace title={title} back={{ to: 'Format', onBack }} onShowKeyboard={onReturn}>
      <OptionList
        legend={title}
        options={[...swatchesFor(kind).map((swatch) => ({ id: swatch.id, label: swatch.label })), { id: NO_COLOUR, label: 'No colour' }]}
        value={value}
        onChoose={(id) => {
          onToggleMark(kind, id)
          if (id !== NO_COLOUR) onSwatchPicked?.(kind, id)
          onBack()
        }}
      />
    </KeyboardPlace>
  )
}

/** Format ("Aa"): the marks, Emphasis, the colour rows, direction, Clear, and Arabic ▸. */
export function FormatSheet(props: FormatSheetProps) {
  const [page, setPage] = useState<FormatPage>('root')
  const toRoot = () => setPage('root')

  if (page === 'highlight' || page === 'color') {
    return (
      <ColourPage
        kind={page}
        activeMarks={props.activeMarks}
        onToggleMark={props.onToggleMark}
        onSwatchPicked={props.onSwatchPicked}
        onBack={toRoot}
        onReturn={props.onReturn}
      />
    )
  }
  if (page === 'arabic') {
    const built = props.arabicMenu()
    return (
      <KeyboardPlace title="Arabic" back={{ to: 'Format', onBack: toRoot }} onShowKeyboard={props.onReturn}>
        <EmbeddedMenu label={built.label} items={built.items} onClose={props.onReturn} view="arabic" />
      </KeyboardPlace>
    )
  }
  const emphasised = props.activeMarks.some((mark) => mark.kind === 'emphasis')
  return (
    <KeyboardPlace title="Format" onShowKeyboard={props.onReturn}>
      {/* The four plain marks, the phone's own segmented-control LOOK (mock 14): one sunken
          pill (a groove below the sheet's own panel), full width, its four 44px toggles
          equally spread — never the desk's small
          letters at the leading edge. `FormatMarkControls` is reused for its logic only (the
          keys, the pressed state, the greyed reason, ADR 0046): none of these four kinds
          carries a swatch, so it draws no divider of its own inside this row. This is NOT the
          phone's `SegmentedControl` (`pages/phone/SegmentedControl.tsx`): that part is a
          single-choice tab strip (Part 0's own "two views of one object"), where these four
          toggle independently, Bold and Italic together included. */}
      <div className="pc-keyboard-marks">
        <FormatMarkControls
          activeMarks={props.activeMarks}
          onToggleMark={props.onToggleMark}
          availability={props.availability}
          selectionToken={props.selectionToken}
          lastSwatch={props.lastSwatch}
          onSwatchPicked={props.onSwatchPicked}
          emphasisAllowed={props.emphasisAllowed}
          emphasisOffered={props.emphasisOffered}
          only={SHEET_MARKS}
        />
      </div>
      {/* One list, no tabs (§6.6): Emphasis mark, Highlight, Text colour, the direction pair,
          Clear text formatting and Arabic ▸ all in ONE `phone-items`, so a hairline parts
          every row the way mock 14 draws them — four separate lists, the WIP draft's shape,
          left no hairline between a list's own last row and the next list's first. */}
      <ul className="phone-items">
        {props.emphasisOffered ? (
          <SwitchRow
            label="Emphasis mark"
            checked={emphasised}
            onChange={() => props.onToggleMark('emphasis')}
            disabled={!props.availability.enabled || !props.emphasisAllowed}
          />
        ) : null}
        <ChoiceRow label="Highlight" answer={swatchAnswer('highlight', props.activeMarks)} onPress={() => setPage('highlight')} />
        <ChoiceRow label="Text colour" answer={swatchAnswer('color', props.activeMarks)} onPress={() => setPage('color')} />
        {props.direction
          ? DIRECTION_ROWS.map(({ dir, label }) => (
              <DirectionRow
                key={dir}
                label={label}
                checked={props.direction!.value === dir}
                disabled={!props.direction!.availability.enabled}
                onPress={() => props.direction!.onSet(props.direction!.value === dir ? null : dir)}
              />
            ))
          : null}
        <li className="phone-item">
          <button type="button" className="phone-item__main phone-item__main--act" onClick={props.onClearFormatting}>
            Clear text formatting
          </button>
        </li>
        <ChoiceRow label="Arabic" answer="" onPress={() => setPage('arabic')} />
      </ul>
    </KeyboardPlace>
  )
}

export interface InsertSheetProps {
  /** The Insert sheet's rows, resolved live (`app/phoneMenus.ts`'s `buildPhoneInsertMenu`). */
  menu: () => BuiltContextMenu
  /** A row ran, or "Show keyboard": the sheet goes, the keyboard and the caret come back. */
  onClose: () => void
}

/** The keyboard goes down, so a sheet that opens next stands at its own height. */
const lowerKeyboard = () => {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
}

/**
 * THE SHEET'S FIRST ROWS, WHERE THE CARET IS (the phone design's §6.6): with the caret in a
 * comment's words, "View comment"; in words linked to a material, "Open "[its name]"", which
 * shows them in the sheet beside the writing. A mark's own place, as a tap on it gives in
 * Reading View; drawn only while the caret is in such a mark, then a separator.
 */
function caretRows({ caret, comment, links, material, name, viewComment, openLinked }: CaretPlace): MenuBarItem[] {
  if (!caret) return []
  const rows: MenuBarItem[] = []
  if (comment) rows.push({ kind: 'action', id: 'insert.caret.comment', label: 'View comment', run: () => viewComment(comment) })
  for (const link of links ?? []) {
    const words = link.manuscript
    if (words.sectionId !== caret.sectionId || words.state !== 'attached' || caret.position <= words.start || caret.position >= words.end) continue
    const source = material(link.material.materialId)
    if (!source || link.material.state !== 'attached') continue
    rows.push({
      kind: 'action',
      id: `insert.caret.source.${link.id}`,
      label: `Open "${name(source)}"`,
      run: () => {
        lowerKeyboard()
        openLinked(link)
      },
    })
  }
  if (rows.length > 0) rows.push({ kind: 'separator', id: 'insert.caret.end' })
  return rows
}

/** Insert ("+"): the desk's Insert and Edit acts, one list, the registry's own rows. */
export function InsertSheet({ menu, onClose }: InsertSheetProps) {
  const [group, setGroup] = useState<MenuBarSubmenu | null>(null)
  if (group) {
    return (
      <KeyboardPlace title={group.label} back={{ to: 'Insert', onBack: () => setGroup(null) }} onShowKeyboard={onClose}>
        <EmbeddedMenu label={group.label} items={group.items} onClose={onClose} view={group.id} />
      </KeyboardPlace>
    )
  }
  const built = menu()
  const items = built.atCaret ? [...caretRows(built.atCaret), ...built.items] : built.items
  return (
    <KeyboardPlace title="Insert" onShowKeyboard={onClose}>
      <EmbeddedMenu label={built.label} items={items} onClose={onClose} onOpen={setGroup} view="insert" />
    </KeyboardPlace>
  )
}
