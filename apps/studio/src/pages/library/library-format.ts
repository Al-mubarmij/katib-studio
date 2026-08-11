/**
 * Small, pure display helpers for the Library screen. No colour, no scores — just
 * plain-English text (ADR 0004: status is a labeled value, never a coloured dot).
 */
import { type Format, type LengthUnit } from '@katib/core'

const UNIT_IN_WORDS: Record<LengthUnit, string> = {
  'run-min': 'minutes of runtime',
  sec: 'seconds',
  'read-min': 'minutes to read',
  words: 'words',
  chars: 'characters',
  posts: 'posts',
  lines: 'lines',
}

/** A one-line, plain-English caption for a "start new" tile — driven by the Format's own data. */
export function newTileCaption(format: Format): string {
  if (format.hardCap) {
    return `Up to ${format.hardCap.value} ${UNIT_IN_WORDS[format.hardCap.unit]}`
  }
  return `Measured in ${UNIT_IN_WORDS[format.lengthUnit]}`
}

/** Capitalised, plain-text status label. Never a colour or a score (ADR 0004). */
export function statusLabel(status: string): string {
  if (!status) return status
  return status.charAt(0).toUpperCase() + status.slice(1)
}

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
