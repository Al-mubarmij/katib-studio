/**
 * THE FILES OF THE ONE FOLDER (ADR 0259 point 9), made from the pages that are chosen: the pages as one page to
 * read, the strings, the emails, the phone messages, the ads and the pictures, and one file of what each page
 * has of its own. Which of them a type has, and which pages go in each, is its recipe's (`PublishRecipe.sheets`).
 * And what is compared with the last one, and kept once the folder is made.
 *
 * Fetched with Hand off (ADR 0129).
 */
import {
  DEFAULT_PUBLISH_CHROME,
  DEFAULT_PUBLISH_LANGUAGE,
  deliverySectionTitle,
  folderOf,
  foldersOf,
  cutName,
  publishDocumentFolderNames,
  publishFileContent,
  type MaterialFile,
  type Project,
  type PublishContext,
  type PublishFile,
  type PublishMade,
  type PublishRecipe,
  type Section,
  type StudioDocument,
} from '@katib/core'
import { adNamesOf, adsCsv, adsOf } from '@katib/core/adSheet'
import { csvRows } from '@katib/core/csvRead'
import { AD_NAMES, handedTo, handOversFor, heldBy, KEYS, withHandOver, withNamesOut, withoutHandOver, type HandOver, type OutPage } from '@katib/core/handOver'
import { changesSince, type PageChange } from '@katib/core/outChanges'
import { approvalOf, joinedCsv, joinedText, pagesHtml, pagesIn, sentCsv, stringsCsv, stringsJson, versionWords } from '@katib/core/outFiles'
import { keysOf, languageOfSource, outGroups, stateOf, type OutGroup, type OutSource } from '@katib/core/outPages'
import { languageNameIn, momentIn, outWordsFor } from '@katib/core/folderWords'
import { pictureIn } from '@katib/core/pictures'
import type { PublishHanding, PublishVersionPanel } from '@katib/core/publishArchive'
import { PAGES_FILE, withPages } from '@katib/packs/folderItems'

export { handedTo, handOversFor, withoutHandOver, withPages }

/** A picture of a page, and the page whose file it is. */
export interface FolderPicture {
  file: PublishFile
  of: StudioDocument
  kept: MaterialFile
}
export interface JobRead {
  project: Pick<Project, 'id' | 'title' | 'metadata' | 'documentIds' | 'handOvers' | 'wentOut'> | null
  /** The name of the folder's first page, as it is shown. */
  title: string
  who: string
  at: string
  recipe: PublishRecipe
  /** Each page that goes, in the project's order, as the folder has it. */
  contexts: readonly PublishContext[]
  /** The same pages as they were typed, and those that went to their readers with other words. */
  typed: readonly StudioDocument[]
  changedSince: ReadonlySet<string>
  made: PublishMade | undefined
  /** The language of the project's pages that say none. */
  projects: 'ar' | 'en'
  selection: ReadonlySet<string>
  versionOf: (doc: StudioDocument) => PublishVersionPanel | undefined
}
export interface Job {
  made: PublishMade
  pictures: readonly FolderPicture[]
  /** Its pages as they go, of those an item is made of; null for an item that is each page's own. */
  pagesOf: (item: string) => readonly OutSource[] | null
  sources: readonly OutSource[]
  /** One page as it would be kept. */
  state: (source: OutSource) => OutPage
  /** The names that go out in these files. */
  names: Readonly<Record<typeof KEYS | typeof AD_NAMES, Readonly<Record<string, string>>>>
}

const PICTURES_FILE = 'publish.pictures'
const NONE: Readonly<Record<string, string>> = {
  'publish.strings-csv': 'No pages with strings yet.',
  'publish.emails': 'No emails yet.',
  'publish.messages': 'No phone messages yet.',
  'publish.ads': 'No ads yet.',
  [PICTURES_FILE]: 'No pictures yet.',
}
const ENDINGS: Readonly<Record<string, string>> = { 'image/jpeg': 'jpg', 'image/svg+xml': 'svg' }
const endingOf = ({ name, type }: MaterialFile) => ENDINGS[type] ?? (/^image\/([a-z]+)$/.exec(type)?.[1] || /\.([a-z0-9]{2,5})$/i.exec(name)?.[1]?.toLowerCase() || 'jpg')

/** A note is for whoever is sent the folder only where the type says that it goes. */
const withoutNotes = (doc: StudioDocument): StudioDocument => ({ ...doc, sections: doc.sections.map(({ handoffNote: _note, ...section }): Section => section) })

