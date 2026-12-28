/**
 * A NOTE THAT IS A JOKE (ADR 0262): it goes to the end of the page a project keeps all of them on, as one
 * more part of it. What a note can be so is its type's to say (`LateType.fromNote`).
 *
 * THE NOTE GOES TO THE TRASH, as those a merged note was made from do, and Undo brings it back and takes
 * the joke away. A joke that was written in since stays: Undo throws away no words. The materials the note
 * names come with it, and stay in the project's Materials after an Undo.
 *
 * Precedent: `reference/patterns/turning-a-note-into-something.md`.
 */
import { isolateAuto, projectIdOf, removeSection, type StudioDocument } from '@katib/core'
import { pageAsPart } from '@katib/core/mergePages'
import { fetchTypeData, findFormat, projectTypeFor, type NotePart } from '@katib/packs'
import { infoNotice, partNotLoaded } from '@/features/session/notice'
import type { TypeActs } from '../typeParts'
import { broughtMaterials } from './broughtMaterials'
import { pagesOf } from './several'
import { stampFor } from './stamp'

/** `to` is one of those projects, or null for a new one. */
export async function noteToPart({ studio, goToSection }: Pick<TypeActs, 'studio' | 'goToSection'>, { typeId, formatId }: NotePart, to: string | null): Promise<void> {
  const noteId = studio().activeDocument?.id
  if (noteId === undefined) return
  const [note] = await pagesOf(studio, [noteId])
  if (!note) return
  try {
    await fetchTypeData([typeId, note.formatId])
  } catch {
    return studio().showNotice(partNotLoaded())
  }
  const format = findFormat(formatId)!
  const { projects } = studio()
  const projectOf = (id: string | null) => projects.find((project) => project.id === id)
  const { materials, sent } = await broughtMaterials(studio(), [note], projectOf(projectIdOf(note)), projectOf(to), () => false)
  let made: { doc: StudioDocument; part: string } | null = null
  const withIt = (page: StudioDocument): StudioDocument => {
    made = pageAsPart(page, note, format, { ...stampFor(note), formatOf: (id) => findFormat(id)! })
    const there = new Set(page.materials?.map(({ id }) => id))
    const came = materials.filter(({ id }) => !there.has(id))
    return came.length > 0 ? { ...made.doc, materials: [...(page.materials ?? []), ...came] } : made.doc
  }
  const page = to === null ? undefined : studio().documents.find((doc) => doc.formatId === formatId && projectIdOf(doc) === to)
  if (page) {
    if (!(await studio().changeDocument(page.id, withIt))) return
    await studio().openDocument(page.id)
  } else if (to === null) await studio().createProjectOfType(typeId, undefined, { shape: withIt })
  else await studio().createDocument(formatId, to, format.label, withIt)
  const put = made as { doc: StudioDocument; part: string } | null
  // It has said so itself, and the note is where it was.
  if (!put || !(await studio().readDocument(put.doc.id))?.sections.some(({ id }) => id === put.part)) return
  goToSection(put.doc.id, put.part)
  const projectId = projectIdOf(put.doc)
  const title = studio().projects.find(({ id }) => id === projectId)?.title ?? projectTypeFor(typeId).label
  await studio().deleteDocument([note.id], (undo) => ({
    ...infoNotice(`Moved to ${isolateAuto(title)}`),
    action: {
      label: 'Undo',
      run: () =>
        void undo().then(async () => {
          await studio().openDocument(note.id)
          const now = await studio().readDocument(put.doc.id)
          const as = (doc: StudioDocument | undefined) => JSON.stringify(doc?.sections.find(({ id }) => id === put.part))
          if (as(now) !== as(put.doc)) return
          if (to === null) await studio().deleteProject(projectId)
          else await studio().changeDocument(put.doc.id, (doc) => removeSection(doc, put.part))
        }),
    },
  }))
  await sent()
}
