/**
 * Katib core: A MONTH OF POSTS (ADR 0258). What a post says of its place in the month, what the
 * project says of its days, and the days themselves.
 *
 * A DAY is "2027-03-14" and an HOUR "20:00", in the project's own time and with no zone in them: the
 * writer's 14 March is 14 March for everybody who opens the project. Which time that is, the project
 * keeps once, and it is asked only for what today is.
 *
 * ON A POST: `day`, `hour`, `makes` (who makes its picture or films it), `pinned`, `creator` (whose
 * account it goes out on, by the id of their page), and its stage,
 * which is an episode's own field read by `episodes.ts`. ON A PART: `from`, the day a new bio takes the
 * old one's place. ON THE PROJECT, in its `metadata` beside its
 * language: the note a day carries, the day a week starts on and the time zone. Every one is absent
 * until it is used, and putting it back to nothing takes the key away, so a project with no month is
 * byte for byte what it was. A damaged value reads as none.
 *
 * Gregorian only. Pure: the clock and the zone are handed in. Fetched with a Campaign, never at the
 * start.
 */
import type { Section, StudioDocument } from './document'
import { englishLocale } from './englishLocale'
import { outgoingOf } from './shownNumerals'
import { toNumerals } from './numerals'
import type { ProjectFact, ProjectMetadata } from './project'
import type { Format } from './types'

export type Day = string
/** Sunday is 0, as a date's own `getUTCDay` has it. */
export type WeekStart = 0 | 1 | 6

const DAY = /^\d{4}-\d{2}-\d{2}$/
const HOUR = /^(?:[01]\d|2[0-3]):[0-5]\d$/
const MS = 86_400_000

const at = (day: Day): Date => new Date(`${day}T00:00:00Z`)
const keyOf = (date: Date): Day => date.toISOString().slice(0, 10)

/** A real day, written as the studio writes one. */
export const isDay = (value: unknown): value is Day => typeof value === 'string' && DAY.test(value) && !Number.isNaN(at(value).getTime()) && keyOf(at(value)) === value

export const addDays = (day: Day, by: number): Day => keyOf(new Date(at(day).getTime() + by * MS))
export const weekdayOf = (day: Day): number => at(day).getUTCDay()
/** "2027-03", the month a day is in. */
export const monthOf = (day: Day): string => day.slice(0, 7)
export const addMonths = (month: string, by: number): string => {
  const [year, number] = month.split('-').map(Number) as [number, number]
  return keyOf(new Date(Date.UTC(year, number - 1 + by, 1))).slice(0, 7)
}

/** The weeks a month is drawn in, whole, from the day a week starts on. */
export function weeksOf(month: string, starts: WeekStart): Day[][] {
  const first = `${month}-01`
  let day = addDays(first, -((weekdayOf(first) - starts + 7) % 7))
  const weeks: Day[][] = []
  while (weeks.length === 0 || monthOf(day) === month) {
    weeks.push(Array.from({ length: 7 }, (_, index) => addDays(day, index)))
    day = addDays(day, 7)
  }
  return weeks
}

/** The day it is, in a time zone; the zone of the device where the studio cannot read it. */
export function todayIn(zone: string | undefined, now: Date): Day {
  const read = (timeZone?: string) => {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone, calendar: 'gregory', numberingSystem: 'latn', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now)
    const of = (type: string) => parts.find((part) => part.type === type)?.value ?? ''
    return `${of('year')}-${of('month')}-${of('day')}`
  }
  try {
    return read(zone)
  } catch {
    return read()
  }
}

/** How days are written in a project: its own language's names, and the numerals it shows. */
export interface DayWords {
  /** Its days run from the right. */
  rtl: boolean
  /** "March 2027". */
  month: (month: string) => string
  /** "March", of a day. */
  inMonth: (day: Day) => string
  /** "Sunday 14 March". */
  day: (day: Day) => string
  /** "14 Mar", for a day out of its month and the first of one. */
  short: (day: Day) => string
  /** "14 Mar 2027". */
  dated: (day: Day) => string
  /** "14 March 2027". */
  whole: (day: Day) => string
  /** "14". */
  number: (day: Day) => string
  /** "Sunday". */
  named: (day: Day) => string
  /** "Sun"; `letter`, "S". */
  weekday: (day: Day, letter?: boolean) => string
  /** "20:00" in the numerals of the project. */
  hour: (hour: string) => string
}

