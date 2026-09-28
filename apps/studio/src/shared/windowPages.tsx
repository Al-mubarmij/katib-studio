/**
 * A WINDOW ON A PHONE (ADR 0247 point 3; the phone design's §3.2 and Part 8;
 * `reference/patterns/a-window-on-a-phone.md`): under 600px every window is the phone's window
 * sheet (`Sheet`, kind "window"): the full height less 12px, no grabber, the screen's own colour
 * with its rows in grouped cards, the screen behind dimmed. One bar, never two: the window's
 * title leading and the close glyph trailing, named "Close"; a form not yet sent has "Cancel"
 * leading, its title after it and its act last; a page pushed inside has Back leading and the
 * page's title in the title's place, the close glyph staying.
 *
 * `StudioWindow` fetches this module when a window opens on a phone and draws the window's own
 * content in the sheet, with the bar the window hands it (`PhoneWindow`). A window with pages
 * (Preferences, Studio help, the account) draws its own sheet, whose list's rows push their
 * pages inside it as the phone's own Settings does (`usePushedPage`).
 *
 * Precedent: `reference/patterns/a-window-on-a-phone.md`, with
 * `reference/patterns/a-sheet-and-its-heights.md` (the window's column of §3.2).
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@katib/ui'
import { Sheet } from './phone/Sheet'
import { useHistoryLayer } from './phone/historyStack'
import type { PhoneWindowBar } from './StudioWindow'

export interface PhoneWindowProps {
  /** The window's own name: the sheet's accessible name, and its bar's title. */
  title: string
  onClose: () => void
  /** The window's variant (`StudioWindow`), for its own rules on a phone. */
  variant: string
  /** What the window's bar holds besides its title and the close glyph. */
  bar?: PhoneWindowBar
  children: ReactNode
}

/** A window's content in the phone's window sheet, under the bar the window hands in. */
export default function PhoneWindow({ title, onClose, variant, bar, children }: PhoneWindowProps) {
  return (
    <Sheet
      open
      kind="window"
      title={bar?.title ?? title}
      heading={bar?.heading}
      onClose={onClose}
      close={bar?.close}
      cancel={bar?.cancel}
      act={bar?.act}
      back={bar?.back}
      barContent={bar?.barContent}
      barEnd={bar?.barEnd}
      holdOnSwipe={bar?.holdOnSwipe}
      focusOnOpen={bar?.focusOnOpen}
      className={cn('phone-window', `phone-window--${variant}`)}
    >
      {children}
    </Sheet>
  )
}

/** A page pushed inside a window, and the way back to its list. */
export interface PushedPage<T extends string> {
  /** The page shown over the list, or null for the list. */
  page: T | null
  /** Push a page; `from` is the row that pushed it, which takes the keyboard back on Back. */
  push: (page: T, from?: HTMLElement | null) => void
  /** Back to the list. */
  pop: () => void
}

/**
 * A window's pages on a phone (`a-window-on-a-phone.md` rows 3 and 4). A pushed page takes one
 * history entry above the window's own, so the browser's Back returns to the list before it
 * closes the window. The keyboard goes to the page's Back as it is pushed, and back to the row
 * that pushed it on the way back.
 */
export function usePushedPage<T extends string>(): PushedPage<T> {
  const [page, setPage] = useState<T | null>(null)
  const from = useRef<HTMLElement | null>(null)
  const shown = useRef<T | null>(null)
  useHistoryLayer(page !== null, () => setPage(null))
  useEffect(() => {
    if (page !== null && shown.current === null) {
      document.querySelector<HTMLElement>('.phone-window .phone-sheet__back')?.focus()
    } else if (page === null && shown.current !== null) {
      const row = from.current
      if (row?.isConnected) row.focus()
    }
    shown.current = page
  }, [page])
  const push = useCallback((next: T, row?: HTMLElement | null) => {
    from.current = row ?? null
    setPage(next)
  }, [])
  const pop = useCallback(() => setPage(null), [])
  return { page, push, pop }
}
