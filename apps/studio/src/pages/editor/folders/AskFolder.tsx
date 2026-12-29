/**
 * WHAT A FOLDER ASKS (ADR 0259 point 12), in the tree, in the Notebook's list and on a phone: its name, a new
 * name, and which one a page goes to.
 *
 * Precedent: `reference/patterns/folders-in-the-project-tree.md` (Google Drive's New folder, Rename and Move).
 */
import { folderOf, foldersOf, type Project } from '@katib/core'
import { withPagesIn } from '@katib/core/pageFolders'
import { useStudio } from '@/features/session/StudioProvider'
import { change, nameFolder, newFolder } from './arrange'
import type { Asked } from './asked'
import { ChooseWindow } from './ChooseWindow'
import { NameWindow } from './NameWindow'

const NONE = 'none'
const NEW = 'new'
export type Question = Exclude<Asked, { kind: 'menu' | 'add' }>

export function AskFolder({ project, asked, onAsk, onClose }: { project: Project; asked: Question; onAsk: (next: Question) => void; onClose: () => void }) {
  const studio = useStudio()
  const folders = foldersOf(project)
  if (asked.kind === 'new')
    return <NameWindow title="New folder" act="Create" name="Untitled folder" onClose={onClose} onName={(name) => newFolder(studio, project.id, name, asked.id === undefined ? [] : [asked.id])} />
  if (asked.kind === 'name')
    return (
      <NameWindow
        title="Rename"
        act="Rename"
        name={(asked.folder ? folders.find(({ id }) => id === asked.id)?.name : studio.documents.find(({ id }) => id === asked.id)?.title) ?? ''}
        onClose={onClose}
        onName={(name) => (asked.folder ? nameFolder(studio, project.id, asked.id, name) : void studio.renameDocument(asked.id, name))}
      />
    )
  const now = folderOf(project, asked.id)
  return (
    <ChooseWindow
      title="Move to a folder"
      first={folders.find(({ id }) => id !== now)?.id ?? NEW}
      groups={[{ legend: 'Folders', choices: [...folders.map(({ id, name }) => ({ id, label: name })), ...(now === null ? [] : [{ id: NONE, label: 'No folder' }]), { id: NEW, label: 'New folder…' }] }]}
      onClose={onClose}
      onMove={(id) => (id === NEW ? onAsk({ kind: 'new', id: asked.id }) : change(studio, project.id, (one) => withPagesIn(one, [asked.id], id === NONE ? null : id)))}
    />
  )
}
