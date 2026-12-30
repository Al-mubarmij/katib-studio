/** Katib core — NAMES FOR WHAT WAS WRITTEN SIGNED OUT. A module of its own, for the one chunk that
 *  shares a project: the first download does not carry it (ADR 0129). */
import { type CommentAuthor, type StudioDocument } from './document'

/**
 * Every comment and reply with no author is given this one, the sharer's, once, when their own
 * project is first shared (`moveProjectToServer.ts`): in a shared project each comment says who
 * wrote it, and what was written signed out was the writer's. The same document when nothing
 * lacked an author.
 */
export function fillCommentAuthors(doc: StudioDocument, author: CommentAuthor): StudioDocument {
  const named = { id: author.id, name: author.name }
  let changed = false
  const comments = (doc.comments ?? []).map((comment) => {
    let repliesChanged = false
    const replies = comment.replies?.map((reply) => {
      if (reply.author) return reply
      repliesChanged = true
      return { ...reply, author: named }
    })
    if (comment.author && !repliesChanged) return comment
    changed = true
    return { ...comment, ...(comment.author ? {} : { author: named }), ...(replies ? { replies } : {}) }
  })
  return changed ? { ...doc, comments } : doc
}
