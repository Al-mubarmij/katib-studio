/**
 * FOLDERS OF PAGES, for every type of project (ADR 0259 point 12): New folder and Move to a folder… in the menus,
 * and what they, a row's menu and a phone open over the page. They join the open type's own parts at its one
 * seam (`typeParts.ts`), once the project is on the screen (`EditorPage`).
 *
 * Precedent: `docs/studio/reference/patterns/folders-in-the-project-tree.md` (Scrivener's binder, Google Drive).
 */
import { standsByHand, projectTypeFor } from '@katib/packs'
import { projectTypeIdOf } from '@katib/core'
import type { TypeParts } from '../typeParts'
import { FolderOver } from './FolderOver'
import { ask } from './asked'

const commands: NonNullable<TypeParts['commands']> = (acts, studio) => {
  const movable = () => {
    const { activeDocument, activeProject } = studio()
    return !!activeDocument && !!activeProject && standsByHand(projectTypeFor(projectTypeIdOf(activeProject)), activeDocument.formatId)
  }
  return [
    { id: 'type.new.folder', needs: 'edit', label: 'New folder…', menu: ['File'], group: 'new', run: () => acts.showOver(ask({ kind: 'new' })) },
    {
      id: 'type.document.folder',
      needs: 'edit',
      label: 'Move to a folder…',
      menu: ['File'],
      group: 'document',
      visible: movable,
      run: () => acts.showOver(ask({ kind: 'move', id: studio().activeDocument!.id })),
    },
  ]
}

/** What is fetched after them: a page's other language once these have joined, and the rest as it is needed. */
export const otherLanguage = () => import('../otherLanguage/languageParts')
export const filterOver = () => import('./findPage')
export const arranging = () => import('./arrange')

export const withFolders = (parts: TypeParts | null): TypeParts => ({
  ...parts,
  overs: [...(parts?.overs ?? []), FolderOver],
  commands: (acts, studio) => [...(parts?.commands?.(acts, studio) ?? []), ...commands(acts, studio)],
})
