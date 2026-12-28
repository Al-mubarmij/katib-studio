/**
 * THE SHEET (ADR 0247 point 3; the phone design's §3.2): one component, two kinds.
 *
 * A PANEL rises from the bottom over part of the screen: the Outline, Comments, Properties,
 * Review writing, Word count, a material beside the writing, a menu too long to hang under its
 * button. It opens at its first height (medium, half of the visual viewport, for a panel; as
 * tall as its rows for a menu) and its grabber drags it to large (the visual viewport less
 * 12px, so the screen behind shows at the top), down, or away; a tap on the grabber cycles the
 * heights. It is drawn on `--w-surface-overlay` with its rows plain on that colour. A panel is
 * nonmodal: the page above stays live with its selection showing (ADR 0003; HIG, "Notes on
 * iPhone and iPad uses a nonmodal sheet"). A menu sheet is modal without a dim: a tap outside
 * closes it and the keyboard stays inside it.
 *
 * A WINDOW is a full-height, modal sheet: New project, Preferences, Studio help, Sign in, the
 * account, Share, the command palette, Import older writing, About. It has no grabber, one
 * height (large), the screen's own colour with grouped cards, and the screen behind dimmed by
 * the scrim.
 *
 * THE BAR, 48px, 8px from the sheet's top: the title leading-aligned (17 semibold); trailing,
 * the sheet's one act as text (if any), then the close glyph, an × in a 30px circle inside a
 * 48×48 target, named with the desk's word for the same act ("Close", "Hide properties",
 * "Hide shelf", "Close menu"). A form not yet sent has "Cancel" at the leading end, its title
 * after it and its act last, dimmed until it can run; a page pushed inside has Back at the
 * leading end and the page's title in the title's place, the close glyph staying trailing. A
 * sheet whose bar holds a control (the Properties sheet's segmented control) hands it in as
 * `barContent`, in the title's place.
 *
 * CLOSING: the close glyph or Cancel; a swipe down on its grabber or its bar; the system back,
 * through the one history entry it holds while open (`historyStack.ts`); Escape. A window
 * holding typed words not yet sent does not close on a swipe (`holdOnSwipe`, HIG Modality); its
 * Cancel still does. When it closes the keyboard goes back to what opened it, a frame later.
 *
 * THE KEYBOARD: while open, the sheet follows the visual viewport (`visualViewportFrame.ts`),
 * so a sheet stands on the keyboard with its focused field and its act above it; the bottom
 * safe area pads its foot while the keyboard is down.
 *
 * A sheet that stands on the keyboard for one field (a new comment, §6.11, mock 22) has no
 * grabber: it has one height, and Cancel closes it. A docked toolbar at the sheet's own foot
 * (a thread's Previous and Next, §6.11) is handed in as `foot`, under the body's scroll.
 *
 * Portalled onto `document.body`, so no scrolling or transformed ancestor can clip it.
 *
 * Precedent: `reference/patterns/a-sheet-and-its-heights.md` (Apple HIG Sheets; Material 3
 * Bottom sheets) and `reference/patterns/a-window-on-a-phone.md`, as the phone design's §3.2
 * lays them out (`reference/phone-design-2026-09-26/phone-design.md`).
 */
import { useEffect, useLayoutEffect, useRef, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Bidi, cn } from '@katib/ui'
import { sayDimmedReason } from '@/shared/dimmedReason'
import { ChevronLeftIcon, CloseIcon } from '@/shared/icons'
import { lastFocusedElement } from '@/shared/focusHistory'
import { Tooltip } from '@/shared/Tooltip'
import { focusableWithin, useFocusTrap } from '@/shared/useFocusTrap'
import { useHistoryLayer } from './historyStack'
import { useSheetDrag, type SheetHeight } from './sheetDrag'
import { CANCEL_LABEL, CLOSE_LABEL } from './phoneWords'
import { useVisualViewportFrame } from './visualViewportFrame'
import { useWrites } from '../projectLimit'
import './phone.css'

export type { SheetHeight } from './sheetDrag'

/** The sheet's one act, trailing: "Create", "Send", "Done", "Resolve". */
export interface SheetAct {
  label: string
  onAct: () => void
  /** It changes the project: a role that may not sees it dimmed (`shared/projectLimit.ts`). */
  writes?: boolean
  /** Dimmed until it can run. */
  disabled?: boolean
  /** Why it is dimmed, when its label does not say: said on a tap (`shared/dimmedReason.ts`). */
  reason?: string | null
}

