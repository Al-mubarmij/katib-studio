/**
 * THE SHARED FOCUS TRAP (ADR 0124) — the Tab/Shift+Tab wrap the APG Dialog (Modal)
 * pattern requires of anything that says `aria-modal="true"`, quoted directly
 * (`research/keyboard-and-popover-contracts.md`'s 2026-08-26 extension): **Tab** —
 * "Moves focus to the next tabbable element inside the dialog. If focus is on the
 * last tabbable element inside the dialog, moves focus to the first tabbable element
 * inside the dialog." **Shift+Tab** — the mirror, wrapping from first back to last.
 * The same source states plainly why this is not optional decoration: a modal dialog,
 * by the pattern's own definition, provides "no means of moving focus outside the
 * dialog without closing it" — the wrap IS what makes the `aria-modal` claim true.
 *
 * EXTRACTED, not written fresh. `StudioWindow.tsx` (ADR 0034/N6) has carried this
 * exact logic inline since N6, and its own comment named the stakes: "saying
 * `aria-modal` and then letting Tab walk out into the menu bar behind the scrim
 * would be a lie to a screen reader." The 2026-08-26 grounding pass
 * (`reference/a11y-hardening-grounding-2026-08-26.md`, work item 3) found the SAME
 * claim made by two more dialogs — `CommandPalette` and `MobileMenu` — with no trap
 * behind it, confirmed live in a real browser (chromium, the built bundle): two Tab
 * presses walked the palette's focus from its input, to the listbox's own
 * browser-assigned scrollable-region tab stop, to `<body>` — clean out of an
 * open modal. This hook is that one working implementation, given a second and
 * third home instead of being copied by hand.
 *
 * SCOPED TO ONLY THE WRAP, deliberately. Escape-to-close and focus-on-open vary a
 * little per window (a click-outside scrim, what "first" means for that surface's own
 * content) and stay each caller's own business — `StudioWindow.tsx` still handles
 * Escape itself right beside where it now calls this hook for Tab.
 *
 * THE STRONGER OPTION, NAMED AND NOT TAKEN. `inert` on everything outside the open
 * dialog — the mechanism native `<dialog>.showModal()` uses internally, and Ariakit's
 * own chosen strategy over a keydown trap — also blocks a mouse click and an
 * assistive-technology virtual-cursor walk into hidden-behind-the-scrim content,
 * neither of which a keydown trap addresses (same corpus entry, "Native `<dialog>`").
 * Recorded in the grounding spec and ADR 0124 as the real, cheaper-than-`<dialog>`
 * stronger fix — not taken this unit: the smallest correct change (closing the
 * confirmed Tab-trap gap) comes first, open to owner override.
 */
import { type KeyboardEvent as ReactKeyboardEvent, type RefObject } from 'react'

/**
 * Everything inside a root element that can take the keyboard, in document order.
 * Shared by the studio window's focus trap (`StudioWindow.tsx`) and by the inline
 * danger-confirm's focus-on-open (`useInlineConfirm.ts`) — one place to decide what
 * "focusable" means, rather than each caller guessing its own selector.
 */
export function focusableWithin(root: HTMLElement): HTMLElement[] {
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
  // always false in jsdom. `hidden` is the semantic question, it is what a collapsed
  // region actually carries (the Navigator's own accordion bodies do), and it answers
  // the same in both.
  return [...root.querySelectorAll<HTMLElement>(selector)].filter(
    (element) => element.closest('[hidden]') === null,
  )
}

/**
 * Returns a keydown handler that traps Tab/Shift+Tab inside `panelRef`'s current
 * element, wrapping at the first/last focusable child. Wire it directly as the
 * panel's own `onKeyDown` (or fold it into a combined handler that also checks
 * Escape first, the way `StudioWindow` does) — it does nothing for any key but Tab.
 */
export function useFocusTrap(panelRef: RefObject<HTMLElement | null>) {
  return (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Tab') return
    const panel = panelRef.current
    if (!panel) return
    const focusable = focusableWithin(panel)
    if (focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (!first || !last) return
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }
}
