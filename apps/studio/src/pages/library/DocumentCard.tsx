import { projectIdOf, type DocumentSummary, type Project } from '@katib/core'
import { Bidi, cn } from '@katib/ui'
import { DuplicateIcon, PencilIcon, TrashIcon } from '@/shared/icons'
import { relativeTime, statusLabel } from './library-format'
import { MoveToMenu } from './MoveToMenu'
import { useInlineRename } from '@/shared/useInlineRename'

interface DocumentCardProps {
  doc: DocumentSummary
  formatLabel: string
  /**
   * The projects a document can be moved to. Left out (or a single project) means the
   * writer has no shelves yet, and the row renders exactly as it did before projects
   * existed — no "Move to", no project chrome at all.
   */
  projects?: Project[]
  onOpen: (id: string) => void
  onRename: (id: string, title: string) => void
  onDuplicate: (id: string) => void
  onDelete: (id: string) => void
  onMove?: (id: string, projectId: string) => void
}

/**
 * One row in the Library list. A single click opens the document instantly.
 * Renaming happens via the pencil affordance (or a double click on the title) —
 * no modal, no separate "edit" screen (ADR 0003: non-modal, direct manipulation).
 */
export function DocumentCard({
  doc,
  formatLabel,
  projects,
  onOpen,
  onRename,
  onDuplicate,
  onDelete,
  onMove,
}: DocumentCardProps) {
  const rename = useInlineRename(doc.title, (title) => onRename(doc.id, title))
  // "Move to" is worth showing only once there is somewhere else to move to.
  const canMove = onMove !== undefined && projects !== undefined && projects.length > 1

  return (
    <li className={cn('doc-row', rename.isEditing && 'doc-row--editing')}>
      <div className="doc-main">
        {rename.isEditing ? (
          <input
            ref={rename.inputRef}
            className="w-subject doc-title-input"
            dir="auto"
            value={rename.draft}
            onChange={(event) => rename.setDraft(event.target.value)}
            onKeyDown={rename.onKeyDown}
            onBlur={rename.commit}
            aria-label="Document title"
          />
        ) : (
          <button
            type="button"
            className="doc-title-btn"
            onClick={() => onOpen(doc.id)}
            onDoubleClick={rename.start}
          >
            <Bidi className="w-subject doc-title">{doc.title}</Bidi>
          </button>
        )}

        <button
          type="button"
          className="w-meta doc-meta-btn"
          onClick={() => onOpen(doc.id)}
          aria-label={`Open ${doc.title}`}
        >
          <span className="w-stamp w-stamp--accent tag">{formatLabel}</span>
          <span className="doc-status">{statusLabel(doc.status)}</span>
          <span className="sep" aria-hidden="true">
            ·
          </span>
          <span className="doc-words">{doc.wordCount.toLocaleString()} words</span>
          <span className="sep" aria-hidden="true">
            ·
          </span>
          <span className="doc-updated">{relativeTime(doc.updatedAt)}</span>
        </button>
      </div>

      <div className="doc-actions">
        {canMove && (
          <MoveToMenu
            docTitle={doc.title}
            currentProjectId={projectIdOf(doc)}
            projects={projects}
            onMove={(projectId) => onMove(doc.id, projectId)}
          />
        )}
        <button type="button" className="icon-btn" aria-label={`Rename ${doc.title}`} onClick={rename.start}>
          <PencilIcon size={15} />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label={`Duplicate ${doc.title}`}
          onClick={() => onDuplicate(doc.id)}
        >
          <DuplicateIcon size={15} />
        </button>
        <button
          type="button"
          className="icon-btn icon-btn--danger"
          aria-label={`Delete ${doc.title}`}
          onClick={() => onDelete(doc.id)}
        >
          <TrashIcon size={15} />
        </button>
      </div>
    </li>
  )
}
