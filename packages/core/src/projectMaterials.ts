/**
 * MATERIALS ARE THE PROJECT'S (ADR 0259 point 2; ADR 0037's read-time rule, without its lift).
 *
 * A material that comes in is kept in the project's own list (`Project.sharedMaterials`). One from before
 * stays on the page that stored it, and is read as the project's: one list, the pages' own in the project's
 * order and then the project's, each id once. Nothing is moved and no link is rewritten.
 *
 * A PAGE IS READ AGAINST THE LIST, AND WRITTEN WITHOUT IT. `wholeOf` is the page with every material there
 * is, for an act on it; `restingOf` is the page with its own and those it names, for whoever reads it or is
 * sent it. Both are made when they are read. `home` takes what an act made of the whole page and says what
 * goes where: the page's own words and links to the page, a new material to the project, and a change to an
 * older one to each page that stores it. What was only read is never written.
 *
 * A LINK'S SOURCE END is the material's words as they were when it was made. Where they have changed since,
 * from whichever page, the end is found again in them as it is read, and stands detached where it is not
 * there, or where the material is gone. A link of a whole section to a material that is gone is not shown. The page keeps the link as it was, so words or a material that come
 * back have their links back.
 *
 * Fetched when a project is opened (ADR 0129), and never through the package's index. Pure.
 */
import type { Lineage } from './lineage'
import type { MarkedPassage, MaterialItem, MaterialPassageLink, StudioDocument } from './document'
import type { Project } from './project'
import { reanchorDurableTextRange } from './textRange'

/** What a page of the project keeps that is about materials. One in Trash is read and not written. */
export type MaterialPage = Pick<StudioDocument, 'id' | 'materials'> & { readonly trashed?: true }

/** Every material of the project, each once: the project's own word for one is the last. */
export function materialsOfProject(pages: readonly MaterialPage[], shared: readonly MaterialItem[]): MaterialItem[] {
  const own = new Map(shared.map((one) => [one.id, one]))
  const list = new Map<string, MaterialItem>()
  for (const { materials } of pages) for (const one of materials ?? []) if (!list.has(one.id)) list.set(one.id, own.get(one.id) ?? one)
  for (const one of shared) if (!list.has(one.id)) list.set(one.id, one)
  return [...list.values()]
}

const NONE: readonly MaterialItem[] = []
const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b)
const sameList = (a: readonly unknown[], b: readonly unknown[]) => a === b || (a.length === b.length && a.every((one, at) => one === b[at]))

type Sourced = { readonly material: MaterialPassageLink['material'] }
/** The link or mark that one of these was read from. */
const storedAs = new WeakMap<object, object>()
const settled = new WeakMap<object, { body: string | undefined; shown: object }>()

/** A link or a mark with its source end where the words are now. */
function settle<T extends Sourced>(stored: T, body: string | undefined): T {
  const { material } = stored
  if (material.state === 'detached' || (body !== undefined && body.slice(material.start, material.end) === material.quote)) return stored
  const known = settled.get(stored)
  if (known && known.body === body) return known.shown as T
  const found = body === undefined ? { ...material, state: 'detached' as const } : { ...reanchorDurableTextRange(material, body), materialId: material.materialId }
  const shown = { ...stored, material: found }
  settled.set(stored, { body, shown })
  storedAs.set(shown, stored)
  return shown
}

/** These links and marks read against these materials. Until every page that stores one is read
 *  (`whole` false), a material that is not among them is not said to be gone. */
export function readAgainst<T extends Pick<StudioDocument, 'links' | 'passageLinks' | 'markedPassages'>>(held: T, byId: ReadonlyMap<string, MaterialItem>, whole = true): T {
  const there = ({ material }: Sourced) => byId.has(material.materialId)
  const read = <L extends Sourced>(one: L): L => (there(one) || whole ? settle(one, byId.get(one.material.materialId)?.body) : one)
  const links = held.passageLinks?.map(read)
  const marks = held.markedPassages?.filter((one) => !whole || there(one)).map(read)
  const changed = <L>(now: readonly L[] | undefined, was: readonly L[] | undefined) => now !== undefined && (now.length !== was!.length || now.some((one, at) => one !== was![at]))
  const sections = held.links?.filter(({ materialId }) => !whole || byId.has(materialId))
  if (!changed(sections, held.links) && !changed(links, held.passageLinks) && !changed(marks, held.markedPassages)) return held
  const next = { ...held }
  if (sections?.length) next.links = sections
  else delete next.links
  if (links) next.passageLinks = links
  if (marks?.length) next.markedPassages = marks
  else delete next.markedPassages
  return next
}

/** Every material a page names: by a link, a mark, a picture or an answer. */
export function materialsNamed(page: StudioDocument): Set<string> {
  return new Set([
    ...(page.links ?? []).map(({ materialId }) => materialId),
    ...[...(page.passageLinks ?? []), ...(page.markedPassages ?? [])].map(({ material }) => material.materialId),
    ...[page.picture, ...page.sections.map(({ picture }) => picture)].filter((id) => id !== undefined),
    ...(page.comments ?? []).flatMap(({ material }) => (material ? [material.materialId] : [])),
  ])
}

