/**
 * Small, pure display helpers for the front door. No colour, no scores — just
 * plain-English text (ADR 0004: a value is a labeled value, never a coloured dot).
 *
 * Two helpers left with the document-first home (ADR 0049 §3): `newTileCaption`, which
 * captioned the five loose-document format tiles, and `statusLabel`, which set a
 * document row's status word. Both belonged to surfaces this screen no longer has.
 */

const MINUTE = 60
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const WEEK = 7 * DAY
const MONTH = 30 * DAY
const YEAR = 365 * DAY

/** A short "time ago" reading of an ISO timestamp, e.g. "2 min ago" / "yesterday". */
export function relativeTime(iso: string, now: number = Date.now()): string {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''
  const diffSec = Math.max(0, Math.round((now - then) / 1000))

  if (diffSec < 10) return 'just now'
  if (diffSec < MINUTE) return `${diffSec}s ago`
  if (diffSec < HOUR) {
    const mins = Math.round(diffSec / MINUTE)
    return `${mins} min ago`
  }
  if (diffSec < DAY) {
    const hours = Math.round(diffSec / HOUR)
    return hours === 1 ? '1 hour ago' : `${hours} hours ago`
  }
  if (diffSec < 2 * DAY) return 'yesterday'
  if (diffSec < WEEK) {
    const days = Math.round(diffSec / DAY)
    return `${days} days ago`
  }
  if (diffSec < MONTH) {
    const weeks = Math.round(diffSec / WEEK)
    return weeks === 1 ? '1 week ago' : `${weeks} weeks ago`
  }
  if (diffSec < YEAR) {
    const months = Math.round(diffSec / MONTH)
    return months === 1 ? '1 month ago' : `${months} months ago`
  }
  const years = Math.round(diffSec / YEAR)
  return years === 1 ? '1 year ago' : `${years} years ago`
}
