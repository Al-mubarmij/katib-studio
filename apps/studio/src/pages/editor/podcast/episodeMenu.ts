import { EPISODE_STAGES } from '@katib/packs/podcast'
import type { useWrites } from '@/shared/projectLimit'
import type { MenuBarItem } from '../MenuBar'
import { actsOn } from './EpisodeFacts'
import type { Episode, Show } from './show'

/** The rows of an episode's menu, on the desk and on a phone, where Stage opens in place; a menu on
 *  the desk has no groups (`ContextMenu.tsx`), and the row itself has the choice. */
export function episodeMenu(show: Show, episode: Episode, rows: readonly Episode[], edits: ReturnType<typeof useWrites>): MenuBarItem[] {
  const at = rows.indexOf(episode)
  const move = (id: string, label: string, to: Episode | undefined) => edits.row({ kind: 'action', id, label, ...(to ? {} : { disabled: true }), run: () => to && show.move(episode.id, to.id) })
  return [
    { kind: 'action', id: 'open', label: 'Open', run: () => show.open(episode.id) },
    { kind: 'submenu', id: 'stage', label: 'Stage', items: EPISODE_STAGES.map(({ id, label }) => edits.row({ kind: 'action', id: `stage.${id}`, label, checked: id === episode.stage.id, run: () => actsOn(show, episode).stage(id) })) },
    { kind: 'separator', id: 'move-break' },
    move('up', 'Move up', rows[at - 1]),
    move('down', 'Move down', rows[at + 1]),
  ]
}
