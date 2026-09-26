/**
 * THE SHEET (ADR 0247 point 3): a panel that rises from the bottom edge over part of the
 * screen, stops at a set height, and is dragged taller, shorter or away by its grabber.
 *
 * Two forms, as the record has them. MODAL, for a menu of choices and a window: a scrim
 * behind it (a tap on it closes), the page behind it inert while it is open (what the shell
 * does behind a window, ADR 0126, and a native modal dialog does: a keydown trap alone
 * cannot hold in WebKit, whose Tab walks text fields only), the keyboard trapped inside
 * (`useFocusTrap`, the same trap `StudioWindow` wears), Escape closes, and the first control
 * inside takes
 * the keyboard. NONMODAL, for the Inspector and the Shelf: no scrim and no trap, the page
 * above stays live with its selection showing (ADR 0003), and Escape closes it only from
 * inside it.
 *
 * Every sheet: a grabber (`sheetDrag.tsx`), its close control carrying the desk's word for
 * the same act ("Hide properties", "Hide shelf", "Close"; "Close menu" on a menu; the main
 * session's ruling, 2026-09-26), its heading when it has one, and one browser history entry
 * while open, so the system back closes it (`historyStack.ts`). When it closes, the keyboard
 * goes back to what opened it, a frame later (the shell's own rAF-focus convention).
 *
 * Portalled onto `document.body`, so no scrolling or transformed ancestor can clip it.
 *
 * Precedent: `reference/patterns/a-sheet-and-its-heights.md` (Apple HIG Sheets; Material 3
 * Bottom sheets).
 */
import { useEffect, useLayoutEffect, useRef, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@katib/ui'
import { CloseIcon } from '@/shared/icons'
import { focusableWithin } from '@/shared/focusableWithin'
import { useFocusTrap } from '@/shared/useFocusTrap'
import { useHistoryLayer } from './historyStack'
import { useSheetDrag, type SheetHeight } from './sheetDrag'
import './phone.css'

export type { SheetHeight } from './sheetDrag'

export interface SheetProps {
  open: boolean
  onClose: () => void
  /** The sheet's name: its accessible name, and its heading when `heading` is set. */
  title: string
  /** Show the title as the sheet's heading. A menu's sheet is named without one. */
  heading?: boolean
  /** A menu or a window: a scrim, a focus trap and Escape. A panel: none of them. */
  modal: boolean
  /** The heights it may take, lowest first; it opens at the first. */
  heights?: readonly SheetHeight[]
  /** Its close control: the desk's word for the act, drawn as the close glyph or as the word. */
  close: { label: string; form: 'glyph' | 'word' }
  /**
   * What opened it, for the keyboard to go back to: the button pressed. Safari never focuses
   * a tapped button, so what had the keyboard as the sheet opened may be nothing; without
   * this, the sheet goes back to whatever that was.
   */
  opener?: HTMLElement | null
  className?: string
  children: ReactNode
}

const CONTENT_ONLY: readonly SheetHeight[] = ['content']

export function Sheet(props: SheetProps) {
  if (!props.open) return null
  return <OpenSheet {...props} />
}

function OpenSheet({
  onClose,
  title,
  heading = false,
  modal,
  heights = CONTENT_ONLY,
  close,
  opener: openedBy,
  className,
  children,
}: SheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })
  const drag = useSheetDrag(sheetRef, heights, onClose)
  const trapTab = useFocusTrap(sheetRef)
  useHistoryLayer(true, onClose)

  // The keyboard lands inside a modal sheet, on its first control past the grabber and the
  // close (StudioWindow's rule: landing on the close means Enter dismisses what just
  // opened), and goes back to what opened it when it closes.
  const openedByRef = useRef(openedBy)
  useEffect(() => {
    const opener = openedByRef.current ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null)
    const sheet = sheetRef.current
    if (modal && sheet) {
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
  }, [modal])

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
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onCloseRef.current()
      return
    }
    if (modal) trapTab(event)
  }

  return createPortal(
    <div ref={layerRef} className={cn('phone-sheet-layer', !modal && 'phone-sheet-layer--nonmodal')}>
      {modal ? (
        // The scrim: dead space behind a modal sheet that closes it (Material's scrim),
        // reached by touch; the keyboard closes the sheet with Escape or its close control.
        <button
          type="button"
          className="phone-sheet__scrim"
          aria-label={close.label}
          tabIndex={-1}
          onClick={onClose}
        />
      ) : null}
      {/* The sheet's own keys: Escape, and the Tab wrap a modal dialog must have. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        ref={sheetRef}
        className={cn('phone-sheet', `phone-sheet--${drag.height}`, className)}
        role="dialog"
        aria-modal={modal || undefined}
        aria-label={title}
        style={drag.dragStyle}
        onKeyDown={onKeyDown}
      >
        <div className="phone-sheet__head">
          <button type="button" className="phone-sheet__grabber" {...drag.grabber} />
          {heading ? <h2 className="phone-sheet__title">{title}</h2> : <span className="phone-sheet__spacer" />}
          {close.form === 'glyph' ? (
            <button type="button" className="phone-sheet__close" aria-label={close.label} onClick={onClose}>
              <CloseIcon size={18} />
            </button>
          ) : (
            <button type="button" className="phone-sheet__close phone-sheet__close--word" onClick={onClose}>
              {close.label}
            </button>
          )}
        </div>
        <div className="phone-sheet__body">{children}</div>
      </div>
    </div>,
    document.body,
  )
}
