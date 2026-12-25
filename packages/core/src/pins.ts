/**
 * Katib core: WHAT A SECTION KEEPS ON WORDS OF ITS OWN: the marks that ask for a source (ADR 0257
 * VD-15, `sourceNeeds.ts`) and the questions taken from a show's own (ADR 0238, `askedQuestions.ts`).
 *
 * Each is a property of the section (`need:<id>`, `asked:<id>`), so it goes where the section goes:
 * the project file, a version, a cut, a copy and a shared project, where a section's record keeps
 * the last value of each property and two people who each add one both keep theirs.
 *
 * This is what the writing itself has to do as it changes, and no more (ADR 0129).
 */
import type { Section } from './document'
import { captureDurableTextRange, oneEdit, reanchorDurableTextRangeAfterEdit, type DurableTextRange } from './textRange'

export interface Pin extends DurableTextRange {
  /** Its place before words of it were cut, so that Undo gives it back whole. */
  whole?: DurableTextRange
  /** Its place as the last of them went, where some had been cut before. */
  last?: DurableTextRange
}

export type PinKey = `need:${string}` | `asked:${string}`
export const isPinKey = (key: string): key is PinKey => /^(need|asked):/.test(key)

/** Does a stored value hold a place in the words? Nothing else is read of a damaged one. */
export const isPin = (value: unknown): value is Pin => {
  const pin = value as Pin | null | undefined
  return typeof pin?.quote === 'string' && Number.isInteger(pin.start) && Number.isInteger(pin.end)
}

/** A section with each of its pins as `place` answers it, or without the ones it answers nothing
 *  for. `into` is the section they go to, where it is another. */
export function placePins(section: Section, place: <P extends Pin>(pin: P, key: PinKey) => P | null, into = section): Section {
  const next: Record<string, unknown> = { ...into }
  for (const [key, value] of Object.entries(section)) {
    if (!isPinKey(key)) continue
    const pin = isPin(value) ? place(value, key) : null
    if (pin) next[key] = pin
    else delete next[key]
  }
  return next as unknown as Section
}

/** A pin at a place in another body that holds its words. */
export const pinAt = <P extends Pin>(pin: P, body: string, start: number, end: number): P | null => {
  const at = captureDurableTextRange(body, start, end, pin.id)
  return at && { ...pin, ...at }
}

/**
 * A pin after an edit. It keeps what a cut leaves of its words (ADR 0245 point 2), and goes with
 * the last of them. Words that went come back with an undo, a letter at a time or all at once, and
 * the pin with them: it is told by the words and what stood around them, letter for letter, so the
 * same word written somewhere else is not pinned.
 */
export function pinAfterEdit<P extends Pin>(pin: P, before: string | undefined, body: string): P {
  const { whole, last, id, start, end, quote, prefix, suffix, state } = pin
  const anchor: DurableTextRange = { id, start, end, quote, prefix, suffix, state }
  for (const held of [whole, last]) {
    if (!held) continue
    const at = body.indexOf(held.prefix + held.quote + held.suffix) + held.prefix.length
    const back = captureDurableTextRange(body, at, at + held.quote.length, id)
    if (back?.quote !== held.quote || back.prefix !== held.prefix || back.suffix !== held.suffix) continue
    const { whole: _whole, last: _last, ...rest } = pin
    return { ...rest, ...back, ...(held === last && { whole }) } as P
  }
  if (whole && state === 'detached') return pin
  const next = { ...pin, ...reanchorDurableTextRangeAfterEdit(anchor, before, body, { cut: 'keep' }) }
  if (before !== undefined) {
    const { from, toOld, toNew } = oneEdit(before, body)
    // An edit over all of its words took them, unless it moved them: a word like them further on is not theirs.
    if (from <= start && toOld >= end && !(next.start < toNew && next.end > from)) next.state = 'detached'
  }
  if (next.state !== 'detached' && next.quote.length >= quote.length) return next
  return { ...next, whole: whole ?? anchor, ...(whole && next.state === 'detached' && { last: anchor }) }
}
