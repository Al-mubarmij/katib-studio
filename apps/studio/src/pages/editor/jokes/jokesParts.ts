/** What a project of jokes adds to the page (ADR 0262). */
import { lazy } from 'react'
import type { TypeOnPage, TypeParts } from '../typeParts'
import { CallsCard } from './CallsCard'
import { GigsOfJoke, PublishedRow } from './GigsOfJoke'
import { commands } from './jokeActs'
import { isJokes } from './jokesPage'
import { LinesGone, LineTakesCard } from './LineTakesCard'
import { jokeName } from './jokeName'
import { linesPage } from './linesPage'
import { jokeOfPane } from './other'
import { OtherLanguageCard } from './OtherLanguageCard'
import { otherPage } from './otherPage'

/** The lines that have other takes, and the jokes that have another language. */
const page: NonNullable<TypeParts['page']> = (read): TypeOnPage | null => {
  if (!isJokes(read.format.id)) return null
  const [lines, other] = [linesPage(read), otherPage(read)]
  if (!lines || !other) return lines ?? other
  return { ...lines, key: `${lines.key} ${other.key}`, heading: other.heading, draw: (state) => [...lines.draw!(state), ...other.draw!(state)] }
}

export const PARTS: TypeParts = {
  rows: [
    { at: 'section-end', Row: PublishedRow },
    { at: 'card', Row: LineTakesCard },
    { at: 'card', Row: OtherLanguageCard },
    { at: 'card', Row: GigsOfJoke },
    { at: 'card', Row: CallsCard },
  ],
  page,
  pane: {
    // The one that is open, so that a material read in its place has a way back to it.
    rows: (acts, format, { activeDocument }) => {
      const joke = isJokes(format?.id) && acts.pane !== null ? activeDocument?.sections.find(({ id }) => id === jokeOfPane(acts.pane!)) : undefined
      return joke ? [{ kind: 'action', id: `type.pane.${joke.id}`, label: jokeName(joke), checked: true, run: () => acts.showPane(acts.pane) }] : []
    },
    has: (id, format, { activeDocument }) => isJokes(format?.id) && activeDocument?.sections.some((joke) => joke.id === jokeOfPane(id)) === true,
    Pane: lazy(() => import('./JokeBeside')),
  },
  Over: LinesGone,
  readout: ({ sections }, { part }) => {
    const written = sections.filter(({ title, body }) => title.trim() || body.trim()).length
    return part ? `${written} ${part.count[written === 1 ? 0 : 1]}` : null
  },
  commands,
}
