/**
 * EACH LINE OF CATCH UP, IN WORDS (ADR 0259 point 7): who, what, where and by when, to somebody who has
 * just come in. The day of a question is in the project's words and numerals, by the project's clock;
 * when something happened is in the studio's (`shared/when.ts`).
 */
import { chromeCount, isolateAuto, isolateLtr, partTitle, type RangeComment, type StudioDocument } from '@katib/core'
import { daysBetween, saidBack, type PageChanged, type Question, type Waiting } from '@katib/core/catchUp'
import { listComma } from '@katib/core/listComma'
import type { Moved, When } from '@katib/core/movedDay'
import type { Day, DayWords } from '@katib/core/posts'
import { hourOfEnds } from '@katib/core/lastDay'
import type { PageSuggestion } from '@katib/core/sharedProject/suggestions'
import { formatFor } from '@katib/packs'
import { DAY, DAY_AND_TIME, TIME, when } from '@/shared/when'
import { endsWords } from '@/shared/outWords'
import { isAgain, type HeldUntil } from './caught'

/** What the words need to know of the project. */
export interface Told {
  pages: ReadonlyMap<string, StudioDocument>
  days: DayWords
  /** Today by the project's clock. */
  today: Day
}

export interface Line {
  key: string
  pageId: string
  title: string
  /** The title is somebody's own words, to run the way they do. */
  typed: boolean
  /** The one of the facts that is whom a question waits for. */
  who?: string
  facts: readonly string[]
  /** The day it is wanted by, or when it happened. */
  at: string
  /** The same without its hour, for a phone. */
  short: string
  late: boolean
}

/** An account that has none, in Version history's words. */
const DELETED = 'A deleted account'
export const titleOf = (page: StudioDocument | undefined) => page?.title.trim() || 'Untitled'
const plural = (count: number, one: string) => `${chromeCount(count)} ${one}${count === 1 ? '' : 's'}`
const quoted = (words: string) => `“${isolateAuto(words.trim() || words)}”`
/** Names in a sentence: "Lina", "Lina and Sami", "Lina, Sami and Hala". */
const listed = (names: readonly string[]) => {
  const all = names.map((name) => isolateAuto(name))
  return all.length < 2 ? (all[0] ?? '') : `${all.slice(0, -1).join(', ')} and ${all.at(-1)}`
}

/** "by today", "by Thursday", "by Dec 20", or "3 days late". */
export function dueWords(by: Day, { days, today }: Pick<Told, 'days' | 'today'>): { text: string; late: boolean } {
  const left = daysBetween(today, by)
  if (left < 0) return { text: `${plural(-left, 'day')} late`, late: true }
  const day = left === 0 ? 'today' : left === 1 ? 'tomorrow' : isolateAuto(left < 7 ? days.named(by) : days.short(by))
  return { text: `by ${day}`, late: false }
}

/** The same of a question: one that was answered or resolved is late no more, and says the day it was wanted by. */
export const dueOf = (page: StudioDocument, comment: RangeComment, told: Pick<Told, 'days' | 'today'>) =>
  !comment.by ? null : comment.state === 'open' && !saidBack(page, comment) ? dueWords(comment.by, told) : { text: `by ${isolateAuto(told.days.short(comment.by))}`, late: false }

/** "10:20 AM", "yesterday, 9:10 PM", "Friday, 10:20 AM" or "Dec 3, 10:20 AM", and the day alone. */
export function momentWords(at: string | number, now = new Date()): { at: string; short: string } {
  const date = new Date(at)
  const midnight = (of: Date) => new Date(of.getFullYear(), of.getMonth(), of.getDate()).getTime()
  const ago = Math.round((midnight(now) - midnight(date)) / 86_400_000)
  const time = when(date, TIME)
  if (ago <= 0) return { at: time, short: time }
  if (ago < 7) {
    const day = ago === 1 ? 'yesterday' : when(date, { weekday: 'long' })
    return { at: `${day}, ${time}`, short: day }
  }
  return { at: when(date, DAY_AND_TIME), short: when(date, DAY) }
}

