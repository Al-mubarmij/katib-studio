/** What a project of jokes adds to the page (ADR 0262). */
import type { TypeParts } from '../typeParts'
import { CallsCard } from './CallsCard'
import { commands, isJokes } from './jokeActs'
import { LinesGone, LineTakesCard } from './LineTakesCard'
import { linesPage } from './linesPage'

export const PARTS: TypeParts = {
  rows: [
    { at: 'card', Row: LineTakesCard },
    { at: 'card', Row: CallsCard },
  ],
  page: (read) => (isJokes(read.format.id) ? linesPage(read) : null),
  Over: LinesGone,
  readout: ({ sections }, { part }) => {
    const written = sections.filter(({ title, body }) => title.trim() || body.trim()).length
    return part ? `${written} ${part.count[written === 1 ? 0 : 1]}` : null
  },
  commands,
}
