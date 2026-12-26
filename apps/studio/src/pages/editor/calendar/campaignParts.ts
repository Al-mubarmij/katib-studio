import type { TypeParts } from '../typeParts'
import { CalendarView } from './CalendarView'
import { commands } from './commands'
import { CopyRow, CountsRow, pane } from './feed'
import { PostFacts, PostRows } from './PostFacts'
import { StartPostRow } from './StartPostRow'

/** A Campaign's own parts of the page (ADR 0258), one line for each unit's. */
export const PARTS: TypeParts = {
  views: {
    'type.calendar': { title: 'Calendar', View: CalendarView, Facts: PostFacts },
  },
  rows: [
    { at: 'section-end', Row: StartPostRow },
    { at: 'section-end', Row: CopyRow },
    { at: 'card', Row: CountsRow },
    { at: 'document', Row: PostRows },
  ],
  pane,
  files: (read) => import('./monthFile').then(({ files }) => files(read)),
  commands,
}