/** The page, and the part of it where the page has more than one. */
function placeOf(pageId: string, sectionId: string | null, { pages }: Told): string[] {
  const page = pages.get(pageId)
  const section = page && page.sections.length > 1 && page.sections.find(({ id }) => id === sectionId)
  const part = section && partTitle(section, page.sections, formatFor(page.formatId))
  return [titleOf(page), ...(part ? [part] : [])]
}

/** "holds up Strings and Page", of the pages still there. */
export function heldUp({ holds }: Pick<RangeComment, 'holds'>, pages: Told['pages']): string | null {
  const names = (holds ?? []).flatMap((id) => (pages.has(id) ? [titleOf(pages.get(id))] : []))
  return names.length > 0 ? `holds up ${listed(names)}` : null
}

export const suggestsWords = ({ name, added, removed }: Pick<PageSuggestion, 'name' | 'added' | 'removed'>): string => {
  const who = isolateAuto(name || DELETED)
  if (added.trim() && removed.trim()) return `${who} suggests ${quoted(added)} for ${quoted(removed)}`
  return added.trim() ? `${who} suggests adding ${quoted(added)}` : `${who} suggests taking out ${quoted(removed)}`
}

const nameOf = (person: { name: string } | undefined) => isolateAuto(person?.name || DELETED)
/** What somebody did, as a fact of its own: a fact runs the way its first letter does, and this one is the
 *  studio's sentence, whatever the name before it is written in. */
const didWords = (person: { name: string } | undefined, did: string) => isolateLtr(`${nameOf(person)} ${did}`)

/** "Thu Mar 4, 18:00": when a page goes out. */
export const whenWords = ({ day, hour }: When, days: DayWords): string =>
  day === null ? 'no day' : isolateAuto([`${days.weekday(day)} ${days.short(day)}`, ...(hour ? [days.hour(hour)] : [])].join(listComma(days.rtl ? 'ar' : 'en')))

/** "Moved from Mon Mar 1 to Thu Mar 4 by Noura". The hour is said where it changed. */
export function movedWords({ from, to, by }: Moved, days: DayWords): string {
  const who = listed(by.map((name) => name || DELETED))
  if (from.day === to.day && to.day !== null) {
    const hours = [from.hour, to.hour].map((hour) => (hour ? isolateAuto(days.hour(hour)) : 'no hour'))
    return isolateLtr(`Moved from ${hours[0]} to ${hours[1]} on ${whenWords({ ...to, hour: null }, days)} by ${who}`)
  }
  const said = (one: When) => whenWords(from.hour === to.hour ? { ...one, hour: null } : one, days)
  return isolateLtr(`Moved from ${said(from)} to ${said(to)} by ${who}`)
}

export function lineOf(waiting: Waiting, told: Told, mine: boolean): Line {
  const { key, pageId } = waiting
  const line = { key, pageId, late: false }
  if (waiting.kind === 'suggestion')
    return { ...line, title: suggestsWords(waiting.suggestion), typed: false, facts: placeOf(pageId, waiting.suggestion.sectionId, told), ...momentWords(waiting.at) }
  if (waiting.kind === 'moved') return { ...line, title: titleOf(told.pages.get(pageId)), typed: true, facts: [movedWords(waiting.moved, told.days)], ...momentWords(waiting.at) }
  const { comment } = waiting
  const whole = comment.verdict?.whole === true || comment.anchor.sectionId === ''
  const place = placeOf(pageId, whole ? null : comment.anchor.sectionId, told)
  if (waiting.kind === 'mention') return { ...line, title: waiting.text, typed: true, facts: [didWords(waiting, 'mentioned you'), ...place], ...momentWords(waiting.at) }
  if (waiting.kind === 'change')
    return comment.body.trim()
      ? { ...line, title: comment.body, typed: true, facts: [didWords(comment.author, 'asks for a change'), ...place], ...momentWords(waiting.at) }
      : { ...line, title: `${nameOf(comment.author)} asks for a change`, typed: false, facts: place, ...momentWords(waiting.at) }
  const { said } = waiting
  const base = { ...line, title: comment.body, typed: true }
  if (said) {
    const answer = said.verdict === 'approved' ? 'approved it' : said.verdict === 'change' ? 'asked for a change' : `answered ${quoted(said.text)}`
    return { ...base, facts: [didWords(said, answer), ...place], ...momentWords(said.at) }
  }
  const holds = heldUp(comment, told.pages)
  const who = !mine ? comment.for && isolateAuto(comment.for.name) : comment.for && comment.author && comment.for.id !== comment.author.id ? didWords(comment.author, 'asks') : null
  const { text, late } = comment.by ? dueWords(comment.by, told) : { text: '', late: false }
  return { ...base, ...(who && !mine && { who }), facts: [...(who ? [who] : []), ...place, ...(holds ? [holds] : [])], at: text, short: text, late }
}