export function jobFiles({ project, title, who, at, recipe, contexts, typed, changedSince, made, projects, selection, versionOf }: JobRead): Job {
  const language = contexts[0]?.language ?? DEFAULT_PUBLISH_LANGUAGE
  const chrome = contexts[0]?.chrome ?? DEFAULT_PUBLISH_CHROME
  // In a page with no such note, what is there is the words with a last day (`untilNotes.ts`).
  const sources = contexts.map(({ document, format, sectionNote }, at): OutSource => ({
    typed: recipe.sectionNote ? typed[at]! : withoutNotes(typed[at]!),
    shown: (recipe.sectionNote ?? sectionNote) ? document : withoutNotes(document),
    format: format ?? null,
    ...(changedSince.has(document.id) && { changedSince: true }),
  }))
  const has = new Set(recipe.items.flatMap(({ files }) => files.map(({ artifactId }) => artifactId)))
  const groups = outGroups(project, sources, projects)
  const pagesOf = (item: string) => pagesIn(recipe, item, sources)
  const groupsOf = (item: string): OutGroup[] => {
    const pages = pagesOf(item)
    return pages ? groups.filter((group) => group.pages.some(({ source }) => pages.includes(source))) : groups
  }
  const strings = has.has('publish.strings-json') ? groupsOf('strings') : []
  const stringPages = new Set(strings.flatMap(({ pages }) => pages.map(({ source }) => source.typed.id)))
  const keys = keysOf(groups)

  // Named as the part is, so whoever builds the page finds the picture by the words' own name.
  const pictures: FolderPicture[] = []
  const placed = new Map<string, string>()
  const pictured: Record<string, string> = {}
  if (has.has(PICTURES_FILE)) {
    const pageNames = publishDocumentFolderNames(sources.map(({ typed }) => typed.title))
    const byFile = new Map<string, string>()
    const taken = new Set<string>()
    for (const [index, { typed }] of sources.entries())
      for (const on of ['', ...typed.sections.map(({ id }) => id)]) {
        const kept = pictureIn(typed, on)?.file
        if (!kept) continue
        let path = byFile.get(kept.key)
        if (!path) {
          const stem = cutName(keys[on] ?? pageNames[index]!, 96, 72)
          let name = stem
          for (let more = 2; taken.has(name.toLowerCase()); more += 1) name = `${stem}-${more}`
          taken.add(name.toLowerCase())
          if (keys[on]) pictured[on] = keys[on]
          const filename = `${name}.${endingOf(kept)}`
          path = `pictures/${filename}`
          byFile.set(kept.key, path)
          pictures.push({ file: { artifactId: `${PICTURES_FILE}#${kept.key}`, filename, made: true, note: [typed.title.trim(), typed.sections.find(({ id }) => id === on)?.title.trim()].filter(Boolean).join(' · ') }, of: typed, kept })
        }
        placed.set(`${typed.id} ${on}`, path)
      }
  }

  const ads = has.has('publish.ads') ? adsOf(project, groupsOf('ads'), made?.ideas ?? []) : []
  const adFormats = groupsOf('ads').flatMap(({ pages }) => pages.map(({ source }) => source.format))
  const adLabel = (label: string) => {
    const format = adFormats.find((one) => one?.structureTemplate.some((slot) => slot.label === label))
    const role = format?.structureTemplate.find((slot) => slot.label === label)?.role
    return format && role ? deliverySectionTitle({ id: '', role, title: label, body: '' }, format, language) : label
  }

  const files: Record<string, string | Uint8Array> = {}
  const put = (id: string, make: () => string) => {
    if (has.has(id)) files[id] = make()
  }
  const folderNames = new Map(foldersOf(project).map(({ id, name }) => [id, name]))
  put(PAGES_FILE, () =>
    groups.some(({ rows }) => rows.length > 0)
      ? pagesHtml(groups, {
          title,
          who,
          generatedAt: at,
          language,
          folderOf: (page) => folderNames.get(folderOf(project, page) ?? '') ?? null,
          keys: (page) => selection.has('strings') && stringPages.has(page),
          versionOf: (doc) => versionWords(versionOf(doc), chrome, language),
          pictureOf: selection.has('pictures') ? (doc, on) => placed.get(`${doc.id} ${on}`) ?? null : undefined,
        })
      : '',
  )
  put('publish.strings-csv', () => stringsCsv(strings, language))
  put('publish.strings-json', () => stringsJson(strings))
  const inbox = recipe.inbox ?? { subject: '', second: '' }
  put('publish.emails', () => sentCsv(project, groupsOf('emails'), 'email', inbox, language))
  put('publish.messages', () => sentCsv(project, groupsOf('messages'), 'sms', inbox, language))
  put('publish.ads', () => adsCsv(project, ads, language.code.startsWith('ar'), adLabel, (code) => languageNameIn(code, language.code)))
  for (const { artifactId, joined } of recipe.items.flatMap((item) => item.files)) {
    if (!joined) continue
    const each = contexts.map((context) => ({ title: context.document.title.trim(), text: publishFileContent(artifactId, context) }))
    files[artifactId] = joined === 'text' ? joinedText(each) : joinedCsv(each.map((one) => ({ title: one.title, rows: csvRows(one.text) })), language)
  }
  // Their bytes are read when the folder is made; until then each only says that it is there.
  for (const { file } of pictures) files[file.artifactId] = new Uint8Array(1)
  const why = Object.fromEntries(Object.entries(NONE).filter(([id]) => has.has(id) && (id === PICTURES_FILE ? pictures.length === 0 : !files[id])))
  const outNow = selection.has('strings') ? Object.fromEntries(Object.entries(keys).filter(([id]) => strings.some(({ rows }) => rows.some(({ parts }) => parts.some((part) => part.id === id))))) : {}
  return {
    made: { ...made, files: { ...made?.files, ...files }, why: { ...made?.why, ...why } },
    pictures,
    pagesOf,
    sources,
    state: (source) => stateOf(source, languageOfSource(project, source, projects), outNow),
    names: { [KEYS]: { ...(selection.has('pictures') && pictured), ...outNow }, [AD_NAMES]: selection.has('ads') ? adNamesOf(ads) : {} },
  }
}

