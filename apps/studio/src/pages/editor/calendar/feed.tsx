/** What an open post has beside its page and among its facts (ADR 0258): its feed, its counts and Copy,
 *  each fetched with the first post that opens. */
import { Suspense, lazy } from 'react'
import { rowSlotOf } from '@katib/core'
import { previewFrameFor } from '@katib/packs'
import { bioOf, placeOf } from '@katib/packs/posts'
import type { ReadBesidePaneProps } from '../materials/ReadBesidePane'
import type { TypeParts, TypeRowProps } from '../typeParts'
import { isCreatorPage } from './creators'
import { placeAt } from './postPictures'

const FEED = 'feed'
const FeedPane = lazy(() => import('./FeedPane').then((m) => ({ default: m.FeedPane })))
const LINK = 'link'
const LinkPane = lazy(() => import('../sent/LinkPane').then((m) => ({ default: m.LinkPane })))
const PROFILE = 'profile'
const ProfilePane = lazy(() => import('./ProfilePane').then((m) => ({ default: m.ProfilePane })))
const BioRows = lazy(() => import('./BioFacts').then((m) => ({ default: m.BioRows })))
const RoomRows = lazy(() => import('../rooms/RoomRows').then((m) => ({ default: m.RoomRows })))
const PinnedCard = lazy(() => import('./BioFacts').then((m) => ({ default: m.PinnedCard })))
const CreatorPosts = lazy(() => import('./BioFacts').then((m) => ({ default: m.CreatorPosts })))
const PostPictureRow = lazy(() => import('./PostPictureRow').then((m) => ({ default: m.PartPicture })))
const PostCounts = lazy(() => import('./PostCounts').then((m) => ({ default: m.PostCounts })))
const LayoutCard = lazy(() => import('./PostCounts').then((m) => ({ default: m.LayoutCard })))
const shotRows = () => import('./ShotRows')
const ShotRows = lazy(() => shotRows().then((m) => ({ default: m.ShotRows })))
const CopyPostRow = lazy(() => import('./PostCounts').then((m) => ({ default: m.CopyPostRow })))

type Pane = NonNullable<TypeParts['pane']>
type OfAFormat = Parameters<Pane['has']>[1]
/** What a page is drawn as beside itself: a post in its feed, a page of the site in a search and as a link, the
 *  bios on their accounts. */
const drawnAs = (format: OfAFormat): { id: string; label: string } | null => {
  const frame = previewFrameFor(format)
  if (frame?.post) return { id: FEED, label: frame.label }
  if (frame?.link) return { id: LINK, label: frame.label }
  return format?.structureTemplate.some(({ role }) => bioOf(role)) ? { id: PROFILE, label: format.label } : null
}

export const pane: Pane = {
  rows: (acts, format) => {
    const drawn = drawnAs(format)
    return drawn ? [{ kind: 'action', id: `type.pane.${drawn.id}`, label: drawn.label, checked: acts.pane === drawn.id, run: () => acts.showPane(drawn.id) }] : []
  },
  has: (id, format) => drawnAs(format)?.id === id,
  standing: (format) => drawnAs(format)?.id ?? null,
  // A page is written, and then looked at from outside.
  waits: (format) => drawnAs(format)?.id === LINK,
  Pane: ({ shown, ...props }: ReadBesidePaneProps & { shown: string }) => (shown === PROFILE ? <ProfilePane {...props} /> : shown === LINK ? <LinkPane {...props} /> : <FeedPane {...props} />),
}

export const CountsRow = (props: TypeRowProps) =>
  placeOf(props.format.id) ? (
    <Suspense fallback={null}>
      <PostCounts {...props} />
    </Suspense>
  ) : null

/** On a part that is laid out in a picture: what a person who designs it is told. */
export const LayoutRow = ({ section, ...props }: TypeRowProps) => {
  const slot = section && props.format.structureTemplate.find(({ role, meaning }) => meaning && role === section.role)
  return slot ? (
    <Suspense fallback={null}>
      <LayoutCard key={section.id} {...props} section={section} words={slot.meaning!} />
    </Suspense>
  ) : null
}

export const shotPage = () => shotRows().then((m) => m.SHOT_PAGE)

/** On a slide, a story or a post of a thread: its own picture. */
export const PartPictureRow = ({ section, ...props }: TypeRowProps) => {
  const on = section && placeAt(props.document, section.id)
  return on ? (
    <Suspense fallback={null}>
      <PostPictureRow {...props} section={section} on={on} />
    </Suspense>
  ) : null
}

/** On a cell of a film's table, or of the stories': its row's own facts. */
export const ShotRow = (props: TypeRowProps) =>
  props.section && rowSlotOf(props.format, props.section)?.rows.across ? (
    <Suspense fallback={null}>
      <ShotRows {...props} />
    </Suspense>
  ) : null

/** On a bio: the day it is used from, and Copy; and the posts pinned over its account's others. */
export const BioRow = ({ section, ...props }: TypeRowProps) =>
  section && bioOf(section.role) ? (
    <Suspense fallback={null}>
      <BioRows {...props} section={section} />
    </Suspense>
  ) : null
export const PinnedRow = ({ section, ...props }: TypeRowProps) =>
  section && bioOf(section.role) ? (
    <Suspense fallback={null}>
      <PinnedCard {...props} section={section} />
    </Suspense>
  ) : null

/** On a creator's page: the posts that go out on their account. */
export const CreatorRow = (props: TypeRowProps) =>
  isCreatorPage({ formatId: props.format.id }) ? (
    <Suspense fallback={null}>
      <CreatorPosts {...props} />
    </Suspense>
  ) : null

/** On a string: the room it has. */
export const RoomRow = ({ section, ...props }: TypeRowProps) =>
  section && props.format.givesRoom ? (
    <Suspense fallback={null}>
      <RoomRows {...props} section={section} />
    </Suspense>
  ) : null

/** On a post whose parts are posts of their own, a thread's. */
export const CopyRow = ({ section, ...props }: TypeRowProps) =>
  section && placeOf(props.format.id) && props.format.structureTemplate.some(({ role, cap }) => cap && role === section.role) ? (
    <Suspense fallback={null}>
      <CopyPostRow {...props} section={section} />
    </Suspense>
  ) : null
