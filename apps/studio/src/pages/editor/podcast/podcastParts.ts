import type { TypeParts } from '../typeParts'
import { EpisodeFacts, EpisodeRows } from './EpisodeFacts'
import { EpisodesView, NextEpisodes } from './EpisodesView'
import { PartRows, partsPage } from './PartCard'

/** A podcast's own parts of the page (ADR 0238), one line for each unit's. */
export const PARTS: TypeParts = {
  views: {
    'type.episodes': { title: 'Episodes', View: EpisodesView, Facts: EpisodeFacts, Rows: NextEpisodes },
  },
  page: partsPage,
  rows: [
    { at: 'section', Row: PartRows },
    { at: 'document', Row: EpisodeRows },
  ],
}
