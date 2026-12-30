/** WHAT IS STILL OPEN ON THE PAGES OF A HAND-OFF (ADR 0259 points 5, 7 and 12): a line for each question nobody
 *  has resolved, whether of a page or of a fact; one for each page with suggestions, whose words the folder does
 *  not have, or with words whose last day is over; one for each page that says a fact as it was; and one for two
 *  pages that are one, whose parts were matched by a guess. The last two are pressed, and go to the words. Said
 *  under "Before you hand off" on the desk and on a phone, and nothing is refused for it.
 *
 *  Fetched with either screen (ADR 0129). Precedents: `reference/patterns/ask-and-catch-up.md`; a finding that
 *  opens its place is InDesign's Preflight panel's. */
import type { ReactNode } from 'react'
import { chromeCount, otherLanguageOf, type StudioDocument } from '@katib/core'
import { openQuestions } from '@katib/core/catchUp'
import { guessedParts } from '@katib/core/levelRows'
import { factsOf, nameOfFact, pageOfFact } from '@katib/core/projectFacts'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { isOver, minuteIn, untilsOf } from '@katib/core/lastDay'
import { timeZoneOf } from '@katib/core/posts'
import { stageIn } from '@/shared/outWords'
import { leftOf, useFacts, waitsAt } from '../facts/useFacts'
import { goToPlace } from '../find/goToPlace'
import { LANGUAGE_PANE, useType } from '../typeParts'
import { suggestionsOn } from './caught'
import { dueOf, titleOf } from './catchUpWords'
import { useDays } from './useDays'

export interface OpenLine {
  text: string
  /** To the words it is about. */
  go?: () => void
}

export function StillOpen({ pages, draw }: { pages: readonly StudioDocument[]; draw: (lines: readonly OpenLine[]) => ReactNode }) {
  const { live } = useStudioStorage()
  const { liveRole, activeProject } = useStudio()
  const acts = useType()?.acts
  const told = useDays()
  const { rowsOf } = useFacts()
  const minute = minuteIn(timeZoneOf(activeProject) ?? undefined, new Date())
  const line = (...said: (string | undefined)[]) => said.filter(Boolean).join(' · ')
  const facts = factsOf(activeProject)
  return draw([
    ...pages.flatMap((page): OpenLine[] => {
      const waiting = liveRole === null ? 0 : suggestionsOn(live, page.id).length
      const over = stageIn(page)?.out ? 0 : untilsOf(page).filter(({ ends }) => isOver(ends, minute)).length
      const other = pages.find(({ id }) => id === otherLanguageOf(activeProject, page.id)?.id)
      // The two are named once, at the first of them.
      const guessed = other && pages.indexOf(page) < pages.indexOf(other) ? guessedParts(page.sections, other.sections) : []
      return [
        ...openQuestions(page).map((question) => ({ text: line(titleOf(page), question.body, question.for?.name, dueOf(page, question, told)?.text) })),
        ...(waiting > 0 ? [{ text: `${titleOf(page)} · ${chromeCount(waiting)} suggestion${waiting === 1 ? '' : 's'} waiting` }] : []),
        ...(over > 0 ? [{ text: `${titleOf(page)} · ${chromeCount(over)} place${over === 1 ? '' : 's'} to put back` }] : []),
        ...facts.flatMap((fact) => {
          const rows = rowsOf(fact.id).filter(({ place }) => place.pageId === page.id)
          const first = rows.find(waitsAt(fact))
          return leftOf(fact, rows).map((left) => ({ text: line(titleOf(page), nameOfFact(fact), left), go: acts && first && (() => goToPlace(acts, first.place, page)) }))
        }),
        ...(guessed.length > 0
          ? [
              {
                text: line(titleOf(page), titleOf(other), `${chromeCount(guessed.length)} ${guessed.length === 1 ? 'part matched by its order' : 'parts matched by their order'}`),
                go:
                  acts &&
                  (() => {
                    acts.goToSection(page.id, guessed[0]!)
                    acts.showPane(LANGUAGE_PANE)
                  }),
              },
            ]
          : []),
      ]
    }),
    // A fact's stands wherever the fact does, or nowhere yet, as a price nobody has decided.
    ...facts.map(pageOfFact).flatMap((fact) => openQuestions(fact).map((question) => ({ text: line(fact.title, question.for?.name, dueOf(fact, question, told)?.text) }))),
  ])
}
