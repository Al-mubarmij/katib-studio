import { act } from 'react'

/**
 * WHAT A CONTROL'S TOOLTIP SAYS, asked from a component test (ADR 0142).
 *
 * Before the studio had a tooltip of its own, every one of these assertions read
 * `element.getAttribute('title')` — a string sitting on the element, readable without
 * doing anything. A real tooltip is not an attribute: it exists only while the control
 * is hovered or focused, and it renders through a portal onto `document.body` rather
 * than inside the tested container. So the question "what does this control's tooltip
 * say?" becomes "focus it, and read what appeared".
 *
 * Focus rather than hover, because focus is the half jsdom can drive honestly: a real
 * pointer enter has a 400ms delay behind it, and a test that fakes timers to cross that
 * delay is testing `Tooltip`'s own mechanics over again rather than the sentence the
 * surface under test wanted said. `Tooltip.test.tsx` owns the mechanics; every other
 * test uses this and asks only about the words.
 *
 * The control is blurred again afterwards, so a probe leaves the surface exactly where
 * it found it.
 */
export function tooltipTextOf(element: Element | null | undefined): string | null {
  if (!(element instanceof HTMLElement)) return null
  act(() => element.focus())
  const said = document.querySelector('.w-tooltip')?.textContent ?? null
  act(() => element.blur())
  return said
}
