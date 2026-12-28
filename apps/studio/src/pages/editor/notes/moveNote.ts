/**
 * A PAGE OF THE NOTEBOOK INTO A PROJECT (ADR 0262): one the writer has, or a new one whose first page it
 * is. It goes whole and as it is, with its comments, and keeps the name it had, for its writer to change.
 *
 * THE SAME PAGE where both are this browser's, so its versions, its Cuts and its takes are with it. On an
 * account a page belongs to one project for good, so there a copy goes and the page it was made from goes
 * to the Notebook's Trash, its history with it.
 */
import { duplicateDocument, isHomeProject, projectIdOf, projectTypeIdOf, type Project, type StudioDocument } from '@katib/core'
import { setDay, setPostStage, todayIn } from '@katib/core/posts'
import { fetchTypeData, findFormat, projectTypeFor } from '@katib/packs'
import { infoNotice, partNotLoaded } from '@/features/session/notice'
import type { useStudio } from '@/features/session/StudioProvider'
import type { TypeActs } from '../typeParts'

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
export async function moveNote(acts: TypeActs, to: { projectId: string } | { typeId: string }): Promise<void> {
  const from = acts.studio()
  const id = from.activeDocument?.id
  const home = from.activeProject
  if (!id || !home) return
  const target = 'projectId' in to ? from.projects.find((project) => project.id === to.projectId) : undefined
  try {
    await fetchTypeData(['typeId' in to ? to.typeId : target && projectTypeIdOf(target)])
  } catch {
    return from.showNotice(partNotLoaded())
  }
  // What waits to be written is written under the project it is still in.
  if (from.dirty) await from.save()
  const doc = acts.studio().activeDocument
  if (!doc || doc.id !== id) return
  const same = home.sharedId === undefined && target?.sharedId === undefined
  const shape = (made: StudioDocument): StudioDocument => {
    if (same) return atItsStage({ ...doc, projectId: projectIdOf(made) })
    const { ancestry: _copied, ...copy } = duplicateDocument(doc, { id: made.id, now: made.createdAt, sectionId: () => crypto.randomUUID() })
    return atItsStage({ ...copy, title: doc.title, createdAt: doc.createdAt, projectId: projectIdOf(made), ...(doc.publishedAt && { publishedAt: doc.publishedAt }) })
  }
  if ('typeId' in to) await from.createProjectOfType(to.typeId, undefined, { formatId: doc.formatId, shape })
  else await from.createDocument(doc.formatId, to.projectId, doc.title, shape)
  const now = acts.studio()
  if (!now.activeProject || isHomeProject(now.activeProject)) return
  if (!same) await now.deleteDocument(id)
  now.showNotice(infoNotice(`Moved to ${now.activeProject.title}`))
}
