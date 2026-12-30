/**
 * AN EPISODE'S CHAPTERS (ADR 0238 P-4a; `patterns/chapters.md`): its titled parts in the page's
 * order, each with when it starts in the finished audio file.
 *
 * A TIME IS KNOWN when it was read from a list, typed, or kept as it was estimated; it is on the
 * part (`Section.cutAt`), in seconds with any part of a second it came with. EVERY OTHER TIME IS
 * WORKED OUT each time from the planned lengths and is marked ≈ wherever it is shown:
 *   · between two known times the parts share the time there is, by their lengths. A part with no
 *     length takes what the others leave;
 *   · after the last known time they follow it by their lengths, or end at the finished length;
 *   · a part with no length and no known time after it has no time, and neither has any part after
 *     it, since where they start hangs on it.
 * A break counts for its words alone. A host puts its ads in later, so they are never in these times.
 *
 * Two known times can come to stand in the wrong order, by a part dragged after the cut. Both are
 * kept and the row says so (`ChapterRow.before`); no file is made of them until they are right.
 *
 * Every field is read through these functions, so a damaged one is none. Pure. Fetched with the
 * view, never at the start.
 */
import { isFixed } from './cutOrder'
import { heldBeatSecondsIn, insertSectionAt, type Section, type StudioDocument } from './document'
import { cutLengthOf } from './episodes'
import { foldDigitsToWestern } from './numerals'
import { lengthIsApart, MAX_PLANNED_SECONDS, partLength } from './plannedLength'
import type { Format } from './types'

/** When a part starts in the finished file, or none. */
export const cutAtOf = ({ cutAt }: Pick<Section, 'cutAt'>): number | undefined =>
  Number.isFinite(cutAt) && cutAt! >= 0 && cutAt! <= MAX_PLANNED_SECONDS ? cutAt : undefined

/** Is this part a chapter: one with a title, and not a break or a sponsor's read unless chosen. */
export const isChapter = (section: Pick<Section, 'title' | 'role' | 'chapter'>, format: Format | null | undefined): boolean =>
  section.title.trim() !== '' && (typeof section.chapter === 'boolean' ? section.chapter : !isFixed(section, format))

export interface ChapterRow {
  section: Section
  chapter: boolean
  /** When it starts, in seconds, for a chapter with a time. */
  time: number | null
  /** The time is known, and not worked out. */
  known: boolean
  /** How long it runs, to the next chapter or the end; null where either has no time. */
  runs: number | null
  /** How long it runs is worked out. */
  runsAbout: boolean
  /** Its known time is before that of the chapter above it. */
  before: boolean
}

export interface Chapters {
  rows: ChapterRow[]
  /** The end of the file, known or worked out; null where nothing says. */
  length: number | null
  lengthKnown: boolean
  /** The finished length typed is before a chapter's known time. */
  short: boolean
  /** Every chapter's time is known, in order, and there is one. */
  ready: boolean
}

/** Whole seconds, as every time is shown. A sum of parts of a second can fall a hair short. */
export const wholeSeconds = (seconds: number): number => Math.floor(seconds + 1e-6)

