/**
 * WHAT VERSION HISTORY DOES (S-7, S-14; ADR 0236 §1 point 7), apart from how it is drawn: the
 * acts on a version (name, restore, note), the list the server's history and the project's
 * records make together, and the one switch for "Show changes". The desk's panel
 * (`VersionHistoryPanel.tsx`), the page's lens (`VersionLens.tsx`), Name current version and
 * the phone's screens (`pages/phone/historyAndCuts.tsx`) all read it from here, so the phone
 * loads none of the panel's drawing.
 */
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { isolateAuto } from '@katib/core'
import type { HistoryPerson, HistoryVersion } from '@katib/core/sharedProject'
import { infoNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { roleLimit } from '@/features/sharing/roleLimits'
import type * as SharingClient from '@/features/sharing/sharingClient'
import { restoredName, savedEntry, serverEntry, type HistoryEntry } from './versionHistoryModel'

/** The one sentence a restore asks with, in each kind of project. */
export function restoreSentence(shared: boolean): string {
  return shared ? 'Restore this version? The page as it is now stays in the history.' : 'Restore this version? Your current draft stays one Undo (⌘Z) away.'
}

/* ---- "Show changes" (row 22), one switch for the list and the page ------------------------ */

let changesShown = true
const changesWatchers = new Set<() => void>()
const watchChanges = (watch: () => void) => {
  changesWatchers.add(watch)
  return () => void changesWatchers.delete(watch)
}

/** Whether the page draws the picked version's changes, and the switch that says so. */
export function useShowChanges(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(watchChanges, () => changesShown)
  return [
    on,
    (next) => {
      changesShown = next
      for (const watch of changesWatchers) watch()
    },
  ]
}

/* ---- what Version history does --------------------------------------------------------- */

/** What a version may be named, restored and noted with, for whichever draws it. */
export interface VersionActs {
  /** The open document is in a shared project: the server keeps its history. */
  shared: boolean
  /** Why this person may not name or restore, or null. */
  limit: string | null
  /** What the last act could not do, in the server's words, or null. */
  problem: string | null
  nameEntry: (entry: HistoryEntry, name: string) => void
  /** Restore a version; `onRestored` runs once the page holds it. */
  restoreEntry: (entry: HistoryEntry, onRestored: () => void) => void
  /** Name the document as it is now; what went wrong, or null. */
  nameCurrent: (name: string) => Promise<string | null>
  /** The writer's note of what changed in a saved version. */
  describe: (versionId: string, note: string) => void
}

/** The acts, with what to read again once one of them changed the server's history. */
export function useVersionActs(reload?: () => void): VersionActs & { setProblem: (problem: string | null) => void } {
  const { activeDocument, activeProject, liveRole, restoreVersion, renameVersion, describeVersion, lockDraft, showNotice } = useStudio()
  const documentId = activeDocument?.id ?? null
  // A document in a shared project reads and writes the server's history (S-7).
  const sharedId = liveRole !== null ? (activeProject?.sharedId ?? null) : null
  const [problem, setProblem] = useState<string | null>(null)

  const act = async (run: (client: typeof SharingClient, projectId: string, documentId: string) => Promise<SharingClient.Outcome>): Promise<string | null> => {
    if (sharedId === null || documentId === null) return null
    setProblem(null)
    const client = await import('@/features/sharing/sharingClient')
    const outcome = await run(client, sharedId, documentId)
    if (!outcome.ok) {
      setProblem(outcome.message)
      return outcome.message
    }
    reload?.()
    return null
  }

  return {
    shared: sharedId !== null,
    limit: roleLimit(liveRole, 'edit'),
    problem,
    setProblem,
    nameEntry: (entry, name) => {
      if (entry.kind === 'saved') renameVersion(entry.version.id, name)
      else void act((client, projectId, docId) => client.nameVersion(projectId, docId, entry.id, name))
    },
    restoreEntry: (entry, onRestored) => {
      if (entry.kind === 'server') {
        void act((client, projectId, docId) => client.restoreVersion(projectId, docId, entry.id, restoredName(entry.at))).then((failed) => {
          if (failed === null) onRestored()
        })
        return
      }
      // A restore the Cuts stop says why on this line, where Restore was pressed (ADR 0237 C-4).
      const restore = () => {
        setProblem(null)
        const stopped = restoreVersion(entry.version.id)
        if (stopped !== null) setProblem(stopped)
        else onRestored()
      }
      if (sharedId === null) {
        restore()
        return
      }
      // A version the project keeps in its records: the page as it is now goes into the
      // server's history first, as the server's own restore keeps it (Figma's checkpoint).
      void act((client, projectId, docId) => client.nameVersion(projectId, docId, 'current', '')).then((failed) => {
        if (failed === null) restore()
      })
    },
    nameCurrent: async (name) => {
      if (sharedId === null) {
        lockDraft(name)
        return null
      }
      const failed = await act((client, projectId, docId) => client.nameVersion(projectId, docId, 'current', name))
      if (failed === null) showNotice(infoNotice(`Named ${isolateAuto(name)}.`))
      return failed
    },
    describe: describeVersion,
  }
}

/** A shared document's history, as far as it has been read from the server. */
type ServerHistory =
  | { state: 'loading' }
  | { state: 'failed' }
  | { state: 'ready'; versions: HistoryVersion[]; next: number | null; people: Map<string, HistoryPerson> }

function mergePeople(into: Map<string, HistoryPerson>, people: readonly HistoryPerson[]): Map<string, HistoryPerson> {
  const out = new Map(into)
  for (const person of people) out.set(person.userId, person)
  return out
}

function mergeVersions(into: readonly HistoryVersion[], more: readonly HistoryVersion[]): HistoryVersion[] {
  const byId = new Map(into.map((version) => [version.id, version]))
  for (const version of more) byId.set(version.id, version)
  return [...byId.values()]
}

/**
 * What Version history holds and does, for whichever draws it: this panel on the desk, and a
 * phone's own screens (`pages/phone/historyAndCuts.tsx`).
 */
export interface VersionHistory extends VersionActs {
  /** Every version the list holds: the ones kept in the project, then the server's. */
  entries: HistoryEntry[]
  /** The server's history is on its way. */
  loading: boolean
  /** The server's history could not be read. */
  failed: boolean
  /** Read it again. */
  retry: () => void
  /** Read the next page of older versions, where there is one. */
  older: (() => void) | null
}

export function useVersionHistory(): VersionHistory {
  const { activeDocument, activeProject, liveRole, lastSavedAt, versions } = useStudio()
  const documentId = activeDocument?.id ?? null
  const sharedId = liveRole !== null ? (activeProject?.sharedId ?? null) : null

  const saved = useMemo(
    () => (documentId ? versions(documentId).map(savedEntry) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- lastSavedAt is a memo-bust key: a save writes a version without changing `versions`' identity (the provider's own versionsRev pattern)
    [documentId, versions, lastSavedAt],
  )

  const [server, setServer] = useState<ServerHistory>({ state: 'loading' })
  const request = useRef(0)
  const problemRef = useRef<(problem: string | null) => void>(() => {})
  const load = useCallback(
    async (before: number | null) => {
      if (sharedId === null || documentId === null) return
      const ticket = (request.current += 1)
      const client = await import('@/features/sharing/sharingClient')
      const page = await client.fetchVersions(sharedId, documentId, before)
      if (ticket !== request.current) return
      if (!page) {
        setServer((current) => (before === null || current.state !== 'ready' ? { state: 'failed' } : current))
        if (before !== null) problemRef.current('Older versions could not be loaded. Try again.')
        return
      }
      setServer((current) => {
        const base = before !== null && current.state === 'ready' ? current : { versions: [], people: new Map<string, HistoryPerson>() }
        return {
          state: 'ready',
          versions: mergeVersions(base.versions, [...page.versions, ...(page.named ?? [])]),
          next: page.next,
          people: mergePeople(base.people, page.people),
        }
      })
    },
    [sharedId, documentId],
  )
  const { setProblem, ...acts } = useVersionActs(() => void load(null))
  problemRef.current = setProblem
  useEffect(() => {
    if (sharedId === null) return
    setServer({ state: 'loading' })
    void load(null)
  }, [sharedId, load])

  const entries = useMemo<HistoryEntry[]>(() => {
    if (sharedId === null || server.state !== 'ready') return saved
    return [...saved, ...server.versions.map((version) => serverEntry(version, server.people))]
  }, [saved, sharedId, server])

  return {
    ...acts,
    entries,
    loading: sharedId !== null && server.state === 'loading',
    failed: sharedId !== null && server.state === 'failed',
    retry: () => void load(null),
    older: server.state === 'ready' && server.next !== null ? () => void load(server.next) : null,
  }
}
