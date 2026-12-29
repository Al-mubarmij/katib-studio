/**
 * Katib core: AN ORDER OF PARTS THAT ARE WRITTEN ON ANOTHER PAGE (ADR 0262, SU-2): a set of jokes. Each row
 * of it is a section that stands for a part by its id (`Section.standsFor`) and holds no words, so the part
 * is the one there is: a word changed on it is changed in every order it is in. Order, Undo, a version, a
 * file and a shared project are a section's own.
 *
 * What calls back to what is said once, on the part that calls (`calls:<id>`), and is true in every order.
 */
import { insertSectionAt, reorderSections, type Section, type StudioDocument } from './document'
import { isAlsoKey, isCallKey, type WentLine } from './pins'
import { countWords, runtimeMinutesForText } from './runtime'
import { readChanged } from './rehearsal'
import { sectionReadOf } from './sectionRead'

/** The parts this one calls back to, by id. */
export const callsOf = (section: Section): string[] => Object.keys(section).flatMap((key) => (isCallKey(key) && section[key] ? [key.slice(6)] : []))

/** A part calls back to another, or no longer does. */
export function setCall(doc: StudioDocument, sectionId: string, to: string, calls: boolean): StudioDocument {
  const section = doc.sections.find(({ id }) => id === sectionId)
  if (!section || sectionId === to || callsOf(section).includes(to) === calls) return doc
  const { [`calls:${to}` as const]: _was, ...rest } = section
  const next = (calls ? { ...rest, [`calls:${to}`]: true } : rest) as Section
  return { ...doc, sections: doc.sections.map((one) => (one === section ? next : one)) }
}

/** The rows of an order, each part once: two people may each have put the same one in. */
export function rowsOf({ sections }: Pick<StudioDocument, 'sections'>): { id: string; of: string }[] {
  const seen = new Set<string>()
  return sections.flatMap(({ id, standsFor }) => {
    if (typeof standsFor !== 'string' || seen.has(standsFor)) return []
    seen.add(standsFor)
    return [{ id, of: standsFor }]
  })
}

/** A part put into the order, before a row of it or at the end. One that is there already stays where it is. */
export function putIn(order: StudioDocument, of: string, rowId: string, before?: string): StudioDocument {
  if (order.sections.some(({ standsFor }) => standsFor === of)) return order
  const at = order.sections.findIndex(({ id }) => id === before)
  return insertSectionAt(order, { id: rowId, title: '', body: '', standsFor: of }, at < 0 ? order.sections.length : at)
}

/** A part taken out of the order, every row of it. The page keeps the empty section it was made with. */
export function takeOut(order: StudioDocument, of: string): StudioDocument {
  const sections = order.sections.filter(({ standsFor }) => standsFor !== of)
  return sections.length === order.sections.length ? order : { ...order, sections }
}

/** A row moved to the place of another: after it from above, before it from below (`reorderSections`). A
 *  second row of one part, which is not shown, goes, so it cannot take the place back. */
export function moveIn(order: StudioDocument, id: string, toId: string): StudioDocument {
  const shown = new Set(rowsOf(order).map((row) => row.id))
  const sections = order.sections.filter((section) => section.standsFor === undefined || shown.has(section.id))
  const next = reorderSections(sections.length === order.sections.length ? order : { ...order, sections }, id, toId)
  return next.sections === sections ? order : next
}

export interface LengthOfPart {
  seconds: number
  /** The words' own time, and not one that was read and has the same words still. */
  about: boolean
}

/** How long a part is: the writer's own read of it; with words changed since, at the pace of that read; and
 *  its words at `wpm` until it is read. Null where nothing is written. */
export function lengthOfPart(section: Section, wpm: number): LengthOfPart | null {
  const read = sectionReadOf(section)
  if (read && !readChanged(section, read)) return { seconds: read.seconds, about: false }
  const words = countWords(section.body)
  if (words === 0) return null
  if (read && read.words > 0) return { seconds: Math.round((read.seconds * words) / read.words), about: true }
  return { seconds: Math.round(runtimeMinutesForText(section.body, wpm) * 60), about: true }
}

export interface Call {
  /** The part it calls back to. */
  to: string
  /** Where that stands: told by then, later in the order, or not in it. */
  told: 'before' | 'later' | 'absent'
}
export interface OrderRow {
  id: string
  of: string
  /** The part itself, or null where it is not on its page now. */
  part: Section | null
  start: number
  length: LengthOfPart | null
  calls: Call[]
}

/** The order with each part's start and length, and when it ends. */
export function runOf(order: Pick<StudioDocument, 'sections'>, parts: readonly Section[], wpm: number): { rows: OrderRow[]; ends: number; about: boolean } {
  const held = new Map(parts.map((part) => [part.id, part]))
  const listed = rowsOf(order)
  const place = new Map(listed.map(({ of }, at) => [of, at]))
  let ends = 0
  let about = false
  const rows = listed.map(({ id, of }, at): OrderRow => {
    const part = held.get(of) ?? null
    const length = part && lengthOfPart(part, wpm)
    const start = ends
    ends += length?.seconds ?? 0
    about ||= length?.about === true
    // One that calls a part that is gone from its page has nothing to wait for.
    const calls = part ? callsOf(part).filter((to) => held.has(to)).map((to): Call => ({ to, told: !place.has(to) ? 'absent' : place.get(to)! < at ? 'before' : 'later' })) : []
    return { id, of, part, start, length, calls }
  })
  return { rows, ends, about }
}

/** A copy's rows, calls and ties, pointed at the copy's own parts; one whose part was not copied keeps it. */
export function standingFor(section: Section, copyOf: (id: string) => string | undefined): Section {
  // What is true of another part is held under that part's id.
  const named = Object.keys(section).filter((key) => (isCallKey(key) || isAlsoKey(key)) && section[key])
  // What was added from a night's page is in the copy's own part.
  const went = Object.keys(section).filter((key): key is `went:${string}` => key.startsWith('went:'))
  if (typeof section.standsFor !== 'string' && named.length === 0 && went.length === 0) return section
  const next: Record<string, unknown> = { ...section }
  if (typeof section.standsFor === 'string') next.standsFor = copyOf(section.standsFor) ?? section.standsFor
  for (const key of went) {
    const line: WentLine = section[key]!
    next[key] = { ...line, part: copyOf(line.part) ?? line.part }
  }
  for (const key of named) {
    const at = key.indexOf(':') + 1
    const own = copyOf(key.slice(at))
    if (!own || own === key.slice(at)) continue
    delete next[key]
    next[key.slice(0, at) + own] = true
  }
  return next as unknown as Section
}
