/**
 * A ROW WHOSE ACTS ARE ITS SWIPE, AND ITS ⋯ FOR THE KEYBOARD AND A SCREEN READER (the phone
 * design's §3.4): Properties' promises and passages (`propertiesSheet.tsx`), and Review writing's
 * Ignored findings with their Restore (`reviewSheet.tsx`).
 *
 * Precedent: `reference/patterns/rows-and-lists-on-a-phone.md` (a row's swipe actions, and the
 * same acts in its menu).
 */
import { type ReactNode } from 'react'
import { cn } from '@katib/ui'
import { type MenuBarItem } from '@/pages/editor/MenuBar'
import { useWrites } from '@/shared/projectLimit'
import { ownDirection } from '@/shared/phone/rows'
import { SwipeRow, type SwipeAct } from '@/shared/phone/SwipeRow'
import { MoreButton } from './MoreButton'

export interface ActsRowProps {
  title: string
  detail?: ReactNode
  acts: readonly SwipeAct[]
  /** The ⋯ menu's name: what the row is. */
  menuLabel: string
  rowClass?: string
}

export function ActsRow({ title, detail, acts, menuLabel, rowClass }: ActsRowProps) {
  const edits = useWrites()
  const items: MenuBarItem[] = acts.map((act) => edits.row({ kind: 'action', id: act.id, label: act.label, run: act.onAct }))
  return (
    <SwipeRow className={cn('phone-item', detail !== undefined ? 'phone-item--2' : 'phone-item--1', rowClass)} fullSwipe acts={acts}>
      <div className="phone-item__main">
        <span className="phone-item__text">
          <span className="phone-item__line1" {...ownDirection(title)}>
            {title}
          </span>
          {detail !== undefined ? (
            <span className="phone-item__line2" {...ownDirection(detail)}>
              {detail}
            </span>
          ) : null}
        </span>
      </div>
      <span className="phone-item__trailing">
        <MoreButton
          place="row"
          items={items}
          label={`More actions for ${title}`}
          hint="More actions"
          menuLabel={menuLabel}
          destructive={acts.filter((act) => act.destructive).map((act) => act.id)}
        />
      </span>
    </SwipeRow>
  )
}
