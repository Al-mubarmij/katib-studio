/**
 * "Something is scrolling right now" — the one thing CSS cannot say.
 *
 * `scrollbars.css` fades a scrollbar in on `:hover` and on `:has(:focus-visible)`, both
 * of which are pure CSS. The third trigger — reveal WHILE SCROLLING, then fade back —
 * has no standards-track equivalent, and not by oversight: css-scrollbars-1 states that
 * it "does not define the exact position or shape of the scrollbar, or any animation
 * thereof, such as fading or sliding in/out of view." The `::scrollbar` pseudo-element
 * that would have allowed it was proposed and rejected (csswg-drafts#4547, 2020), and
 * the shipped `scroll-state()` container query has no idle state to return to — its
 * `scrolled` descriptor latches on a direction and never resets. Verified in this
 * runtime rather than assumed.
 *
 * So this is the smallest possible amount of JavaScript that closes the gap: ONE
 * listener for the whole app, adding a class and taking it off again.
 *
 * Deliberately not React. A scroll event fires at frame rate; routing it through state
 * would re-render a component tree on every tick of every scroll, to change one CSS
 * custom property. The class goes straight onto the element that scrolled.
 *
 * Capture phase, because `scroll` does not bubble — a listener on `document` never
 * hears a scrolling `<div>` any other way. Passive, because this never calls
 * `preventDefault` and must never be able to make scrolling feel heavy.
 */

/** How long the scrollbar stays after the last scroll event. */
const HIDE_AFTER_MS = 700

/**
 * Timers keyed by the element that scrolled. A `WeakMap` so an element removed from the
 * DOM mid-scroll — a lens swapping the whole centre pane out, which this studio does —
 * takes its pending timer with it instead of leaking one per scroller per session.
 */
const timers = new WeakMap<Element, number>()

/**
 * Start marking scrollers while they scroll. Returns the teardown, so a caller can hand
 * it straight back from a `useEffect`.
 */
export function watchScrollActivity(): () => void {
  if (typeof document === 'undefined') return () => {}

  const onScroll = (event: Event) => {
    const target = event.target
    // `scroll` also fires on `document` itself, which has no `classList` and is not one
    // of the panes this is for.
    if (!(target instanceof HTMLElement)) return

    target.classList.add('is-scrolling')

    const pending = timers.get(target)
    if (pending !== undefined) window.clearTimeout(pending)
    timers.set(
      target,
      window.setTimeout(() => {
        target.classList.remove('is-scrolling')
        timers.delete(target)
      }, HIDE_AFTER_MS),
    )
  }

  document.addEventListener('scroll', onScroll, { capture: true, passive: true })
  return () => document.removeEventListener('scroll', onScroll, { capture: true })
}
