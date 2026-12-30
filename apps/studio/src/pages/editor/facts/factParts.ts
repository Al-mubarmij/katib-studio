/**
 * THE PROJECT'S FACTS, for every type that keeps them (`ProjectType.rootNodes`, ADR 0259 point 5): their
 * view and its Inspector, a card in Properties for the ones a part says, the acts that keep and link words,
 * a page of them to send, and what the tree calls each. They join the type's own parts at their one seam
 * (`typeParts.ts`), and what draws each is fetched when it first shows.
 */
import { lazy, useEffect } from 'react'
import { useStudio } from '@/features/session/StudioProvider'
import { factsOf, nameOfFact } from '@katib/core/projectFacts'
import { FACTS_VIEW } from '../projectTreeModel'
import { useType, type TypeParts } from '../typeParts'
import { takeWanted } from '../cameFrom/wanted'
import { commands } from './commands'
import { SaidHere } from './SaidHere'

const View = lazy(() => import('./FactsView').then((m) => ({ default: m.FactsView })))
const Facts = lazy(() => import('./FactFacts').then((m) => ({ default: m.FactFacts })))
const Choices = lazy(() => import('./FactsChoices').then((m) => ({ default: m.FactsChoices })))
const OnSourceWords = lazy(() => import('./OnSourceWords').then((m) => ({ default: m.OnSourceWords })))

/** A fact of the copy leads to the one it was here (ADR 0259 point 13): it shows once this project is open. */
function Wanted() {
  const { activeProject, activeDocument } = useStudio()
  const acts = useType()?.acts
  useEffect(() => {
    const fact = activeProject && activeDocument && acts ? takeWanted(activeProject) : null
    if (fact !== null) acts!.goToView(activeDocument!.id, FACTS_VIEW, fact)
  })
  return null
}

/** The type's parts, or none, and the facts with them. */
export const withFacts = (parts: TypeParts | null): TypeParts => ({
  ...parts,
  views: { ...parts?.views, [FACTS_VIEW]: { title: 'Facts', View, Facts } },
  rows: [...(parts?.rows ?? []), { at: 'card', Row: SaidHere }],
  sends: [...(parts?.sends ?? []), { id: 'facts', label: 'Facts to review', view: FACTS_VIEW, keptUnder: (projectId) => `facts:${projectId}`, Choices }],
  commands: (acts, studio) => [...(parts?.commands?.(acts, studio) ?? []), ...commands(acts, studio)],
  factNames: (project) => factsOf(project).map((fact) => ({ id: fact.id, title: nameOfFact(fact) })),
  OnSourceWords,
  overs: [...(parts?.overs ?? []), Wanted],
})
