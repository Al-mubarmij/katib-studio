/**
 * Katib core: WHAT A SECTION KEEPS ON WORDS OF ITS OWN: the marks that ask for a source (ADR 0257
 * VD-15, `sourceNeeds.ts`), the questions taken from a show's own (ADR 0238, `askedQuestions.ts`),
 * the lines that have other takes (ADR 0262, `lineTakes.ts`), the words that rest on a fact (ADR 0259
 * point 5, `projectFacts.ts`) and the words that stand until a day (point 8, `lastDay.ts`).
 *
 * Each is a property of the section (`need:<id>`, `asked:<id>`, `line:<id>`, `fact:<id>`, `until:<id>`), so it goes where the section goes:
 * the project file, a version, a cut, a copy and a shared project, where a section's record keeps
 * the last value of each property and two people who each add one both keep theirs.
 *
 * This is what the writing itself has to do as it changes, and no more (ADR 0129).
 */
import type { Section } from './document'
import type { TextMark } from './textMarks'
import { captureDurableTextRange, oneEdit, placesOfEdit, rangePrefix, rangeSuffix, reanchorDurableTextRangeAfterEdit, type DurableTextRange } from './textRange'

export interface Pin extends DurableTextRange {
  /** Its place before words of it were cut, so that Undo gives it back whole. */
  whole?: DurableTextRange
  /** Its place as the last of them went, where some had been cut before. */
  last?: DurableTextRange
}

/** A line that has other takes, and the one of them that is told: its words are the page's. */
export interface KeptLine extends Pin {
  told: string
}
/** One take of a line, a property of the section by its own id (`take:<id>`), so that two people who
 *  each keep one both keep theirs. The words of the one that is told follow the page's as they are typed. */
export interface LineTake {
  /** Its line's id. */
  of: string
  words: string
  marks?: TextMark[]
  /** When it was kept, which is its place among the others. */
  at: string
}

/** The take of a line that was told one night, with the words it had then: a property of its row by the
 *  line's id (`tells:<id>`, `nights.ts`). */
export interface ToldTake {
  take: string
  words: string
}
/** What became of a line written after a night: added to the part, kept as a take of one of its lines, or a
 *  part of its own; and which part that is. */
export interface WentLine extends Pin {
  to: 'part' | 'take' | 'new'
  part: string
}

export type PinKey = `need:${string}` | `asked:${string}` | `line:${string}` | `went:${string}` | `fact:${string}` | `until:${string}`
export const isPinKey = (key: string): key is PinKey => /^(need|asked|line|went|fact|until):/.test(key)
/** The usual words of a place that has others until a day, and that day: they go where its mark goes. */
export const isUsualKey = (key: string): key is `usual:${string}` | `ends:${string}` => /^(usual|ends):/.test(key)
export const isCallKey = (key: string): key is `calls:${string}` => key.startsWith('calls:')
export const isAlsoKey = (key: string): key is `also:${string}` => key.startsWith('also:')
export const isTakeKey = (key: string): key is `take:${string}` => key.startsWith('take:')
export const isToldKey = (key: string): key is `tells:${string}` => key.startsWith('tells:')
export const isLine = (pin: Pin): pin is KeptLine => typeof (pin as KeptLine).told === 'string'

/** Does a stored value hold a place in the words? Nothing else is read of a damaged one. */
export const isPin = (value: unknown): value is Pin => {
  const pin = value as Pin | null | undefined
  return typeof pin?.quote === 'string' && Number.isInteger(pin.start) && Number.isInteger(pin.end)
}

/** A section with each of its pins as `place` answers it, or without the ones it answers nothing
 *  for. A line's takes go with it, and the usual words with the ones that stand until a day. `into` is the section they go to, where it is another. */
export function placePins(section: Section, place: <P extends Pin>(pin: P, key: PinKey) => P | null, into = section): Section {
  const next: Record<string, unknown> = { ...into }
  for (const [key, value] of Object.entries(section)) {
    if (!isPinKey(key)) continue
    const pin = isPin(value) ? place(value, key) : null
    if (pin) next[key] = pin
    else delete next[key]
  }
  for (const [key, take] of Object.entries(section)) {
    if (!isTakeKey(key)) continue
    const line = `line:${(take as LineTake | null)?.of}`
    if (line in next) next[key] = take
    // One whose line is not here at all stays: it is somebody's words.
    else if (line in section) delete next[key]
  }
  for (const key of Object.keys(section)) {
    if (!isUsualKey(key)) continue
    const until = `until:${key.slice(key.indexOf(':') + 1)}`
    if (until in next) next[key] = section[key]
    else if (until in section) delete next[key]
  }
  return next as unknown as Section
}

