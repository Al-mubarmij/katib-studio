/**
 * Katib core: WORDS WITH A LAST DAY (ADR 0259 point 8). For this week a page says Thursday, and on the
 * Sunday after it is Wednesday again. The page has the words for now; the usual ones are kept under them,
 * with the last day of the others, and go back when somebody presses Put back. Nothing goes back by itself.
 *
 * WHERE THEY ARE KEPT. On a part's own words, as three properties of the part, by one id: `until:<id>` is
 * the place, a mark on the words like the others a part keeps (`pins.ts`), so it moves with them as anybody
 * types, and is cut, split and joined with them; `usual:<id>` is the usual words, and the words that were
 * put there; `ends:<id>` is the last day. Three, because a shared project keeps the last value of each
 * property: somebody who types beside the words while another person changes their day takes nothing away.
 * On any other text of a page (a heading, a title, a translation) they are one of the page's `usual`, by
 * the path of the text.
 *
 * THE LAST DAY is "2027-03-21", all of that day, in the project's own time; or "2027-03-16T12:00", until
 * that hour of it.
 *
 * WRITTEN AGAIN SINCE. Where the page no longer has the words that were put there, both wordings are the
 * writer's to choose from (`changed`), and where the place itself is gone the usual words are still here
 * (`gone`).
 *
 * TWO ON THE SAME WORDS. New words put over words that already have a day join them: the usual words stay
 * the first ones, and the day is the later person's. Two people who were apart and each changed the same
 * word leave both their words on the page, side by side, over the same usual one: they are one place, and
 * it goes back once.
 *
 * Every field is absent until used, and a damaged one is none. Pure, and fetched where it is read.
 */
import type { Section, StudioDocument } from './document'
import { isPin, placeBetween, type Pin } from './pins'
import { captureDurableTextRange, reanchorDurableTextRange, type DurableTextRange } from './textRange'
import { isPath, pathKey, step, textAt, type Path } from './textPaths'

/** The usual words, those put in their place, and when they were. */
export interface UsualWords {
  words: string
  now: string
  at: string
}
/** The same on a text that is not a part's own words, with its place and its day. */
export interface UsualElsewhere extends UsualWords, DurableTextRange {
  in: Path
  ends: string
}

/** One place's words until a day, wherever they are kept. */
export interface HeldUsual extends UsualWords {
  id: string
  path: Path
  ends: string
  pin: Pin
}
/** The same as the page has it now. */
export interface Until extends HeldUsual {
  /** Everything held on this one place: more than one where two people were apart. */
  all: readonly HeldUsual[]
  sectionId?: string
  /** Where the words are in their text, and what they are. At the end of it where the place is gone. */
  start: number
  end: number
  stands: string
  /** They are not the words that were put there. */
  changed: boolean
  gone: boolean
}

const ENDS = /^\d{4}-\d{2}-\d{2}(?:T(?:[01]\d|2[0-3]):[0-5]\d)?$/
export const isEnds = (value: unknown): value is string => typeof value === 'string' && ENDS.test(value) && !Number.isNaN(Date.parse(value.slice(0, 10)))
/** The day and the hour of it, and the two as one. */
export const dayOfEnds = (ends: string): string => ends.slice(0, 10)
export const hourOfEnds = (ends: string): string | null => (ends.length > 10 ? ends.slice(11) : null)
export const endsOf = (day: string, hour: string | null | undefined): string => (hour ? `${day}T${hour}` : day)

/** The minute it is in a time zone, "2027-03-16T12:00"; the device's zone where that one cannot be read. */
export function minuteIn(zone: string | undefined, now: Date): string {
  const read = (timeZone?: string) => {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone, calendar: 'gregory', numberingSystem: 'latn', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(now)
    const of = (type: string) => parts.find((part) => part.type === type)?.value ?? ''
    return `${of('year')}-${of('month')}-${of('day')}T${of('hour')}:${of('minute')}`
  }
  try {
    return read(zone)
  } catch {
    return read()
  }
}
/** Their last day is over, or their hour has come. */
export const isOver = (ends: string, minute: string): boolean => (ends.length > 10 ? minute >= ends : minute.slice(0, 10) > ends)

const isUsual = (value: unknown): value is UsualWords => {
  const usual = value as UsualWords | null | undefined
  return typeof usual?.words === 'string' && typeof usual.now === 'string' && typeof usual.at === 'string'
}

