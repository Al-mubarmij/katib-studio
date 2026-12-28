import { useMemo } from 'react'
import { dayWordsIn, timeZoneOf, todayIn } from '@katib/core/posts'
import { useStudio } from '@/features/session/StudioProvider'

/** The project's words for its days, and the day it is there. */
export function useDays() {
  const { activeProject, projectLanguage } = useStudio()
  const { language } = projectLanguage
  const days = useMemo(() => dayWordsIn(language, activeProject), [language, activeProject])
  return { days, today: todayIn(timeZoneOf(activeProject) ?? undefined, new Date()) }
}
