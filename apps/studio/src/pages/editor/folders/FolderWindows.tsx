/**
 * A ROW'S MENU IN THE TREE, AND THE WINDOWS OF THE FOLDERS (ADR 0259 point 12): a folder's, and a page's that is
 * not the open one. The open page's own menu is the registry's (`app/contextMenus.ts`).
 *
 * Precedent: `reference/patterns/folders-in-the-project-tree.md` and
 * `reference/patterns/a-document-in-the-project-tree.md`.
 */
import { foldersOf, projectIdOf, projectTypeIdOf } from '@katib/core'
import { withPagesIn } from '@katib/core/pageFolders'
import { findFormat, formatsAtDocumentLimit, joinsFolder, listFormats, listStandaloneFormats, projectTypeFor, standaloneFormatsFor, standsByHand } from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import { useWrites } from '@/shared/projectLimit'
import { useCompactShell } from '@/shared/useCompactShell'
import { ContextMenu } from '../ContextMenu'
import type { MenuBarItem } from '../MenuBar'
import { useType } from '../typeParts'
import { addedAs } from './addedAs'
import { removeFolder } from './arrange'
import { AskFolder } from './AskFolder'
import { ask, type Asked } from './asked'

export default function FolderWindows({ asked }: { asked: Asked }) {
  const studio = useStudio()
  const acts = useType()!.acts
  const phone = useCompactShell()
  const { row } = useWrites()
  const { activeProject: project, documents } = studio
  if (!project) return null
  const close = () => acts.showOver(null)
  const page = documents.find(({ id }) => id === asked.id)
  const folder = foldersOf(project).find(({ id }) => id === asked.id)
  const type = projectTypeFor(projectTypeIdOf(project))

  if (asked.kind === 'new' || asked.kind === 'name' || asked.kind === 'move') return <AskFolder project={project} asked={asked} onAsk={(next) => acts.showOver(ask(next))} onClose={close} />

  const under = (items: MenuBarItem[], label: string, destructive: string[] = []) => (
    <ContextMenu
      label={label}
      items={items.map((item) => (item.kind === 'action' && item.id !== 'open' ? row(item) : item))}
      x={asked.x}
      y={asked.y}
      opensAtPointer
      destructive={destructive}
      lift={phone && asked.kind === 'menu' ? document.querySelector<HTMLElement>(`.phone-project-screen [data-row-id="${CSS.escape(asked.id)}"]`) : null}
      sheet={phone && asked.kind === 'add'}
      onClose={close}
    />
  )
  // The menu closes and then its row runs, so what the row opens is what stays.
  const then = (next: Asked) => () => acts.showOver(ask(next))
  const act = (id: string, label: string, run: () => void): MenuBarItem => ({ kind: 'action', id, label, run })

  /** What the type starts from nothing, of what stands among the folders. */
  const kinds = standaloneFormatsFor(type, [...listFormats(), ...listStandaloneFormats()])
    .filter((id) => joinsFolder(type, id) && !findFormat(id)?.stages)
    .flatMap((id) => findFormat(id) ?? [])
  if (asked.kind === 'add') {
    const full = formatsAtDocumentLimit(type, documents.filter((doc) => projectIdOf(doc) === project.id).map(({ formatId }) => formatId))
    const add = async (formatId: string) => {
      let made = ''
      await studio.createDocument(formatId, project.id, undefined, (doc) => {
        made = doc.id
        return doc
      })
      if (made) acts.studio().setProject(project.id, (one) => withPagesIn(one, [made], asked.id))
    }
    return under(
      kinds.map((format) => ({
        ...(act(format.id, `Add ${addedAs(format)}`, () => void add(format.id)) as Extract<MenuBarItem, { kind: 'action' }>),
        ...(full.includes(format.id) && { disabled: true, disabledReason: `This project already has its ${format.label}.` }),
      })),
      'Add document',
    )
  }
  if (asked.folder) {
    if (!folder) return null
    return under(
      [
        ...(kinds.length > 0 ? [act('add', 'Add document…', then({ ...asked, kind: 'add' })), { kind: 'separator', id: 'acts' } as const] : []),
        act('rename', 'Rename…', then({ kind: 'name', id: asked.id, folder: true })),
        act('remove', 'Remove folder', () => removeFolder(acts.studio, project.id, asked.id)),
      ],
      'Folder',
    )
  }
  if (!page) return null
  return under(
    [
      act('open', 'Open', () => void studio.openDocument(page.id)),
      { kind: 'separator', id: 'acts' },
      act('rename', 'Rename…', then({ kind: 'name', id: page.id })),
      ...(standsByHand(type, page.formatId) ? [act('move', 'Move to a folder…', then({ kind: 'move', id: page.id }))] : []),
      { kind: 'separator', id: 'last' },
      act('trash', 'Move to trash', () => void studio.deleteDocument(page.id)),
    ],
    'Document',
    ['trash'],
  )
}
