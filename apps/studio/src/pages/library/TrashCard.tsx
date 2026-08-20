import { type RefObject } from 'react'
import { Bidi } from '@katib/ui'
import { type TrashSummary } from '@/shared/persistence/trashStore'
import { useInlineConfirm } from '@/shared/useInlineConfirm'
import { relativeTime } from './library-format'

interface TrashCardProps {
  doc: TrashSummary
  /**
   * The project it was in — resolved through the SAME fallback rule the front door's
   * counts use (`groupDocumentsByProject`), so a document whose project has since been
   * deleted names the fallback project rather than nothing.
   */
  projectTitle: string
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
 *
 * WHICH IS EXACTLY WHY THE ROW HAS TO IDENTIFY ITSELF. The acceptance walkthrough found
 * two rows reading "Untitled Short — In Trash", identical in every character, each beside
 * its own irreversible Erase. A confirm step is no protection when the writer cannot tell
 * which of two things they are confirming. So the meta line carries the two facts that
 * separate them and that a writer deciding "restore or erase?" actually needs: which
 * project it came out of, and when it was thrown away. Both are read, never stored: the
 * project through the resolver, the date off the Trash record's own `deletedAt`.
 */
export function TrashCard({ doc, projectTitle, onRestore, onErase }: TrashCardProps) {
  const erase = useInlineConfirm(onErase)

  return (
    <li className="doc-row" ref={erase.ref as RefObject<HTMLLIElement>}>
      <div className="doc-main">
        <Bidi className="w-subject doc-title">{doc.title}</Bidi>
        <span className="w-meta doc-meta">
          <span className="doc-status">In Trash</span>
          <span className="sep" aria-hidden="true">
            ·
          </span>
          {/* The project name is the writer's own text and can be Arabic in English
              chrome, so it is isolated exactly as the project rows isolate theirs. */}
          <span className="doc-project">
            from <Bidi>{projectTitle}</Bidi>
          </span>
          {/* No date at all rather than a wrong one, for a record written before the
              field was carried through (ADR 0004). */}
          {doc.deletedAt !== '' && (
            <>
              <span className="sep" aria-hidden="true">
                ·
              </span>
              <span className="doc-trashed">{relativeTime(doc.deletedAt)}</span>
            </>
          )}
        </span>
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
