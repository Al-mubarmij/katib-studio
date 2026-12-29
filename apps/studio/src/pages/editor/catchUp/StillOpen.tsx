/** WHAT IS STILL OPEN ON THE PAGES OF A HAND-OFF (ADR 0259 point 7): a line for each question nobody has
 *  resolved, whether of a page or of a fact, and one for each page with suggestions, whose words the folder does not have. Said under
 *  "Before you hand off" on the desk and on a phone, and nothing is refused for it.
 *
 *  Precedent: `reference/patterns/ask-and-catch-up.md`. */
import type { ReactNode } from 'react'
import { chromeCount, type StudioDocument } from '@katib/core'
import { openQuestions } from '@katib/core/catchUp'
import { factsOf, nameOfFact, pageOfFact } from '@katib/core/projectFacts'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { suggestionsOn } from './caught'
import { dueWords, titleOf } from './catchUpWords'
import { useDays } from './useDays'

export function StillOpen({ pages, draw }: { pages: readonly StudioDocument[]; draw: (lines: readonly string[]) => ReactNode }) {
  const { live } = useStudioStorage()
  const { liveRole, activeProject } = useStudio()
  const told = useDays()
  const line = (...said: (string | undefined)[]) => said.filter(Boolean).join(' · ')
  return draw([
    ...pages.flatMap((page) => {
      const waiting = liveRole === null ? 0 : suggestionsOn(live, page.id).length
      return [
        ...openQuestions(page).map((question) => line(titleOf(page), question.body, question.for?.name, question.by && dueWords(question.by, told).text)),
        ...(waiting > 0 ? [`${titleOf(page)} · ${chromeCount(waiting)} suggestion${waiting === 1 ? '' : 's'} waiting`] : []),
      ]
    }),
    // A fact's stands wherever the fact does, or nowhere yet, as a price nobody has decided.
    ...factsOf(activeProject).flatMap((fact) => openQuestions(pageOfFact(fact)).map((question) => line(nameOfFact(fact), question.for?.name, question.by && dueWords(question.by, told).text))),
  ])
}
