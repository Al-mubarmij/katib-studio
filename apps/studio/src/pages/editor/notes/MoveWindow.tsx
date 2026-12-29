/**
 * MOVE A NOTE (ADR 0262): the Notebook's folders, the projects there are, and under them the kinds a new one
 * can be.
 *
 * Precedent: `reference/patterns/turning-a-note-into-something.md`.
 */
import { useState } from 'react'
import { foldersOf, isHomeProject, projectTypeIdOf } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { ChooseWindow, type ChooseGroup } from '../folders/ChooseWindow'
import { projectsFor } from './moveNote'
import { newProjects } from './noteActs'

/** Before the id of a kind of project, which is not one there is, and of a folder. */
const NEW = 'new:'
const FOLDER = 'folder:'

export type MoveTo = { projectId: string } | { typeId: string }

interface MoveWindowProps {
  onClose: () => void
  onMove: (to: MoveTo) => void
  /** Where it can go, when that is one kind of project. */
  to?: { title: string; typeId: string }
  /** To a folder of the Notebook's, or out of the one it is in (null). */
  onFolder?: (folder: string | null) => void
  /** One of them is in a folder. */
  inFolder?: boolean
}

export default function MoveWindow({ onClose, onMove, to, onFolder, inFolder = false }: MoveWindowProps) {
  const ofKind = (typeId: string | null) => to === undefined || to.typeId === typeId
  const studio = useStudio()
  const [groups] = useState((): ChooseGroup[] => {
    const folders = onFolder ? foldersOf(studio.projects.find(isHomeProject)) : []
    return [
      { legend: 'Folders', choices: folders.length === 0 ? [] : [...folders.map(({ id, name }) => ({ id: `${FOLDER}${id}`, label: name })), ...(inFolder ? [{ id: FOLDER, label: 'No folder' }] : [])] },
      { legend: 'Projects', choices: projectsFor(studio).filter((project) => ofKind(projectTypeIdOf(project))).map(({ id, title: name }) => ({ id, label: name })) },
      { legend: 'New project', choices: newProjects().filter(({ id }) => ofKind(id)).map(({ id, label }) => ({ id: `${NEW}${id}`, label })) },
    ].filter(({ choices }) => choices.length > 0)
  })
  return (
    <ChooseWindow
      title={to?.title ?? (groups[0]?.legend === 'Folders' ? 'Move' : 'Move to a project')}
      groups={groups}
      onClose={onClose}
      onMove={(id) => (id.startsWith(FOLDER) ? onFolder!(id.slice(FOLDER.length) || null) : onMove(id.startsWith(NEW) ? { typeId: id.slice(NEW.length) } : { projectId: id }))}
    />
  )
}
