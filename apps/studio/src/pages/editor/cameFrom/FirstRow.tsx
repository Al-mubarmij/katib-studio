/**
 * "COPIED FROM", among the facts of a page or a fact that came from another project: its name, which opens the
 * page or the fact there (ADR 0259 point 13).
 *
 * Precedent: `reference/patterns/duplicating-a-project.md`: GitHub's "forked from", the first one's name under the
 * copy's own, and a press on it goes there.
 */
import { autoDir, Words } from '@katib/ui'
import type { CameFrom } from '@katib/core/cameFrom'
import { ListRow } from '@/shared/phone/rows'
import { Row } from '../typeViews/facts'
import { useTheFirst } from './theFirst'

const LABEL = 'Copied from'

export default function FirstRow({ from, at, phone }: { from: CameFrom; at: Parameters<typeof useTheFirst>[1]; phone: boolean }) {
  const { title, open } = useTheFirst(from, at)
  if (phone) return <ListRow title={LABEL} value={title} {...(open && { chevron: true, onPress: open })} />
  return (
    <Row label={LABEL}>
      {open ? (
        <button type="button" className="ed-link w-value ed-insp-val cf-first" aria-label={`Copied from ${title}`} onClick={open} {...autoDir(title)}>
          {title}
        </button>
      ) : (
        <Words className="w-value ed-insp-val cf-first">{title}</Words>
      )}
    </Row>
  )
}
