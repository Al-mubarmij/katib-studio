/**
 * THE ONE BACK CONTROL (ADR 0147; ADR 0046 — one pattern, one implementation).
 *
 * Two surfaces ship the identical back affordance — the project bar's
 * "← <destination>" and the Trash page's "← Your projects" — and each had
 * hand-written the same idiom: a Tooltip whose label is the whole-sentence
 * accessible name, a button carrying that same sentence as its `aria-label`, an
 * `aria-hidden` `←` glyph, and a visible label beside it. The arrow is hidden
 * because a bare "←" in a button's text reads out as "leftwards arrow", and the
 * destination's name alone does not say what pressing it does. TrashPage's copy
 * even claimed "never a second implementation" while being one. This file is now
 * the one home; each caller keeps its own classes (ADR 0039 — classes never move)
 * and passes its own label element.
 *
 * THE RTL CONVENTION, RECORDED HERE FOR THE DAY THE UI CHROME GOES RTL (register
 * found-item F4; corpus: research/rtl-and-localization.md, 2026-08-27 extension).
 * Material and Apple publish the same first-party rule: icons that show direction
 * of movement — back and forward arrows first among them — MIRROR under an RTL
 * layout direction; clocks, physical objects and media-transport glyphs do not.
 * Unlike the path separator's `>`, `←` (U+2190) is NOT a Bidi_Mirrored character,
 * so Unicode does nothing for free here — an authored rule is required. The studio
 * has no RTL UI chrome today (no `document.dir` toggle exists anywhere; only
 * CONTENT goes RTL, via <Bidi>), so the mirror rule is deliberately NOT built —
 * there is nothing real to verify it against. When an RTL chrome ships, the flip
 * lands HERE, once: a transform keyed to the resolved UI direction, the same
 * `scaleX(-1)` mechanism `teleprompter.css`'s `.tp-scroll--mirrored` already uses —
 * never a second hand-drawn glyph. OPEN-QUESTIONS §B15 keeps this from dropping.
 */
import { type ReactNode } from 'react'
import { Tooltip } from './Tooltip'

interface BackControlProps {
  /** The caller's own button class — `ed-back`, `library__back` (ADR 0039). */
  className: string
  /** The whole sentence: what pressing this does, e.g. "Back to your projects". */
  accessibleName: string
  onBack: () => void
  /** The visible label element, with the caller's own class and bidi handling. */
  children: ReactNode
  /**
   * The glyph before the label: the desk's `←` unless a caller draws another. The phone's
   * top bar draws a leading chevron, Apple's Back and Material's up arrow in one
   * (`reference/patterns/the-navigation-stack.md` Elements row 1; ADR 0247).
   */
  glyph?: ReactNode
}

export function BackControl({ className, accessibleName, onBack, children, glyph = '←' }: BackControlProps) {
  return (
    <Tooltip label={accessibleName}>
      <button type="button" className={className} onClick={onBack} aria-label={accessibleName}>
        <span aria-hidden="true">{glyph}</span>
        {children}
      </button>
    </Tooltip>
  )
}
