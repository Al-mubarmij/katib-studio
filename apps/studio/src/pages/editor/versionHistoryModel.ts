/**
 * VERSION HISTORY'S LIST, AS DATA (S-7; ADR 0236 §1 point 7) — one list for every project.
 *
 * Two kinds of version stand in it side by side:
 *  - a SAVED version, one the studio keeps itself (`DocumentVersion`): made on Save and by
 *    "Name this draft" in a writer's own project, as it always was, and, in a shared project,
 *    the one a device keeps of offline work that did not merge ("Offline changes, [time]",
 *    S-6b) or a draft named there. Its name is its label when it has one (`isMilestone`).
 *  - a SERVER version, one of the history snapshots the project server writes (S-3, S-7):
 *    with the people whose changes it holds, each in their colour.
 *
 * Google Docs' version history is the list's shape (grounding part A §7), as the owner passed
 * it on 2026-09-23: named versions first, then every other version grouped by day (Today,
 * Yesterday, then dates), newest first, and "Only show named versions".
 */
import type { DocumentVersion } from '@katib/core'
import type { HistoryPerson, HistoryVersion } from '@katib/core/sharedProject'

export interface SavedEntry {
  readonly kind: 'saved'
  readonly key: string
  /** Milliseconds since the epoch. */
  readonly at: number
  readonly name: string | null
  readonly version: DocumentVersion
}

export interface ServerEntry {
  readonly kind: 'server'
  readonly key: string
  readonly at: number
  readonly name: string | null
  readonly id: number
  readonly editors: readonly HistoryPerson[]
}

export type HistoryEntry = SavedEntry | ServerEntry

/**
 * A named milestone reads as a name; a plain save's label is just its timestamp.
 *
 * Moved here from the Versions tab this panel replaced (P10, ADR 0096): one check, reused
 * rather than written a second time (ADR 0046).
 */
export function isMilestone(version: DocumentVersion): boolean {
  return version.label !== version.createdAt
}

export function savedEntry(version: DocumentVersion): SavedEntry {
  return { kind: 'saved', key: `saved:${version.id}`, at: Date.parse(version.createdAt), name: isMilestone(version) ? version.label : null, version }
}

export function serverEntry(version: HistoryVersion, people: ReadonlyMap<string, HistoryPerson>): ServerEntry {
  return {
    kind: 'server',
    key: `server:${version.id}`,
    at: version.at,
    name: version.name,
    id: version.id,
    editors: version.editors.map((userId) => people.get(userId) ?? { userId, name: '', color: 0 }),
  }
}

/** The five caret colours the page already draws people in (`features/cowriting/cowriting.css`). */
const COLOR_COUNT = 5

/** A person's colour as the page draws it: one of the five, in turn. */
export function colorIndex(color: number): number {
  return ((color % COLOR_COUNT) + COLOR_COUNT) % COLOR_COUNT
}

/** A person's name; an account that was deleted keeps its colour and has none. */
export function personName(person: HistoryPerson): string {
  return person.name.trim() === '' ? 'A deleted account' : person.name
}

function newestFirst(a: HistoryEntry, b: HistoryEntry): number {
  return b.at - a.at || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0)
}

function dayKey(at: number): string {
  const date = new Date(at)
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

/** Today, Yesterday, or the date: the heading of a day's versions. */
export function dayLabel(at: number, now: Date): string {
  if (dayKey(at) === dayKey(now.getTime())) return 'Today'
  const yesterday = new Date(now.getTime())
  yesterday.setDate(yesterday.getDate() - 1)
  if (dayKey(at) === dayKey(yesterday.getTime())) return 'Yesterday'
  const date = new Date(at)
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'long',
    ...(date.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }),
  })
}

/** The time of day, under its day's heading. */
export function timeLabel(at: number): string {
  return new Date(at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

/** The date and the time, where there is no day's heading above it. */
export function whenLabel(at: number): string {
  return new Date(at).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}

/** The name a restore gives the version it makes (the S-7 brief). */
export function restoredName(at: number): string {
  return `Restored from ${whenLabel(at)}`
}

export interface HistoryDay {
  readonly key: string
  readonly label: string
  readonly entries: readonly HistoryEntry[]
}

export interface HistoryGroups {
  readonly named: readonly HistoryEntry[]
  readonly days: readonly HistoryDay[]
}

/** Named versions first, then the others by day, each newest first; only the named ones when
 *  `namedOnly` ("Only show named versions"). */
export function groupHistory(entries: readonly HistoryEntry[], now: Date, namedOnly: boolean): HistoryGroups {
  const sorted = [...entries].sort(newestFirst)
  const named = sorted.filter((entry) => entry.name !== null)
  if (namedOnly) return { named, days: [] }
  const days: { key: string; label: string; entries: HistoryEntry[] }[] = []
  for (const entry of sorted) {
    if (entry.name !== null) continue
    const key = dayKey(entry.at)
    const last = days[days.length - 1]
    if (last && last.key === key) last.entries.push(entry)
    else days.push({ key, label: dayLabel(entry.at, now), entries: [entry] })
  }
  return { named, days }
}

/**
 * The version a picked one is compared with: the one before it of the same kind. A server
 * version's is the server's to give (it sends the version before with it), so only a saved
 * version asks here.
 */
export function savedBefore(entry: SavedEntry, entries: readonly HistoryEntry[]): SavedEntry | null {
  const saved = entries.filter((other): other is SavedEntry => other.kind === 'saved').sort(newestFirst)
  const index = saved.findIndex((other) => other.key === entry.key)
  return index === -1 ? null : (saved[index + 1] ?? null)
}
