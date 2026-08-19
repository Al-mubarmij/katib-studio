import { type RefObject } from 'react'
import { type DocumentSummary } from '@katib/core'
import { Bidi } from '@katib/ui'
import { useInlineConfirm } from '@/shared/useInlineConfirm'

interface TrashCardProps {
  doc: DocumentSummary
  onRestore: () => void
  onErase: () => void
}

/**
 * A Library row with only the two actions that belong inside durable Trash.
 *
 * Erase is the single most destructive act in the app — permanent, with no undo
 * possible by definition (unlike the ordinary Delete that put a document here, which
 * already has Trash + Undo). "Destroying takes a confirmation or a stated undo" (F2):
 * since there is no undo to state, the bin becomes the same inline two-step confirm as
 * the library's project delete — "Erase “X” forever? [Erase] [Cancel]", never a modal
 * (C-026, `useInlineConfirm`).
 */
export function TrashCard({ doc, onRestore, onErase }: TrashCardProps) {
  const erase = useInlineConfirm(onErase)

  return (
    <li className="doc-row" ref={erase.ref as RefObject<HTMLLIElement>}>
      <div className="doc-main">
        <Bidi className="w-subject doc-title">{doc.title}</Bidi>
        <span className="doc-status">In Trash</span>
      </div>
      {erase.isConfirming ? (
        <div className="doc-actions doc-actions--confirm">
          <span className="w-meta doc-confirm-text">
            Erase <Bidi>{doc.title}</Bidi> forever?
          </span>
          <button type="button" className="icon-btn icon-btn--danger trash-action" onClick={erase.confirm}>
            Erase
          </button>
          <button type="button" className="icon-btn trash-action" onClick={erase.cancel}>
            Cancel
          </button>
        </div>
      ) : (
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
            onClick={erase.request}
            aria-label={`Erase ${doc.title} permanently`}
          >
            Erase permanently
          </button>
        </div>
      )}
    </li>
  )
}
