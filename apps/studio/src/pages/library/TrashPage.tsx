/**
 * THE TRASH — one page holding everything the writer has deleted (ADR 0141).
 *
 * Precedent: research/trash-and-version-history-patterns.md, Part C — checked
 * 2026-08-27 against three real trash surfaces: **Notion's Trash**
 * (one fixed entry at the bottom of the sidebar, opening a flat list, Restore per row),
 * **Figma's Trash** (reached from the file browser, Restore to the original location or
 * Permanently delete behind an explicit second confirm) and **Google Drive's Trash**
 * (one-click Restore, a separate "Delete forever"). All three agree on the same four
 * things, and this page is those four things:
 *
 *  1. ONE fixed entry point, never a card generated per deletion — the Trash card on the
 *     launcher (`LibraryPage.tsx`), which is where a card-grid launcher puts what a
 *     sidebar app puts in its sidebar;
 *  2. it opens a FLAT LIST of the deleted items themselves — no folders, no nesting, one
 *     row shape for both kinds (`TrashCard.tsx`, ADR 0046);
 *  3. every row carries Restore and a permanent-delete action, the destructive one
 *     behind a confirm step (`useInlineConfirm`, the studio's one confirm);
 *  4. the retention policy is stated where one exists. For the writer's own projects and
 *     documents there is none, so the page states nothing of them: printing a policy the
 *     app does not enforce would be a false claim on screen (ADR 0004). A shared project
 *     its owner moved here is deleted forever by the server after 30 days (S-12b,
 *     `deleting-a-shared-item.md` step 5), and the page says so while it holds one
 *     (`SharedTrashRetention`, in `TrashCard.tsx` with the rows).
 *
 * The way back is the corpus's own already-checked convention
 * (`research/sub-surfaces-and-the-way-back.md`): a leading-edge control that goes up
 * exactly one level and NAMES its destination, the same shape and the same markup the
 * project bar's back link uses.
 *
 * SINCE S-12 the rows, the permanent delete and Empty trash follow the pattern record of a
 * shared item's Trash, for every project (`TrashCard.tsx`, which cites it): each row's name and
 * when it went to the Trash, Restore and Delete forever; and the owner's shared projects are here
 * too, still shared and open to everyone else until they are deleted forever.
 *
 * A DOCUMENT THAT WENT DOWN WITH ITS PROJECT IS NOT LISTED TWICE. It is in the document
 * Trash — that is how nothing is lost — but its row is folded into its project's, because
 * restoring it on its own would put it back naming a project that does not exist, which
 * is the orphan the front door's old delete guard was written against (ADR 0049). Restore
 * the project and the document comes back with it.
 */
import { useMemo } from 'react'
import { useStudio } from '@/features/session/StudioProvider'
import { BackControl } from '@/shared/BackControl'
import { NoticeToast } from '@/shared/NoticeToast'
import { EmptyTrash, SharedTrashRetention, TrashCard, type TrashEntry } from './TrashCard'
import './library.css'

/** A shared project its owner moved to the Trash (S-12), from the owner's list on the server. */
export interface TrashedSharedProject {
  id: string
  name: string
  trashedAt: number
}

interface TrashPageProps {
  /** Back to the launcher — the one level up this page has. */
  onBack: () => void
  /** The owner's shared projects in the Trash (S-12); none when signed out. */
  sharedTrash?: readonly TrashedSharedProject[]
  onRestoreShared?: (sharedId: string) => void
  onDeleteSharedForever?: (sharedId: string) => void
}

export function TrashPage({ onBack, sharedTrash = [], onRestoreShared, onDeleteSharedForever }: TrashPageProps) {
  const {
    trashedDocuments,
    trashedProjects,
    restoreDocument,
    eraseDocumentPermanently,
    restoreProject,
    eraseProjectPermanently,
    notice,
    dismissNotice,
  } = useStudio()

  /** Everything in Trash, newest first, as one flat list. */
  const entries = useMemo<TrashEntry[]>(() => {
    const inTrashProjects = new Set(trashedProjects.map((record) => record.id))
    const rows: TrashEntry[] = [
      ...trashedProjects.map((record): TrashEntry => ({ kind: 'project', id: record.id, title: record.title, deletedAt: record.deletedAt })),
      ...trashedDocuments
        // Folded, not hidden: its project's row accounts for it (see the head comment).
        .filter((document) => !inTrashProjects.has(document.projectId ?? ''))
        .map((document): TrashEntry => ({ kind: 'document', id: document.id, title: document.title, deletedAt: document.deletedAt })),
      ...sharedTrash.map((project): TrashEntry => ({ kind: 'shared', id: project.id, title: project.name, deletedAt: new Date(project.trashedAt).toISOString() })),
    ]
    // One order for every kind — when it was thrown away, most recent first, the same
    // sort both Trash stores already apply within themselves.
    return rows.sort((a, b) => b.deletedAt.localeCompare(a.deletedAt))
  }, [trashedDocuments, trashedProjects, sharedTrash])

  const restore = (entry: TrashEntry) => {
    if (entry.kind === 'project') void restoreProject(entry.id)
    else if (entry.kind === 'document') void restoreDocument(entry.id)
    else onRestoreShared?.(entry.id)
  }
  const deleteForever = (entry: TrashEntry) => {
    if (entry.kind === 'project') void eraseProjectPermanently(entry.id)
    else if (entry.kind === 'document') eraseDocumentPermanently(entry.id)
    else onDeleteSharedForever?.(entry.id)
  }

  return (
    <main className="library">
      <header className="library__header">
        <div className="library__heading">
          {/* The one shared back control (shared/BackControl.tsx, ADR 0147) — the same
              implementation the project bar uses, actually shared now. This comment
              used to CLAIM "never a second implementation" over a hand-written copy. */}
          <BackControl
            className="library__back"
            accessibleName="Back to your projects"
            onBack={onBack}
          >
            <span className="library__back-label">Library</span>
          </BackControl>
          <h1 className="w-page-title library__title">Trash</h1>
        </div>
      </header>

      <section className="library__section">
        {entries.length === 0 ? (
          <p className="w-empty library-empty">Nothing in Trash.</p>
        ) : (
          <>
            {sharedTrash.length > 0 && <SharedTrashRetention />}
            <EmptyTrash onEmpty={() => entries.forEach(deleteForever)} />
            <ul className="doc-list">
              {entries.map((entry) => (
                <TrashCard key={`${entry.kind}-${entry.id}`} entry={entry} onRestore={() => restore(entry)} onDeleteForever={() => deleteForever(entry)} />
              ))}
            </ul>
          </>
        )}
      </section>

      <NoticeToast notice={notice} onDismiss={dismissNotice} />
    </main>
  )
}
