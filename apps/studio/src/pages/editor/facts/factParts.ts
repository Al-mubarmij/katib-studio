/**
 * THE PROJECT'S FACTS, for every type that keeps them (`ProjectType.rootNodes`, ADR 0259 point 5): their
 * view and its Inspector, a card in Properties for the ones a part says, the acts that keep and link words,
 * a page of them to send, and what the tree calls each. They join the type's own parts at their one seam
 * (`typeParts.ts`), and what draws each is fetched when it first shows.
 */
import { lazy } from 'react'
import { factsOf, nameOfFact } from '@katib/core/projectFacts'
import { FACTS_VIEW } from '../projectTreeModel'
import type { TypeParts } from '../typeParts'
import { commands } from './commands'
import { SaidHere } from './SaidHere'

const View = lazy(() => import('./FactsView').then((m) => ({ default: m.FactsView })))
const Facts = lazy(() => import('./FactFacts').then((m) => ({ default: m.FactFacts })))
const Choices = lazy(() => import('./FactsChoices').then((m) => ({ default: m.FactsChoices })))
const OnSourceWords = lazy(() => import('./OnSourceWords').then((m) => ({ default: m.OnSourceWords })))

/** The type's parts, or none, and the facts with them. */
export const withFacts = (parts: TypeParts | null): TypeParts => ({
  ...parts,
  views: { ...parts?.views, [FACTS_VIEW]: { title: 'Facts', View, Facts } },
  rows: [...(parts?.rows ?? []), { at: 'card', Row: SaidHere }],
  sends: [...(parts?.sends ?? []), { id: 'facts', label: 'Facts to review', view: FACTS_VIEW, keptUnder: (projectId) => `facts:${projectId}`, Choices }],
  commands: (acts, studio) => [...(parts?.commands?.(acts, studio) ?? []), ...commands(acts, studio)],
  factNames: (project) => factsOf(project).map((fact) => ({ id: fact.id, title: nameOfFact(fact) })),
  OnSourceWords,
})
