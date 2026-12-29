/**
 * Katib core: WHO STILL HOLDS A FACT AS IT WAS (ADR 0259 point 9): of each person something was handed to, how
 * many places of the pages they have say it as it no longer is. Read from the words that went (`handOver.ts`),
 * so a page corrected since is still the old one in their folder. Words that are no longer kept say nothing.
 *
 * Pure. Fetched where a fact is shown (ADR 0129).
 */
import { findFacts } from './factPlaces'
import { handedTo, heldBy, type OutPage } from './handOver'
import type { Project } from './project'
import { earlierOf, type Fact } from './projectFacts'

export interface FactHolder {
  /** '' where nobody was named. */
  who: string
  /** When they were last given one of these pages. */
  at: string
  places: number
}

const textsOf = ({ page, title, parts = [] }: OutPage) => ({
  id: page,
  texts: [title, ...parts.flatMap(({ words, in: into, until = [] }) => [words, ...Object.values(into ?? {}), ...until.map((one) => one.words)])].map((text, at) => ({ kind: 'title' as const, path: [String(at)], text })),
})

export function holdersOfFact(project: Pick<Project, 'handOvers' | 'wentOut'> | null, fact: Fact, facts: readonly Fact[]): FactHolder[] {
  const overruled = fact.state === 'overruled'
  if (!project?.handOvers?.length || (!overruled && earlierOf(fact).length === 0)) return []
  const said = new Map<string, number>()
  const count = (state: OutPage): number => {
    if (!said.has(state.id)) {
      const places = findFacts(textsOf(state), facts)
      const taken = (one: (typeof places)[number]) => places.some((other) => other !== one && !other.old && other.text === one.text && other.start === one.start && other.end === one.end)
      said.set(state.id, places.filter((one) => one.fact.id === fact.id && (overruled || one.old) && !taken(one)).length)
    }
    return said.get(state.id)!
  }
  return ['', ...handedTo(project)]
    .flatMap((who) => {
      const theirs = [...heldBy(project, who).values()].flatMap(({ at, state }) => (state?.parts && count(state) > 0 ? [{ at, places: count(state) }] : []))
      return theirs.length > 0 ? [{ who, at: theirs.reduce((last, { at }) => (at > last ? at : last), ''), places: theirs.reduce((sum, { places }) => sum + places, 0) }] : []
    })
    .sort((a, b) => (a.at < b.at ? 1 : -1))
}
