/**
 * CATCH UP OVER A PHONE'S PROJECT SCREEN (ADR 0259 point 7): the first few lines of each group, over the
 * project's own lists, and the way to all of it, where Remind and Compare are, when there is more to
 * it than these lines. Nothing at all while nothing waits.
 *
 * Precedent: `reference/patterns/ask-and-catch-up.md`.
 */
import { useEffect } from 'react'
import { ListRow, PlainList } from '@/shared/phone/rows'
import type { TreeRow } from '../projectTreeModel'
import { PlainHeading } from '../deliverables/phoneInstrument'
import { useCaught } from './caught'
import { PhoneLine } from './CatchUpView'
import { ROW } from './catchUpRow'
import { refresh } from './catchUpServer'
import { useGroups } from './catchUpLines'

const FIRST = 3

export function CatchUpTop({ onOpen }: { onOpen: (row: TreeRow) => void }) {
  const { sharedId } = useCaught()
  const groups = useGroups()
  useEffect(() => {
    if (sharedId !== null) void refresh(sharedId)
  }, [sharedId])
  if (groups.length === 0) return null
  return (
    <section aria-label="Catch up" className="cu-top">
      {groups.map(({ id, name, lines }) => (
        <div key={id}>
          <PlainHeading>{name}</PlainHeading>
          <PlainList label={name}>
            {lines.slice(0, FIRST).map((line) => (
              <PhoneLine key={line.key} line={line} onAll={() => onOpen(ROW)} />
            ))}
          </PlainList>
        </div>
      ))}
      {groups.some(({ id, lines }) => id !== 'you' || lines.length > FIRST) ? (
        <PlainList>
          <ListRow title="Show all" tone="act" onPress={() => onOpen(ROW)} />
        </PlainList>
      ) : null}
    </section>
  )
}