/** A pin at a place in another body that holds its words. */
export const pinAt = <P extends Pin>(pin: P, body: string, start: number, end: number): P | null => {
  // A line may be left with no words: its takes are still under it.
  const at = start === end && isLine(pin)
    ? { start, end, quote: '', prefix: rangePrefix(body, start), suffix: rangeSuffix(body, end), state: 'attached' as const }
    : captureDurableTextRange(body, start, end, pin.id)
  return at && { ...pin, ...at }
}

/** The take of a line that has these words, or the one that was told: two people who step or type at
 *  once may have changed the words and the line apart. */
export const toldBy = (section: Section, line: KeptLine, words: string): string => {
  const has = (id: string) => (section[`take:${id}`] as LineTake | undefined)?.words === words
  if (has(line.told)) return line.told
  return Object.keys(section).find((key) => isTakeKey(key) && section[key]?.of === line.id && has(key.slice(5)))?.slice(5) ?? line.told
}

/** A context shorter than this is all there was: the longest is 32, less a letter that is not cut in two. */
const SHORT = 24

/** Where a line is by what stood round it: from the start, or to the end, where there was no more. */
export function placeBetween({ prefix, suffix }: Pin, body: string): [number, number] | null {
  const before = prefix.length < SHORT ? (body.startsWith(prefix) ? 0 : -1) : body.indexOf(prefix)
  if (before < 0) return null
  const start = before + prefix.length
  const end = suffix.length < SHORT ? (body.endsWith(suffix) ? body.length - suffix.length : -1) : body.indexOf(suffix, start)
  return end < start ? null : [start, end]
}

/**
 * Two people who were apart each put other words where the line stands, and the page has both, one
 * after the other. The told take keeps its own words until the writer types there or tells one.
 */
export const mixed = (section: Section, line: KeptLine): boolean => {
  const own = (section[`take:${line.told}`] as LineTake | undefined)?.words
  return own !== undefined && own !== line.quote && Object.entries(section).some(([key, take]) =>
    isTakeKey(key) && (take as LineTake | null)?.of === line.id && (take as LineTake).words !== '' && line.quote.includes((take as LineTake).words) && !own.includes((take as LineTake).words))
}

/** Shorter words than this stand in many places, and are not looked for among the other sections'. */
const TELLING = 12

/**
 * The words a line had when all of them were deleted at once, and nothing else was: its told take has
 * them still, so that no take goes without a word to its writer, and a paste is known by them. What is
 * typed there next is the take's instead.
 */
export const takenOut = (section: Section, line: KeptLine): string =>
  line.state === 'attached' && line.quote === '' ? ((section[`take:${line.told}`] as LineTake | undefined)?.words ?? '') : ''

/** A section with its lines after an edit: what was typed in one is its told take's. */
export function takesFollow(section: Section, was: Section): Section {
  let next = section
  for (const [key, line] of Object.entries(section)) {
    if (!key.startsWith('line:') || !isPin(line) || !isLine(line) || line.state !== 'attached') continue
    const had = (was[key as `line:${string}`] as KeptLine | undefined)?.quote
    if (line.quote === had) continue
    const take = section[`take:${line.told}`]
    const again = Object.entries(section).some(([other, one]) => isTakeKey(other) && other !== `take:${line.told}` && (one as LineTake).of === line.id && (one as LineTake).words === had)
    if (line.quote === '' && had && had.length >= TELLING && !again) continue
    if (take) next = { ...next, [`take:${line.told}`]: { ...take, words: line.quote } }
  }
  return next
}

/** The words a pin had when all of them were there. */
export const wordsOf = ({ whole, quote }: Pin): string => whole?.quote ?? quote

/** A line whose words are off the page, at words just put in that hold it. */
function lineBack<P extends Pin>(line: P, body: string, from: number, to: number, words = wordsOf(line)): P | null {
  const at = words.trim() ? body.slice(from, to).indexOf(words) : -1
  if (at < 0) return null
  const { whole: _whole, last: _last, ...rest } = line
  return pinAt(rest as P, body, from + at, from + at + words.length)
}

/**
 * A line after an edit within it: unlike a mark on words, the line is a place, and what is typed in it
 * is the told take's. Typing over all of it, on at its end or in it once it is empty is within; before
 * its first letter, or in a new paragraph after its last, is not. Null where the edit was not within.
 */