export interface SheetProps {
  open: boolean
  onClose: () => void
  /** The sheet's name: its accessible name, and its bar's title unless `heading` is false. */
  title: string
  /** Show the title in the bar. A new comment's sheet has none (§6.11). */
  heading?: boolean
  /** A panel (grabber, heights) or a window (full height, no grabber, the screen's colour). */
  kind?: 'panel' | 'window'
  /** Modal: a trap, Escape, the page behind inert. A window always is; a menu sheet is. */
  modal?: boolean
  /** The heights a panel may take, lowest first; it opens at the first. A window is large. */
  heights?: readonly SheetHeight[]
  /** The height it opens at, where that is not the first: the Outline opens large and keeps
   *  medium when dragged down (§6.10). */
  openAt?: SheetHeight
  /** The close glyph and its name, the desk's word; `null` for a sheet with Cancel and no glyph. */
  close?: { label: string } | null
  /** "Cancel" at the leading end: a form not yet sent. */
  cancel?: () => void
  /** The sheet's one act, trailing, before the close glyph. */
  act?: SheetAct
  /** A page pushed inside: Back at the leading end, named "Back to [title]". */
  back?: { accessibleName: string; onBack: () => void }
  /** A control in the title's place (a segmented control). */
  barContent?: ReactNode
  /** Trailing controls before the act and the close glyph (a filter, "Edit", More). */
  barEnd?: ReactNode
  /** Typed words not yet sent: a swipe down does not close it. */
  holdOnSwipe?: boolean
  /** A panel's grabber; off for a sheet of one height standing on the keyboard (§6.11). */
  grabber?: boolean
  /** What stands at the sheet's foot under its body's scroll: a docked toolbar (§3.8). */
  foot?: ReactNode
  /**
   * What opened it, for the keyboard to go back to: the button pressed. Safari never focuses
   * a tapped button, so what had the keyboard as the sheet opened may be nothing.
   */
  opener?: HTMLElement | null
  /**
   * Focus the first control past the grabber and the close as the sheet opens (StudioWindow's
   * rule, above). `false` leaves focus where it is instead: Share's field would else pull the
   * keyboard up over "People with access" the instant the sheet appears (mock 80, ADR 0247
   * P1E review) — the writer taps the field to type, as on the desk's own dialog. Default true.
   */
  focusOnOpen?: boolean
  className?: string
  children: ReactNode
}

const PANEL_FIRST: readonly SheetHeight[] = ['content']
const WINDOW_HEIGHTS: readonly SheetHeight[] = ['large']

/**
 * A press on the bar's words keeps the keyboard where it is until the word acts: the field that
 * has it does not blur first, so a sheet standing on the keyboard does not drop to the screen's
 * foot under the finger before the press lands (a new comment's "Comment", mock 22; "Cancel").
 */
const keepTheKeyboard = (event: ReactMouseEvent) => event.preventDefault()

export function Sheet(props: SheetProps) {
  if (!props.open) return null
  return <OpenSheet {...props} />
}

