import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { chromeCount, type DocumentVersion } from '@katib/core'
import type { HistoryPerson, HistoryVersion } from '@katib/core/sharedProject'
import { cn, autoDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { roleLimit } from '@/features/sharing/roleLimits'
import type * as SharingClient from '@/features/sharing/sharingClient'
import { Tooltip } from '@/shared/Tooltip'
import { useInlineConfirm } from '@/shared/useInlineConfirm'
import { useInlineRename } from '@/shared/useInlineRename'
import {
  colorIndex,
  groupHistory,
  personName,
  restoredName,
  savedEntry,
  serverEntry,
  timeLabel,
  whenLabel,
  type HistoryEntry,
} from './versionHistoryModel'
import './versionHistory.css'

/**
 * VERSION HISTORY (S-7; ADR 0236 §1 point 7, the checkpoint's screen 11) — the Properties
 * dock's version tab, one panel for every project. Named versions first, then every other
 * version grouped by day (Today, Yesterday, then dates), each with its time and, in a shared
 * project, a dot in each editor's colour with their name; "Only show named versions";
 * picking a version shows its page in the centre, read-only (`VersionLens.tsx`); the picked
 * version offers "Name this version" and "Restore this version". A writer's own project lists
 * the versions the studio keeps on Save, their labels as names, without colours, and names
 * and restores them as it always did; a shared project lists the server's history beside the
 * versions kept in the project (S-6b's "Offline changes, [time]", a draft named there), and
 * restoring one of the server's adds a version named "Restored from [time]" and deletes none.
 * It replaces the Versions tab and the History comparison; File ▸ Version history, File ▸
 * Name this draft…, the project tree's Versions row, the stale guard's jump and the offline
 * notice's Compare all open it.
 *
 * The CHANGE NOTE on a saved version is ADR 0198's, unchanged: the writer's own account of
 * what changed, which a copy deck's start-here page prints verbatim; its form is the
 * Inspector's comment composer.
 *
 * Precedent: Google Docs' version history panel — its list by time, "Only show named
 * versions", "Name this version", "Restore this version" and each editor's colour — with
 * Figma's and Notion's restore that keeps what it replaces (reference/shared-projects-grounding-2026-09-23.md
 * part A §7), set in the studio's own right-hand dock beside the Inspector, After Effects'
 * Properties panel (research/inspector-and-properties-panels.md).
 */

export interface VersionHistoryPanelProps {
  /** The key of the version whose page is showing, if one is. */
  picked: string | null
  /** A version was picked: show its page. `entries` is every version the list holds. */
  onPick: (entry: HistoryEntry, entries: readonly HistoryEntry[]) => void
  /** A version was restored: the page shows it now. */
  onRestored: () => void
  /** File ▸ Name this draft… asked for the name field (the Craft tab's reveal shape). */
  revealLockDraft?: { token: number } | null
  onLockDraftRevealed?: () => void
}

// The fallback when the field is submitted blank — the studio's own "Untitled project"/
// "Untitled material" family (ADR 0134 retired the word Lock from the wording; the class
// names are code, not labels, and stay).
export const DEFAULT_DRAFT_NAME = 'Untitled draft'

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
 * Type a name, press Enter or the button — A REAL FORM (F4), carried over from the Versions
 * tab unchanged: a text field and a submit button submit on Enter with no key handler, the
 * comment composer's own shape.
 */
function NameDraftBar({ onName, inputRef }: { onName: (label: string) => void; inputRef: RefObject<HTMLInputElement | null> }) {
  const [name, setName] = useState('')
  return (
    <form
      className="ed-versions-lockbar"
      onSubmit={(event) => {
        event.preventDefault()
        onName(name.trim() || DEFAULT_DRAFT_NAME)
        setName('')
      }}
    >
      <input
        ref={inputRef}
        className="ed-input ed-versions-lock-input"
        value={name}
        aria-label="Name this draft"
        placeholder="Name this draft"
        {...autoDir(name)}
        onChange={(event) => setName(event.target.value)}
      />
      <button type="submit" className="ed-control ed-control--accent ed-versions-lock-btn">
        Name this draft
      </button>
    </form>
  )
}

/** A control a role may not use: it stays, unavailable, with the reason on hover (S-6b). */
function Action({ limit, className, label, run }: { limit: string | null; className: string; label: string; run: () => void }) {
  if (limit === null) {
    return (
      <button type="button" className={cn('ed-control', className)} onClick={run}>
        {label}
      </button>
    )
  }
  return (
    <Tooltip label={limit}>
      <button type="button" className={cn('ed-control', className)} aria-disabled onClick={() => {}}>
        {label}
      </button>
    </Tooltip>
  )
}

/**
 * WHAT CHANGED IN THIS VERSION, in the writer's own words (ADR 0198, roadmap M7), carried over
 * from the Versions tab: written on purpose, never generated; closed until asked for; an
 * empty field submitted clears the note.
 */
function VersionNote({ version, limit, onDescribe }: { version: DocumentVersion; limit: string | null; onDescribe: (note: string) => void }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(version.note ?? '')
  const note = version.note ?? ''
  if (editing) {
    return (
      <form
        className="ed-versions-note-form"
        onSubmit={(event) => {
          event.preventDefault()
          onDescribe(draft)
          setEditing(false)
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
          <button
            type="button"
            className="ed-control"
            onClick={() => {
              setDraft(note)
              setEditing(false)
            }}
          >
            Cancel
          </button>
        </div>
      </form>
    )
  }
  return (
    <Action
      limit={limit}
      className="ed-versions-note-btn"
      label={note ? 'Edit what changed' : 'Say what changed'}
      run={() => {
        setDraft(note)
        setEditing(true)
      }}
    />
  )
}

interface EntryRowProps {
  entry: HistoryEntry
  picked: boolean
  limit: string | null
  /** The version's day stands above it: show only its time. */
  underDay: boolean
  onPick: () => void
  onName: (name: string) => void
  onRestore: () => void
  onDescribe: (note: string) => void
}

function EntryRow({ entry, picked, limit, underDay, onPick, onName, onRestore, onDescribe }: EntryRowProps) {
  // Restore asks once, in place, with the one true sentence about the way back (C-026): a
  // saved version's restore is one more step on the undo stack; a server version's adds a
  // version on top, so the page as it is now stays in the history.
  const restoreConfirm = useInlineConfirm(onRestore)
  const rename = useInlineRename(entry.name ?? '', onName)
  const when = underDay ? timeLabel(entry.at) : whenLabel(entry.at)
  const note = entry.kind === 'saved' ? (entry.version.note ?? '') : ''
  return (
    <li className={cn('ed-versions-item', picked && 'is-picked')} ref={restoreConfirm.ref as RefObject<HTMLLIElement>}>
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
          <span className={entry.name !== null ? 'w-meta vh-pick-when' : 'w-value vh-pick-when'}>{when}</span>
        </button>
      )}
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
      {entry.kind === 'saved' && (
        <div className="w-meta ed-versions-meta">{chromeCount(entry.version.wordCount)} words</div>
      )}
      {note && (
        <p className="w-prose ed-versions-note-text" {...autoDir(note)}>
          {note}
        </p>
      )}
      {picked && (
        <div className="vh-actions">
          {!rename.isEditing && (
            <Action limit={limit} className="vh-name-btn" label={entry.name === null ? 'Name this version' : 'Rename this version'} run={rename.start} />
          )}
          {restoreConfirm.isConfirming ? (
            <div className="ed-versions-restore-confirm">
              <p className="w-note ed-versions-restore-note">
                {entry.kind === 'saved'
                  ? 'Restore this version? Your current draft stays one Undo (⌘Z) away.'
                  : 'Restore this version? The page as it is now stays in the history.'}
              </p>
              <button type="button" className="ed-control ed-control--accent" onClick={restoreConfirm.confirm}>
                Restore
              </button>
              <button type="button" className="ed-control" onClick={restoreConfirm.cancel}>
                Cancel
              </button>
            </div>
          ) : (
            <Action limit={limit} className="ed-versions-restore" label="Restore this version" run={restoreConfirm.request} />
          )}
          {entry.kind === 'saved' && <VersionNote version={entry.version} limit={limit} onDescribe={onDescribe} />}
        </div>
      )}
    </li>
  )
}

/**
 * What Version history holds and does, for whichever draws it: this panel on the desk, and a
 * phone's own screens (`pages/phone/historyAndCuts.tsx`).
 */
export interface VersionHistory {
  /** Every version the list holds: the ones kept in the project, then the server's. */
  entries: HistoryEntry[]
  /** Why this person may not name or restore, or null. */
  limit: string | null
  /** What the last act could not do, in the server's words, or null. */
  problem: string | null
  /** The server's history is on its way. */
  loading: boolean
  /** The server's history could not be read. */
  failed: boolean
  /** Read it again. */
  retry: () => void
  /** Read the next page of older versions, where there is one. */
  older: (() => void) | null
  nameEntry: (entry: HistoryEntry, name: string) => void
  /** Restore a version; `onRestored` runs once the page holds it. */
  restoreEntry: (entry: HistoryEntry, onRestored: () => void) => void
  /** The writer's note of what changed in a saved version. */
  describe: (versionId: string, note: string) => void
  /** Name the draft as it stands. */
  lockDraft: (label: string) => void
}

export function useVersionHistory(): VersionHistory {
  const { activeDocument, activeProject, liveRole, lastSavedAt, versions, restoreVersion, renameVersion, describeVersion, lockDraft } = useStudio()
  const documentId = activeDocument?.id ?? null
  // A document in a shared project reads the server's history as well (S-7).
  const sharedId = liveRole !== null ? (activeProject?.sharedId ?? null) : null
  const limit = roleLimit(liveRole, 'edit')
  const [problem, setProblem] = useState<string | null>(null)

  const saved = useMemo(
    () => (documentId ? versions(documentId).map(savedEntry) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- lastSavedAt is a memo-bust key: a save writes a version without changing `versions`' identity (the provider's own versionsRev pattern)
    [documentId, versions, lastSavedAt],
  )

  const [server, setServer] = useState<ServerHistory>({ state: 'loading' })
  const request = useRef(0)
  const load = useCallback(
    async (before: number | null) => {
      if (sharedId === null || documentId === null) return
      const ticket = (request.current += 1)
      const client = await import('@/features/sharing/sharingClient')
      const page = await client.fetchVersions(sharedId, documentId, before)
      if (ticket !== request.current) return
      if (!page) {
        setServer((current) => (before === null || current.state !== 'ready' ? { state: 'failed' } : current))
        if (before !== null) setProblem('Older versions could not be loaded. Try again.')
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
  useEffect(() => {
    if (sharedId === null) return
    setServer({ state: 'loading' })
    void load(null)
  }, [sharedId, load])

  const entries = useMemo<HistoryEntry[]>(() => {
    if (sharedId === null || server.state !== 'ready') return saved
    return [...saved, ...server.versions.map((version) => serverEntry(version, server.people))]
  }, [saved, sharedId, server])

  const act = async (run: (client: typeof SharingClient) => Promise<SharingClient.Outcome>): Promise<boolean> => {
    setProblem(null)
    const client = await import('@/features/sharing/sharingClient')
    const outcome = await run(client)
    if (!outcome.ok) {
      setProblem(outcome.message)
      return false
    }
    await load(null)
    return true
  }

  const nameEntry = (entry: HistoryEntry, name: string) => {
    if (entry.kind === 'saved') {
      renameVersion(entry.version.id, name)
      return
    }
    if (sharedId === null || documentId === null) return
    void act((client) => client.nameVersion(sharedId, documentId, entry.id, name))
  }

  const restoreEntry = (entry: HistoryEntry, onRestored: () => void) => {
    if (entry.kind === 'saved') {
      restoreVersion(entry.version.id)
      onRestored()
      return
    }
    if (sharedId === null || documentId === null) return
    void act((client) => client.restoreVersion(sharedId, documentId, entry.id, restoredName(entry.at))).then((restored) => {
      if (restored) onRestored()
    })
  }

  return {
    entries,
    limit,
    problem,
    loading: sharedId !== null && server.state === 'loading',
    failed: sharedId !== null && server.state === 'failed',
    retry: () => void load(null),
    older: server.state === 'ready' && server.next !== null ? () => void load(server.next) : null,
    nameEntry,
    restoreEntry,
    describe: describeVersion,
    lockDraft,
  }
}

export function VersionHistoryPanel({ picked, onPick, onRestored, revealLockDraft, onLockDraftRevealed }: VersionHistoryPanelProps) {
  const { entries, limit, problem, loading, failed, retry, older, nameEntry, restoreEntry, describe, lockDraft } = useVersionHistory()
  const [namedOnly, setNamedOnly] = useState(false)
  const groups = groupHistory(entries, new Date(), namedOnly)

  // File ▸ Name this draft…: the field takes the caret once the panel is here to hold it.
  const draftRef = useRef<HTMLInputElement | null>(null)
  const revealToken = revealLockDraft?.token ?? null
  useEffect(() => {
    if (revealToken === null) return
    const field = draftRef.current
    if (!field) return
    field.focus()
    field.select()
    onLockDraftRevealed?.()
  }, [revealToken, onLockDraftRevealed])

  const row = (entry: HistoryEntry, underDay: boolean) => (
    <EntryRow
      key={entry.key}
      entry={entry}
      picked={picked === entry.key}
      limit={limit}
      underDay={underDay}
      onPick={() => onPick(entry, entries)}
      onName={(name) => nameEntry(entry, name)}
      onRestore={() => restoreEntry(entry, onRestored)}
      onDescribe={(note) => {
        if (entry.kind === 'saved') describe(entry.version.id, note)
      }}
    />
  )

  const empty = groups.named.length === 0 && groups.days.length === 0
  return (
    <div className="ed-versions">
      {limit === null && <NameDraftBar onName={lockDraft} inputRef={draftRef} />}
      <label className="w-label vh-filter">
        <input type="checkbox" checked={namedOnly} onChange={(event) => setNamedOnly(event.target.checked)} />
        Only show named versions
      </label>
      {problem !== null && <p className="w-note vh-problem">{problem}</p>}
      {failed && (
        <p className="w-note vh-problem">
          The version history could not be loaded.{' '}
          <button type="button" className="ed-control" onClick={retry}>
            Try again
          </button>
        </p>
      )}
      {groups.named.length > 0 && (
        <section className="vh-group" aria-labelledby="vh-named">
          <h3 id="vh-named" className="w-card-title vh-group-title">
            Named versions
          </h3>
          <ul className="ed-versions-list">{groups.named.map((entry) => row(entry, false))}</ul>
        </section>
      )}
      {groups.days.map((day) => (
        <section key={day.key} className="vh-group" aria-labelledby={`vh-day-${day.key}`}>
          <h3 id={`vh-day-${day.key}`} className="w-card-title vh-group-title">
            {day.label}
          </h3>
          <ul className="ed-versions-list">{day.entries.map((entry) => row(entry, true))}</ul>
        </section>
      ))}
      {loading && <p className="app-shell__view-loading">Opening…</p>}
      {!loading && empty && (
        <p className="w-empty ed-versions-empty">
          {namedOnly ? 'No named versions yet.' : 'No saved versions yet. Each time you save, a version is kept here — or name this draft above.'}
        </p>
      )}
      {older && !namedOnly && (
        <button type="button" className="ed-control vh-more" onClick={older}>
          Show older versions
        </button>
      )}
    </div>
  )
}
