/**
 * THE PROJECT'S DELETED DOCUMENTS (S-12) — a `StudioWindow` titled "Trash", opened from File ▸
 * Show deleted documents: each document deleted from inside the open project, by its name, with
 * Restore, which puts it back where it was. For a shared project the documents are kept on the
 * server, open to every editor, whoever deleted them; a role that may not change the project
 * sees Restore unavailable, with the reason on hover (S-6b's rule, `roleLimits.ts`). For the
 * writer's own project they are the project's documents in the writer's Trash.
 *
 * The record's elements, in its order: row 2's menu item ("Show deleted documents", its
 * Differences row: a project's parts are documents), row 3's name for the list ("Trash"), each
 * deleted document by its name (row 7), and Restore (row 8). Version history (rows 9 to 11)
 * stays the way back for what was deleted inside a document.
 *
 * Its rows take the Share dialog's list (`sharing.css`): the name, then the button at the far
 * end. Each Restore is described by its document's name, as the Trash's rows are.
 *
 * Precedent: Notion's Trash and its "Show deleted pages", with Dropbox's deleted files in a
 * shared folder and Linear's "Recently deleted", copied from
 * `docs/studio/reference/patterns/restoring-a-deleted-page-inside-a-shared-item.md` (ADR 0237).
 */
import { useEffect, useId, useRef } from 'react'
import { Bidi } from '@katib/ui'
import { StudioWindow } from '@/shared/StudioWindow'
import { Tooltip } from '@/shared/Tooltip'

export interface DeletedDocumentsWindowProps {
  open: boolean
  onClose: () => void
  documents: readonly { id: string; title: string }[]
  /** Why this person's role may not restore, or `null` when it may. */
  limit: string | null
  onRestore: (id: string) => Promise<void>
}

export function DeletedDocumentsWindow({ open, onClose, documents, limit, onRestore }: DeletedDocumentsWindowProps) {
  const baseId = useId()
  const listRef = useRef<HTMLUListElement | null>(null)
  // The row whose Restore was pressed: once it has left the list, the caret goes to the Restore
  // now in its place, or to the window's first control when none is left, so it never falls
  // out of the window.
  const restored = useRef<{ id: string; at: number } | null>(null)

  useEffect(() => {
    const pressed = restored.current
    if (pressed === null || documents.some((document) => document.id === pressed.id)) return
    restored.current = null
    const list = listRef.current
    const buttons = [...(list?.querySelectorAll<HTMLButtonElement>('button') ?? [])]
    const next = buttons[Math.min(pressed.at, buttons.length - 1)] ?? list?.closest('[role="dialog"]')?.querySelector<HTMLElement>('button')
    next?.focus()
  }, [documents])

  const restore = async (id: string, at: number) => {
    restored.current = { id, at }
    await onRestore(id)
  }

  return (
    <StudioWindow open={open} title="Trash" onClose={onClose} variant="deleted-documents">
      <div className="share-form">
        <ul ref={listRef} className="share-list">
          {documents.map((document, at) => {
            const nameId = `${baseId}-${document.id}`
            return (
              <li key={document.id} className="share-person">
                <span id={nameId} className="share-grow">
                  <Bidi>{document.title}</Bidi>
                </span>
                {limit === null ? (
                  <button type="button" className="ed-control" aria-describedby={nameId} onClick={() => void restore(document.id, at)}>
                    Restore
                  </button>
                ) : (
                  <Tooltip label={limit}>
                    <button type="button" className="ed-control" aria-describedby={nameId} aria-disabled onClick={() => {}}>
                      Restore
                    </button>
                  </Tooltip>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </StudioWindow>
  )
}
