import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { type DocumentSummary } from '@katib/core'
import { Bidi, cn } from '@katib/ui'
import { relativeTime, statusLabel } from './library-format'

interface DocumentCardProps {
  doc: DocumentSummary
  formatLabel: string
  onOpen: (id: string) => void
  onRename: (id: string, title: string) => void
  onDuplicate: (id: string) => void
  onDelete: (id: string) => void
}

/**
 * One row in the Library list. A single click opens the document instantly.
 * Renaming happens via the pencil affordance (or a double click on the title) —
 * no modal, no separate "edit" screen (ADR 0003: non-modal, direct manipulation).
 */
export function DocumentCard({
  doc,
  formatLabel,
  onOpen,
  onRename,
  onDuplicate,
  onDelete,
}: DocumentCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [draftTitle, setDraftTitle] = useState(doc.title)
  const inputRef = useRef<HTMLInputElement | null>(null)
  // Enter commits and then blurs the field, which would otherwise commit a
  // second time; this flag makes commit/cancel a run-once pair per rename.
  const settledRef = useRef(false)

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [isEditing])

  function startRename() {
    settledRef.current = false
    setDraftTitle(doc.title)
    setIsEditing(true)
  }

  function commitRename() {
    if (settledRef.current) return
    settledRef.current = true
    const next = draftTitle.trim()
    setIsEditing(false)
    if (next && next !== doc.title) {
      onRename(doc.id, next)
    }
  }

  function cancelRename() {
    if (settledRef.current) return
    settledRef.current = true
    setIsEditing(false)
    setDraftTitle(doc.title)
  }

  function handleTitleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      commitRename()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      cancelRename()
    }
  }

  function handleTitleClick() {
    onOpen(doc.id)
  }

  function handleTitleDoubleClick() {
    startRename()
  }

  return (
    <li className={cn('doc-row', isEditing && 'doc-row--editing')}>
      <div className="doc-main">
        {isEditing ? (
          <input
            ref={inputRef}
            className="doc-title-input"
            dir="auto"
            value={draftTitle}
            onChange={(event) => setDraftTitle(event.target.value)}
            onKeyDown={handleTitleInputKeyDown}
            onBlur={commitRename}
            aria-label="Document title"
          />
        ) : (
          <button
            type="button"
            className="doc-title-btn"
            onClick={handleTitleClick}
            onDoubleClick={handleTitleDoubleClick}
          >
            <Bidi className="doc-title">{doc.title}</Bidi>
          </button>
        )}

        <button
          type="button"
          className="doc-meta-btn"
          onClick={() => onOpen(doc.id)}
          aria-label={`Open ${doc.title}`}
        >
          <span className="tag">{formatLabel}</span>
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
        <button type="button" className="icon-btn" aria-label={`Rename ${doc.title}`} onClick={startRename}>
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7">
            <path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
          </svg>
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label={`Duplicate ${doc.title}`}
          onClick={() => onDuplicate(doc.id)}
        >
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7">
            <rect x="9" y="9" width="11" height="11" rx="2" />
            <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
          </svg>
        </button>
        <button
          type="button"
          className="icon-btn icon-btn--danger"
          aria-label={`Delete ${doc.title}`}
          onClick={() => onDelete(doc.id)}
        >
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7">
            <path d="M5 7h14M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-8 0 1 13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-13" />
          </svg>
        </button>
      </div>
    </li>
  )
}
