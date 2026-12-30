/**
 * THE STUDIO WINDOW — the shell Preferences and Help share (N6, ADR 0034).
 *
 * WHY A WINDOW AT ALL, given ADR 0003. The non-modal law is about the WRITING: no mode
 * gates a capability, the manuscript is always reachable, and posture never hides a
 * panel. A settings dialog gates nothing — it holds no capability, it takes nothing
 * away, and it closes on Escape or a click outside. The command palette is already
 * exactly this shape and has been since Phase 1, so this is the studio's own precedent
 * rather than a new exception, and the menus research found the same windowed,
 * categorised surface in every one of the four tools it compared, at every size
 * (`reference/menus-terminology-research-2026-08-17.md` Task 4).
 *
 * WHY NOT THE CENTRE. Two reasons, both practical. A writer must be able to open Help
 * or Preferences from the LIBRARY, where there is no project and therefore no Centre to
 * put a view in — and the first person who needs Help is the one who has not made a
 * project yet, which is the whole point of this phase. And ADR 0031 spent a whole
 * decision establishing that the Centre holds the manuscript plus exactly ONE companion
 * pane; spending that budget on a settings page would be spending it on the one thing
 * that is not the writer's work.
 *
 * WHAT IT PROVIDES, and it is only chrome: the scrim, the panel, a title, a close
 * control, Escape, a click outside, a focus trap while it is open, and giving the
 * keyboard back to wherever it came from when it closes. What goes INSIDE — a rail of
 * categories, a rail of pages — is each window's own business, because a fixed set of
 * settings and a searchable set of documents are not the same navigation problem.
 *
 * ON A PHONE (ADR 0247 point 3; the phone design's §3.2 and Part 8), under 600px, every window
 * is the phone's window sheet (`windowPages.tsx`, fetched then): full height, no grabber, the
 * screen's colour, one entry in the browser's history so the browser's Back closes it, and one
 * bar: the title leading and the close glyph named "Close" trailing, or what the window hands
 * in as `phone` (Cancel and its act, Done, a field in the title's place). The sheet keeps the
 * keyboard and gives it back itself (`Sheet.tsx`), so this shell's own focus handling is the
 * desk's only. A window with pages (Preferences, Studio help, the account) draws its own sheet,
 * a list whose rows push their pages, as the phone's own Settings does. From 600 up, the
 * centred window, as before. Precedent: `reference/patterns/a-window-on-a-phone.md`.
 *
 * A WINDOW THAT ENDS IN AN ACT (New project) brings its own header controls: `headerStart`
 * before the title and `headerEnd` in Close's place, `null` for none; the desk's window puts
 * Cancel and the act at its own foot, as Pages' template chooser does, and has no Close.
 * When the act takes the writer somewhere else (Create opens the new project), the keyboard
 * goes with it rather than back to what opened the window (`returnsFocus`), as the APG's
 * dialog pattern allows when the workflow moves on: the new project's page takes the caret.
 */
import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react'
import { cn, quotesApart } from '@katib/ui'
import { lastFocusedElement } from './focusHistory'
import { useCompactShell } from './useCompactShell'
import { focusableWithin, useFocusTrap } from './useFocusTrap'

// The phone's window sheet (`windowPages.tsx`), fetched when a window opens on a phone.
const PhoneWindow = lazy(() => import('./windowPages'))

/**
 * A window's bar on a phone, where it holds more than the title and the close glyph (the phone
 * design's §3.2): a form's "Cancel" and its act ("Send", "Done"), a field in the title's place.
 */