export function chaptersOf(doc: StudioDocument, format: Format | null | undefined, wpm: number): Chapters {
  const parts = doc.sections.flatMap((section) => {
    const length = partLength(section, format, wpm, heldBeatSecondsIn(doc, section.id, format))
    if (!length) return []
    const chapter = isChapter(section, format)
    const apart = lengthIsApart(section, format)
    return [{ section, chapter, at: chapter ? cutAtOf(section) : undefined, seconds: apart ? length.words : length.seconds, open: !apart && length.open }]
  })
  const typed = cutLengthOf(doc)
  const latest = Math.max(0, ...parts.map(({ at }) => at ?? 0))
  const short = typed !== undefined && typed < latest
  const end = short ? undefined : typed

  // From one known time to the next, the file's start and end among them.
  const starts: (number | null)[] = parts.map(({ at }) => at ?? null)
  let length: number | null = end ?? null
  const marks = [{ at: 0, time: 0 }, ...parts.flatMap(({ at: time }, at) => (time === undefined || (at === 0 && time === 0) ? [] : [{ at, time }]))]
  marks.forEach((mark, index) => {
    const next = marks[index + 1] ?? (end === undefined ? undefined : { at: parts.length, time: end })
    const upTo = next?.at ?? parts.length
    const run = parts.slice(mark.at, upTo)
    const planned = run.reduce((sum, part) => sum + part.seconds, 0)
    const open = run.filter((part) => part.open).length
    const room = next && next.time >= mark.time ? next.time - mark.time : null
    let [scale, forOpen]: [number, number | null] = [1, null]
    if (room !== null) {
      if (open > 0 && room > planned) forOpen = (room - planned) / open
      else {
        // The planned lengths alone fill it, so a part with none counts as long as they are on average.
        const each = open === 0 ? 0 : planned / (run.length - open) || 1
        const whole = planned + each * open
        scale = whole > 0 ? room / whole : 0
        forOpen = each * scale
      }
    }
    let clock: number | null = mark.time
    run.forEach((part, step) => {
      const at = mark.at + step
      const lasts: number | null = part.open ? forOpen : part.seconds * scale
      // The first part starts the file, whatever its length.
      if (starts[at] === null && clock !== null && (lasts !== null || at === 0)) starts[at] = clock
      clock = clock === null || lasts === null ? null : clock + lasts
    })
    if (!next && length === null) length = clock
  })

  const chapters = parts.flatMap(({ chapter, at }, index) => (chapter ? [{ index, time: starts[index]!, known: at !== undefined }] : []))
  let above: number | undefined
  const rows = parts.map(({ section, chapter, at }, index): ChapterRow => {
    if (!chapter) return { section, chapter, time: null, known: false, runs: null, runsAbout: false, before: false }
    const place = chapters.findIndex((each) => each.index === index)
    const next = chapters[place + 1] ?? { time: length, known: end !== undefined }
    const time = starts[index]!
    const runs = time === null || next.time === null ? null : wholeSeconds(next.time) - wholeSeconds(time)
    const before = at !== undefined && above !== undefined && at < above
    above = at ?? above
    return { section, chapter, time, known: at !== undefined, runs: runs === null || runs < 0 ? null : runs, runsAbout: at === undefined || !next.known, before }
  })
  return {
    rows,
    length: short ? typed : length,
    lengthKnown: typed !== undefined,
    short,
    ready: chapters.length > 0 && rows.every(({ chapter, known, before }) => !chapter || (known && !before)),
  }
}

/** The chapters as a file has them, or null while any time is not the finished file's. */
export function cutChapters(doc: StudioDocument, format: Format | null | undefined): { time: number; title: string }[] | null {
  // At any pace: a known time does not hang on one.
  const { rows, ready } = chaptersOf(doc, format, 150)
  return ready ? rows.flatMap(({ section, chapter, time }) => (chapter ? [{ time: time!, title: section.title.replace(/\s+/g, ' ').trim() }] : [])) : null
}

/* ---- What the writer does ------------------------------------------------------------- */

/** One change to the parts; the document itself where nothing is different. */
function onParts(doc: StudioDocument, change: (section: Section) => Section): StudioDocument {
  let changed = false
  const sections = doc.sections.map((section) => {
    const next = change(section)
    if (next !== section) changed = true
    return next
  })
  return changed ? { ...doc, sections } : doc
}

function withTime(section: Section, seconds: number | null): Section {
  if ((section.cutAt ?? null) === seconds) return section
  const { cutAt: _was, ...rest } = section
  return seconds === null ? rest : { ...rest, cutAt: seconds }
}

/** A chapter or not, kept only where it is other than its job says. */
export function setChapter(doc: StudioDocument, sectionId: string, on: boolean, format: Format | null | undefined): StudioDocument {
  return onParts(doc, (section) => {
    if (section.id !== sectionId) return section
    const { chapter: was, ...rest } = section
    const chosen = on === !isFixed(section, format) ? undefined : on
    return was === chosen ? section : chosen === undefined ? rest : { ...rest, chapter: chosen }
  })
}

/** The times of some parts, by id; null puts a part back to its estimate. With the first time from the
 *  finished file the episode's first chapter is known too, where nothing was said of it: it starts the file. */
export function setCutTimes(doc: StudioDocument, times: ReadonlyMap<string, number | null>, format?: Format | null): StudioDocument {
  const [first] = doc.sections
  const starts = format && first && isChapter(first, format) && cutAtOf(first) === undefined && !times.has(first.id) && [...times.values()].some((time) => time !== null)
  return onParts(doc, (section) => (times.has(section.id) ? withTime(section, times.get(section.id)!) : starts && section === first ? withTime(section, 0) : section))
}

/** The finished length, or null to take it off. */
export function setCutLength(doc: StudioDocument, seconds: number | null): StudioDocument {
  if ((doc.cutSeconds ?? null) === seconds) return doc
  const { cutSeconds: _was, ...rest } = doc
  return seconds === null ? rest : { ...rest, cutSeconds: seconds }
}

/**
 * A chapter nobody had written a part for: a new part with its title and its time, after the chapter
 * it starts in, or before the first. It has that chapter's job where a Format may have several of it,
 * and its share of the length planned for it, so the run of show is as long as it was.
 */
