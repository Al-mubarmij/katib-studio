/**
 * WHAT IS DONE WITH SEVERAL NOTES (ADR 0262 point 6): merged into a new one in the order they were chosen,
 * or moved to the Trash. Moving them to a project is `moveNote.ts`, for one and for several.
 *
 * MERGE makes a note with every word, mark, comment and picture, and the ones it was made from go to the
 * Trash, as in Evernote. Undo brings them back and takes the new one away.
 */
import { NOTE_FORMAT_ID, type StudioDocument } from '@katib/core'
import { mergePages } from '@katib/core/mergePages'
import { fetchTypeData, findFormat } from '@katib/packs'
import { errorNotice, partNotLoaded } from '@/features/session/notice'
import { homeOf } from '@/features/session/notes'
import type { useStudio } from '@/features/session/StudioProvider'
import { stampFor } from './stamp'

type Studio = ReturnType<typeof useStudio>

/** Those that are kept: one nothing was typed in is in no store. */
const keptOf = ({ documents }: Studio, ids: readonly string[]) => ids.filter((id) => documents.some((one) => one.id === id))

/** The notes as they read now, in the order asked for. */
export async function pagesOf(studio: () => Studio, ids: readonly string[]): Promise<StudioDocument[]> {
  if (studio().dirty) await studio().save()
  const { activeDocument } = studio()
  return (await Promise.all(ids.map(async (id) => (activeDocument?.id === id ? activeDocument : studio().readDocument(id))))).filter((doc) => doc !== undefined)
}

export async function trashNotes(studio: () => Studio, ids: readonly string[]): Promise<void> {
  const { deleteDocument } = studio()
  const kept = keptOf(studio(), ids)
  if (kept.length < 2) return deleteDocument(kept[0] ?? ids[0]!)
  await deleteDocument(kept, (undo) => ({ kind: 'info', text: `Moved ${kept.length} notes to Trash`, action: { label: 'Undo', run: () => void undo() } }))
}

export async function mergeNotes(studio: () => Studio, ids: readonly string[]): Promise<void> {
  const pages = await pagesOf(studio, keptOf(studio(), ids))
  if (pages.length < 2) return
  try {
    await fetchTypeData([NOTE_FORMAT_ID, ...pages.map(({ formatId }) => formatId)])
  } catch {
    return studio().showNotice(partNotLoaded())
  }
  const { activeDocument, projects, createDocument, deleteDocument, openDocument } = studio()
  const home = homeOf(projects)
  if (!home) return
  let merged: StudioDocument | null = null
  await createDocument(NOTE_FORMAT_ID, home.id, undefined, (made) => {
    const all = mergePages({ ...made, title: pages.find(({ title }) => title)?.title ?? made.title }, pages, findFormat(NOTE_FORMAT_ID)!, { ...stampFor(pages[0]!), formatOf: (id) => findFormat(id)! })
    return (merged = all)
  })
  const id = (merged as StudioDocument | null)?.id
  // It says so itself where it could not be made, and the notes are as they were.
  if (id === undefined || !(await studio().readDocument(id))) return id === undefined ? undefined : studio().showNotice(errorNotice('Sorry, the notes could not be merged.'))
  const was = activeDocument && pages.some((page) => page.id === activeDocument.id) ? activeDocument.id : null
  await deleteDocument(
    pages.map((page) => page.id),
    (undo) => ({
      kind: 'info',
      text: `Merged ${pages.length} notes`,
      action: {
        label: 'Undo',
        run: () =>
          void undo()
            .then(() => (was === null ? undefined : openDocument(was)))
            .then(() => deleteDocument(id, () => null)),
      },
    }),
  )
}
