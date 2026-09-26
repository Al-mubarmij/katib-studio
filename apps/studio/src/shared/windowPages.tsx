/**
 * A WINDOW ON A PHONE (ADR 0247 point 3; `reference/patterns/a-window-on-a-phone.md`): under
 * 600px every window is a full-height sheet (`StudioWindow`), and this module holds what the
 * sheet adds. Its grabber above the title and its one entry in the browser's history
 * (`WindowSheet`, which `StudioWindow` fetches when a window opens on a phone); and, for a window
 * with a rail, the rail as the sheet's first list (`WindowListRow`) and a row pushing its page
 * with Back to the list (`WindowPageBar`, `useWindowPages`), as the phone's own Settings does
 * (the record's rows 3 and 4).
 *
 * Preferences and Help take the window shell from here with these parts, so the parts load
 * with those two windows or with a window opened on a phone, and the studio's first screen
 * never carries them (the entry's budget, `.size-limit.json`).
 *
 * Precedent: `reference/patterns/a-window-on-a-phone.md`, with
 * `reference/patterns/a-sheet-and-its-heights.md` for the grabber.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { BackControl } from './BackControl'
import { ChevronLeftIcon, ChevronRightIcon } from './icons'
import { useCompactShell } from './useCompactShell'
import { useHistoryLayer } from './phone/historyStack'
import { useSheetDrag } from './phone/sheetDrag'
import './phone/phone.css'

export { StudioWindow } from './StudioWindow'

/**
 * A window's sheet on a phone, drawn above its title: the grabber (`sheetDrag.tsx`), one height,
 * the full one, so a press or a swipe down closes the window; and the window's one history
 * entry, so the browser's Back closes it too. The grabber moves the window's own panel, which it
 * does not render, so the drag's offset is written onto that panel's style.
 */
export default function WindowSheet({ panelRef, onClose }: { panelRef: RefObject<HTMLElement | null>; onClose: () => void }) {
  useHistoryLayer(true, onClose)
  const drag = useSheetDrag(panelRef, ['large'], onClose)
  const offset = typeof drag.dragStyle.transform === 'string' ? drag.dragStyle.transform : ''
  useLayoutEffect(() => {
    const panel = panelRef.current
    if (panel) panel.style.transform = offset
  }, [panelRef, offset])
  return <button type="button" className="phone-sheet__grabber" {...drag.grabber} />
}

/** A window's list and its pushed page on a phone (`useWindowPages`). */
export interface WindowPages {
  /** Under 600px: the rail is the sheet's first list and a row pushes its page. */
  phone: boolean
  /** On a phone, whether a page is pushed over the list. */
  pushed: boolean
  /** Push the page for the row whose id is `rowId`; the keyboard returns to it on Back. */
  push: (rowId: string) => void
  /** Back to the list. */
  pop: () => void
  /** On the element that holds the list and the page. */
  rootRef: RefObject<HTMLDivElement | null>
}

/**
 * A window's pages on a phone (`a-window-on-a-phone.md` rows 3 and 4). A pushed page takes one
 * history entry above the window's own, so the browser's Back returns to the list before it
 * closes the window. Each opening starts on the list. The keyboard goes to the page's Back on a
 * push, and back to the row that pushed it on the way back.
 */
export function useWindowPages(open: boolean): WindowPages {
  const phone = useCompactShell()
  const [pushed, setPushed] = useState(false)
  useHistoryLayer(open && phone && pushed, () => setPushed(false))
  const rootRef = useRef<HTMLDivElement>(null)
  const lastRow = useRef<string | null>(null)
  useEffect(() => {
    if (!open) setPushed(false)
  }, [open])
  useEffect(() => {
    if (!open || !phone) return
    if (pushed) rootRef.current?.querySelector<HTMLElement>('.sw-page-bar__back')?.focus()
    else if (lastRow.current) document.getElementById(lastRow.current)?.focus()
  }, [open, phone, pushed])
  const push = useCallback((rowId: string) => {
    lastRow.current = rowId
    setPushed(true)
  }, [])
  const pop = useCallback(() => setPushed(false), [])
  return { phone, pushed, push, pop, rootRef }
}

/** One row of a window's list on a phone: 48px, full width, a chevron for the page it pushes. */
export function WindowListRow({ id, onOpen, children }: { id: string; onOpen: () => void; children: ReactNode }) {
  return (
    <button type="button" id={id} className="sw-list__row" onClick={onOpen}>
      {children}
      <span className="sw-list__glyph" aria-hidden="true">
        <ChevronRightIcon size={18} />
      </span>
    </button>
  )
}

/**
 * A pushed page's bar: Back at the leading edge, the window's title beside the chevron and
 * "Back to [the window's title]" as its name (the record's row 4), and the page's own heading
 * where the page does not already carry one. Back is the studio's one back control
 * (`BackControl`, ADR 0147) with the chevron the phone's top bar draws (`phone/TopBar.tsx`).
 */
export function WindowPageBar({ windowTitle, onBack, heading }: { windowTitle: string; onBack: () => void; heading?: string }) {
  return (
    <div className="sw-page-bar">
      <BackControl
        className="sw-page-bar__back"
        accessibleName={`Back to ${windowTitle}`}
        onBack={onBack}
        glyph={<ChevronLeftIcon size={20} />}
      >
        <span className="sw-page-bar__back-label">{windowTitle}</span>
      </BackControl>
      {heading ? <h3 className="w-view-title sw-page-bar__title">{heading}</h3> : null}
    </div>
  )
}
