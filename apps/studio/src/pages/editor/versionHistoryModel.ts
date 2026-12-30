/**
 * VERSION HISTORY'S LIST, AS DATA (S-7, S-14; ADR 0236 §1 point 7) — one list for every project.
 *
 * Two kinds of version stand in it:
 *  - a SAVED version, one the studio keeps itself (`DocumentVersion`): made on Save and by
 *    "Name current version" in a writer's own project, and, in a shared project, kept in the
 *    project's records: the one a device keeps of offline work that did not merge ("Offline
 *    changes by [name], [time]", S-6b), and the versions a project had before it was shared. Its name is
 *    its label when it has one (core's `isNamedVersion`).
 *  - a SERVER version, one of the history snapshots the project server writes (S-3, S-7):
 *    with the people whose changes it holds, each in their colour.
 *
 * Google Docs' version history is the list's shape (`reference/patterns/version-history-in-a-document.md`,
 * rows 7 to 11; the audit's finding 10): one list by time, newest first, a name above its
 * version's time, and "Only show named versions".
 */
import { chromeCount, isNamedVersion, type DocumentVersion } from '@katib/core'
import type { HistoryPerson, HistoryVersion } from '@katib/core/sharedProject'
import { formatFor } from '@katib/packs'
import { DAY_AND_TIME, when } from '@/shared/when'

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

export function savedEntry(version: DocumentVersion): SavedEntry {
  return { kind: 'saved', key: `saved:${version.id}`, at: Date.parse(version.createdAt), name: isNamedVersion(version) ? version.label : null, version }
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

/** The five caret colours the page already draws people in (`features/sharing/sharing.css`). */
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

/** What a list with none in it says. A shared project's versions keep themselves. */
export const noVersions = (namedOnly: boolean, shared: boolean): string => (namedOnly ? 'No named versions yet.' : shared ? 'No versions yet.' : 'No saved versions yet.')

/** A version's date and time. */
export function whenLabel(at: number): string {
  return when(at, DAY_AND_TIME)
}

/** The name a restore gives the version it makes (the S-7 brief). */
export function restoredName(at: number): string {
  return `Restored from ${whenLabel(at)}`
}

/** Every version by time, newest first; only the named ones when `namedOnly` ("Only show
 *  named versions"). */
export function historyList(entries: readonly HistoryEntry[], namedOnly: boolean): HistoryEntry[] {
  return [...entries].filter((entry) => !namedOnly || entry.name !== null).sort(newestFirst)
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

/** How long a saved version's writing is, or nothing where its Format's page is its own and has none. */
export const lengthOf = (version: DocumentVersion): string =>
  formatFor(version.snapshot.formatId).ownPage ? '' : `${chromeCount(version.wordCount)} words`
