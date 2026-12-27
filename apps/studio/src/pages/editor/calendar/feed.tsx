/** What an open post has beside its page and among its facts (ADR 0258): its feed, its counts and Copy,
 *  each fetched with the first post that opens. */
import { Suspense, lazy } from 'react'
import { rowSlotOf } from '@katib/core'
import { previewFrameFor } from '@katib/packs'
import { placeOf } from '@katib/packs/posts'
import type { TypeParts, TypeRowProps } from '../typeParts'

const FEED = 'feed'
const FeedPane = lazy(() => import('./FeedPane').then((m) => ({ default: m.FeedPane })))
const PostCounts = lazy(() => import('./PostCounts').then((m) => ({ default: m.PostCounts })))
const LayoutCard = lazy(() => import('./PostCounts').then((m) => ({ default: m.LayoutCard })))
const shotRows = () => import('./ShotRows')
const ShotRows = lazy(() => shotRows().then((m) => ({ default: m.ShotRows })))
const CopyPostRow = lazy(() => import('./PostCounts').then((m) => ({ default: m.CopyPostRow })))

type Pane = NonNullable<TypeParts['pane']>
const has: Pane['has'] = (id, format) => id === FEED && previewFrameFor(format)?.post !== undefined

export const pane: Pane = {
  rows: (acts, format) => {
    const frame = previewFrameFor(format)
    return frame?.post ? [{ kind: 'action', id: `type.pane.${FEED}`, label: frame.label, checked: acts.pane === FEED, run: () => acts.showPane(FEED) }] : []
  },
  has,
  standing: (format) => (previewFrameFor(format)?.post ? FEED : null),
  Pane: FeedPane,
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

/** On a cell of a film's table, or of the stories': its row's own facts. */
export const ShotRow = (props: TypeRowProps) =>
  props.section && rowSlotOf(props.format, props.section)?.rows.across ? (
    <Suspense fallback={null}>
      <ShotRows {...props} />
    </Suspense>
  ) : null

/** On a post whose parts are posts of their own, a thread's. */
export const CopyRow = ({ section, ...props }: TypeRowProps) =>
  section && placeOf(props.format.id) && props.format.structureTemplate.some(({ role, cap }) => cap && role === section.role) ? (
    <Suspense fallback={null}>
      <CopyPostRow {...props} section={section} />
    </Suspense>
  ) : null