export interface PhoneWindowBar {
  /** The bar's title, where it is not the window's own. */
  title?: string
  /** Show the title in the bar (About shows none). */
  heading?: boolean
  /** A page pushed inside: Back, named "Back to [the window's title]". */
  back?: { accessibleName: string; onBack: () => void }
  /** "Cancel" at the leading end: a form not yet sent. */
  cancel?: () => void
  /** The window's one act, trailing: "Done", "Send", dimmed until it can run. */
  act?: { label: string; onAct: () => void; disabled?: boolean }
  /** The close glyph's name; `null` for a form that has Cancel instead. */
  close?: { label: string } | null
  /** A control in the title's place (the command palette's field). */
  barContent?: ReactNode
  /** Trailing controls before the act and the close glyph. */
  barEnd?: ReactNode
  /** Typed words not yet sent: a swipe down does not close it. */
  holdOnSwipe?: boolean
  /** Leave focus where it is on open, past `Sheet`'s own rule — a field here would pull the
   *  keyboard over something the writer needs to see first (Share, mock 80). Default true. */
  focusOnOpen?: boolean
}

export interface StudioWindowProps {
  open: boolean
  /** The window's own name, shown in its header and read as its accessible name. */
  title: string
  onClose: () => void
  children: ReactNode
  /** Distinguishes the windows' CSS without any of them owning the shell. */
  variant:
    | 'preferences'
    | 'help'
    | 'about'
    | 'sign-in'
    | 'account'
    | 'share'
    | 'no-access'
    | 'deleted-documents'
    | 'move-to-trash'
    | 'deleted'
    | 'offline-changes'
    | 'changed-in-another-tab'
    | 'new-project'
    | 'name-version'
    | 'rehearsal'
    | 'copy-rules'
    | 'picture'
    | 'times-from-the-cut'
    | 'shift-chapters'
    | 'new-chapter'
  /** What stands before the title (the head comment's window that ends in an act). */
  headerStart?: ReactNode
  /** What stands in Close's place; `null` for nothing. Left out, Close. */
  headerEnd?: ReactNode
  /** False when the window closes by an act that takes the writer elsewhere: the keyboard is
   *  then left for that place rather than given back to what opened the window. */
  returnsFocus?: boolean
  /** Its bar on a phone (`PhoneWindowBar`); left out, the title and the close glyph. */
  phone?: PhoneWindowBar
}