/** What an act on a page changes, and where. */
export interface Homed {
  /** The page as it was stored, and as it is to be. The same one, where the act changed only materials. */
  from: StudioDocument
  doc: StudioDocument
  /** The project's own list, where it changes. */
  shared: MaterialItem[] | null
  /** The older materials changed on other pages: as they were, where, and as they are now (null: taken out). */
  pages: MaterialMoved[]
}

export interface MaterialMoved {
  readonly id: string
  readonly at: number
  readonly was: MaterialItem
  readonly now: MaterialItem | null
  readonly trashed?: true
}

/** A page's materials with one of them changed, or taken out, or put back where it stood. */
export function withMoved<T extends Pick<StudioDocument, 'materials'>>(page: T, { was, now, at }: MaterialMoved, back = false): T {
  const to = back ? was : now
  const kept = page.materials ?? []
  const there = kept.findIndex(({ id }) => id === was.id)
  if (there < 0 && !to) return page
  const materials = there < 0 ? [...kept.slice(0, at), to!, ...kept.slice(at)] : kept.flatMap((one, index) => (index === there ? (to ? [to] : []) : [one]))
  return { ...page, materials }
}

const storedPages = new WeakMap<StudioDocument, StudioDocument>()
/** The page as it is stored, of one that `wholeOf` or `restingOf` read. */
export const pageStored = (page: StudioDocument): StudioDocument => storedPages.get(page) ?? page

export interface ProjectMaterials {
  /** Whether every page that stores a material has been read. */
  readonly whole: boolean
  /** Every material there is, seen from this page. */
  list: (page: StudioDocument) => readonly MaterialItem[]
  /** The page with every material, for an act on it. */
  wholeOf: (page: StudioDocument) => StudioDocument
  /** The page with its own materials and those it names: the page itself, where that is all it stores. */
  restingOf: (page: StudioDocument) => StudioDocument
  /** What an act made of `wholeOf(page)`, sent to where each part is kept. `gone` is a material taken out. */
  home: (page: StudioDocument, next: StudioDocument, gone?: string) => Homed
}

/** `onPage`: a new one is kept on the page it came in on, as before, where the project's list is not the
 *  person's to change (point 10). */
