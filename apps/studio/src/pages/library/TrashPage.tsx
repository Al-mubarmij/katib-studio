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
 *  4. the retention policy is stated where one exists — and this studio has none, so the
 *     page states nothing. Two of the three surveyed tools purge after 30 days and one
 *     never purges; printing a policy the app does not enforce would be a false claim on
 *     screen (ADR 0004). Nothing here expires, and the page does not pretend otherwise.
 *
 * The way back is the corpus's own already-checked convention
 * (`research/sub-surfaces-and-the-way-back.md`): a leading-edge control that goes up
 * exactly one level and NAMES its destination, the same shape and the same markup the
 * project bar's back link uses.
 *
 * A DOCUMENT THAT WENT DOWN WITH ITS PROJECT IS NOT LISTED TWICE. It is in the document
 * Trash — that is how nothing is lost — but its row is folded into its project's, because
 * restoring it on its own would put it back naming a project that does not exist, which
 * is the orphan the front door's old delete guard was written against (ADR 0049). Restore
 * the project and the document comes back with it.
 */
import { useMemo } from 'react'
import { groupDocumentsByProject } from '@katib/core'
import { projectTypeFor } from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import { NoticeToast } from '@/shared/NoticeToast'
import { Tooltip } from '@/shared/Tooltip'
import { TrashCard, type TrashEntry } from './TrashCard'
import './library.css'

interface TrashPageProps {
  /** Back to the launcher — the one level up this page has. */
  onBack: () => void
}

export function TrashPage({ onBack }: TrashPageProps) {
  const {
    trashedDocuments,
    trashedProjects,
    projects,
    restoreDocument,
    eraseDocumentPermanently,
    restoreProject,
    eraseProjectPermanently,
    notice,
    dismissNotice,
  } = useStudio()

  /**
   * Everything in Trash, newest first, as one flat list.
   *
   * `groupDocumentsByProject` resolves the project name the same way the launcher's own
   * counts do — including the fallback for a stale id — so a document whose project is
   * long gone still names a real project rather than nothing.
   */
  const entries = useMemo<TrashEntry[]>(() => {
    const inTrashProjects = new Set(trashedProjects.map((record) => record.id))
    const projectTitleOf = new Map<string, string>()
    for (const group of groupDocumentsByProject(trashedDocuments, projects)) {
      for (const document of group.documents) projectTitleOf.set(document.id, group.project.title)
    }

    const rows: TrashEntry[] = [
      ...trashedProjects.map(
        (record): TrashEntry => ({
          kind: 'project',
          id: record.id,
          title: record.title,
          deletedAt: record.deletedAt,
          typeLabel: projectTypeFor(record.typeId).label,
          documentCount: record.documentCount,
        }),
      ),
      ...trashedDocuments
        // Folded, not hidden: its project's row accounts for it (see the head comment).
        .filter((document) => !inTrashProjects.has(document.projectId ?? ''))
        .map(
          (document): TrashEntry => ({
            kind: 'document',
            id: document.id,
            title: document.title,
            deletedAt: document.deletedAt,
            projectTitle: projectTitleOf.get(document.id) ?? '',
          }),
        ),
    ]
    // One order for both kinds — when it was thrown away, most recent first, the same
    // sort both Trash stores already apply within themselves.
    return rows.sort((a, b) => b.deletedAt.localeCompare(a.deletedAt))
  }, [trashedDocuments, trashedProjects, projects])

  return (
    <main className="library">
      <header className="library__header">
        <div className="library__heading">
          {/* The arrow is `aria-hidden` and the whole sentence rides in `aria-label` —
              a bare "←" reads out as "leftwards arrow", and the destination's name alone
              does not say what pressing it does. Same markup as the project bar's own
              back control (`ProjectBar.tsx`), never a second implementation. */}
          <Tooltip label="Back to your projects">
            <button
              type="button"
              className="library__back"
              onClick={onBack}
              aria-label="Back to your projects"
            >
              <span aria-hidden="true">←</span>
              <span className="library__back-label">Your projects</span>
            </button>
          </Tooltip>
          <h1 className="w-page-title library__title">Trash</h1>
        </div>
      </header>

      <section className="library__section">
        {entries.length === 0 ? (
          <p className="w-empty library-empty">Nothing in Trash.</p>
        ) : (
          <ul className="doc-list">
            {entries.map((entry) => (
              <TrashCard
                key={`${entry.kind}-${entry.id}`}
                entry={entry}
                onRestore={() =>
                  entry.kind === 'project'
                    ? void restoreProject(entry.id)
                    : void restoreDocument(entry.id)
                }
                onErase={() =>
                  entry.kind === 'project'
                    ? void eraseProjectPermanently(entry.id)
                    : eraseDocumentPermanently(entry.id)
                }
              />
            ))}
          </ul>
        )}
      </section>

      <NoticeToast notice={notice} onDismiss={dismissNotice} />
    </main>
  )
}
