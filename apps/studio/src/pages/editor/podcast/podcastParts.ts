import { lazy } from 'react'
import { asksQuestions } from '@katib/core/askedQuestions'
import type { TypeParts } from '../typeParts'
import { commands, RUN_OF_SHOW, whyNoRun } from './commands'
import { CutPlaceRow } from './CutPlaceRow'
import { EpisodeFacts, EpisodeRows } from './EpisodeFacts'
import { EpisodesView, NextEpisodes } from './EpisodesView'
import { RunOfShowIcon } from './icons'
import { MustSayCard } from './MustSayCard'
import { page } from './page'
import { PartRows } from './PartCard'
import { QUESTIONS } from './questions'
import { SoundCueRow } from './soundCue'
import { ChangedCard, IdeaRow, MadeRow } from './TemplateRows'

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
    { at: 'card', Row: MustSayCard },
    { at: 'card', Row: ChangedCard },
  ],
  lenses: {
    [RUN_OF_SHOW]: { label: 'Run of show', Icon: RunOfShowIcon, Lens: lazy(() => import('./RunOfShow').then((m) => ({ default: m.RunOfShow }))), why: whyNoRun },
  },
  pane: {
    rows: (acts, format) => (asksQuestions(format) ? [{ kind: 'action', id: 'type.pane.questions', label: 'Questions', checked: acts.pane === QUESTIONS, run: () => acts.showPane(QUESTIONS) }] : []),
    Pane: lazy(() => import('./QuestionsBeside').then((m) => ({ default: m.QuestionsBeside }))),
  },
  page,
  commands,
}
