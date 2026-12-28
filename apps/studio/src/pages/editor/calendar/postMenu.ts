import { POST_STAGES } from '@katib/packs/posts'
import type { useWrites } from '@/shared/projectLimit'
import type { MenuBarItem } from '../MenuBar'
import type { Month, NewBio, Post } from './monthActs'

/** The rows of a post's menu, on the desk and on a phone, where Stage opens in place; a menu on the
 *  desk has no groups (`ContextMenu.tsx`), and the Inspector has the choice. */
export function postMenu(month: Month, post: Post, edits: ReturnType<typeof useWrites>, moveTo: () => void): MenuBarItem[] {
  return [
    { kind: 'action', id: 'open', label: 'Open', run: () => month.open(post.id) },
    ...(month.stage === undefined ? [] : [{ kind: 'submenu' as const, id: 'stage', label: 'Stage', items: POST_STAGES.map(({ id, label }) => edits.row({ kind: 'action', id: `stage.${id}`, label, checked: id === post.stage.id, run: () => month.stage!(post.id, id) })) }]),
    ...(post.idea === null ? [] : [{ kind: 'action' as const, id: 'idea', label: 'Same idea', run: () => month.sameIdea(post.idea!) }]),
    ...(post.fixed
      ? []
      : [
          { kind: 'separator' as const, id: 'move-break' },
          edits.row({ kind: 'action', id: 'move', label: 'Move to…', run: moveTo }),
          edits.row({ kind: 'action', id: 'none', label: 'Take off this day', ...(post.day === null ? { disabled: true } : {}), run: () => month.move(post.id, null) }),
        ]),
  ]
}

/** The rows of a day's new bios. */
export const bioMenu = (month: Month, bio: NewBio, edits: ReturnType<typeof useWrites>, moveTo: () => void): MenuBarItem[] => [
  { kind: 'action', id: 'open', label: 'Open', run: () => month.openBio(bio) },
  { kind: 'separator', id: 'move-break' },
  edits.row({ kind: 'action', id: 'move', label: 'Move to…', run: moveTo }),
]
