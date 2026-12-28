/**
 * THE NOTEBOOK'S LIST BY DAY (ADR 0262): today, yesterday, then a month at a time, as Apple Notes groups
 * a list by date. A row says the time while it is one of the first two and the day after that. What went
 * out is by month alone, as in Typefully's Published, and its row says the day.
 */
import { DAY, DAY_AND_YEAR, TIME, when } from '@/shared/when'

export interface NoteDay<N> {
  label: string
  notes: N[]
}

export const midnight = (at: Date) => new Date(at.getFullYear(), at.getMonth(), at.getDate()).getTime()
/** How many days before `now` a moment was, by the calendar and not by the hour. */
const daysBefore = (at: Date, now: Date) => Math.round((midnight(now) - midnight(at)) / 86_400_000)

const monthOf = (at: Date, now: Date) => when(at, at.getFullYear() === now.getFullYear() ? { month: 'long' } : { month: 'long', year: 'numeric' })

export function dayOf(iso: string, now: Date): string {
  const at = new Date(iso)
  const ago = daysBefore(at, now)
  return ago <= 0 ? 'Today' : ago === 1 ? 'Yesterday' : monthOf(at, now)
}

export function timeOf(iso: string, now: Date): string {
  const at = new Date(iso)
  return when(at, daysBefore(at, now) <= 1 ? TIME : at.getFullYear() === now.getFullYear() ? DAY : DAY_AND_YEAR)
}

/** The day, said on its own: the time of one of today's, "yesterday", or the day. */
export const dayAlone = (iso: string, now: Date) => (daysBefore(new Date(iso), now) === 1 ? 'yesterday' : timeOf(iso, now))
/** The day it went out: "today", "yesterday", "26 Dec". */
export const outOn = (iso: string, now: Date) => (daysBefore(new Date(iso), now) <= 0 ? 'today' : dayAlone(iso, now))

interface Noted {
  updatedAt: string
  kind: string | null
  publishedAt?: string
}

/** What a row says under its name: "9:20 AM · X · Thread", and of one that is out "X · Thread · 26 Dec". */
export function factsOf({ updatedAt, kind, publishedAt }: Noted, now: Date): string[] {
  if (publishedAt === undefined) return [timeOf(updatedAt, now), ...(kind ? [kind] : [])]
  return [...(kind ? [kind] : []), outOn(publishedAt, now)]
}

/** What went out, the last out first, under its month. */
export function byMonth<N extends Noted>(notes: readonly N[], now: Date): NoteDay<N>[] {
  const months: NoteDay<N>[] = []
  for (const note of notes) {
    const label = monthOf(new Date(note.publishedAt!), now)
    const last = months.at(-1)
    if (last?.label === label) last.notes.push(note)
    else months.push({ label, notes: [note] })
  }
  return months
}

/** The notes as they come, the last written in first, under the day each was. */
export function byDay<N extends { updatedAt: string }>(notes: readonly N[], now: Date): NoteDay<N>[] {
  const days: NoteDay<N>[] = []
  // A month is named once, however many of its notes there are.
  const names = new Map<number, string>()
  const nameOf = (iso: string) => {
    const at = new Date(iso)
    const which = daysBefore(at, now) <= 1 ? midnight(at) : -(at.getFullYear() * 12 + at.getMonth())
    const name = names.get(which) ?? dayOf(iso, now)
    names.set(which, name)
    return name
  }
  for (const note of notes) {
    const label = nameOf(note.updatedAt)
    const last = days.at(-1)
    if (last?.label === label) last.notes.push(note)
    else days.push({ label, notes: [note] })
  }
  return days
}