/** What a page keeps of its other texts, without a damaged one. */
export const usualOf = (doc: Pick<StudioDocument, 'usual'>): UsualElsewhere[] => (Array.isArray(doc.usual) ? doc.usual : []).filter((one) => isUsual(one) && isPin(one) && typeof one.id === 'string' && isPath(one.in) && isEnds(one.ends))

/** What one part keeps on its own words. */
export function usualIn(section: Section): HeldUsual[] {
  return Object.keys(section).flatMap((key): HeldUsual[] => {
    if (!key.startsWith('until:')) return []
    const id = key.slice(6)
    const [pin, usual, ends] = [section[`until:${id}`], section[`usual:${id}`], section[`ends:${id}`]]
    // One of them alone is what is left where somebody put the words back while another typed beside them.
    return isPin(pin) && isUsual(usual) && isEnds(ends) ? [{ ...usual, id, path: ['sections', { id: section.id }, 'body'], ends, pin }] : []
  })
}

function placeOf(pin: Pin, text: string): [number, number] | null {
  if (pin.state === 'attached') {
    if (text.slice(pin.start, pin.end) === pin.quote) return [pin.start, pin.end]
    const again = reanchorDurableTextRange(pin, text)
    if (again.state === 'attached') return [again.start, again.end]
  }
  return placeBetween(pin, text)
}

const read = new WeakMap<StudioDocument, readonly Until[]>()
/** Every place of a page that has words until a day, in the order it is read. */
export function untilsOf(doc: StudioDocument): readonly Until[] {
  let held = read.get(doc)
  if (!held) read.set(doc, (held = all(doc)))
  return held
}
function all(doc: StudioDocument): Until[] {
  const place = (one: HeldUsual, text: string, sectionId?: string): Until => {
    const at = placeOf(one.pin, text)
    const [start, end] = at ?? [text.length, text.length]
    const stands = text.slice(start, end)
    return { ...one, all: [one], ...(sectionId !== undefined && { sectionId }), start, end, stands, changed: stands !== one.now, gone: at === null }
  }
  const joined = (list: Until[]) => {
    const kept: Until[] = []
    for (const next of list.sort((a, b) => a.start - b.start || a.end - b.end)) {
      const last = kept.at(-1)
      if (!last || last.gone || next.gone || next.start > last.end || next.words !== last.words) kept.push(next)
      else {
        const later = next.at >= last.at ? next : last
        kept[kept.length - 1] = { ...last, ends: later.ends, all: [...last.all, ...next.all], end: Math.max(last.end, next.end), stands: last.stands + next.stands.slice(Math.max(0, last.end - next.start)), changed: last.changed || next.changed }
      }
    }
    return kept
  }
  const elsewhere = usualOf(doc)
  const texts = new Map<string, HeldUsual[]>()
  for (const { in: path, id, words, now, at, ends, ...pin } of elsewhere) {
    const key = pathKey(path)
    texts.set(key, [...(texts.get(key) ?? []), { id, words, now, at, ends, path, pin: { id, ...pin } }])
  }
  const on = (list: readonly HeldUsual[], sectionId?: string) => {
    const text = textAt(doc, list[0]!.path)
    // A text that is not here is nobody's to put back: its part was cut, and comes back with it.
    return text === undefined ? [] : joined(list.map((one) => place(one, text, sectionId)))
  }
  const sectionIn = (path: Path): string | undefined => {
    if (path[0] === 'sections') return (path[1] as { id: string }).id
    const last = path.at(-1)
    return typeof last === 'string' && doc.sections.some(({ id }) => id === last) ? last : undefined
  }
  const others = [...texts.values()]
  const ofPart = (id: string) => others.filter(([one]) => sectionIn(one!.path) === id)
  return [
    ...others.filter(([one]) => sectionIn(one!.path) === undefined).flatMap((list) => on(list)),
    ...doc.sections.flatMap((section) => {
      const own = usualIn(section)
      return [...ofPart(section.id).flatMap((list) => on(list, section.id)), ...(own.length > 0 ? on(own, section.id) : [])]
    }),
  ]
}

/* ---- Kept, and let go ---------------------------------------------------------------------------- */

const isBody = ([list, one, field]: Path) => list === 'sections' && typeof one === 'object' && field === 'body'

