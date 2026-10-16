import { describe, expect, it } from 'vitest'
import { createDocument, makeVersion } from '@katib/core'
import { listFormats } from '@katib/packs'
import { historyList, personName, restoredName, savedBefore, savedEntry, serverEntry, whenLabel, type HistoryEntry } from './versionHistoryModel'

/**
 * Version history's list as data (S-7, S-14): one list by time, newest first, the named ones
 * among the rest; "Only show named versions"; a saved version compared with the saved one
 * before it. Google Docs' version history is the shape (`version-history-in-a-document.md`).
 */

const doc = createDocument(listFormats()[0]!, { now: '2026-09-20T09:00:00.000Z' })
const at = (day: number, hour: number) => new Date(2026, 8, day, hour, 0).toISOString()

describe('Version history, as a list', () => {
  const saves = [
    makeVersion(doc, at(24, 11)),
    makeVersion(doc, at(24, 14)),
    makeVersion(doc, at(23, 16)),
    makeVersion(doc, at(20, 10)),
    makeVersion(doc, at(22, 9), 'Offline changes, 09:00'),
  ]
  const server = serverEntry({ id: 7, at: new Date(2026, 8, 24, 12, 0).getTime(), name: null, editors: ['ben', 'gone'] }, new Map([['ben', { userId: 'ben', name: 'Ben', color: 6 }]]))
  const entries: HistoryEntry[] = [...saves.map(savedEntry), server]

  it('lists every version by time, newest first, a named one in its place among the rest', () => {
    expect(historyList(entries, false).map((entry) => entry.at)).toEqual(
      [at(24, 14), at(24, 12), at(24, 11), at(23, 16), at(22, 9), at(20, 10)].map((time) => Date.parse(time)),
    )
    expect(historyList(entries, false)[4]!.name).toBe('Offline changes, 09:00')
  })

  it('shows only the named versions when asked', () => {
    expect(historyList(entries, true).map((entry) => entry.name)).toEqual(['Offline changes, 09:00'])
  })

  it('names a server version\'s editors, each with their colour, one a deleted account', () => {
    expect(server.editors.map(personName)).toEqual(['Ben', 'A deleted account'])
    expect(server.editors[0]!.color).toBe(6)
  })

  it('compares a saved version with the saved one before it, and the first with nothing', () => {
    const oldest = [...saves].sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0]!
    const newest = savedEntry(saves[1]!)
    expect(savedBefore(newest, entries)?.version.id).toBe(saves[0]!.id)
    expect(savedBefore(savedEntry(oldest), entries)).toBeNull()
  })

  it('names a restore after the time of the version it restored', () => {
    const when = new Date(2026, 8, 24, 10, 42).getTime()
    expect(restoredName(when)).toBe(`Restored from ${whenLabel(when)}`)
  })
})
