/**
 * Katib core: WHAT A WRITER DOES WITH THE PLACE OF A PAGE (ADR 0259 point 12): makes a folder, names it, moves
 * it, takes it away, puts a page in it and beside another, and ties the two that are one in two languages.
 * What is held, and how two people's changes of it meet, is `pageOrder.ts`.
 *
 * Each gives back the SAME project where nothing changes, and stamps no `updatedAt`: where a page stands is not
 * writing. Fetched with the first of them (ADR 0129). Pure: ids are the caller's.
 */
import { folderOf, foldersOf, mapOf, otherLanguageOf, type PageMaps, type PageOrderCarrier } from './pageOrder'
import { PROJECT_LIVE_DOCUMENT_KEY, type ProjectFact, type ProjectMetadata } from './project'
import { orderKeyBetween } from './sharedProject/orderKey'

type Changes = { readonly [Key in keyof PageMaps]?: Readonly<Record<string, PageMaps[Key][string] | undefined>> }

/** The maps with these lines written, or taken away; one with none left goes. */
function written<T extends PageOrderCarrier>(project: T, changes: Changes): T {
  const metadata: ProjectMetadata = { ...project.metadata }
  let changed = false
  for (const [key, lines] of Object.entries(changes) as [keyof PageMaps, Record<string, unknown>][]) {
    const now: Record<string, unknown> = { ...mapOf(project, key) }
    for (const [line, value] of Object.entries(lines)) {
      if (JSON.stringify(now[line]) === JSON.stringify(value)) continue
      changed = true
      if (value === undefined) delete now[line]
      else now[line] = value
    }
    if (Object.keys(now).length > 0) metadata[key] = now
    else delete metadata[key]
  }
  return changed ? { ...project, metadata } : project
}

/** A folder after the others, or a new name for one that is there. A name with nothing in it names nothing. */
export function withFolder<T extends PageOrderCarrier>(project: T, id: string, name: string): T {
  const said = name.trim()
  if (!said) return project
  // One that is there takes the name, and one that was taken away comes back where it was.
  if (mapOf(project, 'folderOrder')[id] !== undefined) return written(project, { folders: { [id]: said } })
  const last = foldersOf(project).at(-1)
  return written(project, { folders: { [id]: said }, folderOrder: { [id]: orderKeyBetween((last && mapOf(project, 'folderOrder')[last.id]) ?? null, null) } })
}

/** A folder to the place of another. */
export function withFolderAt<T extends PageOrderCarrier>(project: T, id: string, toId: string): T {
  const folders = foldersOf(project).map((folder) => folder.id)
  const [from, to] = [folders.indexOf(id), folders.indexOf(toId)]
  if (from < 0 || to < 0 || from === to) return project
  const rest = folders.filter((one) => one !== id)
  rest.splice(to, 0, id)
  const places: Record<string, string> = { ...mapOf(project, 'folderOrder') }
  const [before, after] = [rest[to - 1], rest[to + 1]]
  const [low, high] = [before === undefined ? null : places[before], after === undefined ? null : places[after]]
  // Two that were given the same place by two people, or one that has none: all of them are placed again.
  if (low === undefined || high === undefined || (low !== null && high !== null && low >= high)) {
    let last: string | null = null
    return written(project, { folderOrder: Object.fromEntries(rest.map((one) => [one, (last = orderKeyBetween(last, null))])) })
  }
  return written(project, { folderOrder: { [id]: orderKeyBetween(low, high) } })
}

/** A folder taken away: its pages stand where the pages in none do, and are in it again if it is back. */
export const withoutFolder = <T extends PageOrderCarrier>(project: T, id: string): T => written(project, { folders: { [id]: undefined } })

/** Pages into a folder, or out of all of them. The two of a pair go together. */
export function withPagesIn<T extends PageOrderCarrier>(project: T, ids: readonly string[], folder: string | null): T {
  const both = ids.flatMap((id) => [id, otherLanguageOf(project, id)?.id]).filter((id) => id !== undefined)
  return written(project, { inFolder: Object.fromEntries(both.map((id) => [id, folder ?? undefined])) })
}