/** The recipe with each picture of the pages among its files. */
export const withPictures = (recipe: PublishRecipe, pictures: readonly FolderPicture[]): PublishRecipe =>
  pictures.length === 0 ? recipe : { ...recipe, items: recipe.items.map((item) => (item.files.some(({ artifactId }) => artifactId === PICTURES_FILE) ? { ...item, files: pictures.map(({ file }) => file) } : item)) }

export interface Changes {
  /** The day of the one it is compared with. */
  since: string
  pages: readonly PageChange[]
}
/** What changed since a person was last given anything, or since one of the times before it; null where they
 *  never were. */
export function changesFor(project: JobRead['project'], who: string, since: string | undefined, states: readonly OutPage[]): Changes | null {
  const theirs = handOversFor(project, who)
  const from = (since === undefined ? undefined : theirs.find(({ id }) => id === since)) ?? theirs[0]
  const pages = from && changesSince(heldBy(project, who, from.id), states, (page) => project!.documentIds.includes(page))
  return pages ? { since: from.at, pages } : null
}

/** What the start page is told of them. */
export function handingOf({ sources }: Job, who: string, changes: Changes | null, { language = DEFAULT_PUBLISH_LANGUAGE }: Pick<PublishContext, 'language'>, sayUntil: PublishHanding['untilIn']): PublishHanding {
  const by = new Map(sources.map((source) => [source.typed.id, source]))
  return {
    who,
    changes,
    untilIn: sayUntil,
    approvedOf: (page) => {
      const source = by.get(page)
      const yes = source && approvalOf(source.typed, source.format)
      return yes ? outWordsFor(language).approved(yes.who, momentIn(yes.at, language)) : null
    },
    titleOf: (page, typed) => by.get(page)?.shown.title.trim() || typed,
    labelIn: (page, label) => {
      const source = by.get(page)
      const part = source?.typed.sections.find(({ title }) => title.trim() === label)
      return part ? deliverySectionTitle(part, source!.format, language) : label
    },
  }
}

/** The project with this hand-over kept: the words that went, and the names they went out by. */
export function keptHandOver<T extends NonNullable<JobRead['project']>>(project: T, over: Omit<HandOver, 'pages'>, states: readonly OutPage[], names: Job['names']): T {
  return withNamesOut(withNamesOut(withHandOver(project, over, states), KEYS, names[KEYS]), AD_NAMES, names[AD_NAMES])
}
