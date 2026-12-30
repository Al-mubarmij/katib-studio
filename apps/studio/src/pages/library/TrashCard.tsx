/**
 * A ROW OF THE TRASH, AND ITS EMPTY TRASH (ADR 0141; rebuilt from its pattern record by S-12)
 * — one row shape for every deleted thing (ADR 0046): a document of the writer's own, a project
 * of the writer's own, and a shared project its owner moved to the Trash, which everyone else
 * can still open until it is deleted forever.
 *
 * Each row shows, in the record's order, the item's name and when it went to the Trash (the
 * value of the Trash's "Trashed date"), then Restore and Delete forever. Delete forever asks
 * first, in place (`useInlineConfirm`, never a modal, C-026): the record's own confirmation with
 * the studio's word for the unit (S-12b: a document's as well as a project's), "Permanently
 * delete project" or "Permanently delete document", its sentence, Cancel and Permanently delete.
 * Escape or a click elsewhere keeps the item.
 *
 * Empty trash deletes everything in the Trash forever, after a confirmation whose one button is
 * Delete forever (Drive).
 *
 * How long a shared project stays in the Trash (S-12b, the record's step 5): 30 days, as Drive
 * and Notion keep theirs, and then the server deletes it forever. The Trash page says so while
 * it holds one (`SharedTrashRetention`), in Drive's words with the studio's unit; the writer's
 * own projects and documents stay until they are deleted, and nothing is said of them.
 *
 * The buttons are named by their words and described by the row's name (`aria-describedby`),
 * so two rows' Restore are told apart without words the record does not give.
 *
 * The same row in a project's own Trash (S-12b, `DeletedDocumentsWindow.tsx`), with what that
 * list adds: pressing a document's name shows its contents under the row, to read and not to
 * change (`contents`; `restoring-a-deleted-page-inside-a-shared-item.md` row 7, Notion); a role
 * that may not change the project sees Restore unavailable with the reason on hover
 * (`restoreLimit`, ADR 0236 §2a); and a row with no `onDeleteForever` has no Delete forever
 * (a shared project keeps its deleted documents, ADR 0236's row S-12).
 *
 * Precedent: Google Drive's Trash with Figma's permanent delete, copied from
 * `docs/studio/reference/patterns/deleting-a-shared-item.md` (ADR 0237).
 */
import { useId, useState, type ComponentType, type ReactNode, type RefObject } from 'react'
import { isolateAuto } from '@katib/core'
import { Bidi } from '@katib/ui'
import { Tooltip } from '@/shared/Tooltip'
import { useInlineConfirm } from '@/shared/useInlineConfirm'
import { relativeTime } from '@/shared/when'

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
  /** A note deleted from the Notebook on the account, which keeps it: it can be put back and not
   *  deleted forever, as any document of a project there. */
  onAccount?: boolean
  /** Who was given it before it was deleted (ADR 0259 point 9). */
  givenTo?: readonly string[]
}

interface TrashCardProps {
  entry: TrashEntry
  onRestore: () => void
  /** Absent where the item cannot be deleted forever from this list. */
  onDeleteForever?: () => void
  /** Why this person may not restore it, shown on hover over Restore, unavailable; `null` or
   *  absent when they may. */
  restoreLimit?: string | null
  /** The item's contents, to read: its name then opens and closes them under the row. */
  contents?: ReactNode
}

export function TrashCard({ entry, onRestore, onDeleteForever, restoreLimit = null, contents, row: Row = TrashRow }: TrashCardProps & TrashRowSeam) {
  const forever = useInlineConfirm(onDeleteForever ?? (() => {}))
  const nameId = useId()
  const contentsId = useId()
  const [reading, setReading] = useState(false)
  const project = entry.kind !== 'document'
  const title = <Bidi className="w-subject doc-title">{entry.title}</Bidi>

  return (
    <Row className={contents === undefined ? 'doc-row' : 'doc-row doc-row--readable'} rowRef={forever.ref} onRestore={restoreLimit === null ? onRestore : undefined} onDeleteForever={onDeleteForever && forever.request}>
      <div className="doc-main">
        <span id={nameId} className="doc-title-wrap">
          {contents === undefined ? (
            title
          ) : (
            <button type="button" className="doc-open" aria-expanded={reading} aria-controls={contentsId} onClick={() => setReading((open) => !open)}>
              {title}
            </button>
          )}
        </span>
        {/* No date at all rather than a wrong one, for a record written before the field was
            carried through (ADR 0004). */}
        {entry.deletedAt !== '' && (
          <span className="w-meta doc-meta">
            <span className="doc-trashed">{relativeTime(entry.deletedAt)}</span>
          </span>
        )}
        {entry.givenTo?.length ? (
          <span className="w-meta doc-meta">
            Given to {entry.givenTo.map(isolateAuto).join(', ')}
          </span>
        ) : null}
      </div>
      {forever.isConfirming ? (
        <div className="doc-confirm">
          {project ? (
            <>
              <h3 className="w-sub doc-confirm-heading">Permanently delete project</h3>
              <p className="w-note doc-confirm-text">
                You&apos;re about to delete the project <Bidi>{entry.title}</Bidi> forever. You won&apos;t be able to restore it.
              </p>
            </>
          ) : (
            <>
              <h3 className="w-sub doc-confirm-heading">Permanently delete document</h3>
              <p className="w-note doc-confirm-text">
                You&apos;re about to delete the document <Bidi>{entry.title}</Bidi> forever. You won&apos;t be able to restore it.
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
          {restoreLimit === null ? (
            <button type="button" className="icon-btn trash-action" aria-describedby={nameId} onClick={onRestore}>
              Restore
            </button>
          ) : (
            <Tooltip label={restoreLimit}>
              <button type="button" className="icon-btn trash-action" aria-describedby={nameId} aria-disabled onClick={() => {}}>
                Restore
              </button>
            </Tooltip>
          )}
          {onDeleteForever && (
            <button type="button" className="icon-btn icon-btn--danger trash-action" aria-describedby={nameId} onClick={forever.request}>
              Delete forever
            </button>
          )}
        </div>
      )}
      {contents !== undefined && reading && (
        <div id={contentsId} className="doc-contents">
          {contents}
        </div>
      )}
    </Row>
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

/** How long a shared project stays in the Trash (S-12b): said while the Trash holds one. */
export function SharedTrashRetention() {
  return <p className="w-note trash-retention">Projects on your account remain in Trash for 30 days, then they’re deleted forever.</p>
}

/**
 * The row a Trash item is drawn in. On the desk, the list item. On a phone (ADR 0247 point 4),
 * the phone's library hands in its row that swipes (`PhoneLibrary.tsx`, so the desk never loads
 * it): a swipe towards the leading edge shows Restore and Delete forever at the row's trailing
 * end (`swipe-actions-on-a-row.md`, its row 1), the same two acts, Delete forever keeping its
 * confirm; a full swipe only opens the row. `onRestore` is absent while Restore is unavailable.
 */
export interface TrashRowSeam {
  row?: ComponentType<TrashRowProps>
}

export interface TrashRowProps {
  className: string
  rowRef: RefObject<HTMLElement | null>
  onRestore?: () => void
  onDeleteForever?: () => void
  children: ReactNode
}

function TrashRow({ className, rowRef, children }: TrashRowProps) {
  return (
    <li className={className} ref={rowRef as RefObject<HTMLLIElement>}>
      {children}
    </li>
  )
}
