/**
 * THE SEGMENTED CONTROL ON A PHONE (the phone design's §3.5): 36px tall inside a 48px row, a
 * track of the sunken colour, the chosen segment on the card's colour, the words at 15
 * semibold, at most three segments. Used only where the desk's one dock holds two views of one
 * object: Properties (Inspector · Craft), Review writing (Findings · Rhythm), Comments in a
 * shared project (All comments · For you).
 *
 * It is the studio's one tab strip (`TabStrip`, ADR 0046: one pattern, one implementation),
 * drawn as the platform draws a segmented control: the same tabs, keys and panels the desk's
 * dock has, so a view switched on the phone is the desk's view switched.
 *
 * Precedent: `reference/patterns/controls-on-a-phone.md` (Apple HIG Segmented controls), as
 * the phone design's §3.5 lays it out (`reference/phone-design-2026-09-26/phone-design.md`).
 */
import { TabStrip, type TabSpec } from '@/pages/editor/TabStrip'
import '@/shared/phone/phone.css'

export interface SegmentedControlProps<T extends string> {
  /** The dock's name ("Properties"): the strip's name, and its panels' namespace. */
  container: string
  /** Two or three segments. */
  segments: readonly TabSpec<T>[]
  active: T
  onChange: (segment: T) => void
}

export function SegmentedControl<T extends string>({ container, segments, active, onChange }: SegmentedControlProps<T>) {
  return (
    <div className="phone-segmented">
      <TabStrip container={container} tabs={segments.slice(0, 3)} active={active} onChange={onChange} />
    </div>
  )
}
