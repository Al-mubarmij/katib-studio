/**
 * WHEN SOMETHING HAPPENED, AS THE INTERFACE SAYS IT: the one home of its dates and of "5 min ago"
 * (ADR 0243 §4, `app/interfaceDates.test.ts`). In English, in the reader's own country's form where
 * their browser is in English (`englishLocale`). What goes out in a file has its own
 * (`@katib/core/publishChrome`).
 */
import { englishLocale } from '@katib/core'

/** "Dec 25", "Dec 25, 6:47 PM", "Dec 25, 2026" and "6:47 PM". */
export const DAY = { day: 'numeric', month: 'short' } as const
export const DAY_AND_TIME = { ...DAY, hour: 'numeric', minute: '2-digit' } as const
export const DAY_AND_YEAR = { ...DAY, year: 'numeric' } as const
export const TIME = { hour: 'numeric', minute: '2-digit' } as const

/** Each form once: the browser takes longer to make one than to write two hundred days with it. */
const forms = new Map<string, Intl.DateTimeFormat>()
/** A moment in those parts, or whole with none named; `none` where it is no moment. */
export function when(at: string | number | Date, parts?: Intl.DateTimeFormatOptions, none = ''): string {
  const date = new Date(at)
  if (Number.isNaN(date.getTime())) return none
  const locale = englishLocale()
  if (!parts) return date.toLocaleString(locale)
  const key = `${locale}${JSON.stringify(parts)}`
  const form = forms.get(key) ?? new Intl.DateTimeFormat(locale, parts)
  forms.set(key, form)
  return form.format(date)
}

/** A calendar day ("2026-12-17"): "17 Dec", with its year where that is not this one. */
export const dayShort = (day: string, now = new Date()): string => when(`${day}T00:00:00`, day.startsWith(`${now.getFullYear()}-`) ? DAY : DAY_AND_YEAR)

const MINUTE = 60
const HOUR = 60 * MINUTE
const DAYS = 24 * HOUR
const UNITS = [[365 * DAYS, 'year'], [30 * DAYS, 'month'], [7 * DAYS, 'week'], [DAYS, 'day'], [HOUR, 'hour']] as const

/** A short "time ago" reading of an ISO timestamp, e.g. "2 min ago" / "yesterday". */
export function relativeTime(iso: string, now: number = Date.now()): string {
  const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000))
  if (Number.isNaN(seconds)) return ''
  if (seconds < 10) return 'just now'
  if (seconds < MINUTE) return `${seconds}s ago`
  if (seconds < HOUR) return `${Math.round(seconds / MINUTE)} min ago`
  if (seconds >= DAYS && seconds < 2 * DAYS) return 'yesterday'
  const [size, unit] = UNITS.find(([least]) => seconds >= least)!
  const count = Math.round(seconds / size)
  return `${count} ${unit}${count === 1 ? '' : 's'} ago`
}
