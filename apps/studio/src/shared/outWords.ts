/** What is said of a page that has gone out, and of words that have a last day, wherever either is (ADR 0259
 *  point 8): the page's stage, and a day in the project's own words. */
import { listComma } from '@katib/core/listComma'
import { statusOf, type Project, type StudioDocument } from '@katib/core'
import { stageOf } from '@katib/core/episodes'
import { goneOut } from '@katib/core/goneOut'
import { dayOfEnds, hourOfEnds, minuteIn } from '@katib/core/lastDay'
import { dayOf, hourOf, timeZoneOf, type DayWords } from '@katib/core/posts'
import { formatFor } from '@katib/packs'

/** Where the page stands by its Format's stages, or that it has gone out where it has none. */
export const stageIn = (page: StudioDocument): { id: string; label: string; out?: true; held?: true } | null => {
  const format = formatFor(page.formatId)
  if (format.stages) return stageOf(page, format.stages)
  const out = goneOut(page, format)
  return out && { ...out, out: true }
}
/** Marked Final, as its words stand now. Nothing across a project changes it with the rest (ADR 0259 point 8); a page
 *  with a stage goes by that. */
export const isFinal = (page: StudioDocument): boolean => statusOf(page) === 'final' && !stageIn(page)
/** "Sunday 21 March", or "Tuesday 16 March, 12:00". */
export const endsWords = (ends: string, days: DayWords): string => {
  const hour = hourOfEnds(ends)
  return [days.day(dayOfEnds(ends)), ...(hour ? [days.hour(hour)] : [])].join(listComma(days.rtl ? 'ar' : 'en'))
}
/** "Sent, Sunday 7 March": the word of a page that has gone out, and its day. */
export function outWords(page: StudioDocument, days: DayWords): string {
  const [stage, day, hour] = [stageIn(page), dayOf(page), hourOf(page)]
  return [stage?.label, day && days.day(day), day && hour && days.hour(hour)].filter(Boolean).join(listComma(days.rtl ? 'ar' : 'en'))
}
/** Whether a moment was before the page went, where it has gone: a page says no fact first said after it went
 *  where an older one has the same words (`factPlaces.ts`). */
export function beforeItWent(page: StudioDocument, project: Pick<Project, 'metadata'> | null): ((moment: string) => boolean) | undefined {
  const day = stageIn(page)?.out && dayOf(page)
  const went = day && `${day}T${hourOf(page) ?? '23:59'}`
  return went ? (moment) => minuteIn(timeZoneOf(project) ?? undefined, new Date(moment)) <= went : undefined
}
/** The same, or nothing for one that has not. */
export const outFact = (page: StudioDocument, days: DayWords): string[] => (stageIn(page)?.out ? [outWords(page, days)] : [])
