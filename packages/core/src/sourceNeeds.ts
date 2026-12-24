/**
 * Katib core: words that still need a source (ADR 0257 VD-15). The writer's own mark, never the
 * studio's opinion of a claim: it stands after the words until a source is linked there, it is
 * taken off, or the words go.
 *
 * It is the section's own field, a property a mark (`need:<id>`), so it goes where the section goes:
 * the project file, a version, a cut, a copy and a shared project, where a section's record keeps
 * the last value of each property and two people who mark one section both keep their marks.
 *
 * This is what the writing itself has to do as it changes, and no more. Marking, the reading of the
 * marks and the hand-off's table are `sourcesOfLines.ts`, loaded when they are used (ADR 0129).
 */
import type { Section } from './document'
import { captureDurableTextRange, oneEdit, reanchorDurableTextRangeAfterEdit, type DurableTextRange } from './textRange'

export interface SourceNeed extends DurableTextRange {
  /** The day it was marked, `YYYY-MM-DD`, on the writer's own calendar. */
  on: string
  /** Why a source is needed, where the writer says. */
  reason?: string
  /** Its place before words of it were cut, so that Undo gives it back whole. */
  whole?: DurableTextRange
}

const KEY = 'need:'
const isNeed = (value: unknown): value is SourceNeed => {
  const need = value as SourceNeed | null | undefined
  return typeof need?.quote === 'string' && typeof need.on === 'string' && Number.isInteger(need.start) && Number.isInteger(need.end)
}

/** A section's marks whose words are on the page, in reading order. A damaged one is none. */
export const sourceNeedsOf = (section: Section): SourceNeed[] =>
  Object.entries(section)
    .flatMap(([key, value]) => (key.startsWith(KEY) && isNeed(value) && value.state === 'attached' ? value : []))
    .sort((a, b) => a.start - b.start)

/** A section with each of its marks as `place` answers it, or without the ones it answers nothing
 *  for. `into` is the section they go to, where it is another. */
export function placeSourceNeeds(section: Section, place: (need: SourceNeed) => SourceNeed | null, into = section): Section {
  const next = { ...into }
  for (const [key, value] of Object.entries(section)) {
    if (!key.startsWith(KEY)) continue
    const need = isNeed(value) ? place(value) : null
    if (need) next[key as `need:${string}`] = need
    else delete next[key as `need:${string}`]
  }
  return next
}

/** A mark at a place in another body that holds its words. */
export const sourceNeedAt = (need: SourceNeed, body: string, start: number, end: number): SourceNeed | null => {
  const at = captureDurableTextRange(body, start, end, need.id)
  return at && { ...need, ...at }
}

/**
 * A mark after an edit. It keeps what a cut leaves of its words (ADR 0245 point 2), and goes with
 * the last of them. Words that went come back with an undo, a letter at a time or all at once, and
 * the mark with them: it is told by the words and what stood around them, letter for letter, so the
 * same word written somewhere else is not marked.
 */
export function sourceNeedAfterEdit(need: SourceNeed, before: string | undefined, body: string): SourceNeed {
  const { on, reason, whole, ...anchor } = need
  if (whole) {
    const at = body.indexOf(whole.prefix + whole.quote + whole.suffix) + whole.prefix.length
    const back = captureDurableTextRange(body, at, at + whole.quote.length, need.id)
    if (back?.quote === whole.quote && back.prefix === whole.prefix && back.suffix === whole.suffix) return { on, ...(reason && { reason }), ...back }
    if (need.state === 'detached') return need
  }
  const next = { ...need, ...reanchorDurableTextRangeAfterEdit(anchor, before, body, { cut: 'keep' }) }
  if (before !== undefined) {
    const { from, toOld, toNew } = oneEdit(before, body)
    // An edit over all of its words took them, unless it moved them: a word like them further on is not theirs.
    if (from <= need.start && toOld >= need.end && !(next.start < toNew && next.end > from)) next.state = 'detached'
  }
  return next.state === 'detached' || next.quote.length < need.quote.length ? { ...next, whole: whole ?? anchor } : next
}

/** A section without the marks a source linked to these words answers. */
export const withoutSourceNeeds = (section: Section, start: number, end: number): Section =>
  placeSourceNeeds(section, (need) => (need.state === 'attached' && need.start < end && need.end > start ? null : need))
