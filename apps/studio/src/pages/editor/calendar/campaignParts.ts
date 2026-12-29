import { lazy } from 'react'
import { CREATOR_PAGE, REPLIES_PAGE } from '@katib/packs/posts'
import { ADS_VIEW, takeSheet } from '../ads/adsHere'
import type { TypeParts } from '../typeParts'
import { compareRow, withCompare } from '../compare/compareParts'
import { roomsOnPage } from '../rooms/page'
import { withPaste } from './picturePaste'
import { bioDays } from './bioDays'
import { CalendarView } from './CalendarView'
import { commands } from './commands'
import { BioRow, CopyRow, CountsRow, CreatorRow, LayoutRow, pane, PartPictureRow, PinnedRow, RoomRow, shotPage, ShotRow } from './feed'
import { filmRows } from './filmRows'
import { IdeaFacts } from './IdeaFacts'
import { SAME_IDEA } from './monthActs'
import { PostFacts, PostRows } from './PostFacts'
import { readout, row } from './rowActs'
import { slideRows } from './slideRows'
import { StartPostRow } from './StartPostRow'

/** A Campaign's own parts of the page (ADR 0258), one line for each unit's. */
export const PARTS: TypeParts = {
  views: {
    'type.calendar': { title: 'Calendar', View: CalendarView, Facts: PostFacts },
    [ADS_VIEW]: { title: 'Ads', View: lazy(() => import('../ads/AdsView').then((m) => ({ default: m.AdsView }))), Facts: lazy(() => import('../ads/AdFacts').then((m) => ({ default: m.AdFacts }))) },
    [SAME_IDEA]: { title: 'Same idea', View: lazy(() => import('./SameIdea').then((m) => ({ default: m.SameIdea }))), Facts: IdeaFacts },
  },
  rows: [
    { at: 'section', Row: ShotRow },
    { at: 'section', Row: PartPictureRow },
    { at: 'section-end', Row: StartPostRow },
    { at: 'section-end', Row: CopyRow },
    { at: 'section-end', Row: BioRow },
    { at: 'section-end', Row: RoomRow },
    { at: 'card', Row: PinnedRow },
    { at: 'card', Row: CreatorRow },
    { at: 'card', Row: LayoutRow },
    { at: 'card', Row: CountsRow },
    { at: 'document', Row: PostRows },
    { at: 'document', Row: lazy(() => import('../ads/AdFacts').then((m) => ({ default: m.AdOnItsPage }))) },
  ],
  pane: withCompare(pane),
  page: (read) => withPaste(read, filmRows(read, shotPage) ?? slideRows(read) ?? bioDays(read) ?? roomsOnPage(read)),
  row,
  readout,
  takesFile: (file, acts, otherwise) => takeSheet(file, acts, otherwise),
  files: (read) => import('./monthFile').then(({ files }) => files(read)),
  commands: (acts, studio) => [...commands(acts, studio), ...compareRow(acts, studio)],
  asks: { label: 'Posts', all: 'All posts', expiry: 30, view: 'type.calendar', parts: () => import('./postsToApprove').then(({ PARTS }) => PARTS) },
  sends: [{
    id: 'post-from',
    label: 'To post from',
    view: 'type.calendar',
    keptUnder: (projectId) => `posting:${projectId}`,
    Choices: lazy(() => import('./SheetChoices').then(({ SheetChoices }) => ({ default: SheetChoices }))),
    home: (row, studio) => import('./sheetHome').then(({ bringSheetHome }) => bringSheetHome(row, studio)),
  }, {
    id: 'replies',
    label: REPLIES_PAGE.label,
    formatId: REPLIES_PAGE.id,
    keptUnder: (projectId) => `replies:${projectId}`,
    Choices: lazy(() => import('./RepliesChoices').then(({ RepliesChoices }) => ({ default: RepliesChoices }))),
  }, {
    id: 'creator',
    label: CREATOR_PAGE.label,
    formatId: CREATOR_PAGE.id,
    keptUnder: (projectId) => `creator:${projectId}`,
    Choices: lazy(() => import('./CreatorChoices').then(({ CreatorChoices }) => ({ default: CreatorChoices }))),
  }],
}
