import { type RefObject } from 'react'
import { type Project } from '@katib/core'
import { Bidi } from '@katib/ui'
import { projectCountLabel } from './projectsView'
import { useInlineRename } from '@/shared/useInlineRename'
import { useInlineConfirm } from '@/shared/useInlineConfirm'

interface ProjectHeaderProps {
  project: Project
  /** How many documents are showing under this header right now (after the filter). */
  count: number
  /** How many the project actually holds. Differs from `count` only while filtering. */
  total: number
  /**
   * Whether the delete affordance is offered at all. Only ever true for an EMPTY,
   * non-default project — a project never takes documents down with it.
   */
  canDelete: boolean
  /** Open for editing the moment it appears (a project the writer just made). */
  autoRename?: boolean
  /** Go INSIDE the project and land on its first document (ADR 0023). */
  onOpen: () => void
  onRename: (title: string) => void
  onDelete: () => void
  onExport: () => void
}

/**
 * The header row above one project's documents: its name, how much is in it, and the
 * two things you can do to the project itself.
 *
 * This whole component only ever renders when the writer has MORE THAN ONE project —
 * with a single project the library shows no project chrome at all (surface brief
 * 003's zero-state rule), so nothing here is on screen for someone who has never made
 * one.
 *
 * Renaming works exactly like renaming a document: double-click the name or press the
 * pencil, type, Enter (or click away) to keep it, Escape to put it back. Deleting is
 * offered only when the project is empty — there is no DOCUMENT to lose — but the
 * project itself still goes away with no undo, so a stray click still deserves a beat to
 * back out of: the bin swaps this row's actions to an inline "Delete “X”? [Delete]
 * [Cancel]" rather than acting on the first click (C-026, `useInlineConfirm`).
 *
 * "Open" is the header's PRIMARY action (ADR 0023): a project is a workspace you go
 * inside, so the row that names one must offer the way in. It is a button of its own
 * rather than a click on the name, because the name already owns double-click-to-rename
 * and one target must not mean two things.
 */
export function ProjectHeader({
  project,
  count,
  total,
  canDelete,
  autoRename = false,
  onOpen,
  onRename,
  onDelete,
  onExport,
}: ProjectHeaderProps) {
  const rename = useInlineRename(project.title, onRename, autoRename)
  const del = useInlineConfirm(onDelete)

  return (
    <div className="project-head">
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
        <h3 className="w-subject project-name" onDoubleClick={rename.start}>
          <Bidi>{project.title}</Bidi>
        </h3>
      )}

      <span className="w-meta project-count">{projectCountLabel(count, total)}</span>

      {del.isConfirming ? (
        <div className="project-actions project-actions--confirm" ref={del.ref as RefObject<HTMLDivElement>}>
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
            aria-label={`Save a copy of ${project.title}`}
            onClick={onExport}
          >
            Save a copy
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label={`Rename ${project.title}`}
            onClick={rename.start}
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
            </svg>
          </button>
          {canDelete && (
            <button
              type="button"
              className="icon-btn icon-btn--danger"
              aria-label={`Delete ${project.title}`}
              onClick={del.request}
            >
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M5 7h14M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-8 0 1 13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-13" />
              </svg>
            </button>
          )}
        </div>
      )}
    </div>
  )
}
