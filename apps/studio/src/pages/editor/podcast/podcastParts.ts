import type { TypeParts } from '../typeParts'
import { commands } from './commands'
import { EpisodeFacts, EpisodeRows } from './EpisodeFacts'
import { EpisodesView, NextEpisodes } from './EpisodesView'
import { MustSayCard } from './MustSayCard'
import { page } from './page'
import { PartRows } from './PartCard'
import { SoundCueRow } from './soundCue'
import { ChangedCard, IdeaRow, MadeRow } from './TemplateRows'

/** A podcast's own parts of the page (ADR 0238), one line for each unit's. */
export const PARTS: TypeParts = {
  views: {
    'type.episodes': { title: 'Episodes', View: EpisodesView, Facts: EpisodeFacts, Rows: NextEpisodes },
  },
  rows: [
    { at: 'section', Row: PartRows },
    { at: 'section-end', Row: SoundCueRow },
    { at: 'section-end', Row: IdeaRow },
    { at: 'document', Row: EpisodeRows },
    { at: 'document', Row: MadeRow },
    { at: 'card', Row: MustSayCard },
    { at: 'card', Row: ChangedCard },
  ],
  page,
  commands,
}
