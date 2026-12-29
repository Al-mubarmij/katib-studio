/**
 * THE PROJECT'S DELETED DOCUMENTS (S-12; completed from its record by S-12b) — a `StudioWindow`
 * titled "Trash", opened from File ▸ Show deleted documents: each document deleted from inside
 * the open project. For a shared project the documents are kept on the server, open to every
 * editor, whoever deleted them; a role that may not change the project sees Restore unavailable,
 * with the reason on hover (S-6b's rule, `roleLimits.ts`). For the writer's own project they are
 * the project's documents in the writer's Trash.
 *
 * The record's elements, in its order: row 2's menu item ("Show deleted documents", its
 * Differences row: a project's parts are documents), row 3's name for the list ("Trash"), the
 * search (row 4, named "Search", its Differences row), each deleted document by its name (row
 * 7), which opens to show its contents, to read and not to change until it is restored, and
 * Restore (row 8). Each row is the Trash's own row (`TrashCard.tsx`, one row for every deleted
 * thing, ADR 0046), so it shows when the document went, as the Trash's "Trashed date" does
 * (`deleting-a-shared-item.md` row 5), newest first, and the writer's own document has the
 * Trash's Delete forever with its confirmation (rows 7 to 11 there). A shared project's has no
 * Delete forever: a document deleted inside it stays on the server (ADR 0236's row S-12). With
 * nothing deleted, the list says the Trash page's own words, "Nothing in Trash." (ADR 0141).
 *
 * Left out, with their reasons in the record's unit report: "Last edited by" (row 5), since no
 * one's name is kept on a document as its last editor; and "In" (row 6), since a project's
 * documents all live in the project itself, with no page inside it to filter by.
 *
 * The window's form is the Share dialog's (`sharing.css`); the rows are the Trash page's
 * (`library.css`). Version history (rows 9 to 11) stays the way back for what was deleted
 * inside a document.
 *
 * Precedent: Notion's Trash and its "Show deleted pages", with Dropbox's deleted files in a
 * shared folder and Linear's "Recently deleted", copied from
 * `docs/studio/reference/patterns/restoring-a-deleted-page-inside-a-shared-item.md` (ADR 0237).
 */
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import type { Project, StudioDocument } from '@katib/core'
import { namesOfHolders } from '@katib/core/handOver'
import { autoDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { TrashCard } from '@/pages/library/TrashCard'
import type { DeletedDocument } from '@/shared/persistence/studioStorage'
import { StudioWindow } from '@/shared/StudioWindow'
import { useDeletedDocuments } from './useDeletedDocuments'

export interface DeletedDocumentsWindowProps {
  open: boolean
  onClose: () => void
  documents: readonly DeletedDocument[]
  /** The project they were deleted from, which keeps who was given what. */
  project?: Project
  /** Why this person's role may not restore, or `null` when it may. */
  limit: string | null
  onRestore: (id: string) => Promise<void>
  /** The writer's own project's documents only: a shared project keeps its deleted ones. */
  onDeleteForever?: (id: string) => void
}

/** The document as it was, to read: each part's title and its words. */
function Contents({ document }: { document: StudioDocument }) {
  return (
    <>
      {document.sections.map((section) => (
        <Fragment key={section.id}>
          {section.title ? (
            <p className="w-sub" {...autoDir(section.title)}>
              {section.title}
            </p>
          ) : null}
          {section.body ? (
            <p className="w-note" {...autoDir(section.body)}>
              {section.body}
            </p>
          ) : null}
        </Fragment>
      ))}
    </>
  )
}

/** Newest first, as the Trash sorts by its "Trashed date"; one with no time kept goes last. */
function newestFirst(documents: readonly DeletedDocument[]): DeletedDocument[] {
  return [...documents].sort((a, b) => (a.deletedAt === b.deletedAt ? 0 : a.deletedAt === '' ? 1 : b.deletedAt === '' ? -1 : b.deletedAt.localeCompare(a.deletedAt)))
}

export function DeletedDocumentsWindow({ open, onClose, documents, project, limit, onRestore, onDeleteForever }: DeletedDocumentsWindowProps) {
  const formRef = useRef<HTMLDivElement | null>(null)
  const listRef = useRef<HTMLUListElement | null>(null)
  const [query, setQuery] = useState('')
  const sorted = useMemo(() => newestFirst(documents), [documents])
  const needle = query.trim().toLocaleLowerCase()
  const shown = needle === '' ? sorted : sorted.filter((document) => document.title.toLocaleLowerCase().includes(needle))
  // The row whose Restore was pressed: once it has left the list, the caret goes to the Restore
  // now in its place, or to the window's first control when none is left, so it never falls
  // out of the window.
  const restored = useRef<{ id: string; at: number } | null>(null)

  useEffect(() => {
    const pressed = restored.current
    if (pressed === null || documents.some((document) => document.id === pressed.id)) return
    restored.current = null
    const list = listRef.current
    const rows = [...(list?.querySelectorAll<HTMLLIElement>(':scope > li') ?? [])]
    const row = rows[Math.min(pressed.at, rows.length - 1)]
    const next = row?.querySelector<HTMLButtonElement>('.doc-actions button') ?? formRef.current?.closest('[role="dialog"]')?.querySelector<HTMLElement>('button')
    next?.focus()
  }, [documents])

  const restore = async (id: string, at: number) => {
    restored.current = { id, at }
    await onRestore(id)
  }

  return (
    <StudioWindow open={open} title="Trash" onClose={onClose} variant="deleted-documents">
      <div ref={formRef} className="share-form">
        {documents.length === 0 ? (
          <p className="w-empty library-empty">Nothing in Trash.</p>
        ) : (
          <>
            <input
              type="search"
              className="ed-input ed-input--well"
              aria-label="Search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <ul ref={listRef} className="doc-list">
              {shown.map((document, at) => (
                <TrashCard
                  key={document.id}
                  entry={{ kind: 'document', id: document.id, title: document.title, deletedAt: document.deletedAt, givenTo: namesOfHolders(project, document.id) }}
                  onRestore={() => void restore(document.id, at)}
                  onDeleteForever={onDeleteForever ? () => onDeleteForever(document.id) : undefined}
                  restoreLimit={limit}
                  contents={<Contents document={document.document} />}
                />
              ))}
            </ul>
          </>
        )}
      </div>
    </StudioWindow>
  )
}

/** The window over the project's deleted documents as they are now, read again as where they are
 *  kept changes (`useDeletedDocuments`); `projectId: null` while it is closed. */
export function LiveDeletedDocumentsWindow({
  projectId,
  read,
  ...props
}: Omit<DeletedDocumentsWindowProps, 'documents' | 'project'> & { projectId: string | null; read: (projectId: string) => DeletedDocument[] }) {
  const { projects } = useStudio()
  return <DeletedDocumentsWindow {...props} project={projects.find(({ id }) => id === projectId)} documents={useDeletedDocuments(projectId, read)} />
}
