import { type DocumentSummary } from '@katib/core'
import { Bidi } from '@katib/ui'

interface TrashCardProps {
  doc: DocumentSummary
  onRestore: () => void
  onErase: () => void
}

/** A Library row with only the two actions that belong inside durable Trash. */
export function TrashCard({ doc, onRestore, onErase }: TrashCardProps) {
  return (
    <li className="doc-row">
      <div className="doc-main">
        <Bidi className="w-subject doc-title">{doc.title}</Bidi>
        <span className="doc-status">In Trash</span>
      </div>
      <div className="doc-actions">
        <button
          type="button"
          className="icon-btn trash-action"
          onClick={onRestore}
          aria-label={`Restore ${doc.title}`}
        >
          Restore
        </button>
        <button
          type="button"
          className="icon-btn icon-btn--danger trash-action"
          onClick={onErase}
          aria-label={`Erase ${doc.title} permanently`}
        >
          Erase permanently
        </button>
      </div>
    </li>
  )
}