/** What others did on a page: "Changed by Lina and Sami", "2 comments by Hala", "Approved by Tareq". */
export function changedLine({ pageId, at, wrote, comments, answers, moved }: PageChanged, told: Told): Line {
  const by = (said: string) => answers.flatMap((one) => (one.said === said ? [one.name] : []))
  const approved = by('approved')
  const asked = by('change')
  return {
    key: `changed ${pageId}`,
    pageId,
    title: titleOf(told.pages.get(pageId)),
    typed: true,
    facts: [
      ...(moved ? [movedWords(moved, told.days)] : []),
      ...(wrote.length > 0 ? [`Changed by ${listed(wrote.map((name) => name || DELETED))}`] : []),
      ...(approved.length > 0 ? [`Approved by ${listed(approved)}`] : []),
      ...(asked.length > 0 ? [`Change asked for by ${listed(asked)}`] : []),
      ...comments.map(({ name, count }) => `${plural(count, 'comment')} by ${isolateAuto(name)}`),
    ],
    ...momentWords(at),
    late: false,
  }
}

/** "“Wednesday” for “Thursday”": what goes back, and what it takes the place of. */
export const backWords = ({ until: { words, stands } }: HeldUntil): string => (stands.trim() ? isolateLtr(`${quoted(words)} for ${quoted(stands)}`) : quoted(words))

/** The places that go back together, or one that was written again since: "9 places to put back" once their day
 *  is over, and "9 places" until it. */
export function heldLine(held: readonly HeldUntil[], over: boolean, { days }: Told): Line {
  const [{ page, until }] = held as [HeldUntil]
  const again = over && isAgain(held[0]!)
  const said = [...new Set(held.map(backWords))]
  const pages = [...new Set(held.map((one) => titleOf(one.page)))]
  const at = `until ${isolateAuto(endsWords(until.ends, days))}`
  return {
    key: `until ${again ? until.id : until.ends}`,
    pageId: page.id,
    title: again ? isolateLtr(until.stands.trim() ? `${quoted(until.stands)}, written since` : `${quoted(until.words)}, taken out since`) : `${plural(held.length, 'place')}${over ? ' to put back' : ''}`,
    typed: false,
    facts: [...(again ? [isolateLtr(`${quoted(until.words)} before`)] : said.length < 3 ? said : []), ...(pages.length < 3 ? pages : [plural(pages.length, 'page')])],
    at,
    short: hourOfEnds(until.ends) ? at : `until ${isolateAuto(days.short(until.ends))}`,
    late: false,
  }
}

/** What waits for one person. */
export interface Asked<Entry> {
  key: string
  name: string
  lines: readonly Entry[]
}
/** The questions in `lines` by whom they are for, whose name is said over them and on none, or undefined where
 *  nobody in the project has two. */
export function byPerson<Entry extends Line & { of: object }>(lines: readonly Entry[], members: ReadonlySet<string> | null): Asked<Entry>[] | undefined {
  const people = new Map<string, { key: string; name: string; lines: Entry[] }>()
  let several = false
  for (const line of lines) {
    const { id, name } = (line.of as Question).comment.for!
    const key = id ?? ` ${name}`
    const one = people.get(key) ?? { key, name, lines: [] }
    people.set(key, one)
    if (one.lines.push({ ...line, facts: line.facts.filter((fact) => fact !== line.who) }) > 1 && members?.has(key)) several = true
  }
  return several ? [...people.values()] : undefined
}
