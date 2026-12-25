/**
 * Katib core: words that still need a source (ADR 0257 VD-15). The writer's own mark, never the
 * studio's opinion of a claim: it stands after the words until a source is linked there, it is
 * taken off, or the words go. How it stays on its words is `pins.ts`.
 *
 * Marking, the reading of the marks and the hand-off's table are `sourcesOfLines.ts`, loaded when
 * they are used (ADR 0129).
 */
import type { Section } from './document'
import { isPin, placePins, type Pin } from './pins'

export interface SourceNeed extends Pin {
  /** The day it was marked, `YYYY-MM-DD`, on the writer's own calendar. */
  on: string
  /** Why a source is needed, where the writer says. */
  reason?: string
}

const isNeed = (value: unknown): value is SourceNeed => isPin(value) && typeof (value as SourceNeed).on === 'string'

/** A section's marks whose words are on the page, in reading order. A damaged one is none. */
export const sourceNeedsOf = (section: Section): SourceNeed[] =>
  Object.entries(section)
    .flatMap(([key, value]) => (key.startsWith('need:') && isNeed(value) && value.state === 'attached' ? value : []))
    .sort((a, b) => a.start - b.start)

/** A section with each of its marks as `place` answers it, or without the ones it answers nothing for. */
export const placeSourceNeeds = (section: Section, place: (need: SourceNeed) => SourceNeed | null): Section =>
  placePins(section, (pin, key) => (key.startsWith('need:') ? (isNeed(pin) ? (place(pin) as typeof pin | null) : null) : pin))

/** A section without the marks a source linked to these words answers. */
export const withoutSourceNeeds = (section: Section, start: number, end: number): Section =>
  placeSourceNeeds(section, (need) => (need.state === 'attached' && need.start < end && need.end > start ? null : need))
