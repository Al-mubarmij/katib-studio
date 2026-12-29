/**
 * THE NOTEBOOK'S FOLDERS IN ITS LIST (ADR 0259 point 12), at the desk and on a phone: a row for each, over the
 * notes that are in none, with how many it holds. A press shows it as a list of its own, as Published is, and a
 * note started there stands in it. They are the folders of the tree (`folders/arrange.ts`).
 *
 * Precedent: `reference/patterns/folders-in-the-project-tree.md` (Apple Notes' folders).
 */
import { lazy, Suspense, useMemo, useRef, useState, type ReactNode } from 'react'
import { folderOf, foldersOf, type PageFolder } from '@katib/core'
import { homeOf } from '@/features/session/notes'
import { useStudio } from '@/features/session/StudioProvider'
import { removeFolder } from '../folders/arrange'
import type { Question } from '../folders/AskFolder'
import type { MenuBarItem } from '../MenuBar'
import type { NoteRow } from './useNotes'

const AskFolder = lazy(() => import('../folders/AskFolder').then((m) => ({ default: m.AskFolder })))

export interface NoteFolders {
  /** Each with how many notes it holds; none while one of them is shown. */
  rows: readonly (PageFolder & { count: number })[]
  /** The one shown, or null. */
  shown: PageFolder | null
  show: (id: string | null) => void
  /** The notes of the list: those in the folder shown, or in none. */
  notes: readonly NoteRow[]
  /** A folder's own menu, and the row that makes one. */
  menuOf: (id: string) => MenuBarItem[]
  newRow: MenuBarItem
  /** The row of a note's menu. */
  moveRow: (id: string) => MenuBarItem
  asking: ReactNode
}

export function useNoteFolders(all: readonly NoteRow[], start: string | null = null): NoteFolders {
  const studio = useStudio()
  const now = useRef(studio)
  now.current = studio
  const [asked, setAsked] = useState<Question | null>(null)
  const [at, setAt] = useState(start)
  const home = homeOf(studio.projects) ?? null
  const folders = useMemo(() => foldersOf(home), [home])
  const shown = folders.find(({ id }) => id === at) ?? null
  const inside = useMemo(() => {
    const held = new Map<string | null, NoteRow[]>()
    for (const note of all) {
      const folder = folderOf(home, note.id)
      held.set(folder, [...(held.get(folder) ?? []), note])
    }
    return held
  }, [all, home])
  return {
    rows: shown ? [] : folders.map((folder) => ({ ...folder, count: inside.get(folder.id)?.length ?? 0 })),
    shown,
    show: setAt,
    notes: folders.length === 0 ? all : (inside.get(shown?.id ?? null) ?? NONE),
    menuOf: (id) => [
      { kind: 'action', id: 'folder-rename', label: 'Rename…', run: () => setAsked({ kind: 'name', id, folder: true }) },
      { kind: 'action', id: 'folder-remove', label: 'Remove folder', run: () => home && removeFolder(() => now.current, home.id, id) },
    ],
    newRow: { kind: 'action', id: 'folder-new', label: 'New folder…', run: () => setAsked({ kind: 'new' }) },
    moveRow: (id) => ({ kind: 'action', id: 'note-folder', label: 'Move to a folder…', run: () => setAsked({ kind: 'move', id }) }),
    asking:
      asked && home ? (
        <Suspense fallback={null}>
          <AskFolder key={asked.kind} project={home} asked={asked} onAsk={setAsked} onClose={() => setAsked(null)} />
        </Suspense>
      ) : null,
  }
}
const NONE: readonly NoteRow[] = []
