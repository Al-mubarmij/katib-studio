/**
 * Katib core: WHO STILL HOLDS A FACT AS IT WAS (ADR 0259 point 9): of each person something was handed to, how
 * many places of the pages they have say it as it no longer is. Read from the words that went (`handOver.ts`),
 * so a page corrected since is still the old one in their folder. Words that are no longer kept say nothing.
 *
 * Pure. Fetched where a fact is shown (ADR 0129).
 */
import type { StudioDocument } from './document'
import { findFacts } from './factPlaces'
import { handedTo, heldBy, type OutPage } from './handOver'
import type { Project } from './project'
import { earlierOf, type Fact } from './projectFacts'
import type { Searched } from './projectPlaces'

export interface FactHolder {
  /** '' where nobody was named. */
  who: string
  /** When they were last given one of these pages. */
  at: string
  places: number
}

/** What the writer said stands as it is on a page, by the page's id: an old price told as one is no old price
 *  they still hold. */
export type IgnoredOn = (page: string) => StudioDocument['dismissedFindings']

const textsOf = ({ page, title, parts = [] }: OutPage, ignored?: IgnoredOn): Searched => ({
  id: page,
  ignored: ignored?.(page),
  texts: [
    { kind: 'title', path: ['title'], text: title },
    // A part's own words go by the part's id, as they do on its page.
    ...parts.flatMap(({ id, words, in: into, until = [] }) => [
      { kind: 'title' as const, path: ['sections', { id }, 'body'], sectionId: id, text: words },
      ...[...Object.values(into ?? {}), ...until.map((one) => one.words)].map((text, at) => ({ kind: 'title' as const, path: ['beside', { id }, String(at)], text })),
    ]),
  ],
})

export function holdersOfFact(project: Pick<Project, 'handOvers' | 'wentOut'> | null, fact: Fact, facts: readonly Fact[], ignored?: IgnoredOn): FactHolder[] {
  const overruled = fact.state === 'overruled'
  if (!project?.handOvers?.length || (!overruled && earlierOf(fact).length === 0)) return []
  const said = new Map<string, number>()
  const count = (state: OutPage, went: string): number => {
    const key = `${state.id} ${went}`
    if (!said.has(key)) {
      const places = findFacts(textsOf(state, ignored), facts, (moment) => moment < went)
      const taken = (one: (typeof places)[number]) => places.some((other) => other !== one && !other.old && other.text === one.text && other.start === one.start && other.end === one.end)
      said.set(key, places.filter((one) => one.fact.id === fact.id && !one.ignored && (overruled || one.old) && !taken(one)).length)
    }
    return said.get(key)!
  }
  return ['', ...handedTo(project)]
    .flatMap((who) => {
      const theirs = [...heldBy(project, who).values()].flatMap(({ at, state }) => (state?.parts && count(state, at) > 0 ? [{ at, places: count(state, at) }] : []))
      return theirs.length > 0 ? [{ who, at: theirs.reduce((last, { at }) => (at > last ? at : last), ''), places: theirs.reduce((sum, { places }) => sum + places, 0) }] : []
    })
    .sort((a, b) => (a.at < b.at ? 1 : -1))
}