export function projectMaterials({ pages, shared, whole, onPage = () => false }: { pages: readonly MaterialPage[]; shared: readonly MaterialItem[]; whole: boolean; onPage?: () => boolean }): ProjectMaterials {
  const lists = new WeakMap<readonly MaterialItem[], Map<string, readonly MaterialItem[]>>()
  const list = (page: MaterialPage): readonly MaterialItem[] => {
    const own = page.materials ?? NONE
    const made = lists.get(own) ?? new Map<string, readonly MaterialItem[]>()
    lists.set(own, made)
    const known = made.get(page.id)
    if (known) return known
    const here = pages.some(({ id }) => id === page.id) ? pages.map((one) => (one.id === page.id ? page : one)) : [...pages, page]
    const all = materialsOfProject(here, shared)
    const now = sameList(all, own) ? own : all
    made.set(page.id, now)
    return now
  }
  const byIds = new WeakMap<readonly MaterialItem[], Map<string, MaterialItem>>()
  const byId = (page: StudioDocument) => {
    const all = list(page)
    const map = byIds.get(all) ?? new Map(all.map((one) => [one.id, one]))
    byIds.set(all, map)
    return map
  }

  const made = { whole: new WeakMap<StudioDocument, StudioDocument>(), resting: new WeakMap<StudioDocument, StudioDocument>() }
  const once = (cache: WeakMap<StudioDocument, StudioDocument>, make: (page: StudioDocument) => StudioDocument) => (page: StudioDocument) => {
    const known = cache.get(page)
    if (known) return known
    const now = make(page)
    cache.set(page, now)
    if (now !== page) storedPages.set(now, page)
    return now
  }
  const withMaterials = (page: StudioDocument, materials: readonly MaterialItem[]) => {
    const read = readAgainst(page, byId(page), whole)
    return materials === (page.materials ?? NONE) || (materials.length === 0 && !page.materials) ? read : { ...read, materials: materials as MaterialItem[] }
  }
  const wholeOf = once(made.whole, (page) => withMaterials(page, list(page)))
  const restingOf = once(made.resting, (page) => {
    const own = new Map((page.materials ?? NONE).map((one) => [one.id, one]))
    const named = materialsNamed(page)
    const all = list(page)
    if (all === page.materials) return withMaterials(page, all)
    const rests = all.filter(({ id }) => own.has(id) || named.has(id))
    return withMaterials(page, sameList(rests, page.materials ?? NONE) ? (page.materials ?? NONE) : rests)
  })

  return {
    whole,
    list,
    wholeOf,
    restingOf,
    home(page, next, gone) {
      const was = byId(page)
      const own = page.materials ?? NONE
      const changes = new Map<string, MaterialItem | null>()
      const added: MaterialItem[] = []
      for (const one of next.materials ?? NONE) {
        const before = was.get(one.id)
        if (!before) added.push(one)
        else if (before !== one && !same(before, one)) changes.set(one.id, one)
      }
      if (gone !== undefined && was.has(gone)) changes.set(gone, null)
      /** Where two pages keep one material and say something else in it, each keeps its own words. */
      const changesHere = (one: MaterialItem) => changes.has(one.id) && (changes.get(one.id) === null || same(one, was.get(one.id)))
      const applied = (kept: readonly MaterialItem[]) =>
        kept.some(changesHere) ? kept.flatMap((one) => (changesHere(one) ? (changes.get(one.id) ?? []) : [one])) : kept
      const applying = applied(own)
      const here = onPage()
      const materials = here && added.length > 0 ? [...applying] : applying
      const others = pages.flatMap(({ id, materials: kept = [], trashed }): MaterialMoved[] =>
        id === page.id ? [] : kept.flatMap((one, at) => (changesHere(one) && !(trashed && changes.get(one.id)) ? [{ id, at, was: one, now: changes.get(one.id)!, ...(trashed && { trashed }) }] : [])),
      )
      // One whose page is in Trash is changed in the project's own list, which has the last word.
      const kept = new Set([...shared, ...own, ...pages.flatMap(({ materials = [], trashed }) => (trashed ? [] : materials))].map(({ id }) => id))
      const adopted = [...changes].flatMap(([id, now]) => (now && !kept.has(id) ? [now] : []))
      const list = [...applied(shared), ...adopted]
      // A new one comes last, or after the one it was put after: an older version of a file stays under it.
      const into = here ? (materials as MaterialItem[]) : list
      for (const one of added) {
        const before = next.materials![next.materials!.indexOf(one) - 1]
        const at = into.findIndex(({ id }) => id === before?.id)
        into.splice(before && next.materials!.at(-1) !== one && at >= 0 ? at + 1 : into.length, 0, one)
      }

      // The links and marks: each as it is stored, unless the act changed it.
      const isGone = (materialId: string) => whole && !was.has(materialId)
      const homeOf = <L extends { id: string }>(stored: readonly L[] = [], now: readonly L[] = [], hidden: (one: L) => boolean, put: (one: L) => L): readonly L[] => {
        const kept = new Map(now.map((one) => [one.id, one]))
        const ids = new Set(stored.map(({ id }) => id))
        const out = [...stored.flatMap((one) => (kept.has(one.id) ? [put(kept.get(one.id)!)] : hidden(one) ? [one] : [])), ...now.filter(({ id }) => !ids.has(id)).map(put)]
        return sameList(out, stored) ? stored : out
      }
      /** Its source end as it was made, unless the act changed that end. */
      const asMade = <L extends Sourced & { id: string }>(stored: readonly L[] = []) => (one: L): L => {
        const before = storedAs.get(one)
        if (before) return before as L
        const from = stored.find(({ id }) => id === one.id)
        const shown = from && settle(from, was.get(from.material.materialId)?.body)
        return shown && shown !== from && shown.material === one.material ? { ...one, material: from.material } : one
      }
      const sections = homeOf(page.links, next.links, ({ materialId }) => isGone(materialId), (one) => one)
      const links = homeOf<MaterialPassageLink>(page.passageLinks, next.passageLinks, () => false, asMade(page.passageLinks))
      const marks = homeOf<MarkedPassage>(page.markedPassages, next.markedPassages, ({ material }) => isGone(material.materialId), asMade(page.markedPassages))

      const doc: StudioDocument = { ...next }
      if (page.materials || materials.length > 0) doc.materials = materials as MaterialItem[]
      else delete doc.materials
      if (sections.length > 0 || sections === page.links) doc.links = sections as Lineage[]
      else delete doc.links
      if (links.length > 0 || links === page.passageLinks) doc.passageLinks = links as MaterialPassageLink[]
      else delete doc.passageLinks
      if (marks.length > 0 || marks === page.markedPassages) doc.markedPassages = marks as MarkedPassage[]
      else delete doc.markedPassages
      const keys = new Set([...Object.keys(page), ...Object.keys(doc)]) as Set<keyof StudioDocument>
      const changed = [...keys].some((key) => key !== 'updatedAt' && doc[key] !== page[key] && !(empty(doc[key]) && empty(page[key])))
      return { from: page, doc: changed ? doc : page, shared: sameList(list, shared) ? null : list, pages: others }
    },
  }
}

/** No key, and a list with nothing in it. */
const empty = (value: unknown) => value === undefined || (Array.isArray(value) && value.length === 0)

/** Before a page is deleted for good its materials go to the project (ADR 0259 point 2, rule 4): the project
 *  with them, or the project itself where it has them. */
export function withMaterialsOf(project: Project, page: StudioDocument): Project {
  const shared = project.sharedMaterials ?? []
  const there = new Set([...shared, ...(project.deletedMaterials ?? [])].map(({ id }) => id))
  const left = (page.materials ?? []).filter(({ id }) => !there.has(id))
  return left.length > 0 ? { ...project, sharedMaterials: [...shared, ...left] } : project
}
