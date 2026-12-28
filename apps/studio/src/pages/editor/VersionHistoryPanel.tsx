import { useEffect, useRef, useState, type RefObject } from 'react'
import type { DocumentVersion } from '@katib/core'
import { formatFor } from '@katib/packs'
import { cn, autoDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { FailedLine } from '@/shared/NoticeToast'
import { useInlineConfirm } from '@/shared/useInlineConfirm'
import { useInlineRename } from '@/shared/useInlineRename'
import { MoreMenu } from './comments/CommentCard'
import type { MenuBarItem } from './MenuBar'
import type { VersionView } from './VersionLens'
import { RestoreConfirm } from './RestoreConfirm'
import { useShowChanges, useVersionHistory } from './versionHistoryActs'
import { colorIndex, historyList, lengthOf, personName, savedBefore, whenLabel, type HistoryEntry } from './versionHistoryModel'
import './versionHistory.css'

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
 * form, the versions kept in the project's records (S-6b's "Offline changes by [name], [time]", the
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
  /** The key of the version beside it, when the page shows two (`VersionView.beside`). */
  beside?: string
  /** A version was picked: show its page. */
  onPick: (view: VersionView) => void
  /** A version was restored: the page shows it now, and the history closes. */
  onRestored: () => void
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
      {own && lengthOf(own) && <div className="w-meta ed-versions-meta">{lengthOf(own)}</div>}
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

export function VersionHistoryPanel({ picked, beside, onPick, onRestored }: VersionHistoryPanelProps) {
  const { entries, shared, limit, problem, loading, failed, retry, older, nameEntry, restoreEntry, describe } = useVersionHistory()
  const [namedOnly, setNamedOnly] = useState(false)
  const [changes, showChanges] = useShowChanges()
  // The changes shown are changes of the writing, and a Format whose page is its own has none.
  const { activeDocument } = useStudio()
  const written = !activeDocument || !formatFor(activeDocument.formatId).ownPage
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
                picked={picked === entry.key || beside === entry.key}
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
      {written && (
        <footer className="vh-foot">
          <label className="w-label vh-filter">
            <input type="checkbox" checked={changes} onChange={(event) => showChanges(event.target.checked)} />
            Show changes
          </label>
        </footer>
      )}
    </>
  )
}