function OpenSheet({
  onClose,
  title,
  heading = true,
  kind = 'panel',
  modal: modalProp,
  heights: heightsProp,
  openAt,
  close = { label: CLOSE_LABEL },
  cancel,
  act,
  back,
  barContent,
  barEnd,
  holdOnSwipe = false,
  grabber = true,
  foot,
  opener: openedBy,
  focusOnOpen = true,
  className,
  children,
}: SheetProps) {
  const { limit, marks } = useWrites()
  const isWindow = kind === 'window'
  const modal = isWindow || modalProp === true
  const heights = isWindow ? WINDOW_HEIGHTS : (heightsProp ?? PANEL_FIRST)
  const sheetRef = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })
  const drag = useSheetDrag(sheetRef, heights, onClose, holdOnSwipe, openAt)
  const trapTab = useFocusTrap(sheetRef)
  useHistoryLayer(true, onClose)
  useVisualViewportFrame(true)

  // The keyboard lands inside a modal sheet, on its first control past the grabber and the
  // close (StudioWindow's rule: landing on the close means Enter dismisses what just
  // opened), and goes back to what opened it when it closes.
  // The page behind may be inert before the sheet is here, and the keyboard already gone from what
  // was pressed, so where it was is asked of the shell, as every window does (ADR 0189). A field
  // left before that is not gone back to: it would bring up the keyboard nobody asked for.
  const openedByRef = useRef(openedBy)
  useEffect(() => {
    const active = document.activeElement
    const last = lastFocusedElement(sheetRef.current)
    const before = active instanceof HTMLElement && active !== document.body ? active : last?.matches('input, textarea, [contenteditable]') ? null : last
    const opener = openedByRef.current ?? before
    const sheet = sheetRef.current
    if (modal && sheet && focusOnOpen) {
      const body = sheet.querySelector<HTMLElement>('.phone-sheet__body')
      const first = (body ? focusableWithin(body)[0] : undefined) ?? focusableWithin(sheet)[0]
      first?.focus()
    }
    return () => {
      requestAnimationFrame(() => {
        if (sheet?.isConnected) return
        if (opener?.isConnected && (document.activeElement === document.body || document.activeElement === null)) {
          opener.focus({ preventScroll: true })
        }
      })
    }
  }, [modal, focusOnOpen])

  // A modal sheet: everything else on the page is inert until it closes (the head comment).
  // Only what this sheet made inert is given back, so a sheet over a sheet restores the one
  // below it as it was. A layout effect, so the page is given back as the sheet goes, before
  // anything's own cleanup puts the keyboard back on it (a menu's return, `ContextMenu.tsx`).
  useLayoutEffect(() => {
    const layer = layerRef.current
    if (!modal || !layer) return
    const behind = [...document.body.children].filter(
      (element): element is HTMLElement => element instanceof HTMLElement && element !== layer && !element.inert,
    )
    for (const element of behind) element.inert = true
    // Escape still closes it when the keyboard has walked out to the browser's own chrome
    // and come back to the page's body, as a native modal dialog's does; only the topmost
    // sheet, the one no other sheet has made inert, answers.
    const onEscape = (event: KeyboardEvent) => {
      const active = document.activeElement
      if (event.key !== 'Escape' || layer.inert || (active !== null && active !== document.body)) return
      event.preventDefault()
      onCloseRef.current()
    }
    document.addEventListener('keydown', onEscape)
    return () => {
      document.removeEventListener('keydown', onEscape)
      for (const element of behind) element.inert = false
    }
  }, [modal])

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    // A key pressed in what this sheet opened over the body (a pull-down from its More, its
    // own portal) reaches here through React's tree, not the page's: that menu answers it,
    // and Escape closes the menu alone.
    if (event.target instanceof Node && !event.currentTarget.contains(event.target)) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onCloseRef.current()
      return
    }
    if (modal) trapTab(event)
  }

  const leading = back ? (
    <Tooltip label={back.accessibleName}>
      <button type="button" className="phone-sheet__back" aria-label={back.accessibleName} onClick={back.onBack}>
        <ChevronLeftIcon size={24} />
      </button>
    </Tooltip>
  ) : cancel ? (
    <button type="button" className="phone-sheet__word" onMouseDown={keepTheKeyboard} onClick={cancel}>
      {CANCEL_LABEL}
    </button>
  ) : null

  return createPortal(
    <div
      ref={layerRef}
      className={cn('phone-sheet-layer', !modal && 'phone-sheet-layer--nonmodal', isWindow && 'phone-sheet-layer--window')}
    >
      {modal ? (
        // The scrim: dead space behind a modal sheet that closes it (Material's scrim),
        // reached by touch; the keyboard closes the sheet with Escape or its close control.
        // A window dims the screen behind; a menu sheet leaves it as it is (mock 05b).
        <button
          type="button"
          className={cn('phone-sheet__scrim', isWindow && 'phone-sheet__scrim--dim')}
          aria-label={close?.label ?? CANCEL_LABEL}
          tabIndex={-1}
          onClick={cancel ?? onClose}
        />
      ) : null}
      {/* The sheet's own keys: Escape, and the Tab wrap a modal dialog must have. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        ref={sheetRef}
        className={cn('phone-sheet', `phone-sheet--${isWindow ? 'window' : 'panel'}`, `phone-sheet--${drag.height}`, className)}
        role="dialog"
        aria-modal={modal || undefined}
        aria-label={title}
        style={drag.dragStyle}
        onKeyDown={onKeyDown}
      >
        {isWindow || !grabber ? null : <button type="button" className="phone-sheet__grabber" {...drag.grabber} />}
        {/* A swipe down on the bar moves the sheet as the grabber does (HIG Sheets, "Support
            swiping to dismiss"); a press on a control in the bar stays that control's. */}
        <div className="phone-sheet__head" {...drag.region}>
          {leading}
          {barContent ??
            (heading ? (
              <h2 className="phone-sheet__title">
                <Bidi>{title}</Bidi>
              </h2>
            ) : (
              <span className="phone-sheet__spacer" />
            ))}
          {barEnd}
          {act ? (
            <Tooltip label={act.disabled ? (act.reason ?? undefined) : undefined}>
              <button
                type="button"
                className="phone-sheet__word phone-sheet__act"
                aria-disabled={act.disabled || undefined}
                {...(act.writes ? marks : {})}
                onMouseDown={keepTheKeyboard}
                onClick={() => {
                  if (act.writes && limit !== null) return
                  if (act.disabled) sayDimmedReason(act.reason)
                  else act.onAct()
                }}
              >
                {act.label}
              </button>
            </Tooltip>
          ) : null}
          {close ? (
            <Tooltip label={close.label}>
              <button type="button" className="phone-sheet__close" aria-label={close.label} onClick={onClose}>
                <span className="phone-sheet__close-disc" aria-hidden="true">
                  <CloseIcon size={14} />
                </span>
              </button>
            </Tooltip>
          ) : null}
        </div>
        <div className="phone-sheet__body">{children}</div>
        {foot}
      </div>
    </div>,
    document.body,
  )
}
