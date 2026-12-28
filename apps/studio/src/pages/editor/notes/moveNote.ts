/**
 * PAGES OF THE NOTEBOOK INTO A PROJECT (ADR 0262): one the writer has, or a new one whose first page is
 * the first of them. Each goes whole and as it is, with its comments, and keeps the name it had, for its
 * writer to change.
 *
 * THE SAME PAGE where both are this browser's, so its versions, its Cuts and its takes are with it. On an
 * account a page belongs to one project for good, so there a copy goes and the page it was made from goes
 * to the Notebook's Trash, its history with it.
 */
import { duplicateDocument, isHomeProject, projectIdOf, projectTypeIdOf, type Project, type StudioDocument } from '@katib/core'
import { setDay, setPostStage, todayIn } from '@katib/core/posts'
import { withMaterialsOf } from '@katib/core/projectMaterials'
import { fetchTypeData, findFormat, projectTypeFor } from '@katib/packs'
import { errorNotice, infoNotice, partNotLoaded } from '@/features/session/notice'
import type { useStudio } from '@/features/session/StudioProvider'
import type { StudioStorage } from '@/shared/persistence/studioStorage'
import { broughtMaterials } from './broughtMaterials'
import { pagesOf } from './several'

type Studio = ReturnType<typeof useStudio>

/** The projects it can move to. */
export const projectsFor = ({ projects }: Pick<Studio, 'projects'>): Project[] => projects.filter((project) => !isHomeProject(project) && !projectTypeFor(projectTypeIdOf(project)).fromMaterial)

/** It is out, said the way its new project says it. */
function atItsStage({ publishedAt, ...doc }: StudioDocument): StudioDocument {
  const stages = findFormat(doc.formatId)?.stages
  const out = stages?.find((stage) => stage.out)
  return publishedAt && out ? setDay(setPostStage(doc, out.id, stages!), todayIn(undefined, new Date(publishedAt))) : doc
}

/** `to` is a project of the writer's, or a new one's type. */
export async function moveNotes(studio: () => Studio, storage: Pick<StudioStorage, 'documents' | 'projects'>, ids: readonly string[], to: { projectId: string } | { typeId: string }): Promise<void> {
  const { projects, createDocument, createProjectOfType, changeDocument, deleteDocument, showNotice } = studio()
  const target = 'projectId' in to ? projects.find((project) => project.id === to.projectId) : undefined
  // What waits to be written is written under the project it is still in.
  const pages = await pagesOf(studio, ids)
  const [first, ...rest] = pages
  if (!first) return
  try {
    await fetchTypeData(['typeId' in to ? to.typeId : target && projectTypeIdOf(target), ...pages.map(({ formatId }) => formatId)])
  } catch {
    return showNotice(partNotLoaded())
  }
  const same = (doc: StudioDocument) => projects.find((project) => project.id === projectIdOf(doc))?.sharedId === undefined && target?.sharedId === undefined
  const filed = (doc: StudioDocument, projectId: string, now: string, id: string = crypto.randomUUID()): StudioDocument => {
    if (same(doc)) return atItsStage({ ...doc, projectId })
    const { ancestry: _copied, ...copy } = duplicateDocument(doc, { id, now, sectionId: () => crypto.randomUUID() })
    return atItsStage({ ...copy, title: doc.title, createdAt: doc.createdAt, projectId, ...(doc.publishedAt && { publishedAt: doc.publishedAt }) })
  }
  const home = projects.find((project) => project.id === projectIdOf(first))
  const { materials, sent } = await broughtMaterials(studio(), pages, home, target, same)
  // What was stored on a page that goes stays the Notebook's too, where another note may name it.
  const keeps = home && pages.filter(same).reduce(withMaterialsOf, home)
  if (keeps && keeps !== home) await storage.projects.save(keeps).then(studio().refreshProjects)
  const openId = studio().activeDocument?.id
  const copied = pages.filter((doc) => !same(doc)).map(({ id }) => id)
  let landed: StudioDocument | null = null
  /** The first is the page that opens, and the others are in the project before it does. */
  const shape = async (made: StudioDocument): Promise<StudioDocument> => {
    const projectId = projectIdOf(made)
    for (const doc of rest) {
      if (!same(doc) || doc.id === openId) await storage.documents.save(filed(doc, projectId, made.createdAt))
      else if (!(await changeDocument(doc.id, (now) => filed(now, projectId, made.createdAt)))) throw new Error('A page could not be moved')
    }
    return (landed = { ...filed(first, projectId, made.createdAt, made.id), ...(materials.length > 0 && { materials }) })
  }
  if ('typeId' in to) await createProjectOfType(to.typeId, undefined, { formatId: first.formatId, shape })
  else await createDocument(first.formatId, to.projectId, first.title, shape)
  const page = landed as StudioDocument | null
  if (!page || projectIdOf((await storage.documents.get(page.id)) ?? first) !== projectIdOf(page)) return
  if (copied.length > 0) await deleteDocument(copied, () => null)
  const title = target?.title ?? (await storage.projects.list()).find(({ id }) => id === projectIdOf(page))?.title
  if (title === undefined) return showNotice(errorNotice('Sorry, that could not be changed.'))
  showNotice(infoNotice(pages.length === 1 ? `Moved to ${title}` : `Moved ${pages.length} notes to ${title}`))
  await sent()
}
