import { useEffect, useRef, useState } from 'react'
import {
  bindingCount,
  capCountingSentence,
  capSentence,
  capUnitWord,
  type CapCount,
  type LengthCap,
} from '@katib/core'

/**
 * The character count that rides under a packaging field, and the line beside it that
 * says whose limit this is (ADR 0024; the cap made shared and cited, ADR 0176).
 *
 * Precedent: the GOV.UK Design System's character-count component, the most thoroughly
 * documented and user-tested one in public service, plus USWDS's correction of it —
 * both checked in ADR 0024's own research and unchanged here. Five of its decisions
 * are copied deliberately:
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
 * Arabic, so the count arrives already measured in grapheme clusters (`capCount`).
 *
 * WHAT ADR 0176 CHANGED, and it is not cosmetic. A field can carry MORE THAN ONE cap,
 * because a destination can publish the same field's limit twice in two different
 * units — YouTube's description is 5,000 characters on the Help page and 5,000 BYTES
 * in the Data API. This counter now states whichever of them the writer is actually up
 * against (`bindingCount`), which for Arabic is the byte one at roughly half the
 * character count. Before, it counted characters and the bytes were a footnote, so an
 * Arabic writer was told they had 2,300 characters left of a field their upload would
 * already refuse.
 *
 * It is a COUNT, never a verdict. Being near a limit is not a fault and being under
 * one is not a merit; there is no green, no grade and no advice here (ADR 0004).
 */
interface CharacterCountProps {
  /**
   * Every cap this field declares, already measured — `capCounts(text, cap)`. One
   * entry for a field with one cap, which is all but one of them.
   */
  counts: readonly CapCount[]
  /** The cap record itself, for the unit its sentences are written in. */
  cap: LengthCap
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

/** The plain name of what a count counted, for a field that states two of them. */
function countedWord(count: CapCount): string {
  return count.countedIn === 'bytes' ? 'UTF-8 bytes' : count.countedIn === 'utf16' ? 'UTF-16 units' : 'characters'
}

/** The sentence itself carries the state, so it never depends on colour (WCAG 1.4.1). */
function countMessage(count: CapCount, cap: LengthCap, destination: string, several: boolean): string {
  // With two caps in play the sentence has to say WHICH one it is about, or "6 too
  // many of 5,000" reads as the character limit the writer can see they are under.
  const unit = several ? ` ${countedWord(count)}` : ''
  if (count.over) {
    return `${count.overBy.toLocaleString('en-US')}${unit || ` ${capUnitWord(cap.unit, count.overBy)}`} too many — ${destination}’s limit is ${count.max.toLocaleString('en-US')}.`
  }
  return several
    ? `${count.remaining.toLocaleString('en-US')}${unit} left of ${count.max.toLocaleString('en-US')}.`
    : capSentence(count, cap.unit)
}

export function CharacterCount({ counts, cap, destination, id, threshold = 0.75 }: CharacterCountProps) {
  const several = counts.length > 1
  const binding = bindingCount(counts)
  const message = countMessage(binding, cap, destination, several)
  // The screen-reader twin lags the visible one on purpose: it catches up once the
  // writer stops, instead of interrupting them with a number on every keystroke.
  const [announced, setAnnounced] = useState(message)
  const latest = useRef(message)
  latest.current = message
  useEffect(() => {
    const timer = setTimeout(() => setAnnounced(latest.current), ANNOUNCE_PAUSE_MS)
    return () => clearTimeout(timer)
  }, [message])

  const quiet = !binding.over && binding.used < binding.max * threshold
  return (
    <>
      {/* The field's own accessible description: a stable sentence that says what the
          limit IS. It is what `aria-describedby` points at, so focusing the field
          says the limit once — the live region below is for changes, and describing
          a field by a live region would read the whole thing on every update. */}
      <span id={id} className="pk-visually-hidden">
        You can enter up to{' '}
        {counts
          .map((count) => `${count.max.toLocaleString('en-US')} ${several ? countedWord(count) : capUnitWord(cap.unit, count.max)}`)
          .join(', and up to ')}
        .
      </span>
      <span
        className={quiet ? 'w-meta pk-count is-quiet' : binding.over ? 'w-meta pk-count is-over' : 'w-meta pk-count'}
        aria-hidden="true"
      >
        {quiet ? '' : message}
      </span>
      <span className="pk-visually-hidden" aria-live="polite">
        {quiet ? '' : announced}
      </span>
      {/* A field with two caps always shows BOTH running numbers, quiet or not: the
          writer cannot see how many bytes their Arabic is, and the whole reason the
          second cap is declared is that the two diverge. */}
      {several ? (
        <span className="w-meta pk-count pk-count--second" aria-hidden="true">
          {counts.map((count) => `${count.used.toLocaleString('en-US')} ${countedWord(count)}`).join(' · ')}
        </span>
      ) : null}
    </>
  )
}

/**
 * Whose limit this is, printed under the field it applies to.
 *
 * Precedent: the studio's own shipped premiere row two sections down in
 * `PackagingView`, which prints `profile.premiere.source` verbatim in a
 * `w-note pk-field__note` line under its control (ADR 0144). Same pattern, same
 * class, same posture — the destination's sentence, not ours.
 *
 * It exists because until ADR 0176 every `limitSource` in the profile was reachable
 * only from the Help page. The writer met a number under their field and had to leave
 * the field to find out whose number it was, which is the same defect as a cap living
 * in a hint: the fact is written down and not where the work is.
 */
export function CapSource({ caps }: { caps: readonly LengthCap[] }) {
  const counting = capCountingSentence(caps[0]!)
  return (
    <p className="w-note pk-field__note">
      {caps.map((cap) => cap.limitSource).join(' ')}
      {counting ? ` ${counting}` : ''}
    </p>
  )
}