export function StudioWindow({
  open,
  title,
  onClose,
  children,
  variant,
  headerStart,
  headerEnd,
  returnsFocus = true,
  phone,
}: StudioWindowProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  // Where the keyboard was before the window took it — the same discipline the command
  // palette uses, so closing always gives it back rather than dropping it on <body>.
  const previouslyFocused = useRef<HTMLElement | null>(null)
  // Read when the window has closed, a frame after the close's own render (below).
  const returnsFocusRef = useRef(returnsFocus)
  useEffect(() => {
    returnsFocusRef.current = returnsFocus
  }, [returnsFocus])
  // The sheet's form on a phone (see the head comment), which keeps the keyboard itself.
  const sheet = useCompactShell()

  // Before the window is painted, so before a key can land in it: a Tab pressed as it opened was
  // taken for the place the keyboard came from, and closing gave it back to nothing.
  useLayoutEffect(() => {
    if (!open || sheet) return
    // `document.activeElement` first, and the shell's own focus history when it has
    // nothing to say (ADR 0189). A window that ARRIVES on the press — Help, since
    // ADR 0130 — mounts after the shell has gone `inert` for the modal, which has already
    // blurred the pressed control to `document.body`; reading the body here is how the
    // keyboard used to be dropped on the first open of the session.
    // Safari does not focus a button it presses: the page or the scrolling panel around it
    // holds the keyboard, and the button inside is what the writer comes back to.
    const active = document.activeElement
    const last = lastFocusedElement(panelRef.current)
    previouslyFocused.current = active instanceof HTMLElement && active !== document.body && !active.contains(last) ? active : last
    // The first control INSIDE THE BODY, so the keyboard lands somewhere useful — the
    // search box in Help, the category rail in Preferences. Deliberately not the close
    // button, which is first in document order and which the N6 walkthrough caught
    // taking the focus: landing there means Enter dismisses the window you just opened.
    const panel = panelRef.current
    const body = panel?.querySelector<HTMLElement>('.sw-body')
    const first =
      (body ? focusableWithin(body)[0] : null) ?? (panel ? focusableWithin(panel)[0] : null)
    first?.focus()
    // The keyboard goes back however the window closes: its own Close, Escape and the
    // scrim, and a control inside it (Share's Done, a sign-in that needs nothing more),
    // which closes it through its owner's state and never touches this shell's Close.
    // So the give-back lives here, where every close ends, not in a button's handler;
    // it used to live in the Close button's, and an in-window close dropped the keyboard
    // on <body> (ADR 0236, row T1). The WAI-ARIA dialog pattern's rule: on close, focus
    // returns to what opened the dialog.
    return () => {
      // Deferred one frame: at this instant the restore target is still inside the
      // `inert` shell (ADR 0126) — the un-inert lands with the close's own re-render,
      // and Firefox/WebKit correctly refuse to focus an inert element (Chromium is
      // forgiving, which is how this hid). The app's own rAF-focus convention.
      const target = previouslyFocused.current
      requestAnimationFrame(() => {
        // Still on the page (StrictMode's rehearsal of an unmount, in development): the
        // window never closed, so it keeps the keyboard.
        if (panel?.isConnected) return
        // The window's act took the writer elsewhere; that place takes the keyboard.
        if (!returnsFocusRef.current) return
        // A window its act opened in its place has the keyboard.
        if (document.activeElement?.closest('[aria-modal="true"]')) return
        target?.focus()
      })
    }
  }, [open, sheet])

  // Escape from outside the panel. WebKit's Tab moves only between text fields, so in a window
  // with none it walks the keyboard out to the browser's own chrome and leaves it on <body>,
  // where the panel's own Escape (below) never hears it. A native modal dialog still closes on
  // Escape there, and so does this one (ADR 0124: Escape always works).
  useEffect(() => {
    if (!open || sheet) return
    const onDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      const active = document.activeElement
      if (active && active !== document.body) return
      event.preventDefault()
      onClose()
    }
    document.addEventListener('keydown', onDocumentKeyDown)
    return () => document.removeEventListener('keydown', onDocumentKeyDown)
  }, [open, sheet, onClose])

  // The shared trap (ADR 0124, extracted from this file's own original
  // implementation) handles Tab/Shift+Tab; Escape stays this window's own business,
  // because it also needs `stopPropagation` so it can never reach past this window
  // and cancel something behind it.
  const trapTab = useFocusTrap(panelRef)
  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onClose()
      return
    }
    trapTab(event)
  }

  if (!open) return null

  if (sheet) {
    return (
      <Suspense fallback={null}>
        <PhoneWindow title={title} onClose={onClose} variant={variant} bar={phone}>
          {children}
        </PhoneWindow>
      </Suspense>
    )
  }

  return (
    // The modal scrim, same as the palette's: dead space, dismissed by Escape from
    // inside the trapped panel. Naming it would announce a button that is not one.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      className="sw-backdrop"
      onMouseDown={(event) => {
        // Only the scrim itself dismisses — a mouse-up that drifts off a control inside
        // the panel must not close the window out from under the writer.
        if (event.target === event.currentTarget) onClose()
      }}
    >
      {/* The dialog's own focus trap (Tab wrap, Escape to close), which the APG
          requires OF a modal dialog and which has nowhere else to live. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        ref={panelRef}
        className={cn('sw-panel', `sw-panel--${variant}`)}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onKeyDown={onKeyDown}
      >
        {/* Not a `<header>`: ARIA-in-HTML says a `<header>` computes the `banner`
            landmark role regardless of `role="dialog"` on an ancestor — that role is
            only suppressed inside `<article>`/`<aside>`/`<main>`/`<nav>`/`<section>`,
            not inside a dialog. The APG's own dialog examples use a plain div for the
            title bar for the same reason. */}
        <div className="sw-header">
          {headerStart}
          <h2 className="w-page-title sw-title">{quotesApart(title)}</h2>
          {headerEnd === undefined ? (
            <button type="button" className="ed-control sw-close" onClick={onClose}>
              Close
            </button>
          ) : (
            headerEnd
          )}
        </div>
        <div className="sw-body">{children}</div>
      </div>
    </div>
  )
}
