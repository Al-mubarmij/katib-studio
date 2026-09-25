/**
 * LETTING GO OF A PICKED COMMENT (ADR 0237 C-4; the comments record's Differences row for rows
 * 9, 10, 35 and 38). One rule for every home a comment has: its words on the page, its card in
 * the margin (in the lane, or opened over the page from its icon) and its row in the Comments
 * tab. A press anywhere that is not one of them lets go, and so does Escape from the writing,
 * the card or the row; the page (`EditorPage.tsx`) keeps a card whose Reply field holds typed
 * words. This module only reads where a press or a key landed.
 *
 * Every home carries the comment's `data-comment-id`: the page's spans over its words
 * (`canvas/chrome.ts`), the card and the row (`CommentCard.tsx`), the icon of a minimized card
 * (`CommentMargin.tsx`). A menu the card opened (its More) stands inside the card.
 */

/** Whether an element stands in one of this comment's homes. */
export function inCommentHome(target: Element, id: string): boolean {
  for (let el = target.closest('[data-comment-id]'); el; el = el.parentElement?.closest('[data-comment-id]') ?? null) {
    if (el.getAttribute('data-comment-id') === id) return true
  }
  return false
}

/**
 * Where an Escape pressed on this element comes from, for the picked comment: the writing, the
 * comment's card or row, or neither (null). A menu open over the card closes first, and alone:
 * its own Escape hands the keyboard back to the button that opened it (APG Menu Button).
 */
export function escapeFrom(target: Element, id: string, writing: Element | null): 'writing' | 'card' | null {
  if (target.closest('[role="menu"]')) return null
  if (writing?.contains(target)) return 'writing'
  return inCommentHome(target, id) ? 'card' : null
}
