import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type RefObject } from 'react'
import { chromeCount, isolateAuto, type DocumentVersion } from '@katib/core'
import type { HistoryPerson, HistoryVersion } from '@katib/core/sharedProject'
import { cn, autoDir } from '@katib/ui'
import { infoNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { roleLimit } from '@/features/sharing/roleLimits'
import type * as SharingClient from '@/features/sharing/sharingClient'
import { useInlineConfirm } from '@/shared/useInlineConfirm'
import { useInlineRename } from '@/shared/useInlineRename'
import { MoreMenu } from './comments/CommentCard'
import type { MenuBarItem } from './MenuBar'
import type { VersionView } from './VersionLens'
import {
  colorIndex,
  historyList,
  personName,
  restoredName,
  savedBefore,
  savedEntry,
  serverEntry,
  whenLabel,
  type HistoryEntry,
} from './versionHistoryModel'
import './versionHistory.css'
import { FailedLine } from '@/shared/NoticeToast'

/**
 * VERSION HISTORY (S-7, S-14; ADR 0236 §1 point 7) — the panel that takes the right side of
 * the window in place of the Properties dock while it is open, the picked version on the page
 * in the centre (`VersionLens.tsx`). One list by time, newest first, a name above its
 * version's time; in a shared project the people whose changes each version holds, a dot in
 * each one's colour; "Only show named versions" at the top and "Show changes" at the foot.
 * Opening it shows the newest version on the page. Each version's More holds "Restore this
 * version", "Name this version" (typed in place, kept with Enter) or "Rename this version",
 * and, in a writer's own project, the writer's note of what changed.
 *
 * A writer's own project lists the versions the studio keeps on Save, their labels as names,
 * each with its word count and note, and restores one as one more step on the undo stack. A
 * shared project lists the server's history and, beside it in the same list and the same
 * form, the versions kept in the project's records (S-6b's "Offline changes, [time]", the
 * versions it had before it was shared); restoring any of them first keeps the page as it is
 * as a version, so one sentence is true of every restore there. File ▸ Version history ▸ See
 * version history, the project bar's Last edit, the project tree's Versions row, the stale
 * guard's jump and the offline notice's Review open it; Back, at the top left of the page,
 * closes it. Naming the document as it is now is File ▸ Version history ▸ Name current
 * version (`NameCurrentVersionWindow.tsx`).
 *
 * The CHANGE NOTE on a saved version is ADR 0198's: the writer's own account of what changed,
 * which a copy deck's start-here page prints verbatim; its form is the Inspector's comment
 * composer.
 *
 * Precedent: Google Docs' version history, copied from
 * `docs/studio/reference/patterns/version-history-in-a-document.md` (ADR 0237): rows 6 to 16
 * and 22 here, rows 21 and 25 to 27 on the page, with the record's Differences rows.
 */

export interface VersionHistoryPanelProps {
  /** The key of the version whose page is showing, if one is. */
  picked: string | null
  /** A version was picked: show its page. */
  onPick: (view: VersionView) => void
  /** A version was restored: the page shows it now, and the history closes. */
  onRestored: () => void
}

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

/* ---- the panel -------------------------------------------------------------------------- */

/** A dimmed menu row's two fields, from the reason this person may not change the project. */
const limited = (limit: string | null) => (limit === null ? {} : { disabled: true, disabledReason: limit })

/**
 * WHAT CHANGED IN THIS VERSION, in the writer's own words (ADR 0198, roadmap M7): written on
 * purpose, never generated; opened from the version's More; an empty field submitted clears
 * the note.
 */
function VersionNote({ version, onDescribe, onDone }: { version: DocumentVersion; onDescribe: (note: string) => void; onDone: () => void }) {
  const [draft, setDraft] = useState(version.note ?? '')
  return (
    <form
      className="ed-versions-note-form"
      onSubmit={(event) => {
        event.preventDefault()
        onDescribe(draft)
        onDone()
      }}
    >
      {/* The field IS what the writer just asked for; not focusing it drops a keyboard
          user onto <body> (ADR 0044 finding 6), the comment composer's own deliberate site. */}
      <textarea
        className="ed-input ed-versions-note-field"
        // eslint-disable-next-line jsx-a11y/no-autofocus -- the writer asked for this field; see above
        autoFocus
        {...autoDir(draft)}
        aria-label="What changed in this version"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
      />
      <div className="ed-versions-note-actions">
        <button type="submit" className="ed-control ed-control--accent">
          Save
        </button>
        <button type="button" className="ed-control" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  )
}

interface EntryRowProps {
  entry: HistoryEntry
  picked: boolean
  shared: boolean
  limit: string | null
  onPick: () => void
  onName: (name: string) => void
  onRestore: () => void
  onDescribe: (note: string) => void
}

/** The inline confirm of a restore (C-026): the one true sentence about the way back. */
export function RestoreConfirm({ shared, onRestore, onCancel }: { shared: boolean; onRestore: () => void; onCancel: () => void }) {
  return (
    <div className="ed-versions-restore-confirm">
      <p className="w-note ed-versions-restore-note">{restoreSentence(shared)}</p>
      <button type="button" className="ed-control ed-control--accent" onClick={onRestore}>
        Restore
      </button>
      <button type="button" className="ed-control" onClick={onCancel}>
        Cancel
      </button>
    </div>
  )
}

function EntryRow({ entry, picked, shared, limit, onPick, onName, onRestore, onDescribe }: EntryRowProps) {
  const restoreConfirm = useInlineConfirm(onRestore)
  const rename = useInlineRename(entry.name ?? '', onName)
  const [noting, setNoting] = useState(false)
  // A writer's own saved version carries its word count and its note; in a shared project
  // every version takes one form (the audit's finding 4).
  const own = entry.kind === 'saved' && !shared ? entry.version : null
  const note = own?.note ?? ''
  const items: MenuBarItem[] = [
    { kind: 'action', id: 'version.restore', label: 'Restore this version', run: restoreConfirm.request, ...limited(limit) },
    { kind: 'action', id: 'version.name', label: entry.name === null ? 'Name this version' : 'Rename this version', run: rename.start, ...limited(limit) },
  ]
  if (own) items.push({ kind: 'action', id: 'version.note', label: note ? 'Edit what changed' : 'Say what changed', run: () => setNoting(true), ...limited(limit) })
  return (
    <li className={cn('ed-versions-item', picked && 'is-picked')} ref={restoreConfirm.ref as RefObject<HTMLLIElement>}>
      <div className="vh-row">
        {rename.isEditing ? (
          <input
            ref={rename.inputRef}
            className="w-row-title ed-versions-name-input"
            value={rename.draft}
            aria-label="Version name"
            {...autoDir(rename.draft)}
            onChange={(event) => rename.setDraft(event.target.value)}
            onKeyDown={rename.onKeyDown}
            onBlur={rename.commit}
          />
        ) : (
          <button type="button" className="vh-pick" aria-pressed={picked} onClick={onPick}>
            {entry.name !== null && (
              <span className="w-row-title vh-pick-name" {...autoDir(entry.name)}>
                {entry.name}
              </span>
            )}
            <span className={entry.name !== null ? 'w-meta vh-pick-when' : 'w-value vh-pick-when'}>{whenLabel(entry.at)}</span>
          </button>
        )}
        <MoreMenu items={items} />
      </div>
      {entry.kind === 'server' && entry.editors.length > 0 && (
        <ul className="w-meta vh-editors">
          {entry.editors.map((person) => (
            <li key={person.userId}>
              <span className="vh-dot" data-color-index={colorIndex(person.color)} aria-hidden="true" />
              {personName(person)}
            </li>
          ))}
        </ul>
      )}
      {own && <div className="w-meta ed-versions-meta">{chromeCount(own.wordCount)} words</div>}
      {note && (
        <p className="w-prose ed-versions-note-text" {...autoDir(note)}>
          {note}
        </p>
      )}
      {own && noting && <VersionNote version={own} onDescribe={onDescribe} onDone={() => setNoting(false)} />}
      {restoreConfirm.isConfirming && <RestoreConfirm shared={shared} onRestore={restoreConfirm.confirm} onCancel={restoreConfirm.cancel} />}
    </li>
  )
}

export function VersionHistoryPanel({ picked, onPick, onRestored }: VersionHistoryPanelProps) {
  const { entries, shared, limit, problem, loading, failed, retry, older, nameEntry, restoreEntry, describe } = useVersionHistory()
  const [namedOnly, setNamedOnly] = useState(false)
  const [changes, showChanges] = useShowChanges()
  const list = historyList(entries, namedOnly)
  const pick = (entry: HistoryEntry) => onPick({ entry, base: entry.kind === 'saved' ? savedBefore(entry, entries) : null })

  // Step 1: the panel opens with the newest version on the page, once the list is here; a
  // version asked for on the way in (the offline notice's Review) stands instead.
  const opened = useRef(false)
  const newest = loading ? undefined : historyList(entries, false)[0]
  useEffect(() => {
    if (opened.current) return
    if (picked !== null) opened.current = true
    else if (newest) {
      opened.current = true
      onPick({ entry: newest, base: newest.kind === 'saved' ? savedBefore(newest, entries) : null })
    }
  }, [picked, newest, entries, onPick])

  // The list scrolls in the dock's own scrollport; Show changes stays at the dock's foot.
  return (
    <>
      <div className="ed-tabpanel">
        <div className="ed-versions">
          <label className="w-label vh-filter">
            <input type="checkbox" checked={namedOnly} onChange={(event) => setNamedOnly(event.target.checked)} />
            Only show named versions
          </label>
          <FailedLine why={problem} className="vh-problem" />
          {failed && (
            <p className="w-note vh-problem">
              The version history could not be loaded.{' '}
              <button type="button" className="ed-control" onClick={retry}>
                Try again
              </button>
            </p>
          )}
          <ul className="ed-versions-list">
            {list.map((entry) => (
              <EntryRow
                key={entry.key}
                entry={entry}
                picked={picked === entry.key}
                shared={shared}
                limit={limit}
                onPick={() => pick(entry)}
                onName={(name) => nameEntry(entry, name)}
                onRestore={() => restoreEntry(entry, onRestored)}
                onDescribe={(note) => {
                  if (entry.kind === 'saved') describe(entry.version.id, note)
                }}
              />
            ))}
          </ul>
          {loading && <p className="app-shell__view-loading">Opening…</p>}
          {!loading && !shared && list.length === 0 && <p className="w-empty ed-versions-empty">{namedOnly ? 'No named versions yet.' : 'No saved versions yet.'}</p>}
          {older && !namedOnly && (
            <button type="button" className="ed-control vh-more" onClick={older}>
              Show older versions
            </button>
          )}
        </div>
      </div>
      <footer className="vh-foot">
        <label className="w-label vh-filter">
          <input type="checkbox" checked={changes} onChange={(event) => showChanges(event.target.checked)} />
          Show changes
        </label>
      </footer>
    </>
  )
}
