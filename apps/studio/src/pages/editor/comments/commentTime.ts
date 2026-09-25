/**
 * When a comment was written (`reference/patterns/comments-in-a-document.md` row 12), as the
 * version history shows a time with no day above it. Its own module so the margin can name a
 * minimized card's time without loading the card (`commentParts.ts`, loaded on demand).
 */
export function commentTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}
