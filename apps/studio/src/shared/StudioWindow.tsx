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
 */
import {
  useCallback,
  useEffect,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react'

/** Everything in the panel that can take the keyboard, in document order. */
function focusableWithin(root: HTMLElement): HTMLElement[] {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(',')
  // Skip only what is genuinely OUT — an element inside a `hidden` subtree. The obvious
  // test is `offsetParent !== null`, and it is a LAYOUT question: correct in a browser,
  // always false in jsdom. That made the trap untestable and the focus rule unpinnable,
  // which is how the "focus lands on Close" defect reached the walkthrough at all.
  // `hidden` is the semantic question, it is what a collapsed region actually carries
  // (the Navigator's own accordion bodies do), and it answers the same in both.
  return [...root.querySelectorAll<HTMLElement>(selector)].filter(
    (element) => element.closest('[hidden]') === null,
  )
}

export interface StudioWindowProps {
  open: boolean
  /** The window's own name, shown in its header and read as its accessible name. */
  title: string
  onClose: () => void
  children: ReactNode
  /** Distinguishes the two windows' CSS without either of them owning the shell. */
  variant: 'preferences' | 'help'
}

export function StudioWindow({ open, title, onClose, children, variant }: StudioWindowProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  // Where the keyboard was before the window took it — the same discipline the command
  // palette uses, so closing always gives it back rather than dropping it on <body>.
  const previouslyFocused = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    previouslyFocused.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    // The first control INSIDE THE BODY, so the keyboard lands somewhere useful — the
    // search box in Help, the category rail in Preferences. Deliberately not the close
    // button, which is first in document order and which the N6 walkthrough caught
    // taking the focus: landing there means Enter dismisses the window you just opened.
    const panel = panelRef.current
    const body = panel?.querySelector<HTMLElement>('.sw-body')
    const first =
      (body ? focusableWithin(body)[0] : null) ?? (panel ? focusableWithin(panel)[0] : null)
    first?.focus()
  }, [open])

  const close = useCallback(() => {
    onClose()
    previouslyFocused.current?.focus()
  }, [onClose])

  // Escape closes from anywhere inside, including from a text field — captured on the
  // panel rather than on `window`, so it can never reach past this window and cancel
  // something behind it.
  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      close()
      return
    }
    if (event.key !== 'Tab') return
    const panel = panelRef.current
    if (!panel) return
    const focusable = focusableWithin(panel)
    if (focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (!first || !last) return
    // A real trap, because this window is `aria-modal`: saying so and then letting Tab
    // walk out into the menu bar behind the scrim would be a lie to a screen reader.
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  if (!open) return null

  return (
    <div
      className="sw-backdrop"
      onMouseDown={(event) => {
        // Only the scrim itself dismisses — a mouse-up that drifts off a control inside
        // the panel must not close the window out from under the writer.
        if (event.target === event.currentTarget) close()
      }}
    >
      <div
        ref={panelRef}
        className={`sw-panel sw-panel--${variant}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onKeyDown={onKeyDown}
      >
        <header className="sw-header">
          <h2 className="w-page-title sw-title">{title}</h2>
          <button type="button" className="ed-control sw-close" onClick={close}>
            Close
          </button>
        </header>
        <div className="sw-body">{children}</div>
      </div>
    </div>
  )
}
