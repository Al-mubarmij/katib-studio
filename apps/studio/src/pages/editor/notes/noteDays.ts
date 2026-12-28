/**
 * THE NOTEBOOK'S LIST BY DAY (ADR 0262): today, yesterday, then a month at a time, as Apple Notes groups
 * a list by date. A row says the time while it is one of the first two and the day after that.
 */
import { DAY, DAY_AND_YEAR, TIME, when } from '@/shared/when'

export interface NoteDay<N> {
  label: string
  notes: N[]
}

export const midnight = (at: Date) => new Date(at.getFullYear(), at.getMonth(), at.getDate()).getTime()
/** How many days before `now` a moment was, by the calendar and not by the hour. */
const daysBefore = (at: Date, now: Date) => Math.round((midnight(now) - midnight(at)) / 86_400_000)

export function dayOf(iso: string, now: Date): string {
  const at = new Date(iso)
  const ago = daysBefore(at, now)
  if (ago <= 0) return 'Today'
  if (ago === 1) return 'Yesterday'
  return when(at, at.getFullYear() === now.getFullYear() ? { month: 'long' } : { month: 'long', year: 'numeric' })
}

export function timeOf(iso: string, now: Date): string {
  const at = new Date(iso)
  return when(at, daysBefore(at, now) <= 1 ? TIME : at.getFullYear() === now.getFullYear() ? DAY : DAY_AND_YEAR)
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
