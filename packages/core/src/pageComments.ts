/**
 * THE COMMENTS LEFT ON A SENT PAGE, BROUGHT ONTO THE WRITER'S DOCUMENT (ADR 0235 L-3).
 *
 * A reader of a page sent from Hand off comments on words in it (`handoffPage.ts`, L-1). Each
 * comment comes back as one of the document's own comments (`RangeComment`, ADR 0019), through
 * the same door a restored Cut's comments take (`restoreRangeComments`), so the margin, the
 * Comments tab and the archive treat it as every other: one implementation, one home.
 *
 * Where it lands: the page names each section by its id (`data-section-id`), and the reader's
 * anchor carries the words, their context and their offsets, captured with the studio's own
 * boundaries (`captureCommentAnchor`). When the section still reads as the page did, the
 * comment lands on the same offsets; when the writer has changed it since, the words are found
 * again by `reanchorDurableTextRange`, the re-anchoring every comment goes through; when they
 * cannot be found in one clear place, the comment lands detached, and C-4 lists it in the
 * Comments tab with its quoted words. A comment whose section is gone is not placed.
 *
 * What it carries: the name its reader typed, as the comment's author (Google Docs shows each
 * commenter's name), and the page it came from (`RangeComment.fromSentPage`). Its id is built
 * from the page's and the comment's, so bringing the same comment twice adds it once.
 *
 * Its own module, reached by its own path (`@katib/core/pageComments`): only the Send a page
 * window reads it, and the studio's start carries none of it.
 */
import { restoreRangeComments, type RangeComment, type StudioDocument } from './document'
import type { PageComment } from './handoffPage'
import { foldDigitsToWestern } from './numerals'
import { captureDurableTextRange, reanchorDurableTextRange, TEXT_RANGE_CONTEXT, type DurableTextRange } from './textRange'

/** The sent page a comment came from: its id on the server, and who it was sent to. */
export interface SentPageOrigin {
  id: string
  forWhom: string
}

/** The document's id for a comment left on a sent page. */
export function pageCommentId(pageId: string, commentId: string): string {
  return `page-${pageId}-${commentId}`
}

/** The author id of a reader, by the page and the name they typed: one per name on one page. */
export function pageAuthorId(pageId: string, authorName: string): string {
  return `page-${pageId}-reader-${authorName}`
}

export interface PageCommentsBrought {
  document: StudioDocument
  /** The server ids of the comments added now. */
  added: string[]
  /** The server ids of the comments the document already held. */
  already: string[]
  /** The server ids of the comments that could not be placed: their section is gone, or the
   *  comment would not hold as a comment of this document. */
  unplaced: string[]
}

/** Context longer than the studio keeps is left out, never cut through a character. */
const fits = (context: string) => (context.length <= TEXT_RANGE_CONTEXT ? context : '')

/** The page may have shown its numbers another way than they are typed (ADR 0257 VD-19), so the words
 *  are looked for with every digit alike, and the comment holds the ones on the document. */
function anchorFor(left: PageComment, typed: string, id: string): DurableTextRange {
  const alike = (text: string) => foldDigitsToWestern(text).replaceAll('\u200E', '')
  const comment = { ...left, quote: alike(left.quote), prefix: alike(left.prefix), suffix: alike(left.suffix) }
  const anchor = anchorIn(comment, foldDigitsToWestern(typed), id)
  if (anchor.state === 'attached') return captureDurableTextRange(typed, anchor.start, anchor.end, id) ?? anchor
  return { ...anchor, quote: left.quote, prefix: fits(left.prefix), suffix: fits(left.suffix) }
}

function anchorIn(comment: PageComment, body: string, id: string): DurableTextRange {
  const same = captureDurableTextRange(body, comment.start, comment.end, id)
  if (same && same.quote === comment.quote && same.prefix === comment.prefix && same.suffix === comment.suffix) return same
  const given: DurableTextRange = {
    id,
    start: comment.start,
    end: comment.end,
    quote: comment.quote,
    prefix: fits(comment.prefix),
    suffix: fits(comment.suffix),
    state: 'attached',
  }
  return reanchorDurableTextRange(given, body)
}

/** Bring a sent page's comments onto the document, each as one of its own comments. */
export function pageCommentsOntoDocument(
  doc: StudioDocument,
  origin: SentPageOrigin,
  comments: readonly PageComment[],
): PageCommentsBrought {
  let document = doc
  const added: string[] = []
  const already: string[] = []
  const unplaced: string[] = []
  for (const comment of comments) {
    const id = pageCommentId(origin.id, comment.id)
    if ((document.comments ?? []).some((held) => held.id === id)) {
      already.push(comment.id)
      continue
    }
    const section = document.sections.find((candidate) => candidate.id === comment.sectionId)
    if (!section) {
      unplaced.push(comment.id)
      continue
    }
    const anchor = anchorFor(comment, section.body, `${id}-anchor`)
    const brought: RangeComment = {
      id,
      anchor: { ...anchor, sectionId: section.id },
      body: comment.body,
      state: 'open',
      createdAt: comment.createdAt,
      updatedAt: comment.createdAt,
      author: { id: pageAuthorId(origin.id, comment.authorName), name: comment.authorName },
      fromSentPage: { id: origin.id, forWhom: origin.forWhom },
    }
    const next = restoreRangeComments(document, section.id, [brought])
    if (next === document) {
      unplaced.push(comment.id)
      continue
    }
    document = next
    added.push(comment.id)
  }
  return { document, added, already, unplaced }
}
