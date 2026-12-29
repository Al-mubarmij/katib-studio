/** The list's own menu, over it at the desk and on a phone (ADR 0262). */
import type { useStudio } from '@/features/session/StudioProvider'
import type { MenuBarItem } from '../MenuBar'
import { NO_OTHER, OPEN_OLD, SELECT } from './noteWords'
import { hasOld, oldNote } from './openOld'
import type { Choosing } from './useChoosing'

export function listMenu(studio: Pick<ReturnType<typeof useStudio>, 'documents' | 'projects' | 'activeDocument'>, choosing: Choosing, open: (id: string) => void, folders: readonly MenuBarItem[]): MenuBarItem[] {
  const old = hasOld(studio)
  return [
    { kind: 'action', id: 'note-select', label: SELECT, run: choosing.start },
    { kind: 'action', id: 'note-old', label: OPEN_OLD, disabled: !old, ...(!old && { disabledReason: NO_OTHER }), run: () => open(oldNote(studio)!) },
    { kind: 'separator', id: 'note-folders' },
    ...folders,
  ]
}