function lineWithin<P extends Pin>(line: P, before: string, body: string): P | null {
  const { start, end } = line
  if (line.state !== 'attached' || before.slice(start, end) !== line.quote) return null
  const { from, toOld, toNew } = oneEdit(before, body)
  const [first, last] = placesOfEdit(before, body)
  let within = from >= start && toOld <= end
  if (toOld === from) {
    // Put in: where it could have gone in at either edge, it did.
    const at = first <= end && end <= last ? end : from
    within = at >= start && at <= end && (start === end || first > start) && !(at === end && body.startsWith('\n', end))
  } else if (toNew === from) {
    // Taken out: the same words could have gone from a little earlier.
    const at = Math.max(first, Math.min(last, start))
    within ||= at >= start && at + toOld - from <= end
  }
  if (!within) return null
  const { whole: _whole, last: _last, ...rest } = line
  return pinAt(rest as P, body, start, end + body.length - before.length)
}

/**
 * A pin after an edit. It keeps what a cut leaves of its words (ADR 0245 point 2), and goes with
 * the last of them. Words that went come back with an undo, a letter at a time or all at once, and
 * the pin with them: it is told by the words and what stood around them, letter for letter, so the
 * same word written somewhere else is not pinned.
 *
 * Words that stand until a day are a place for as long as somebody writes them again: what is typed on at
 * the end of what is left of them is theirs, so that "Saturday" typed over "Thursday" is all of it.
 */
export function pinAfterEdit<P extends Pin>(pin: P, before: string | undefined, body: string, key: string): P {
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
  if (before !== undefined && isLine(pin)) {
    const { from, toNew } = oneEdit(before, body)
    const line = state === 'detached' ? lineBack(pin, body, from, toNew) : lineWithin(pin, before, body)
    if (line) return line
  }
  if ((whole || isLine(pin)) && state === 'detached') return pin
  if (before !== undefined && whole && key.startsWith('until:') && before.slice(start, end) === quote) {
    const { from, toOld, toNew } = oneEdit(before, body)
    if (toOld === from && placesOfEdit(before, body)[0] <= end && end <= from && !body.slice(end, end + toNew - from).startsWith('\n')) return pinAt(pin, body, start, end + toNew - from) ?? pin
  }
  const next = { ...pin, ...reanchorDurableTextRangeAfterEdit(anchor, before, body, { cut: 'keep' }) }
  if (before !== undefined) {
    const { from, toOld, toNew } = oneEdit(before, body)
    // An edit over all of its words took them, unless it moved them: a word like them further on is not theirs.
    if (from <= start && toOld >= end && !(next.start < toNew && next.end > from)) next.state = 'detached'
  }
  if (next.state !== 'detached' && next.quote.length >= quote.length) return next
  return { ...next, whole: whole ?? anchor, ...(whole && next.state === 'detached' && { last: anchor }) }
}

/**
 * The lines that went with their words from one section to another, a cut and a paste: `sections` with
 * each of them, and its takes, on the section its words are in now. `edited` is the one whose words
 * just changed. The paste may be read before the cut or after it.
 */
export function linesFollow(sections: Section[], edited: string, before: string): Section[] {
  const here = sections.find(({ id }) => id === edited)!
  const { from, toNew } = oneEdit(before, here.body)
  const arrived = here.body.slice(from, toNew)
  let next = sections
  const goes = (line: KeptLine, words: string, was: Section, to: Section, at: number, length: number) => {
    const placed = lineBack({ ...line, state: 'detached' }, to.body, at, at + length, words)
    if (!placed || `line:${line.id}` in to) return
    const own = (pin: Pin) => pin.id === line.id && isLine(pin)
    next = next.map((section) =>
      section.id === was.id ? placePins(section, (pin) => (own(pin) ? null : pin))
      : section.id === to.id ? placePins(was, (pin) => (own(pin) ? (placed as unknown as typeof pin) : null), section)
      : section,
    )
  }
  for (const section of sections) {
    const isHere = section === here
    if (!isHere && arrived.trim().length < 2) continue
    for (const [key, line] of Object.entries(section)) {
      if (!key.startsWith('line:') || !isPin(line) || !isLine(line)) continue
      const words = line.state === 'detached' ? wordsOf(line) : takenOut(section, line)
      if (!words) continue
      if (!isHere) goes(line, words, section, here, from, arrived.length)
      else if (words.length >= TELLING) {
        const [to, other] = sections.filter((one) => one !== here && one.body.includes(words))
        if (to && !other) goes(line, words, here, to, 0, to.body.length)
      }
    }
  }
  return next
}
