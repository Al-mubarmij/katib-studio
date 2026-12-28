/**
 * THE KEYBOARD FOR A PAGE THAT IS STILL COMING (ADR 0262). iOS raises the keyboard only for a field
 * focused inside the press itself, and moves it to another field as it stands. So the press that starts
 * a note, or opens a search over the page, focuses a field of its own, out of sight, and the page takes the focus from it as it opens, with
 * whatever was typed meanwhile (`reference/phone-keyboard-findings.md` §4.7).
 */
let field: HTMLTextAreaElement | null = null

/** Long enough for a slow phone to fetch the page; then the keyboard goes back down. */
const AT_MOST = 8000

/** Inside a press: the keyboard comes up now. */
export function holdKeyboard(coming = 'New note'): void {
  dropKeyboard()
  const held = document.createElement('textarea')
  held.className = 'phone-held-keyboard'
  held.setAttribute('aria-label', coming)
  held.dir = 'auto'
  document.body.append(held)
  held.focus({ preventScroll: true })
  field = held
  setTimeout(() => field === held && dropKeyboard(), AT_MOST)
}

/** Is the keyboard kept for a page to come? */
export const keyboardHeld = (): boolean => field !== null && document.activeElement === field

/** The page has the focus: what was typed before it did. */
export function dropKeyboard(): string {
  const typed = field?.value ?? ''
  field?.remove()
  field = null
  return typed
}
