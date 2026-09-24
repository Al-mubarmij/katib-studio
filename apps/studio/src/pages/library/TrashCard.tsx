/**
 * A ROW OF THE TRASH, AND ITS EMPTY TRASH (ADR 0141; rebuilt from its pattern record by S-12)
 * — one row shape for every deleted thing (ADR 0046): a document of the writer's own, a project
 * of the writer's own, and a shared project its owner moved to the Trash, which everyone else
 * can still open until it is deleted forever.
 *
 * Each row shows, in the record's order, the item's name and when it went to the Trash (the
 * value of the Trash's "Trashed date"), then Restore and Delete forever. Delete forever asks
 * first, in place (`useInlineConfirm`, never a modal, C-026): for a project, the record's own
 * confirmation with the studio's word for the unit, "Permanently delete project", its sentence,
 * Cancel and Permanently delete; for a document, which the record gives no heading or sentence
 * of its own, Cancel and Permanently delete. Escape or a click elsewhere keeps the item.
 *
 * Empty trash deletes everything in the Trash forever, after a confirmation whose one button is
 * Delete forever (Drive).
 *
 * The buttons are named by their words and described by the row's name (`aria-describedby`),
 * so two rows' Restore are told apart without words the record does not give.
 *
 * Precedent: Google Drive's Trash with Figma's permanent delete, copied from
 * `docs/studio/reference/patterns/deleting-a-shared-item.md` (ADR 0237).
 */
import { useId, type RefObject } from 'react'
import { Bidi } from '@katib/ui'
import { useInlineConfirm } from '@/shared/useInlineConfirm'
import { relativeTime } from './library-format'

/**
 * One deleted thing: a writer's own document or project, or a shared project in its owner's
 * Trash (`shared`, its id the project's on the server).
 */
export interface TrashEntry {
  kind: 'document' | 'project' | 'shared'
  id: string
  title: string
  /** ISO time it went to the Trash; empty for a record written before the field existed. */
  deletedAt: string
}

interface TrashCardProps {
  entry: TrashEntry
  onRestore: () => void
  onDeleteForever: () => void
}

export function TrashCard({ entry, onRestore, onDeleteForever }: TrashCardProps) {
  const forever = useInlineConfirm(onDeleteForever)
  const nameId = useId()
  const project = entry.kind !== 'document'

  return (
    <li className="doc-row" ref={forever.ref as RefObject<HTMLLIElement>}>
      <div className="doc-main">
        <span id={nameId} className="doc-title-wrap">
          <Bidi className="w-subject doc-title">{entry.title}</Bidi>
        </span>
        {/* No date at all rather than a wrong one, for a record written before the field was
            carried through (ADR 0004). */}
        {entry.deletedAt !== '' && (
          <span className="w-meta doc-meta">
            <span className="doc-trashed">{relativeTime(entry.deletedAt)}</span>
          </span>
        )}
      </div>
      {forever.isConfirming ? (
        <div className="doc-confirm">
          {project && (
            <>
              <h3 className="w-sub doc-confirm-heading">Permanently delete project</h3>
              <p className="w-note doc-confirm-text">
                You&apos;re about to delete the project <Bidi>{entry.title}</Bidi> forever. You won&apos;t be able to restore it.
              </p>
            </>
          )}
          <div className="doc-actions doc-actions--confirm">
            <button type="button" className="icon-btn trash-action" aria-describedby={nameId} onClick={forever.cancel}>
              Cancel
            </button>
            <button type="button" className="icon-btn icon-btn--danger trash-action" aria-describedby={nameId} onClick={forever.confirm}>
              Permanently delete
            </button>
          </div>
        </div>
      ) : (
        <div className="doc-actions">
          <button type="button" className="icon-btn trash-action" aria-describedby={nameId} onClick={onRestore}>
            Restore
          </button>
          <button type="button" className="icon-btn icon-btn--danger trash-action" aria-describedby={nameId} onClick={forever.request}>
            Delete forever
          </button>
        </div>
      )}
    </li>
  )
}

/** Empty trash (the record's row 12): everything in the Trash, deleted forever, once confirmed. */
export function EmptyTrash({ onEmpty }: { onEmpty: () => void }) {
  const emptying = useInlineConfirm(onEmpty)
  return (
    <div className="trash-empty" ref={emptying.ref as RefObject<HTMLDivElement>}>
      {emptying.isConfirming ? (
        <button type="button" className="ed-control trash-action" onClick={emptying.confirm}>
          Delete forever
        </button>
      ) : (
        <button type="button" className="ed-control trash-action" onClick={emptying.request}>
          Empty trash
        </button>
      )}
    </div>
  )
}