/** The page without what it holds by these ids. */
export function dropUsual(doc: StudioDocument, ids: ReadonlySet<string>): StudioDocument {
  let next = doc
  if (doc.sections.some((section) => Object.keys(section).some((key) => key.startsWith('until:') && ids.has(key.slice(6)))))
    next = { ...next, sections: next.sections.map((section) => Object.fromEntries(Object.entries(section).filter(([key]) => !/^(?:until|usual|ends):/.test(key) || !ids.has(key.slice(key.indexOf(':') + 1)))) as unknown as Section) }
  if (next.usual?.some(({ id }) => ids.has(id))) {
    const { usual, ...rest } = next
    const left = usual.filter(({ id }) => !ids.has(id))
    next = left.length > 0 ? { ...rest, usual: left } : rest
  }
  return next
}

/** The page holding this one, at its place in the words as they are now; the same page where that is gone. */
export function holdUsual(doc: StudioDocument, held: HeldUsual): StudioDocument {
  const { id, path, words, now, at, ends, pin } = held
  const text = textAt(doc, path)
  if (text === undefined) return doc
  const place = placeOf(pin, text)
  const found = place && captureDurableTextRange(text, ...place, id)
  // One whose own words were gone already goes back as it was, with nothing to stand on.
  const next = found ? { ...pin, ...found } : pin
  if (isBody(path)) {
    const sectionId = (path[1] as { id: string }).id
    return { ...doc, sections: doc.sections.map((section) => (section.id === sectionId ? { ...section, [`until:${id}`]: next, [`usual:${id}`]: { words, now, at }, [`ends:${id}`]: ends } : section)) }
  }
  const { whole: _whole, last: _last, ...range } = next
  const one: UsualElsewhere = { ...range, id, in: path, words, now, at, ends }
  return { ...doc, usual: (doc.usual ?? []).some((other) => other.id === id) ? doc.usual!.map((other) => (other.id === id ? one : other)) : [...(doc.usual ?? []), one] }
}

/** A place in a text that holds words of its own, ready to be held (`holdUsual`). */
export function usualAt(text: string, path: Path, start: number, end: number, what: Omit<UsualWords, 'now'> & { id: string; ends: string }): HeldUsual | null {
  const pin = captureDurableTextRange(text, start, end, what.id)
  return pin && { ...what, path, now: pin.quote, pin }
}

/** The same place with the same words, whatever else was typed round them and whatever its day. */
export const sameUsual = (a: HeldUsual, b: HeldUsual): boolean => a.id === b.id && a.pin.quote === b.pin.quote && a.pin.state === b.pin.state && a.words === b.words && a.now === b.now

/** What the page keeps under its words, after an act across the project changed `before` into `after`: words that
 *  were still those put there are the ones that stand now, so nobody is asked about them; and the usual words
 *  take the same change, by their ids. */
export function usualAfter(before: StudioDocument, after: StudioDocument, words: ReadonlyMap<string, string>): StudioDocument {
  const were = new Set(untilsOf(before).flatMap(({ all, changed }) => (changed ? [] : all.map(({ id }) => id))))
  let next = after
  for (const { all, changed, gone, stands } of untilsOf(after))
    for (const held of all) {
      const now = all.length === 1 && changed && !gone && were.has(held.id) ? stands : held.now
      const usual = words.get(held.id) ?? held.words
      if (now !== held.now || usual !== held.words) next = holdUsual(next, { ...held, now, words: usual })
    }
  return next
}

/** What is held on a copy of the page, whose parts and rows stand where the page's do under ids of their own.
 *  A part's own words take theirs with them; a text the copy was made without takes nothing. */
export function usualOnCopy(doc: StudioDocument, copy: StudioDocument, sectionId: (id: string) => string, mint: () => string): UsualElsewhere[] {
  return usualOf(doc).flatMap((one) => {
    let [from, to]: [unknown, unknown] = [doc, copy]
    const path = one.in.map((part) => {
      const next = typeof part === 'string' ? sectionId(part) : { id: (to as readonly { id: string }[] | undefined)?.[(from as readonly { id: string }[] | undefined)?.findIndex?.(({ id }) => id === part.id) ?? -1]?.id ?? '' }
      from = step(from, part)
      to = step(to, next)
      return next
    })
    return typeof to === 'string' ? [{ ...one, id: mint(), in: path }] : []
  })
}