export function dayWordsIn(language: string | null | undefined, project: Carrier | null | undefined): DayWords {
  const arabic = language?.split('-')[0] === 'ar'
  const locale = !language || language.split('-')[0] === 'en' ? englishLocale() : arabic ? 'ar' : language
  const chosen = outgoingOf(project).numerals
  const system = chosen === 'context' ? (arabic ? 'arab' : 'latn') : (chosen ?? 'latn')
  const shown = (text: string) => toNumerals(text, system)
  const write = (parts: Intl.DateTimeFormatOptions) => {
    const format = new Intl.DateTimeFormat(locale, { ...parts, calendar: 'gregory', numberingSystem: 'latn', timeZone: 'UTC' })
    return (day: Day) => shown(format.format(at(day)))
  }
  const month = write({ month: 'long', year: 'numeric' })
  const short = write({ weekday: 'short' })
  const letter = write({ weekday: 'narrow' })
  return {
    rtl: arabic,
    month: (of) => month(`${of}-01`),
    inMonth: write({ month: 'long' }),
    day: write({ weekday: 'long', day: 'numeric', month: 'long' }),
    short: write({ day: 'numeric', month: 'short' }),
    dated: write({ day: 'numeric', month: 'short', year: 'numeric' }),
    whole: write({ day: 'numeric', month: 'long', year: 'numeric' }),
    number: (day) => shown(String(Number(day.slice(8)))),
    named: write({ weekday: 'long' }),
    weekday: (day, narrow) => (narrow ? letter : short)(day),
    hour: shown,
  }
}

/* ---- a post ------------------------------------------------------------------------------ */

type Post = Pick<StudioDocument, 'day' | 'hour' | 'makes' | 'pinned' | 'creator' | 'episodeStage' | 'goesTo' | 'leadsTo'>

export const dayOf = ({ day }: Post): Day | null => (isDay(day) ? day : null)
export const hourOf = ({ hour }: Post): string | null => (typeof hour === 'string' && HOUR.test(hour) ? hour : null)
export const makesOf = ({ makes }: Post): string => (typeof makes === 'string' ? makes : '')
export const goesToOf = ({ goesTo }: Post): string => (typeof goesTo === 'string' ? goesTo : '')
export const leadsToOf = ({ leadsTo }: Post): string => (typeof leadsTo === 'string' ? leadsTo : '')
export const isPinned = ({ pinned }: Post): boolean => pinned === true
export const creatorOf = ({ creator }: Post): string | null => (typeof creator === 'string' && creator !== '' ? creator : null)

/** One field set, or taken away with null; the same document where nothing changes. */
function withField<K extends keyof Post>(doc: StudioDocument, field: K, value: StudioDocument[K] | null): StudioDocument {
  if ((doc[field] ?? null) === value) return doc
  const { [field]: _was, ...rest } = doc
  return (value === null ? rest : { ...rest, [field]: value }) as StudioDocument
}

export const setDay = (doc: StudioDocument, day: Day | null): StudioDocument => withField(doc, 'day', isDay(day) ? day : null)
export const setHour = (doc: StudioDocument, hour: string | null): StudioDocument => withField(doc, 'hour', hour !== null && HOUR.test(hour) ? hour : null)
export const setMakes = (doc: StudioDocument, makes: string): StudioDocument => withField(doc, 'makes', makes.trim() ? makes : null)
export const setGoesTo = (doc: StudioDocument, goesTo: string): StudioDocument => withField(doc, 'goesTo', goesTo.trim() ? goesTo : null)
export const setLeadsTo = (doc: StudioDocument, leadsTo: string): StudioDocument => withField(doc, 'leadsTo', leadsTo.trim() ? leadsTo : null)
export const setPinned = (doc: StudioDocument, pinned: boolean): StudioDocument => withField(doc, 'pinned', pinned || null)
export const setCreator = (doc: StudioDocument, creator: string | null): StudioDocument => withField(doc, 'creator', creator || null)

/** A post's stage, read by `episodes.ts`' `stageOf`; the first is what a post has until one is chosen,
 *  and keeps no key. */
export const setPostStage = (doc: StudioDocument, id: string, stages: NonNullable<Format['stages']>): StudioDocument =>
  stages.some((stage) => stage.id === id) ? withField(doc, 'episodeStage', id === stages[0]!.id ? null : id) : doc

