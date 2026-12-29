/**
 * THE DAYS OF THE CAMPAIGN'S TUTORIAL. The opening is always the Sunday that is 1 to 7 days after the day the
 * project is made, and every other day is so many days from it, so each keeps its weekday whoever opens it and
 * whenever: orders close on a Tuesday, the roast is on a Wednesday, the boxes arrive on a Sunday.
 *
 * WHAT HAS HAPPENED. The project may be made on any of the seven days before the opening, so what the words
 * speak of as past is at least eight days before it (`ALWAYS_PAST`), and what they speak of as still to come is
 * on the opening or after it. What stands between is written so that it is true on both sides.
 *
 * A MARKER is `[[17 date ar]]`: the days from the opening, how the day is written, and the language it is
 * written in. The digits are the page's own, 0 to 9 in both, as this campaign's style has them. Two square
 * brackets, because the fields a mailer fills in are written with curly ones (`{الاسم}`).
 *
 *   `date`     14 March            14 مارس
 *   `day`      Sunday 14 March     الأحد 14 مارس
 *
 * A weekday alone needs no marker: it never moves.
 */
import { addDays, weekdayOf, type Day } from '@katib/core/posts'
import type { Lang } from './shape'

/** What is this many days before the opening, or more, has passed on every day the project can be made. */
export const ALWAYS_PAST = -8

/** The Sunday that is 1 to 7 days after the day the project is made. */
export const openingFor = (birth: Day): Day => addDays(birth, 7 - weekdayOf(birth))

export const dayAt = (opening: Day, offset: number): Day => addDays(opening, offset)

export type DayStyle = 'date' | 'day'
const MARKER = /\[\[(-?\d+) (date|day) (ar|en)\]\]/gu

/** A day as the pages write it. The English is written for Riyadh, so the day comes before the month. */
export function writtenDay(day: Day, style: DayStyle, language: Lang): string {
  const parts: Intl.DateTimeFormatOptions = { ...(style === 'day' && { weekday: 'long' }), day: 'numeric', month: 'long' }
  return new Intl.DateTimeFormat(language === 'ar' ? 'ar' : 'en-GB', { ...parts, calendar: 'gregory', numberingSystem: 'latn', timeZone: 'UTC' })
    .format(new Date(`${day}T00:00:00Z`))
    .replace(/[،,]/gu, '')
}

/** Words with their days written in. */
export const filled = (words: string, opening: Day): string =>
  words.replace(MARKER, (_marker, offset: string, style: string, language: string) => writtenDay(dayAt(opening, Number(offset)), style as DayStyle, language as Lang))

/** Has a page's day passed on the day the project is made? */
export const isOut = (page: { day?: number; out?: true }, birth: Day): boolean => page.out === true && page.day !== undefined && dayAt(openingFor(birth), page.day) < birth