export function addChapter(doc: StudioDocument, format: Format | null | undefined, wpm: number, { id, title, time }: { id: string; title: string; time: number }): StudioDocument {
  const ticked = chaptersOf(doc, format, wpm).rows.filter(({ chapter }) => chapter)
  const inside = ticked.findLast((row) => row.time !== null && wholeSeconds(row.time) <= time)
  const over = inside?.section
  const slot = over && !isFixed(over, format) ? format?.structureTemplate.find(({ role, max }) => role === over.role && max === undefined) : undefined
  const at = doc.sections.indexOf((over ?? ticked[0]?.section)!)
  const made: Section = { id, title: title.replace(/\s+/g, ' ').trim(), body: '', ...(slot && { role: slot.role }) }
  const planned = over && !lengthIsApart(over, format) ? (over.plannedSeconds ?? 0) : 0
  const first = inside?.runs ? Math.round((planned * (time - inside.time!)) / inside.runs) : 0
  const shared = first > 0 && first < planned
  const next = shared ? onParts(doc, (section) => (section === over ? { ...section, plannedSeconds: first } : section)) : doc
  const placed = insertSectionAt(next, shared ? { ...made, plannedSeconds: planned - first } : made, at === -1 ? doc.sections.length : over ? at + 1 : at)
  return setCutTimes(placed, new Map([[id, time]]), format)
}

/** The estimates as they stand, of one chapter or of all, for `setCutTimes`. */
export const estimatesOf = ({ rows }: Chapters, sectionId?: string): Map<string, number> =>
  new Map(rows.flatMap(({ section, time, known }) => (time === null || known || (sectionId !== undefined && section.id !== sectionId) ? [] : [[section.id, wholeSeconds(time)]])))

/** Why a time cannot be a chapter's: it is before the one above it, or before the file starts. */
export type NotATime = 'before-above' | 'before-start'

/** Whether a time can be typed for a chapter: not before the nearest known one above it. */
export function refusedAt({ rows }: Chapters, sectionId: string, seconds: number): NotATime | null {
  if (seconds < 0) return 'before-start'
  const above = rows.slice(0, rows.findIndex(({ section }) => section.id === sectionId)).findLast(({ chapter, known }) => chapter && known)
  return above && seconds < above.time! ? 'before-above' : null
}

/** One chapter and every part after it, with the finished length, moved by some seconds. */
export function shiftFrom(doc: StudioDocument, sectionId: string, by: number): StudioDocument {
  const from = doc.sections.findIndex(({ id }) => id === sectionId)
  if (from === -1 || by === 0) return doc
  const moved = (seconds: number) => Math.max(0, Math.round((seconds + by) * 1000) / 1000)
  const times = new Map(doc.sections.slice(from).flatMap((section) => (cutAtOf(section) === undefined ? [] : [[section.id, moved(section.cutAt!)] as const])))
  const length = cutLengthOf(doc)
  const next = setCutTimes(doc, times)
  return length === undefined ? next : setCutLength(next, moved(length))
}

/* ---- The words of a time ------------------------------------------------------------- */

/** What can stand in a time beside its digits: marks of direction, and nothing else. */
const DIRECTION = /[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g
const CLOCK = /^(?:(\d{1,2})[:;])?(\d{1,3})[:;](\d{2})(?:[.,](\d{1,6}))?$/
/** Hours, minutes, seconds and frames, as Premiere and Descript write them. How long a frame is
 *  the list does not say, so the second it is in is kept. */
const TIMECODE = /^(\d{1,2})[:;](\d{2})[:;](\d{2})[:;](\d{2,3})$/

/** A time as it is typed or listed, in seconds: m:ss, mm:ss or hh:mm:ss, with any part of a second
 *  or frame, in any digits. Null where it cannot be read as one. */
export function readTime(typed: string): number | null {
  const text = foldDigitsToWestern(typed).replace(DIRECTION, '').trim()
  const clock = CLOCK.exec(text)
  const [, hours, minutes, seconds, part] = clock ?? TIMECODE.exec(text) ?? []
  if (minutes === undefined || Number(seconds) > 59 || (hours !== undefined && Number(minutes) > 59)) return null
  const whole = Number(hours ?? 0) * 3600 + Number(minutes) * 60 + Number(seconds)
  const total = clock && part ? Math.round((whole + Number(`0.${part}`)) * 1000) / 1000 : whole
  return total <= MAX_PLANNED_SECONDS ? total : null
}

/** "01:12", or "00:01:12" where the episode is an hour long or more. Rounded down. */
export function formatTime(seconds: number, hours: boolean): string {
  const whole = Math.max(0, wholeSeconds(seconds))
  const two = (n: number) => String(n).padStart(2, '0')
  const minutes = Math.floor(whole / 60)
  return hours || whole >= 3600 ? `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}:${two(whole % 60)}` : `${two(minutes)}:${two(whole % 60)}`
}

/** Do this episode's times need their hours? */
export const needsHours = ({ rows, length }: Chapters): boolean => [length, ...rows.map(({ time }) => time)].some((seconds) => seconds !== null && seconds >= 3600)