/** Posts in the order they go out: by the day, then the hour, one with no hour after those with one. */
export const inOrder = <T extends Post>(posts: readonly T[]): T[] => {
  const when = new Map(posts.map((post) => [post, `${dayOf(post) ?? '~'} ${hourOf(post) ?? '~'}`]))
  return [...posts].sort((a, b) => (when.get(a)! < when.get(b)! ? -1 : when.get(a) === when.get(b) ? 0 : 1))
}

/** The one of `ideas` a post carries: the first a section of it names. */
export const ideaOf = (doc: Pick<StudioDocument, 'sections'>, ideas: readonly string[]): string | null =>
  doc.sections.flatMap(({ threads }) => threads ?? []).find((thread) => ideas.includes(thread)) ?? null

/** The post under another idea, or none, on every section; its other keywords stay. */
export function withIdea(doc: StudioDocument, idea: string | null, ideas: readonly string[]): StudioDocument {
  if (ideaOf(doc, ideas) === idea) return doc
  return {
    ...doc,
    sections: doc.sections.map((section) => {
      const { threads = [], ...rest } = section
      const kept = [...(idea === null ? [] : [idea]), ...threads.filter((thread) => !ideas.includes(thread))]
      return kept.length > 0 ? { ...rest, threads: kept } : rest
    }),
  }
}

/* ---- a bio ------------------------------------------------------------------------------------ */

/** The day a part's words are used from; null is from the start. */
export const fromOf = ({ from }: Pick<Section, 'from'>): Day | null => (isDay(from) ? from : null)

export function setFrom(doc: StudioDocument, sectionId: string, day: Day | null): StudioDocument {
  const next = isDay(day) ? day : null
  if (!doc.sections.some((section) => section.id === sectionId && (section.from ?? null) !== next)) return doc
  return {
    ...doc,
    sections: doc.sections.map((section) => {
      if (section.id !== sectionId) return section
      const { from: _was, ...rest } = section
      return next === null ? rest : { ...rest, from: next }
    }),
  }
}

/** Of several wordings of one thing, the one used on a day: the last to have begun, or, before any has,
 *  the first there is. */
export const wordingOn = <T extends Pick<Section, 'from'>>(wordings: readonly T[], day: Day): T | undefined =>
  wordings.reduce<T | undefined>((best, one) => {
    const from = fromOf(one)
    if (from === null ? best !== undefined : from > day) return best
    return best === undefined || (fromOf(best) ?? '') <= (from ?? '') ? one : best
  }, undefined) ?? wordings[0]

/* ---- the project -------------------------------------------------------------------------- */

interface Carrier {
  metadata?: ProjectMetadata
}

function withFact<T extends Carrier>(project: T, key: ProjectFact, value: unknown): T {
  const { [key]: was, ...rest } = project.metadata ?? {}
  if (was === value) return project
  return { ...project, metadata: value === undefined ? rest : { ...rest, [key]: value } }
}

/** What the days say, by day. */
export function dayNotesOf(project: Carrier | null | undefined): Readonly<Record<Day, string>> {
  const raw = project?.metadata?.dayNotes
  if (typeof raw !== 'object' || raw === null) return {}
  return Object.fromEntries(Object.entries(raw).filter(([day, note]) => isDay(day) && typeof note === 'string' && note.trim() !== ''))
}

export function withDayNote<T extends Carrier>(project: T, day: Day, note: string): T {
  const notes = dayNotesOf(project)
  if ((notes[day] ?? '') === note.trim()) return project
  const { [day]: _was, ...rest } = notes
  const next = note.trim() ? { ...rest, [day]: note.trim() } : rest
  return withFact(project, 'dayNotes', Object.keys(next).length > 0 ? next : undefined)
}

export const weekStartsOf = (project: Carrier | null | undefined): WeekStart | null => {
  const starts = project?.metadata?.weekStarts
  return starts === 0 || starts === 1 || starts === 6 ? starts : null
}
export const withWeekStarts = <T extends Carrier>(project: T, starts: WeekStart | null): T => withFact(project, 'weekStarts', starts ?? undefined)

export const timeZoneOf = (project: Carrier | null | undefined): string | null => {
  const zone = project?.metadata?.timeZone
  return typeof zone === 'string' && zone !== '' ? zone : null
}
export const withTimeZone = <T extends Carrier>(project: T, zone: string | null): T => withFact(project, 'timeZone', zone || undefined)
/** This device's own, for a project that has not said. */
export const zoneHere = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone
