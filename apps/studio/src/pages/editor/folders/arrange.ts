/**
 * WHERE THE PAGES OF A PROJECT STAND, CHANGED BY ITS WRITER (ADR 0259 point 12): the acts of the tree, the
 * Notebook's list and a phone's, in one place. Each is a step of Undo in the project that is open; in one that
 * is not (the Notebook's list on a phone) it is written, and what cannot be seen in place offers Undo.
 */
import { foldersOf, isolateAuto, projectIdOf, type Project } from '@katib/core'
import { withFolder, withFolderAt, withoutFolder, withPageAt, withPagesIn } from '@katib/core/pageFolders'
import { infoNotice } from '@/features/session/notice'
import type { useStudio } from '@/features/session/StudioProvider'
import type { Arranged } from '../ProjectTree'

type Studio = Pick<ReturnType<typeof useStudio>, 'activeDocument' | 'projects' | 'changeProject' | 'setProject' | 'showNotice'>

export function change({ activeDocument, changeProject, setProject }: Studio, projectId: string, act: (project: Project) => Project): void {
  if (activeDocument && projectIdOf(activeDocument) === projectId) changeProject(act)
  else setProject(projectId, act)
}

export function arrange(studio: Studio, projectId: string, move: Arranged): void {
  change(studio, projectId, (project) => {
    if ('folder' in move) return withFolderAt(project, move.folder, move.to)
    return 'to' in move ? withPageAt(project, move.page, move.to) : withPagesIn(project, [move.page], move.into)
  })
}

/** Pages of one project into a folder of it, or out of all of them. */
export function moveIn(studio: Studio & Pick<ReturnType<typeof useStudio>, 'documents'>, pages: readonly string[], folder: string | null): void {
  const page = studio.documents.find(({ id }) => id === pages[0])
  if (page) change(studio, projectIdOf(page), (project) => withPagesIn(project, pages, folder))
}

/** A folder by this name, with these pages in it. */
export function newFolder(studio: Studio, projectId: string, name: string, pages: readonly string[] = []): string {
  const id = crypto.randomUUID()
  change(studio, projectId, (project) => withPagesIn(withFolder(project, id, name), pages, id))
  return id
}

export const nameFolder = (studio: Studio, projectId: string, id: string, name: string): void => change(studio, projectId, (project) => withFolder(project, id, name))

/** A folder taken away: its pages stand out of it, and Undo puts it back where it was with them in it. */
export function removeFolder(studio: () => Studio, projectId: string, id: string): void {
  const project = studio().projects.find((one) => one.id === projectId)
  const name = foldersOf(project).find((folder) => folder.id === id)?.name
  if (name === undefined) return
  change(studio(), projectId, (now) => withoutFolder(now, id))
  studio().showNotice({ ...infoNotice(`Removed the folder “${isolateAuto(name)}”`), action: { label: 'Undo', run: () => change(studio(), projectId, (now) => withFolder(now, id, name)) } })
}
