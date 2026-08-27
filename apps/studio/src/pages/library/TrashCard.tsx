import { type RefObject } from 'react'
import { Bidi } from '@katib/ui'
import { useInlineConfirm } from '@/shared/useInlineConfirm'
import { relativeTime } from './library-format'
import { projectCountLabel } from './projectsView'

/**
 * ONE ROW SHAPE FOR BOTH KINDS OF DELETED THING (ADR 0141 — one pattern, one
 * implementation, ADR 0046).
 *
 * The Trash holds two kinds of object now: documents, which it has always held, and
 * whole projects, which became deletable when project soft-delete shipped. They get the
 * SAME row rather than two rows that look alike — only the line of plain facts differs,
 * because the two answer different questions about themselves.
 */
export type TrashEntry =
  | {
      kind: 'document'
      id: string
      title: string
      deletedAt: string
      /**
       * The project it was in — resolved through the SAME fallback rule the front door's
       * counts use (`groupDocumentsByProject`), so a document whose project has since
       * been deleted names the fallback project rather than nothing.
       */
      projectTitle: string
    }
  | {
      kind: 'project'
      id: string
      title: string
      deletedAt: string
      /** The production kind's own label, from the pack (ADR 0002). */
      typeLabel: string
      /** How many of its documents are in Trash with it — erased with it, too. */
      documentCount: number
    }

interface TrashCardProps {
  entry: TrashEntry
  onRestore: () => void
  onErase: () => void
}

/**
 * A Trash row with only the two actions that belong inside durable Trash.
 *
 * Erase is the single most destructive act in the app — permanent, with no undo
 * possible by definition (unlike the ordinary Delete that put a thing here, which
 * already has Trash + Undo). "Destroying takes a confirmation or a stated undo" (F2):
 * since there is no undo to state, the bin becomes the same inline two-step confirm the
 * library's project delete uses — "Erase “X” forever? [Erase] [Cancel]", never a modal
 * (C-026, `useInlineConfirm`).
 *
 * WHICH IS EXACTLY WHY THE ROW HAS TO IDENTIFY ITSELF. The acceptance walkthrough found
 * two rows reading "Untitled Short — In Trash", identical in every character, each beside
 * its own irreversible Erase. A confirm step is no protection when the writer cannot tell
 * which of two things they are confirming. So the meta line carries the facts that
 * separate them and that a writer deciding "restore or erase?" actually needs: for a
 * document, which project it came out of and when it was thrown away; for a project, what
 * kind of production it was, how much is in it, and when it went. All read, never stored.
 *
 * The status word "In Trash" was dropped when the rows moved off the landing page and
 * behind the Trash card (ADR 0141): on a page whose heading is Trash it said nothing the
 * writer could not already see.
 *
 * A PROJECT'S ERASE NAMES ITS CASCADE. Erasing a project erases every document of its
 * own that is in Trash with it, so the confirm sentence says so rather than letting the
 * writer discover it afterwards.
 */
export function TrashCard({ entry, onRestore, onErase }: TrashCardProps) {
  const erase = useInlineConfirm(onErase)

  return (
    <li className="doc-row" ref={erase.ref as RefObject<HTMLLIElement>}>
      <div className="doc-main">
        <Bidi className="w-subject doc-title">{entry.title}</Bidi>
        <span className="w-meta doc-meta">
          {entry.kind === 'project' ? (
            <>
              <span className="w-stamp w-stamp--accent tag">{entry.typeLabel}</span>
              <span className="project-count">{projectCountLabel(entry.documentCount)}</span>
            </>
          ) : (
            /* The project name is the writer's own text and can be Arabic in English
               chrome, so it is isolated exactly as the project cards isolate theirs. */
            <span className="doc-project">
              from <Bidi>{entry.projectTitle}</Bidi>
            </span>
          )}
          {/* No date at all rather than a wrong one, for a record written before the
              field was carried through (ADR 0004). */}
          {entry.deletedAt !== '' && (
            <>
              <span className="sep" aria-hidden="true">
                ·
              </span>
              <span className="doc-trashed">{relativeTime(entry.deletedAt)}</span>
            </>
          )}
        </span>
      </div>
      {erase.isConfirming ? (
        <div className="doc-actions doc-actions--confirm">
          <span className="w-meta doc-confirm-text">
            Erase <Bidi>{entry.title}</Bidi>
            {entry.kind === 'project' && entry.documentCount > 0
              ? ` and ${projectCountLabel(entry.documentCount)} forever?`
              : ' forever?'}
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
            aria-label={`Restore ${entry.title}`}
          >
            Restore
          </button>
          <button
            type="button"
            className="icon-btn icon-btn--danger trash-action"
            onClick={erase.request}
            aria-label={`Erase ${entry.title} permanently`}
          >
            Erase permanently
          </button>
        </div>
      )}
    </li>
  )
}
