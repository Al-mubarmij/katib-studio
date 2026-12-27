/**
 * When a comment was written (`reference/patterns/comments-in-a-document.md` row 12), as the
 * version history shows a time with no day above it. Its own module so the margin can name a
 * minimized card's time without loading the card (`commentParts.ts`, loaded on demand).
 */
import type { RangeComment } from '@katib/core'
import { DAY_AND_TIME, when } from '@/shared/when'

export function commentTime(iso: string): string {
  return when(iso, DAY_AND_TIME)
}

type Given = Partial<Pick<RangeComment, 'verdict' | 'fromSentPage'>>
/** An answer from a sent page is in a name somebody typed there, never an account's (ADR 0259 point 3). */
export const byLink = ({ verdict, fromSentPage }: Given): string => (verdict && fromSentPage ? ', by link' : '')
export const commentWhen = (comment: Given & { createdAt: string }): string => commentTime(comment.createdAt) + byLink(comment)
