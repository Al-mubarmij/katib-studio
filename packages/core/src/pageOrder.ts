/**
 * Katib core: HOW A PROJECT'S PAGES STAND (ADR 0259 point 12): the folders the writer made, the page each
 * holds, and the two pages that are one in two languages.
 *
 * ON THE PROJECT AND NOT ON THE PAGES, where their order and the one in the hand-off already are. A page's
 * version put back would else take it out of its folder, and forty pages put in a folder would be forty pages
 * read and saved. It lives in the project's `metadata`, so an older studio keeps it and shows one list.
 *
 * EACH LINE IS A PROPERTY OF ITS OWN in a shared project (`collections.ts`): a folder's name, its place, the
 * folder a page is in, and what a page is tied to. Two people who each change one keep both, and of two who
 * change the same one the last to reach the server stands.
 *
 * NOTHING IS LOST BY A LINE THAT NAMES WHAT IS NOT HERE. A page whose folder is gone stands with the pages
 * that are in none, and is back in it when the folder is. A tie is one when both pages say so and both are
 * here, so with one of them in the Trash the other stands alone, and they are two again when it is back.
 *
 * What a writer does to them is `pageFolders.ts`, fetched when she does. Pure.
 */
import type { ProjectMetadata } from './project'
export interface PageOrderCarrier {
  documentIds: readonly string[]
  metadata?: ProjectMetadata
}

export interface PageFolder {
  id: string
  name: string
}

/** What the project holds of them, by the name of the map. */
export interface PageMaps {
  folders: Readonly<Record<string, string>>
  folderOrder: Readonly<Record<string, string>>
  inFolder: Readonly<Record<string, string>>
  otherLanguage: Readonly<Record<string, PageTie>>
}
/** The page it is tied to, and the language this one is in. */
export interface PageTie {
  page: string
  in: 'ar' | 'en'
}

export const mapOf = <Key extends keyof PageMaps>(project: Pick<PageOrderCarrier, 'metadata'> | null | undefined, key: Key): PageMaps[Key] => {
  const held = project?.metadata?.[key]
  return (typeof held === 'object' && held !== null ? held : {}) as PageMaps[Key]
}

/** The folders, in the writer's order. */
export function foldersOf(project: Pick<PageOrderCarrier, 'metadata'> | null | undefined): PageFolder[] {
  const places = mapOf(project, 'folderOrder')
  const at = (id: string) => `${places[id] ?? '~'} ${id}`
  return Object.entries(mapOf(project, 'folders'))
    .filter(([, name]) => typeof name === 'string')
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => (at(a.id) < at(b.id) ? -1 : 1))
}

/** The page that is this one in the other language, with the language of each, or null. */
export function otherLanguageOf(project: PageOrderCarrier | null | undefined, id: string): { id: string; in: 'ar' | 'en'; its: 'ar' | 'en' } | null {
  const ties = mapOf(project, 'otherLanguage')
  const tie = ties[id]
  const back = tie && ties[tie.page]
  return back?.page === id && tie!.page !== id && project!.documentIds.includes(tie!.page) ? { id: tie!.page, in: tie!.in, its: back.in } : null
}

/** The language a page names its parts in: its own where it has another beside it, or else the project's. */
export const languageOfPage = <Otherwise>(project: PageOrderCarrier | null | undefined, id: string | undefined, projects: Otherwise): 'ar' | 'en' | Otherwise =>
  otherLanguageOf(project, id ?? '')?.in ?? projects

/** The folder a page stands in, or null. The two of a pair stand where the first of them does. */
export function folderOf(project: PageOrderCarrier | null | undefined, id: string): string | null {
  if (!project) return null
  const other = otherLanguageOf(project, id)
  const first = other && project.documentIds.indexOf(other.id) < project.documentIds.indexOf(id) ? other.id : id
  const folder = mapOf(project, 'inFolder')[first]
  return folder !== undefined && typeof mapOf(project, 'folders')[folder] === 'string' ? folder : null
}

/** A page just made, in the folder it was made in. */
export function withPageIn<T extends PageOrderCarrier>(project: T, id: string, folder: string | null): T {
  return folder === null ? project : { ...project, metadata: { ...project.metadata, inFolder: { ...mapOf(project, 'inFolder'), [id]: folder } } }
}

/**
 * The project's pages as every list has them: each folder's, then those in none, each in the
 * project's order, and the two of a pair one after the other. A project with neither has the order it always had.
 */
export function pageOrder(project: PageOrderCarrier | null | undefined): readonly string[] {
  const ids = project?.documentIds ?? []
  if (!project?.metadata?.folders && !project?.metadata?.otherLanguage) return ids
  const folders = foldersOf(project).map(({ id }) => id)
  const groups: string[][] = [...folders, ''].map(() => [])
  const placed = new Set<string>()
  for (const id of ids) {
    if (placed.has(id)) continue
    const other = otherLanguageOf(project, id)
    const pages = other ? [id, other.id] : [id]
    pages.forEach((page) => placed.add(page))
    const folder = folderOf(project, id)
    groups[folder === null ? folders.length : folders.indexOf(folder)]!.push(...pages)
  }
  return groups.flat()
}
