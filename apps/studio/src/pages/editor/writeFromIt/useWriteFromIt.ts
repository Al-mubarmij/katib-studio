/**
 * WHERE WHAT WAS FOUND CAN GO, AND PUTTING IT THERE (ADR 0261).
 *
 *  · The document it was found in is all its project holds: the project becomes a piece, of the kind and
 *    in the language chosen, and what was found stays in it beside the piece. No second project is made.
 *  · Its project holds writing already: the sentence goes into the document chosen there, after what its
 *    first part says, where one Undo takes it back.
 *  · Add to a project…: a copy of it goes into another project, and the one it was found in stays.
 *
 * The page that shows is the piece, the caret after the sentence and, where there is room, what it rests
 * on beside it.
 */
import { useMemo } from 'react'
import { isDefaultProject, pageOrder, projectIdOf, projectTypeIdOf, type StudioDocument } from '@katib/core'
import { fetchTypeData, findFormat, landingSeed, listOfferedProjectTypes, projectLanguageChoiceFor, projectTypeFor } from '@katib/packs'
import { errorNotice, partNotLoaded } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { useCompactShell } from '@/shared/useCompactShell'
import { partsOf } from '../partsOfTypes'
import { useType } from '../typeParts'
import { copyOf } from './copyOf'
import { withProof, type Found, type Landed } from './withProof'

export interface Choice {
  id: string
  label: string
  detail: string
}

const mayWrite = (role: string | null) => role === null || role === 'owner' || role === 'editor'

export function useWriteFromIt(doc: StudioDocument, found: Found) {
  const studio = useStudio()
  const { activeProject: project, projects, documents, liveDocument } = studio
  const { live } = useStudioStorage()
  const acts = useType()!.acts
  const phone = useCompactShell()

  /** The documents of its project somebody writes in, in the tree's order. */
  const pages = useMemo((): Choice[] => {
    const order = pageOrder(project)
    const place = (id: string) => (order.includes(id) ? order.indexOf(id) : order.length)
    return documents
      .filter((one) => projectIdOf(one) === project?.id && !liveDocument.setAsideIds.includes(one.id) && findFormat(one.formatId)?.ownPage === undefined)
      .sort((a, b) => place(a.id) - place(b.id))
      .map(({ id, title, formatId }) => ({ id, label: title.trim() || 'Untitled', detail: findFormat(formatId)?.label ?? '' }))
  }, [documents, project, liveDocument])

  /** The kinds its project can become: any, or where it is one and has nothing written, that one. */
  const types = useMemo((): Choice[] => {
    if (!project || pages.length > 0 || isDefaultProject(project.id)) return []
    const now = projectTypeFor(projectTypeIdOf(project))
    return listOfferedProjectTypes().flatMap(({ id, label, blurb, fromMaterial }) => (fromMaterial || (!now.fromMaterial && now.documents.length > 0 && now.id !== id) ? [] : [{ id, label, detail: blurb }]))
  }, [project, pages])

  /** The writer's other projects that hold writing, or could. */
  const others = useMemo(
    (): Choice[] =>
      projects.flatMap((one) => {
        const type = projectTypeFor(projectTypeIdOf(one))
        const held = documents.filter((each) => projectIdOf(each) === one.id)
        if (one.id === project?.id || type.fromMaterial || (isDefaultProject(one.id) && held.length === 0)) return []
        return held.every(({ id }) => mayWrite(live.role(id))) ? [{ id: one.id, label: one.title, detail: type.label }] : []
      }),
    [projects, documents, project, live],
  )

  /** The page the writer lands on, most often: the one the type opens a piece in. */
  const first = useMemo(() => {
    const type = projectTypeFor(project ? projectTypeIdOf(project) : null)
    const formats = [type.pieceFormatId, landingSeed(type)?.formatId]
    return pages.find(({ id }) => formats.includes(documents.find((one) => one.id === id)?.formatId))?.id ?? pages[0]?.id
  }, [project, pages, documents])

  const show = (landed: Landed | null | undefined, atItsHead = false) => {
    if (!landed || acts.studio().activeDocument?.id !== landed.doc.id) return
    // A phone opens a new piece at its head, where the sentence is, and nothing has to point to it.
    if (!phone || !atItsHead) acts.landed(landed.sectionId, landed)
    if (!phone) acts.showBeside(landed.materialId)
  }

  return {
    pages,
    first,
    types,
    others,
    language: projectLanguageChoiceFor(project),
    become: async (typeId: string, languageId: string) => {
      const parts = await Promise.resolve(fetchTypeData([typeId]))
        .then(() => projectTypeFor(typeId).partsId)
        .then((id) => (id === undefined ? null : partsOf(id, undefined, undefined)))
        .catch(() => studio.showNotice(partNotLoaded()))
      if (parts === undefined || !project) return
      let landed: Landed | null | undefined
      await studio.createProjectOfType(typeId, languageId, {
        projectId: project.id,
        shape: async (made, beside) => {
          const born = (await parts?.born?.(made, beside)) ?? made
          landed = withProof(born, found)
          return landed?.doc ?? born
        },
      })
      show(landed, true)
    },
    putIn: async (documentId: string) => {
      await studio.openDocument(documentId)
      let landed: Landed | null | undefined
      if (acts.studio().activeDocument?.id === documentId || (await studio.readDocument(documentId)))
        await studio.changeDocument(documentId, (now) => {
          landed = withProof(now, found)
          return landed?.doc ?? now
        })
      if (landed) requestAnimationFrame(() => requestAnimationFrame(() => show(landed)))
      else studio.showNotice(errorNotice('Sorry, that could not be changed.'))
    },
    copyTo: (projectId: string) =>
      studio.createDocument(doc.formatId, projectId, doc.title, (made) => copyOf(doc, made)),
  }
}
