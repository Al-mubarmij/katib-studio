import { lazy } from 'react'
import { CHAPTERS, GUESTS_SHEET } from '@katib/packs/podcast'
import type { TypeParts } from '../typeParts'
import { commands, RUN_OF_SHOW, whyNoRun } from './commands'
import { CutPlaceRow } from './CutPlaceRow'
import { EpisodeFacts, EpisodeRows, GuestRows } from './EpisodeFacts'
import { EpisodesView, NextEpisodes } from './EpisodesView'
import { RunOfShowIcon } from './icons'
import { MustSayCard } from './MustSayCard'
import { page } from './page'
import { PartRows } from './PartCard'
import { pane } from './pane'
import { SoundCueRow } from './soundCue'
import { ChangedCard, IdeaNotes, IdeaRow, MadeRow } from './TemplateRows'

/** A podcast's own parts of the page (ADR 0238), one line for each unit's. */
export const PARTS: TypeParts = {
  views: {
    'type.episodes': { title: 'Episodes', View: EpisodesView, Facts: EpisodeFacts, Rows: NextEpisodes },
  },
  rows: [
    { at: 'section', Row: PartRows },
    { at: 'section-end', Row: CutPlaceRow },
    { at: 'section-end', Row: SoundCueRow },
    { at: 'section-end', Row: IdeaRow },
    { at: 'document', Row: EpisodeRows },
    { at: 'document', Row: MadeRow },
    { at: 'document', Row: GuestRows },
    { at: 'card', Row: MustSayCard },
    { at: 'card', Row: ChangedCard },
  ],
  lenses: {
    [RUN_OF_SHOW]: { label: 'Run of show', Icon: RunOfShowIcon, Lens: lazy(() => import('./RunOfShow').then((m) => ({ default: m.RunOfShow }))), why: whyNoRun },
  },
  pane,
  deliverables: {
    [GUESTS_SHEET]: { View: lazy(() => import('./GuestSheet').then((m) => ({ default: m.GuestSheet }))) },
    [CHAPTERS]: {
      View: lazy(() => import('./ChaptersView').then((m) => ({ default: m.ChaptersView }))),
      Facts: lazy(() => import('./ChapterFacts').then((m) => ({ default: m.ChapterFacts }))),
    },
  },
  TreeNotes: IdeaNotes,
  born: (made, others) => import('./startEpisode').then(({ bornWith }) => bornWith(made, others)),
  files: (read) => import('./files').then(({ files }) => files(read)),
  page,
  commands,
}
