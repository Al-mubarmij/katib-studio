/**
 * THE MATERIALS THAT GO WITH NOTES TO A PROJECT (ADR 0259 point 4): what each names, and where the page
 * itself goes, with its Cuts and its versions, what those name and what was stored on it. A file the account
 * keeps with one project is had here first and sent with the other: each project has its own.
 */
import { projectIdOf, type MaterialItem, type Project, type StudioDocument } from '@katib/core'
import { materialsNamed, materialsOfProject } from '@katib/core/projectMaterials'
import { errorNotice } from '@/features/session/notice'
import type { useStudio } from '@/features/session/StudioProvider'

type Studio = ReturnType<typeof useStudio>

async function namedBy(studio: Studio, pages: readonly StudioDocument[], home: Project | undefined, whole: (doc: StudioDocument) => boolean): Promise<MaterialItem[]> {
  const ids = new Set(
    pages.flatMap((doc) => [
      ...materialsNamed(doc),
      ...(whole(doc)
        ? [
            ...(doc.materials ?? []).map(({ id }) => id),
            ...studio.versions(doc.id).flatMap(({ snapshot }) => [...materialsNamed(snapshot)]),
            ...studio.cuts(doc.id).flatMap(({ section, links, passageLinks }) => [...materialsNamed({ sections: [section], links, passageLinks } as unknown as StudioDocument)]),
          ]
        : []),
    ]),
  )
  if (ids.size === 0 || !home) return []
  // On a phone they are moved from the list, with no page open to read the Notebook's materials for.
  const open = studio.activeDocument && projectIdOf(studio.activeDocument) === home.id
  const holding = open ? [] : await Promise.all(studio.documents.filter((one) => one.keepsMaterials && projectIdOf(one) === home.id).map(({ id }) => studio.readDocument(id)))
  const all = open ? studio.projectMaterials : materialsOfProject(holding.filter((page) => page !== undefined), home.sharedMaterials)
  return all.filter(({ id }) => ids.has(id))
}

/** `target` is the project they go to, where there is one already; `whole` says which pages go themselves.
 *  `sent` is called once the pages are in it, and says what could not come. */
export async function broughtMaterials(studio: Studio, pages: readonly StudioDocument[], home: Project | undefined, target: Project | undefined, whole: (doc: StudioDocument) => boolean): Promise<{ materials: MaterialItem[]; sent: () => Promise<void> }> {
  const materials = await namedBy(studio, pages, home, whole)
  const keys = materials.flatMap(({ file }) => file?.key ?? [])
  const files = keys.length > 0 && (home?.sharedId ?? target?.sharedId) !== undefined ? await import('@/features/sharing/projectFiles') : null
  const { store } = studio.materialSeam
  const from = files && home?.sharedId !== undefined ? files.filesFromServer(store, home.sharedId) : store
  const came = files ? await Promise.all(keys.map((key) => from.get(key))) : []
  return {
    materials,
    sent: async () => {
      // A new project's files go with it to the account; one that is there already is sent these.
      const sent = files && target?.sharedId !== undefined ? await files.sendFilesToServer(target.sharedId, keys, store) : null
      if (came.includes(null) || sent?.ok === false) studio.showNotice(errorNotice('A file did not come with it. It is still in the Notebook.'))
      else if (sent?.ok && sent.withheld) studio.showNotice(errorNotice(sent.withheld))
    },
  }
}
