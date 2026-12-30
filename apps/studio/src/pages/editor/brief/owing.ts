/** WHAT THE OPEN PAGE OWES (ADR 0259 point 6), for the checks: the Must say lines asked of a piece of its kind
 *  and language, the conditions of the facts it says, and the numbers no fact holds. Fetched with the checks' first run where the Brief
 *  names the kinds, or the project has facts (ADR 0129). */
import { dismissalKey, type CheckFinding, type FindingDismissal, type Format, type Project, type StudioDocument } from '@katib/core'
import { numberNamed, numbersNoFactHolds } from '@katib/core/factNumbers'
import { factsOnPage } from '@katib/core/factPlaces'
import { changeFact, dropBeside, factsOf, keepBeside, numbersBeside } from '@katib/core/projectFacts'
import { conditionsMissing, linesOwedBy, owedOf } from '@katib/core/owes'
import type { BriefProfile } from '@katib/packs'
import type { useStudio } from '@/features/session/StudioProvider'
import { beforeItWent } from '@/shared/outWords'

export const mustSayOn = (doc: StudioDocument, format: Format | null, lines: readonly string[], profile: BriefProfile | null, project: Project | null) => linesOwedBy(doc, format, lines, profile?.mustSayKinds, owedOf(project))

type Held = Pick<ReturnType<typeof useStudio>, 'activeProject' | 'changeProject' | 'pagesLimit'>
/** Somebody let into some of the pages does not have the facts, and is told of no number. */
export const owedOn = (doc: StudioDocument, format: Format | null, { pagesLimit }: Held, project: Project | null): CheckFinding[] => [
  ...(format?.checkIds?.includes('must-say') ? conditionsMissing(doc, factsOnPage(doc, factsOf(project), beforeItWent(doc, project))) : []),
  ...(pagesLimit ? [] : numbersNoFactHolds(doc, factsOf(project))),
]
/** The project as it is after this, where it is another. */
function changed({ activeProject, changeProject }: Held, change: (project: Project) => Project): Project | null {
  const next = activeProject && change(activeProject)
  if (!next || next === activeProject) return null
  changeProject(change)
  return next
}
/** Those numbers, as the list of what is Ignored has them. */
export const numbersKept = (project: Project | null): FindingDismissal[] =>
  factsOf(project).flatMap((fact) => numbersBeside(fact).map(({ words }) => ({ grain: 'class', check: 'fact', text: words, fact: fact.id }) as const))
/** Ignore all, on a number that is another thing's: said once on the fact, for every page of the project; and Restore, by
 *  its key in that list. The project after it, or none where the row is not about a fact's number. */
export function changeNumber(studio: Held, one: CheckFinding | string): Project | null {
  if (typeof one === 'string') {
    const kept = numbersKept(studio.activeProject).find((its) => dismissalKey(its) === one)
    return kept ? changed(studio, (project) => changeFact(project, kept.fact!, (fact) => dropBeside(fact, numberNamed(kept.text)))) : null
  }
  const now = new Date().toISOString()
  const { fact } = one
  return fact ? changed(studio, (project) => changeFact(project, fact.id, (its) => keepBeside(its, numberNamed(fact.words), fact.words, now))) : null
}
