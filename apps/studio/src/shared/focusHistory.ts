/**
 * Where the keyboard was last, for a window that opens later than the press (ADR 0189).
 *
 * `StudioWindow` gives the keyboard back to whatever held it before the window opened,
 * and it learns that by reading `document.activeElement` when it mounts. That is right
 * whenever the window is already on the page. It is wrong when the window ARRIVES on the
 * press: the shell goes `inert` for the modal in the render that opens it, which blurs
 * the control the writer pressed to `document.body`, and a window mounting after that
 * reads the body and hands the keyboard nowhere. Measured in Chromium on the Help window,
 * which has loaded on first open since ADR 0130: first open, Escape leaves focus on
 * `BODY`; second open, with the window already mounted, it returns to the Help menu.
 *
 * So the shell remembers, instead of the window asking after the fact. One `focusin`
 * listener, started once by the app shell, holding the last element that really had the
 * keyboard — never `document.body`, which is where focus goes when it is lost rather than
 * moved. The window reads it only when `document.activeElement` has nothing to say.
 *
 * `focusin` rather than `focus`: it bubbles, so one listener at the document covers every
 * control in the app, which is what the DOM's own docs recommend for exactly this.
 *
 * And the control last PRESSED. Safari, and WebKit on a phone, does not focus a button it
 * presses, so a window a tapped button opens found the body and gave the keyboard back
 * nowhere (measured: `mobile.spec.ts`, the New project sheet in the iPhone profile). A
 * `pointerdown` on a control that can hold the keyboard is remembered as if it had taken it. Where
 * the button stands in a panel that can hold the keyboard itself, such as one that scrolls, Safari
 * gives it to the panel, so the button stays the answer until the press is over.
 */

let lastFocused: HTMLElement | null = null
let watching = false
/** The control under a press that is not over yet. */
let pressed: HTMLElement | null = null

function remember(event: FocusEvent): void {
  const target = event.target
  if (target instanceof HTMLElement && !target.contains(pressed) && target !== document.body) lastFocused = target
}

/** The controls a press may leave unfocused that can still be handed the keyboard back. */
const PRESSABLE = 'button, a[href], summary, select, input, textarea, [tabindex]'

function rememberPress(event: Event): void {
  const target = event.target
  const control = target instanceof Element ? target.closest<HTMLElement>(PRESSABLE) : null
  pressed = control
  if (control && control !== document.body) lastFocused = control
}

function pressOver(): void {
  pressed = null
}

/**
 * Start remembering. Called once by the app shell; calling it again while it is already
 * watching is a no-op, and the returned function stops it (for tests, and for a shell
 * that unmounts).
 */
export function watchFocusHistory(): () => void {
  if (!watching) {
    document.addEventListener('focusin', remember)
    document.addEventListener('pointerdown', rememberPress, true)
    document.addEventListener('pointerup', pressOver, true)
    document.addEventListener('pointercancel', pressOver, true)
    watching = true
  }
  return () => {
    document.removeEventListener('focusin', remember)
    document.removeEventListener('pointerdown', rememberPress, true)
    document.removeEventListener('pointerup', pressOver, true)
    document.removeEventListener('pointercancel', pressOver, true)
    pressed = null
    watching = false
    lastFocused = null
  }
}

/**
 * The last element that really held the keyboard, or null when there is none, when it has
 * left the page, or when it sits inside `within` — a window asking must never be handed a
 * control of its own.
 */
export function lastFocusedElement(within?: Element | null): HTMLElement | null {
  if (!lastFocused || !lastFocused.isConnected) return null
  if (within && within.contains(lastFocused)) return null
  return lastFocused
}
