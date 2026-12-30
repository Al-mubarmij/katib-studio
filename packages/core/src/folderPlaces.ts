/**
 * Katib core: where each file of a hand-off goes and what it is called there (ADR 0086, ADR 0243 §5). One
 * answer, read by the folder when it is written and by Hand off's list before it is: what the list says is
 * what is in the folder.
 *
 * Pure, and fetched with Hand off (ADR 0129).
 */
import { cutName, NAME_BYTES, nameFits } from './fileNames'
import { handedNames, isJobScoped, localizedFolderSegment, localizedLeaf, publishDocumentFolderNames, publishEntryFilename, type PublishFile, type PublishItem, type PublishRecipe } from './publish'

/** One file of the recipe, with the item it is part of. */
export interface FileToPlace {
  item: PublishItem
  file: PublishFile
}

export interface FolderToName {
  recipe: PublishRecipe
  /** One per document that goes, each with every file it puts in the folder. */
  parts: readonly { documentTitle: string; files: readonly FileToPlace[] }[]
  projectTitle: string
  generatedAt: string
  again?: boolean
}

/** How long the names in a folder may be, tried in this order until every path in it fits: how much of a
 *  document's name its folder has, whether its files lead with the project's too, and the outer folder's own. */
const ROOMS = [
  { page: 60, project: true, root: 60 },
  { page: 60, project: false, root: 60 },
  { page: 44, project: false, root: 60 },
  { page: 28, project: false, root: 60 },
  { page: 14, project: false, root: 60 },
  { page: 14, project: false, root: 40 },
]

/**
 * TWO NAMES (ADR 0086). `slug` is the project's own words alone: it leads every leaf name, so a file
 * forwarded on its own still says which project it came from (ADR 0030). `root` is the outer folder, and it
 * alone carries the day, so two hand-offs of one project are told apart by name. Both keep an Arabic title
 * in an Arabic delivery (ADR 0107). A long name is whole on the outer folder only (ADR 0243 §5): the files
 * lead with its first words, and where several documents have names too long to stand beside it, with the
 * document's alone.
 *
 * WITH SEVERAL DOCUMENTS each takes a folder of its own and its own slug joins the leaf name after the
 * project's, because a file that gets forwarded has to say which of them it is (ADR 0037).
 *
 * The leaf is decorated BEFORE a slug is joined on (ADR 0107), and a subfolder is DATA the recipe declared
 * for the file, one level inside its item's own folder (ADR 0086). In one folder a file has a plain name:
 * what stands at its root is read by name, by a person or a program, and a page's own file is called what
 * the page is.
 */
export function placesOf({ recipe, parts, projectTitle, generatedAt, again }: FolderToName, rtl: boolean) {
  const arabicNameOf = new Map(recipe.folders.map((folder) => [folder.name, folder.arabicName]))
  const inRoom = (room: (typeof ROOMS)[number]) => {
    const { slug, root } = handedNames(recipe, projectTitle, generatedAt, rtl, again, room.root)
    const names = publishDocumentFolderNames(parts.map(({ documentTitle }) => documentTitle), room.page)
    const alone = cutName(slug, NAME_BYTES, room.page)
    const folderOf = (index: number) => (parts.length > 1 ? names[index]! : '')
    const at = (index: number, { item, file }: FileToPlace) => {
      const job = isJobScoped(item)
      const flat = recipe.oneFolder === true || item.folder === ''
      const lead = job || !folderOf(index) ? alone : room.project ? `${alone}-${names[index]}` : names[index]!
      const entryName = !flat ? publishEntryFilename(lead, localizedLeaf(file.filename, file.arabicName, rtl)) : job || item.folder === '' ? file.filename : `${names[index]}${/\.[^.]+$/.exec(file.filename)?.[0] ?? ''}`
      const path = [
        root,
        !job && !flat && folderOf(index),
        item.folder && localizedFolderSegment(item.folder, arabicNameOf.get(item.folder), rtl),
        file.subfolder && localizedFolderSegment(file.subfolder, file.subfolderArabicName, rtl),
        entryName,
      ].filter(Boolean).join('/')
      return { path, entryName }
    }
    return { root, folderOf, at }
  }
  const all = ROOMS.map(inRoom)
  return all.find(({ at }) => parts.every(({ files }, index) => files.every((one) => nameFits(at(index, one).path, at(index, one).entryName)))) ?? all.at(-1)!
}