/** A page to the place of another, in the folder that one is in. */
export function withPageAt<T extends PageOrderCarrier>(project: T, id: string, toId: string): T {
  const other = otherLanguageOf(project, id)?.id
  if (id === toId || other === toId) return project
  const moved = withPagesIn(project, [id], folderOf(project, toId))
  const ids = project.documentIds
  const pages = ids.filter((one) => one === id || one === other)
  // The first of two that are one is where they stand.
  const target = ids.find((one) => one === toId || one === otherLanguageOf(project, toId)?.id) ?? toId
  const [from, at] = [ids.indexOf(pages[0]!), ids.indexOf(target)]
  if (from < 0 || at < 0) return moved
  const sameFolder = folderOf(project, id) === folderOf(project, toId)
  const rest = ids.filter((one) => !pages.includes(one))
  // Down a list it lands after the one it is dropped on and up a list before it, as the parts of a page do.
  rest.splice(rest.indexOf(target) + (sameFolder && from < at ? 1 : 0), 0, ...pages)
  return rest.every((one, index) => one === ids[index]) ? moved : { ...moved, documentIds: rest }
}

/** Two pages become one in two languages, `id` where it stands and the other beside it. What either was tied
 *  to before stands alone. */
export function withOtherLanguage<T extends PageOrderCarrier>(project: T, id: string, other: string, languages: { its: 'ar' | 'en'; others: 'ar' | 'en' }): T {
  if (id === other) return project
  const ties = mapOf(project, 'otherLanguage')
  const loose = Object.fromEntries([ties[id]?.page, ties[other]?.page].filter((one) => one !== undefined).map((one) => [one, undefined]))
  return written(project, {
    otherLanguage: { ...loose, [id]: { page: other, in: languages.its }, [other]: { page: id, in: languages.others } },
    inFolder: { [other]: folderOf(project, id) ?? undefined },
  })
}

/** The two stand apart, both in the folder they were in. */
export function withoutOtherLanguage<T extends PageOrderCarrier>(project: T, id: string): T {
  const tie = mapOf(project, 'otherLanguage')[id]
  if (!tie) return project
  const folder = folderOf(project, id) ?? undefined
  return written(project, { otherLanguage: { [id]: undefined, [tie.page]: undefined }, inFolder: { [id]: folder, [tie.page]: folder } })
}

/** The project's facts of its pages under the pages' new ids, in a copy or an opened file. What names a page
 *  that did not come is left out: the folders all come. */
export function withPageIds<T extends PageOrderCarrier>(project: T, idOf: (id: string) => string | undefined): T {
  if (!project.metadata) return project
  const again = <Value>(map: Readonly<Record<string, Value>>, value: (was: Value) => Value | undefined): Record<string, Value> =>
    Object.fromEntries(Object.entries(map).flatMap(([id, was]) => {
      const now = idOf(id)
      const said = value(was)
      return now === undefined || said === undefined ? [] : [[now, said]]
    }))
  const metadata: ProjectMetadata = { ...project.metadata }
  const put = (key: ProjectFact, map: Record<string, unknown>) => {
    if (Object.keys(map).length > 0) metadata[key] = map
    else delete metadata[key]
  }
  put('inFolder', again(mapOf(project, 'inFolder'), (folder) => folder))
  put('otherLanguage', again(mapOf(project, 'otherLanguage'), (tie) => {
    const page = idOf(tie.page)
    return page === undefined ? undefined : { ...tie, page }
  }))
  // Which of them goes in the hand-off, which are set aside, and why each is there (`project.ts`).
  const live = metadata[PROJECT_LIVE_DOCUMENT_KEY] as { liveId?: string; setAsideIds?: readonly string[]; reasons?: Record<string, string> } | undefined
  if (live) {
    const liveId = live.liveId && idOf(live.liveId)
    put(PROJECT_LIVE_DOCUMENT_KEY, {
      ...(liveId && { liveId }),
      ...(live.setAsideIds && { setAsideIds: live.setAsideIds.map(idOf).filter((id) => id !== undefined) }),
      ...(live.reasons && { reasons: again(live.reasons, (why) => why) }),
    })
  }
  // The pages of the project this one was copied from (`cameFrom.ts`).
  const from = metadata.cameFrom as { pages?: Record<string, string> } | undefined
  if (from) metadata.cameFrom = { ...from, pages: again(from.pages ?? {}, (was) => was) }
  return { ...project, metadata }
}
