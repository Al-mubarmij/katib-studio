/**
 * THE JUMP-PULSE VOICE, once (ADR 0023; shared by ADR 0054).
 *
 * The short highlight a locator leaves on the place it just took you to, so the eye can
 * find it without the tool having to announce anything. It began as the section pulse
 * inside `EditorPage` and moved here when the Inspector's comment cards gained the same
 * reveal (ADR 0054): "you were taken here" must read the same on a page section and a
 * dock card, so both draw from this one set of frames rather than each keeping a copy
 * that could drift.
 *
 * DELIBERATELY the Web Animations API rather than a CSS class. A section's element
 * belongs to ProseMirror, which rewrites `class` on its nodes whenever it re-renders —
 * a `.pc-pulse` class is silently stripped before it is ever seen. An animation is not
 * an attribute, so PM cannot erase it. The dock cards would tolerate a class, but one
 * voice in one mechanism beats two mechanisms that happen to look alike today.
 *
 * Under reduced motion the colour is simply HELD — a colour change is not "motion
 * animation" (WCAG 2.3.3), so the cue stays rather than vanishing.
 */

/**
 * How long the pulse is held before it is taken off (ADR 0023). Matched to the CSS
 * animation in `projectTree.css`, which follows Chrome DevTools' own 1.4s
 * dwell-then-decay — long enough to survive the scroll and a beat of eye travel.
 */
export const PULSE_MS = 1400

/** Read a Warraq design token's live value, so the pulse never hardcodes a colour. */
function readToken(name: string): string {
  if (typeof window === 'undefined') return 'transparent'
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || 'transparent'
}

/** Does this writer prefer reduced motion? Shared so callers time the start the same way. */
export function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/**
 * Start the pulse on an element, returning the animation so a caller that pulses the
 * same target twice can cancel and restart cleanly. Null where the environment cannot
 * animate at all (jsdom without the shim) — a pulse is wayfinding, never load-bearing.
 */
export function startPulse(el: HTMLElement): Animation | null {
  if (typeof el.animate !== 'function') return null
  const reduced = prefersReducedMotion()
  const tint = readToken('--w-accent-nile-tint')
  const accent = readToken('--w-accent-nile')
  // At the start of its words, the right beside an Arabic one, and off their first letter.
  const words = el.closest<HTMLElement>('[dir]') === el ? el : (el.querySelector<HTMLElement>('[dir]') ?? el)
  const out = getComputedStyle(words).direction === 'rtl' ? '' : '-'
  const bar = `${out}4px 0 0 ${tint}, ${out}6px 0 0 ${accent}`
  // Chrome DevTools' own shape: hold the colour to 80%, release it in the last fifth,
  // once. Under reduced motion the colour is simply held (see the head comment).
  const frames = reduced
    ? [
        { backgroundColor: tint, boxShadow: bar },
        { backgroundColor: tint, boxShadow: bar },
      ]
    : [
        { backgroundColor: tint, boxShadow: bar, offset: 0 },
        { backgroundColor: tint, boxShadow: bar, offset: 0.8 },
        { backgroundColor: 'transparent', boxShadow: bar, offset: 1 },
      ]
  return el.animate(frames, {
    duration: PULSE_MS,
    iterations: 1,
    easing: reduced ? 'linear' : 'cubic-bezier(0, 0, 0.2, 1)',
  })
}
