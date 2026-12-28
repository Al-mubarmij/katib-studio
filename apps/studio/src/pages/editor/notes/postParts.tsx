import { Suspense, lazy } from 'react'
import { findFormat, previewFrameFor } from '@katib/packs'
import { CopyRow, CountsRow, LayoutRow, pane, ShotRow } from '../calendar/feed'
import { withPaste } from '../calendar/picturePaste'
import { placeAt } from '../calendar/postPictures'
import { readout, row } from '../calendar/rowActs'
import type { TypeParts, TypeRowProps } from '../typeParts'
import { DAY_ROW } from './dayRow'
import { BESIDE, othersOf } from './noteActs'
import { postPage } from './postPage'

const OtherPane = lazy(() => import('./OtherPane').then((m) => ({ default: m.OtherPane })))
const PartPicture = lazy(() => import('../calendar/PostPictureRow').then((m) => ({ default: m.PartPicture })))

/** The picture of the part the caret is in, or the post's own. */
function PictureRow(props: TypeRowProps) {
  const on = props.section ? placeAt(props.document, props.section.id) : null
  return on === null ? null : (
    <Suspense fallback={null}>
      <PartPicture {...props} on={on} />
    </Suspense>
  )
}

/** What a post written in the Notebook has on its page and beside it (ADR 0262): the Campaign's own for
 *  the same kind, and the same thing for another platform beside this one. */
export const PARTS: TypeParts = {
  page: (read) => withPaste(read, postPage(read)),
  pane: {
    ...pane,
    rows: (acts, format, studio) => [
      ...pane.rows(acts, format, studio),
      ...othersOf(studio).flatMap(({ id, formatId }) => {
        const label = previewFrameFor(findFormat(formatId) ?? null)?.label
        return label ? [{ kind: 'action', id: `type.pane.${BESIDE}${id}`, label, checked: acts.pane === `${BESIDE}${id}`, run: () => acts.showPane(`${BESIDE}${id}`) } as const] : []
      }),
    ],
    has: (id, format, studio) => (id.startsWith(BESIDE) ? othersOf(studio).some((other) => id === `${BESIDE}${other.id}`) : pane.has(id, format, studio)),
    Pane: (props) => (props.shown.startsWith(BESIDE) ? <OtherPane {...props} of={props.shown.slice(BESIDE.length)} /> : <pane.Pane {...props} />),
  },
  rows: [
    { at: 'section', Row: ShotRow },
    { at: 'section', Row: PictureRow },
    { at: 'section-end', Row: CopyRow },
    { at: 'card', Row: LayoutRow },
    { at: 'card', Row: CountsRow },
    DAY_ROW,
  ],
  row,
  readout: (doc, format, tempo) => (format.plainWords?.first ? `${doc.sections.length} ${doc.sections.length === 1 ? 'post' : 'posts'}` : readout(doc, format, tempo)),
}
