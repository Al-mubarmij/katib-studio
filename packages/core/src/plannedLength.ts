/**
 * HOW A PART IS SAID, AND HOW LONG IT IS GIVEN (ADR 0238; `patterns/a-planned-length.md`): a part
 * of an episode is read as written, spoken from what is written, or not written at all, and the
 * writer can give it a time. Rundown Creator's Est. Duration, beside the time its words take.
 *
 * WHICH FORMATS. The ones whose parts say how they are said (`SectionSlot.said`), and no other: a
 * video's parts say nothing, so its times are its words' and its held silence, as they were.
 *
 * ONE CLOCK. A part's time is asked of `sectionPlayableRuntimeMinutes` (`document.ts`), which
 * every place that states one reads, and it asks here.
 */
import type { Section, StudioDocument } from './document'
import { chromeCount, foldDigitsToWestern } from './numerals'
import { formatMinutes, runtimeMinutesForText } from './runtime'
import type { Format, Said } from './types'

/** Do this Format's parts say how they are said, and take a length? */
export const plansLengths = (format: Format | null | undefined): format is Format =>
  format?.structureTemplate?.some((slot) => slot.said) === true

/** The longest a part can be given: a day. */
export const MAX_PLANNED_SECONDS = 24 * 60 * 60

/** The length typed for a part, or none. A damaged one is none: a file with it still opens. */
export function plannedSecondsOf({ plannedSeconds }: Pick<Section, 'plannedSeconds'>): number | undefined {
  return Number.isInteger(plannedSeconds) && plannedSeconds! >= 0 && plannedSeconds! <= MAX_PLANNED_SECONDS ? plannedSeconds : undefined
}

/** How a part is said, or null for one nobody says (what the guest is told, the episode's place
 *  in its template) and in a Format that does not ask. */
export function saidOf(section: Pick<Section, 'role' | 'spoken'>, format: Format | null | undefined): Said | null {
  if (!plansLengths(format)) return null
  const said = format.structureTemplate.find((slot) => slot.role === section.role)?.said
  if (said === 'never') return null
  const { spoken } = section
  return spoken === 'read' || spoken === 'notes' || spoken === 'free' ? spoken : (said ?? 'read')
}

/** Is this part's length something else's, a break's ads, with any words in it adding their own? */
export const lengthIsApart = (section: Pick<Section, 'role'>, format: Format | null | undefined): boolean =>
  format?.structureTemplate?.some((slot) => slot.role === section.role && slot.lengthApart) === true

export interface PartLength {
  said: Said
  /** The time it counts for. */
  seconds: number
  /** The length typed for it. */
  planned?: number
  /** How long its words take to read. */
  words: number
  /** Nothing says how long it is: spoken from notes or unscripted, or a break, and no length typed. */
  open: boolean
}

/**
 * How long a part is: the length typed for it, or, for one read word for word, its words at the
 * pace with any held silence in them. A break's length is the ads', so its words add their own.
 */
export function partLength(section: Section, format: Format | null | undefined, wpm: number, heldSeconds = 0): PartLength | null {
  const said = saidOf(section, format)
  if (said === null) return null
  const planned = plannedSecondsOf(section)
  const words = runtimeMinutesForText(section.body, wpm) * 60 + heldSeconds
  const apart = lengthIsApart(section, format)
  const open = planned === undefined && (apart || said !== 'read')
  const seconds = apart ? (planned ?? 0) + words : (planned ?? (said === 'read' ? words : 0))
  return { said, seconds, words, open, ...(planned === undefined ? {} : { planned }) }
}

/** How a part is said, as every surface and the run of show's files name it. */
export const SAID: Readonly<Record<Said, string>> = { read: 'Word for word', notes: 'From notes', free: 'Unscripted' }

/** The time, and "≈" before it while it is the words' own. Null where nothing says how long. */
export const timeOf = (length: PartLength): string | null =>
  length.open && length.seconds === 0 ? null : `${length.planned === undefined ? '≈ ' : ''}${formatLength(length.seconds)}`

/** How many parts nothing gives a length. */
export const partsWithNoLength = (doc: StudioDocument, format: Format | null | undefined): number =>
  doc.sections.filter((section) => partLength(section, format, 1)?.open).length

/** An episode's length, as the status bar says it: "38 min planned, 2 with no length · 640 words".
 *  A page measured in words says those alone, and so does one with parts nobody says: a template,
 *  whose episode is not in it. */
export function formatPlanned(doc: StudioDocument, format: Format | null | undefined, words: number, minutes: number): string {
  const open = partsWithNoLength(doc, format)
  const count = `${chromeCount(words)} word${words === 1 ? '' : 's'}`
  return format?.lengthUnit === 'words' || format?.structureTemplate.some((slot) => slot.said === 'never') ? count : `${formatMinutes(minutes)} planned${open > 0 ? `, ${open} with no length` : ''} · ${count}`
}

/** How a part is said, kept only where it is other than its Format says a part of its role is. */
export function setSaid(doc: StudioDocument, sectionId: string, said: Said, format: Format | null | undefined): StudioDocument {
  return onSection(doc, sectionId, (section) => {
    const { spoken: _before, ...rest } = section
    return said === saidOf(rest, format) ? rest : { ...rest, spoken: said }
  })
}

/** The length of a part, or null to take it off. */
export function setPlannedSeconds(doc: StudioDocument, sectionId: string, seconds: number | null): StudioDocument {
  return onSection(doc, sectionId, (section) => {
    const { plannedSeconds: _before, ...rest } = section
    return seconds === null ? rest : { ...rest, plannedSeconds: seconds }
  })
}

/** Two parts joined: the time of one is added to the other's, so the episode is as long as it was. */
export const joinedLength = (first: Section, second: Section): number | undefined => {
  const [a, b] = [plannedSecondsOf(first), plannedSecondsOf(second)]
  return a === undefined ? b : a + (b ?? 0)
}

function onSection(doc: StudioDocument, sectionId: string, change: (section: Section) => Section): StudioDocument {
  let changed = false
  const sections = doc.sections.map((section) => {
    if (section.id !== sectionId) return section
    const next = change(section)
    if (next.spoken === section.spoken && next.plannedSeconds === section.plannedSeconds) return section
    changed = true
    return next
  })
  return changed ? { ...doc, sections } : doc
}

/**
 * A typed length in seconds: 8 is eight minutes, 8:30 eight and a half, 0:45 seconds, 1:05:00 over
 * an hour, in any of the digits a writer types. Null where it cannot be read as one.
 */
export function readLength(typed: string): number | null {
  const text = foldDigitsToWestern(typed).trim()
  if (/^\d+(\.\d+)?$/.test(text)) return withinADay(Math.round(Number(text) * 60))
  const parts = /^(?:(\d+):)?(\d+):(\d{2})$/.exec(text)
  if (!parts) return null
  const [, hours, minutes, seconds] = parts
  if (Number(seconds) > 59 || (hours !== undefined && Number(minutes) > 59)) return null
  return withinADay(Number(hours ?? 0) * 3600 + Number(minutes) * 60 + Number(seconds))
}

/** A length as it is typed: "8:30", "1:05:00". */
export function formatLength(seconds: number): string {
  const whole = Math.max(0, Math.round(seconds))
  const two = (n: number) => String(n).padStart(2, '0')
  const minutes = Math.floor(whole / 60)
  return whole < 3600 ? `${minutes}:${two(whole % 60)}` : `${Math.floor(minutes / 60)}:${two(minutes % 60)}:${two(whole % 60)}`
}

const withinADay = (seconds: number) => (seconds <= MAX_PLANNED_SECONDS ? seconds : null)
