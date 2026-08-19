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
