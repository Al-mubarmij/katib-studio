import { type RefObject } from 'react'
import { Bidi, cn } from '@katib/ui'
import { PencilIcon, TrashIcon } from '@/shared/icons'
import { relativeTime } from './library-format'
import { projectCountLabel, type ProjectRowModel } from './projectsView'
import { useInlineRename } from '@/shared/useInlineRename'
import { useInlineConfirm } from '@/shared/useInlineConfirm'

interface ProjectRowProps {
  row: ProjectRowModel
  /**
   * Why this project cannot be deleted, or null when it can be.
   *
   * It was `canDelete: boolean`, and the button simply VANISHED when it was false —
   * against ADR 0047's law that a control which does not apply is greyed and says why,
   * never hidden. A writer looking for the bin on a project full of documents was told
   * nothing at all; worse, a project whose only documents were in Trash showed
   * "No documents" AND no bin, with no way to learn either fact.
   *
   * A sentence rather than a flag, because the reasons are genuinely different — live
   * documents, documents in Trash, or the fallback project, which can never go.
   */
  deleteBlockedReason: string | null
  /** Open for editing the moment it appears (a project the writer just made). */
  autoRename?: boolean
  /** Go INSIDE the project and land on its first document (ADR 0023). */
  onOpen: () => void
  onRename: (title: string) => void
  onDelete: () => void
  onExport: () => void
}

/**
 * ONE PROJECT ON THE FRONT DOOR (ADR 0049 §3) — its name, what kind of production it
 * is, how much is in it, when it was last worked on, and what you can do to it.
 *
 * This was `ProjectHeader`, the header ABOVE one project's documents on the old
 * document-first home. The front door lists projects and nothing else, so the header
 * became a row — DaVinci Resolve's Project Manager shape, which is the structural match
 * for a studio whose projects are database records rather than files
 * (`docs/studio/research/startup-and-project-models.md`). Everything a writer could do
 * to a project from the old header they can still do from here, in the same order.
 *
 * Renaming works exactly like renaming a document: double-click the name or press the
 * pencil, type, Enter (or click away) to keep it, Escape to put it back. Deleting is
 * offered only when the project is empty — there is no DOCUMENT to lose — but the
 * project itself still goes away with no undo, so a stray click still deserves a beat to
 * back out of: the bin swaps this row's actions to an inline "Delete “X”? [Delete]
 * [Cancel]" rather than acting on the first click (C-026, `useInlineConfirm`).
 *
 * "Open" is the row's PRIMARY action (ADR 0023): a project is a workspace you go inside,
 * so the row that names one must offer the way in. It is a button of its own rather than
 * a click on the name, because the name already owns double-click-to-rename and one
 * target must not mean two things.
 */
export function ProjectRow({
  row,
  deleteBlockedReason,
  autoRename = false,
  onOpen,
  onRename,
  onDelete,
  onExport,
}: ProjectRowProps) {
  const { project, typeLabel, documentCount, lastWorkedAt } = row
  const rename = useInlineRename(project.title, onRename, autoRename)
  const del = useInlineConfirm(onDelete)

  return (
    <li className={cn('project-row', rename.isEditing && 'project-row--editing')}>
      <div className="project-main">
        {rename.isEditing ? (
          <input
            ref={rename.inputRef}
            className="w-subject project-name-input"
            dir="auto"
            value={rename.draft}
            onChange={(event) => rename.setDraft(event.target.value)}
            onKeyDown={rename.onKeyDown}
            onBlur={rename.commit}
            aria-label="Project name"
          />
        ) : (
          <h2 className="w-subject project-name" onDoubleClick={rename.start}>
            <Bidi>{project.title}</Bidi>
          </h2>
        )}

        {/* The facts a chooser row carries, in plain words: what kind of production
            this is, how much is in it, and — ONLY IF IT HOLDS ANYTHING — when it was
            last worked on. The type label is the pack's own (ADR 0002).

            THE TIME IS OMITTED FOR AN EMPTY PROJECT, and that is the honesty rule this
            module's own comment sets, applied to the one case it had missed.
            `lastWorkedAt` is the newest of the project's DOCUMENTS precisely because the
            project record's own `updatedAt` is stamped by renames and never by writing.
            With no documents there is nothing to read it from, so the row fell back to
            exactly the field the comment forbids — and it showed: emptying a project made
            its time jump BACKWARDS, from this morning's writing to whenever the record
            was last touched. There is no true answer to "last worked on" for a project
            nobody has written in, so the row does not invent one. "No documents" beside
            it already says the whole state. The model keeps the fallback because it is
            still needed as a SORT KEY. */}
        <span className="w-meta project-meta">
          <span className="w-stamp w-stamp--accent tag">{typeLabel}</span>
          <span className="project-count">{projectCountLabel(documentCount)}</span>
          {documentCount > 0 && (
            <>
              <span className="sep" aria-hidden="true">
                ·
              </span>
              <span className="project-updated">{relativeTime(lastWorkedAt)}</span>
            </>
          )}
        </span>
      </div>

      {del.isConfirming ? (
        <div
          className="project-actions project-actions--confirm"
          ref={del.ref as RefObject<HTMLDivElement>}
        >
          <span className="w-meta project-confirm-text">
            Delete <Bidi>{project.title}</Bidi>?
          </span>
          <button type="button" className="icon-btn icon-btn--danger" onClick={del.confirm}>
            Delete
          </button>
          <button type="button" className="icon-btn" onClick={del.cancel}>
            Cancel
          </button>
        </div>
      ) : (
        <div className="project-actions">
          <button
            type="button"
            className="icon-btn icon-btn--primary"
            aria-label={`Open ${project.title}`}
            onClick={onOpen}
          >
            Open
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label={`Download a copy of ${project.title}`}
            onClick={onExport}
          >
            Download a copy
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label={`Rename ${project.title}`}
            onClick={rename.start}
          >
            <PencilIcon size={15} />
          </button>
          {/* GREYED, NEVER HIDDEN (ADR 0047). `aria-disabled` rather than the `disabled`
              attribute for the reason the menu bar already documents: a natively
              disabled button takes no pointer events, so its `title` never appears and
              a screen reader skips it — the reason would be present and unreadable,
              which is the defect over again. The click is refused here instead. */}
          <button
            type="button"
            className="icon-btn icon-btn--danger"
            aria-label={`Delete ${project.title}`}
            aria-disabled={deleteBlockedReason !== null || undefined}
            title={deleteBlockedReason ?? undefined}
            onClick={() => {
              if (deleteBlockedReason === null) del.request()
            }}
          >
            <TrashIcon size={15} />
          </button>
        </div>
      )}
    </li>
  )
}
