/**
 * A NOTE THAT IS A JOKE (ADR 0262): it goes to the end of the page a project keeps all of them on, as one
 * more part of it. What a note can be so is its type's to say (`LateType.fromNote`).
 *
 * THE NOTE GOES TO THE TRASH, as those a merged note was made from do, and Undo brings it back and takes
 * the joke away. A joke that was written in since stays: Undo throws away no words. The materials the note
 * names come with it and go with an Undo, but for one written in since or named by something else there.
 * The day the note was published is the joke's (`Section.publishedOn`): a clip of it is out.
 *
 * Precedent: `reference/patterns/turning-a-note-into-something.md`.
 */
import { isolateAuto, projectIdOf, removeSectionAndItsRecords, type MaterialItem, type StudioDocument } from '@katib/core'
import { pageAsPart } from '@katib/core/mergePages'
import { setPublishedOn } from '@katib/core/nights'
import { todayIn } from '@katib/core/posts'
import { materialsNamed, materialsOfProject } from '@katib/core/projectMaterials'
import { fetchTypeData, findFormat, projectTypeFor, type NotePart } from '@katib/packs'
import { infoNotice, partNotLoaded } from '@/features/session/notice'
import type { TypeActs } from '../typeParts'
import { broughtMaterials } from './broughtMaterials'
import { pagesOf } from './several'
import { stampFor } from './stamp'

type Studio = ReturnType<TypeActs['studio']>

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
  const had = to === null ? null : await inProject(studio(), to)
  let made: { doc: StudioDocument; part: string } | null = null
  const withIt = (page: StudioDocument): StudioDocument => {
    made = pageAsPart(page, note, format, { ...stampFor(note), formatOf: (id) => findFormat(id)! })
    if (note.publishedAt) made.doc = setPublishedOn(made.doc, made.part, todayIn(undefined, new Date(note.publishedAt)))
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
          const now = await studio().readDocument(put.doc.id)
          const as = (doc: StudioDocument | undefined) => JSON.stringify(doc?.sections.find(({ id }) => id === put.part))
          const untouched = as(now) === as(put.doc)
          const came = had ? materials.filter(({ id }) => !had.held.has(id)) : []
          const without = untouched && came.length > 0 ? await takeBack(studio, projectId, put, came) : null
          await studio().openDocument(note.id)
          if (!untouched) return
          if (had) await studio().changeDocument(put.doc.id, (doc) => {
            const left = removeSectionAndItsRecords(doc, put.part)
            return without && left.materials ? { ...left, materials: without(left.materials) } : left
          })
          else await studio().deleteProject(projectId)
        }),
    },
  }))
  await sent()
}

/** The materials a project has, by their ids, and those something in it names, but for one part of a page. */
async function inProject(studio: Studio, projectId: string, but?: string): Promise<{ held: ReadonlySet<string>; named: ReadonlySet<string> }> {
  const rows = studio.documents.filter((doc) => projectIdOf(doc) === projectId && (doc.keepsMaterials || doc.namesMaterials))
  const open = studio.activeDocument
  const pages = (await Promise.all(rows.map(async ({ id }) => (id === open?.id ? open : studio.readDocument(id))))).filter((page) => page !== undefined)
  const cuts = pages.flatMap(({ id }) => studio.cuts(id).map(({ section, links, passageLinks }) => ({ sections: [section], links, passageLinks }) as unknown as StudioDocument))
  const held = materialsOfProject(pages, studio.projects.find(({ id }) => id === projectId)?.sharedMaterials ?? [])
  return { held: new Set(held.map(({ id }) => id)), named: new Set([...pages.map((page) => (but ? removeSectionAndItsRecords(page, but) : page)), ...cuts].flatMap((page) => [...materialsNamed(page)])) }
}

/** What came with a note leaves the project, but for what was used or written in since. It is on the page it came
 *  to, which the answer is for, or by now in the project's own record, which is changed from inside it: its page
 *  is opened first. */
async function takeBack(studio: () => Studio, projectId: string, { doc, part }: { doc: StudioDocument; part: string }, came: readonly MaterialItem[]): Promise<(list: readonly MaterialItem[]) => MaterialItem[]> {
  const { activeDocument } = studio()
  if (!activeDocument || projectIdOf(activeDocument) !== projectId) await studio().openDocument(doc.id)
  const { named } = await inProject(studio(), projectId, part)
  const as = new Map(came.filter(({ id }) => !named.has(id)).map((one) => [one.id, JSON.stringify(one)]))
  const without = (list: readonly MaterialItem[]) => list.filter((one) => as.get(one.id) !== JSON.stringify(one))
  if (studio().projects.find(({ id }) => id === projectId)?.sharedMaterials.some(({ id }) => as.has(id))) studio().changeProject((project) => ({ ...project, sharedMaterials: without(project.sharedMaterials) }))
  return without
}
