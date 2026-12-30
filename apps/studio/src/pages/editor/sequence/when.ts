/** What an email of the sequence says of itself (ADR 0259 point 11): how far in it goes, that it was sent, its day and its
 *  hour, and who gets it. */
import { listComma } from '@katib/core/listComma'
import type { SequenceRow } from '@katib/core'
import { dayOf, dayWordsIn, hourOf } from '@katib/core/posts'
import { useStudio } from '@/features/session/StudioProvider'

export function useWhen(): (row: SequenceRow) => string[] {
  const { activeProject, projectLanguage } = useStudio()
  const words = dayWordsIn(projectLanguage.language, activeProject)
  return (row) => {
    const [day, hour] = [dayOf(row), hourOf(row)]
    const when = [row.out, day && words.day(day), hour && words.hour(hour)].filter(Boolean).join(listComma(words.rtl ? 'ar' : 'en'))
    return [row.dayOffset === undefined ? '' : `Day ${row.dayOffset}`, when, row.goesTo ?? ''].filter(Boolean)
  }
}
