/**
 * BRINGING A SENT PAGE'S COMMENTS BACK (ADR 0235 L-3): read what readers left on one page and
 * say how it lands on the document (`pageCommentsOntoDocument`, `@katib/core/pageComments`).
 * Fetched by the Send a page window only when a row has comments it has not brought yet, so
 * neither the window nor the studio's start carries it.
 */
import type { StudioDocument } from '@katib/core'
import { pageCommentsOntoDocument } from '@katib/core/pageComments'
import { readPageComments } from './pagesClient'
import type { SentPage } from './sentPages'

export interface CommentsToBring {
  /** The server ids now on the document, new or already there. */
  landed: string[]
  /** How many are new to the document. */
  added: number
  /** The change, to run through the document's own door. */
  onto: (doc: StudioDocument) => StudioDocument
}

/** What one row's page holds that has not come back yet; `null` when the server did not answer. */
export async function commentsToBring(row: SentPage, doc: StudioDocument): Promise<CommentsToBring | null> {
  const comments = await readPageComments(row.id, row.ownerKey)
  if (!comments) return null
  const brought = new Set(row.broughtCommentIds)
  const waiting = comments.filter((comment) => !brought.has(comment.id))
  const origin = { id: row.id, forWhom: row.forWhom }
  const result = pageCommentsOntoDocument(doc, origin, waiting)
  return {
    landed: [...result.added, ...result.already],
    added: result.added.length,
    onto: (current) => pageCommentsOntoDocument(current, origin, waiting).document,
  }
}
