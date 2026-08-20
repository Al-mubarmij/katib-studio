import { useEffect, useRef, useState } from 'react'
import { type PackagingCount } from '@katib/core'

/**
 * The character count that rides under a packaging field (ADR 0024).
 *
 * Built to the GOV.UK Design System's character-count component, which is the most
 * thoroughly documented and user-tested one in public service — and to USWDS's
 * correction of it. Five of its decisions are copied deliberately:
 *
 *  1. **It sits BELOW the field**, where the eye already is when the writer stops
 *     typing, rather than floating beside it.
 *  2. **It counts DOWN** — what is left, not what is used. "You have 12 characters
 *     remaining" answers the question the writer is actually asking.
 *  3. **It stays quiet while there is room.** Nothing is shown until the field is at
 *     `threshold` (75%) of the limit — the same idea as X's ring-then-number and
 *     Material's "consider not displaying the counter until the user approaches the
 *     limit". A counter that is always shouting is a counter nobody reads.
 *  4. **Over the limit changes the WORDS, not only the colour.** USWDS added visible
 *     error styling to their own component precisely because screen-magnifier and
 *     screen-reader users could not tell from colour alone. The sentence itself
 *     changes to "N characters too many".
 *  5. **Two messages, not one.** The visible one is `aria-hidden`; a visually hidden
 *     twin carries `aria-live="polite"` and only updates once the writer has PAUSED,
 *     so a screen reader is not read a new number on every keystroke.
 *
 * One thing is deliberately NOT copied: GOV.UK document that their counter "counts
 * some characters as multiple characters… emojis and some non-Latin characters".
 * That is a defect worth fixing rather than inheriting when half the writing here is
 * Arabic, so the count arrives already measured in grapheme clusters (`packagingCount`).
 *
 * It is a COUNT, never a verdict. Being near a limit is not a fault, and being under
 * one is not a merit; there is no green, no grade and no advice here (ADR 0004).
 */
interface CharacterCountProps {
  /** The already-measured count. Counting itself lives in `@katib/core`. */
  count: PackagingCount
  /**
   * Whose limit this is, in the destination's own name — the packaging profile's label,
   * never a word written here. It used to say "YouTube" in the sentence below, which
   * quietly made this the one file in the packaging view that DID hardcode a destination,
   * against the rule stated at the top of `PackagingView` (ADR 0002).
   */
  destination: string
  /** Wired to the field's `aria-describedby`, so the count is read WITH the field. */
  id: string
  /**
   * Show from this share of the limit (0–1). Below it the counter is silent. GOV.UK
   * ship 75% as their example threshold.
   */
  threshold?: number
}

/** How long the writer must pause before the screen-reader twin is updated. */
const ANNOUNCE_PAUSE_MS = 500

/** The sentence itself carries the state, so it never depends on colour (WCAG 1.4.1). */
function countMessage(count: PackagingCount, destination: string): string {
  if (count.over) {
    const over = -count.remaining
    return `${over} ${over === 1 ? 'character' : 'characters'} too many — ${destination}’s limit is ${count.max.toLocaleString('en-US')}.`
  }
  if (count.remaining === 0) return `0 characters remaining of ${count.max.toLocaleString('en-US')}.`
  return `${count.remaining.toLocaleString('en-US')} ${count.remaining === 1 ? 'character' : 'characters'} remaining of ${count.max.toLocaleString('en-US')}.`
}

export function CharacterCount({ count, destination, id, threshold = 0.75 }: CharacterCountProps) {
  const message = countMessage(count, destination)
  // The screen-reader twin lags the visible one on purpose: it catches up once the
  // writer stops, instead of interrupting them with a number on every keystroke.
  const [announced, setAnnounced] = useState(message)
  const latest = useRef(message)
  latest.current = message
  useEffect(() => {
    const timer = setTimeout(() => setAnnounced(latest.current), ANNOUNCE_PAUSE_MS)
    return () => clearTimeout(timer)
  }, [message])

  const quiet = !count.over && count.used < count.max * threshold
  return (
    <>
      {/* The field's own accessible description: a stable sentence that says what the
          limit IS. It is what `aria-describedby` points at, so focusing the field
          says the limit once — the live region below is for changes, and describing
          a field by a live region would read the whole thing on every update. */}
      <span id={id} className="pk-visually-hidden">
        You can enter up to {count.max.toLocaleString('en-US')} characters.
      </span>
      <span
        className={quiet ? 'w-meta pk-count is-quiet' : count.over ? 'w-meta pk-count is-over' : 'w-meta pk-count'}
        aria-hidden="true"
      >
        {quiet ? '' : message}
      </span>
      <span className="pk-visually-hidden" aria-live="polite">
        {quiet ? '' : announced}
      </span>
    </>
  )
}
