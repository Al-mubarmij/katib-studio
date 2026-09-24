import type { KeyboardEvent as ReactKeyboardEvent } from 'react'

/**
 * Enter in an account step's field submits the step (ADR 0237 C-2): the browser's own implicit
 * submission, stated here so it holds whatever the form grows, and so a keyboard walk and a
 * test can both prove it. `preventDefault` first, so the browser's own submission never runs as
 * well. One home for the sign-in window's steps and the account window's forms.
 */
export function submitOnEnter(event: ReactKeyboardEvent<HTMLInputElement>): void {
  if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
  event.preventDefault()
  event.currentTarget.form?.requestSubmit()
}
