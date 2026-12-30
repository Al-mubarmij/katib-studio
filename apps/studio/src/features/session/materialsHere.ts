/**
 * THE MATERIALS OF THE PROJECT THAT IS OPEN (ADR 0259 point 2). Core says how a page is read against the
 * project's one list and what of an act goes where (`projectMaterials.ts`); this keeps the list while the
 * project is open, and holds every act on a material.
 *
 * WHAT IS READ. The project's own list is in its record, which is here already. A page is read for the list
 * only where it stores a material from before (`DocumentSummary.keepsMaterials`), once, and again when it
 * changes. So a project of a thousand pages opens as one of three.
 *
 * WHAT IS WRITTEN. An act is made on the page with every material there is, and goes home at the one door
 * every change goes through (`commitSnapshot`): the words and links to the open page, which waits for Save as
 * ever; a new material, or a change to one, to the project's record, which is written as it changes, as the
 * Brief is (ADR 0037 §1); an older material to the page that stores it. All of it is one step of Undo.
 *
 * It is fetched as a project opens, never at the studio's start (ADR 0129). Where it could not be, the page
 * is read as it is stored.
 */
import {
  addMaterial,
  addMaterialPassageLink,
  addMaterialSource,
  blankMaterial,
  blankMaterialSource,
  documentLinks,
  hasLink,
  type insertPassageIntoSection,
  isolateAuto,
  linkMaterialToSection,
  markPassage,
  matchPastedText,
  migrateLegacyMaterials,
  moveMaterialSource,
  projectIdOf,
  reanchorDurableTextRange,
  reattachMaterialPassageEndpoint,
  removeMaterialPassageLink,
  removeMaterialSource,
  unlinkFromDocument,
  unmarkPassage,
  updateMaterial,
  updateMaterialSource,
  type DocumentSummary,
  type DocTakes,
  type MaterialItem,
  type Project,
  type StudioDocument,
} from '@katib/core'
import { materialName } from '@katib/core/materialName'
import { withoutPagesWords } from '@katib/core/handOver'
import { pageStored, projectMaterials, readAgainst, withMaterialsOf, withMoved, type MaterialMoved, type ProjectMaterials } from '@katib/core/projectMaterials'
import type { Cut } from '@/shared/persistence/cutsStore'
import { removeMaterial } from './materialRemoval'
import { errorNotice, infoNotice, type Notice } from './notice'
import type { DeletedDocument, PagesLimit } from '@/shared/persistence/studioStorage'

type Change = (page: StudioDocument) => StudioDocument
/** What another page of the project says of its materials. */
export type PageNaming = Pick<StudioDocument, 'id' | 'title' | 'links' | 'passageLinks' | 'markedPassages' | 'comments'> & { sections: { id: string; title: string }[] }
type Named = 'links' | 'passageLinks' | 'markedPassages'
interface Snapshot {
  doc: StudioDocument
  takes: DocTakes
  cuts?: Cut[]
  project?: Project | null
}
export interface HowCommitted {
  coalesceKey?: string
  also?: (back: boolean) => void
  /** A material the act takes out of the project. */
  gone?: string
}

export interface MaterialsDoor {
  /** The open page, as it is stored. */
  page: () => StudioDocument | null
  projectOf: (page: StudioDocument) => Project | null
  pagesOf: (projectId: string) => readonly DocumentSummary[]
  /** The pages that were deleted and can come back. A shared project's are kept with the rest of it, and are
   *  changed as they are; a writer's own are in Trash. */
  deletedOf: (projectId: string) => { pages: readonly DeletedDocument[]; inTrash: boolean }
  read: (id: string) => Promise<StudioDocument | undefined>
  /** A page that is not open, changed as it is stored and saved. */
  changePage: (id: string, change: Change) => Promise<boolean>
  /** Takes an older material off a page in Trash, or puts it back. */
  changeInTrash: (id: string, change: Change) => void
  writeProject: (project: Project) => void
  /** The list is another than it was. */
  changed: () => void
  apply: (change: Change, how?: HowCommitted) => void
  commit: (before: Snapshot, next: Snapshot, how?: HowCommitted) => void
  takes: () => DocTakes
  cuts: { list: (id: string) => Cut[]; replace: (id: string, cuts: readonly Cut[]) => void; bump: () => void }
  say: (notice: Notice) => void
  /** Somebody with some of the project's pages: what they bring in stays on the page (ADR 0259 point 10). */
  pagesLimit: PagesLimit | null
}

const now = () => new Date().toISOString()
const NOT_CHANGED = 'Sorry, that could not be changed.'

/** `door` answers with the studio as it is at that moment. */
export function materialsHere(door: () => MaterialsDoor) {
  let projectId: string | null = null
  let order: readonly { id: string; trashed?: true }[] = []
  const kept = new Map<string, { at: string; materials: MaterialItem[] }>()
  /** The other pages that name a material, once somebody asked. */
  const naming = new Map<string, { at: string; page: PageNaming }>()
  /** Pages with a change on its way to them, which say nothing newer than this list until it is there. */
  const busy = new Map<string, number>()
  /** The pages last changed here while they were closed, as they were stored. */
  const closedLast = new Map<string, StudioDocument>()
  let whole = false
  let made: ProjectMaterials | null = null
  /** What of the project's record it was made of, by which it is the same list until that says something else. */
  let madeOf: Pick<Project, 'sharedMaterials' | 'deletedMaterials'> | null = null
  let madeAs = ''
  let asked = 0

  const put = (id: string, at: string, materials: MaterialItem[] = []) => {
    if (kept.get(id)?.materials !== materials) made = null
    kept.set(id, { at, materials })
  }
  /** The project is another than it was. */
  const enter = (id: string): boolean => {
    if (id === projectId) return false
    projectId = id
    order = []
    for (const map of [kept, busy, closedLast, naming]) map.clear()
    whole = false
    made = null
    return true
  }
  const here = (page: StudioDocument): ProjectMaterials | null => {
    const open = door().page()
    if (open && enter(projectIdOf(open))) void refresh()
    const project = projectIdOf(page) === projectId ? door().projectOf(page) : null
    if (!project) return null
    if (page === open && (page.materials?.length || kept.has(page.id))) put(page.id, page.updatedAt, page.materials)
    if (madeOf?.sharedMaterials !== project.sharedMaterials || madeOf?.deletedMaterials !== project.deletedMaterials) {
      madeOf = { sharedMaterials: project.sharedMaterials, deletedMaterials: project.deletedMaterials }
      const as = JSON.stringify(madeOf)
      if (as !== madeAs) made = null
      madeAs = as
    }
    if (!made) {
      const gone = new Set(project.deletedMaterials?.map(({ id }) => id))
      const left = (materials: readonly MaterialItem[] = []) => (materials.some(({ id }) => gone.has(id)) ? materials.filter(({ id }) => !gone.has(id)) : materials) as MaterialItem[]
      const pages = order.map(({ id, trashed }) => ({ id, materials: left(kept.get(id)?.materials), ...(trashed && { trashed }) }))
      made = projectMaterials({ pages, shared: left(project.sharedMaterials), whole, onPage: () => door().pagesLimit !== null })
    }
    return made
  }

  /** Reads what is new since the last time: called whenever the project or its pages change. */
  async function refresh(): Promise<void> {
    const open = door().page()
    if (!open) return
    enter(projectIdOf(open))
    const inProject = projectId!
    const turn = (asked += 1)
    const rows = door().pagesOf(inProject)
    const wanted = rows.filter(({ id, keepsMaterials }) => keepsMaterials && id !== open.id)
    const { pages: out, inTrash } = door().deletedOf(inProject)
    const deleted = out.flatMap(({ id, document }) => (document?.materials?.length ? [{ id, materials: migrateLegacyMaterials(document).materials! }] : []))
    const read = await Promise.all(
      wanted.map(async ({ id, updatedAt }) => {
        if (kept.get(id)?.at === updatedAt || busy.has(id)) return true
        const page = await door().read(id).catch(() => undefined)
        if (page && turn === asked && !busy.has(id)) put(id, page.updatedAt, migrateLegacyMaterials(page).materials)
        return page !== undefined
      }),
    )
    if (turn !== asked) return
    const was = whole
    const wasOrder = order
    whole = read.every(Boolean)
    order = [...rows.map(({ id }) => ({ id })), ...deleted.map(({ id }) => ({ id, ...(inTrash && { trashed: true as const }) }))]
    // Read from their store anew each time, so a page is the one that was here where it says the same.
    for (const { id, materials } of deleted) if (!busy.has(id) && JSON.stringify(kept.get(id)?.materials) !== JSON.stringify(materials)) put(id, '', materials)
    const there = new Set([open.id, ...wanted.map(({ id }) => id), ...deleted.map(({ id }) => id)])
    for (const id of kept.keys()) if (!there.has(id) && !busy.has(id) && kept.delete(id)) made = null
    if (JSON.stringify(order) !== JSON.stringify(wasOrder) || was !== whole) made = null
    if (!made || made !== here(open)) door().changed()
  }
  /** A page of a shared project changed under this one. */
  function heard(documentId: string): void {
    const known = kept.get(documentId)
    if (!known || documentId === door().page()?.id) return
    known.at = '?'
    void refresh()
  }

  /** These changes to older materials, each on the page that stores it; `back` takes them back. */
  const send = (moves: readonly MaterialMoved[], back: boolean) => {
    for (const id of new Set(moves.map((move) => move.id))) {
      const its = moves.filter((move) => move.id === id)
      const change = <T extends Pick<StudioDocument, 'materials'>>(page: T): T => its.reduce((held, move) => withMoved(held, move, back), page)
      const known = kept.get(id)
      if (known) put(id, known.at, change(known).materials)
      if (its[0]!.trashed) {
        door().changeInTrash(id, change)
        continue
      }
      busy.set(id, (busy.get(id) ?? 0) + 1)
      void door().changePage(id, change).then((done) => {
        const left = busy.get(id)! - 1
        if (left > 0) busy.set(id, left)
        else busy.delete(id)
        if (!done) {
          door().say(errorNotice(NOT_CHANGED))
          if (known) kept.delete(id)
        }
        if (left <= 0) void refresh()
      })
    }
    door().changed()
  }

  const wholeOf = (page: StudioDocument) => (pageStored(page) !== page ? page : (here(page)?.wholeOf(page) ?? page))

  /** What `commitSnapshot` was given, with every part of it where it is kept. */
  function homed(before: Snapshot, next: Snapshot, how: HowCommitted): [Snapshot, Snapshot, HowCommitted] {
    const page = pageStored(before.doc)
    const untouched = (['materials', 'passageLinks', 'markedPassages'] as const).every((part) => page[part] === next.doc[part])
    const materials = page === before.doc && untouched && !how.gone ? null : here(page)
    if (!materials) return [before, next, how]
    const { doc, shared, pages } = materials.home(page, next.doc, how.gone)
    const project = next.project ?? before.project ?? door().projectOf(page)
    if (pages.length > 0) {
      send(pages, false)
      const also = how.also
      how = { ...how, also: (back) => (also?.(back), send(pages, back)) }
    }
    return [
      { ...before, doc: page, ...(shared && { project }) },
      { ...next, doc, ...(shared && project && { project: { ...project, sharedMaterials: shared } }) },
      how,
    ]
  }

  /** A change to a page that is not open, given every material and stored without them. */
  const closed = (change: Change): Change => (page) => {
    const materials = here(page)
    if (!materials) return change(page)
    const given = wholeOf(page)
    const next = change(given)
    if (next === given) return page
    closedLast.set(page.id, page)
    const { doc, shared, pages } = materials.home(page, next)
    const project = door().projectOf(page)
    if (shared && project) door().writeProject({ ...project, sharedMaterials: shared })
    if (pages.length > 0) send(pages, false)
    return doc
  }

  /** A page as it is stored, of one made from a page this read: what a version keeps. */
  function stored(page: StudioDocument): StudioDocument {
    const known = pageStored(page)
    const open = door().page()
    const from = open?.id === page.id ? open : closedLast.get(page.id)
    return known !== page || !from ? known : (here(from)?.home(from, page).doc ?? page)
  }

  /** A page put into another project than the open one: what it brings is that project's own. */
  function arrived(page: StudioDocument): StudioDocument {
    const open = door().page()
    const to = door().projectOf(page)
    if (!to || (open && to.id === projectIdOf(open)) || !page.materials?.length) return page
    const next = withMaterialsOf(to, page)
    if (next !== to) door().writeProject(next)
    return { ...page, materials: [] }
  }

  /**
   * What was read from a material's kept file, kept with it (C9-3): a spreadsheet's rows, a recording's
   * length. The file says it and not the writer, so it is no step of Undo and waits for no Save; and it is
   * the same whoever reads it, so two people who open one at once write one thing. It is the project's own
   * copy that has it, which has the last word over an older one on a page.
   */
  function keepOfFile(materialId: string, key: string, of: (one: MaterialItem) => MaterialItem): void {
    const page = door().page()
    const project = page && door().projectOf(page)
    const one = page && here(page)?.list(page).find(({ id }) => id === materialId)
    if (!project || one?.file?.key !== key || door().pagesLimit) return
    const next = of(one)
    if (next === one) return
    const shared = project.sharedMaterials
    door().writeProject({ ...project, sharedMaterials: shared.some(({ id }) => id === materialId) ? shared.map((each) => (each.id === materialId ? next : each)) : [...shared, next] })
  }

  /** Every other page that names a material, read when a surface that says so shows. */
  async function namedElsewhere(): Promise<PageNaming[]> {
    const open = door().page()
    if (!open) return []
    enter(projectIdOf(open))
    const rows = door().pagesOf(projectId!).filter(({ id, namesMaterials }) => namesMaterials && id !== open.id)
    await Promise.all(
      rows.map(async ({ id, updatedAt }) => {
        if (naming.get(id)?.at === updatedAt) return
        const page = await door().read(id).catch(() => undefined)
        if (!page) return
        const { title, links, passageLinks, markedPassages, comments, sections } = page
        naming.set(id, { at: page.updatedAt, page: { id, title, links, passageLinks, markedPassages, comments: comments?.filter(({ material }) => material), sections: sections.map(({ id: own, title }) => ({ id: own, title })) } })
      }),
    )
    const there = new Set(rows.map(({ id }) => id))
    for (const id of naming.keys()) if (!there.has(id)) naming.delete(id)
    const now = door().page()
    const materials = now && here(now)
    if (!materials) return []
    const byId = new Map(materials.list(now).map((one) => [one.id, one]))
    return rows.flatMap(({ id }) => naming.get(id)?.page ?? []).map((page) => readAgainst(page, byId, materials.whole))
  }

  /* ---- the acts --------------------------------------------------------------------------------- */

  const current = () => {
    const page = door().page()
    return page && wholeOf(page)
  }
  const commit = (cur: StudioDocument, next: StudioDocument) => {
    const takes = door().takes()
    door().commit({ doc: cur, takes }, { doc: { ...next, updatedAt: now() }, takes })
  }
  const id = () => crypto.randomUUID()
  const named = (all: readonly MaterialItem[] | undefined, materialId: string) => isolateAuto(materialName(all?.find((one) => one.id === materialId) ?? { title: '' }))

  /** Commits `next` with every Cut of the page rewritten, both as one step; false, with nothing committed, where
   *  the Cuts could not be written. The path of a change to a material a Cut has a link into. */
  const commitWithCuts = (cur: StudioDocument, next: StudioDocument, rewrite: (cut: Cut) => Cut, how?: HowCommitted): boolean => {
    const before = door().cuts.list(cur.id)
    const after = before.map(rewrite)
    try {
      door().cuts.replace(cur.id, after)
    } catch {
      return false
    }
    const takes = door().takes()
    door().commit({ doc: cur, takes, cuts: before }, { doc: next, takes, cuts: after }, how)
    door().cuts.bump()
    return true
  }
  /** Commits `next`, in which a material has a new body, with the Cuts' links into it found again in it: the one
   *  path a material's text takes, typed or read from a new version of its file. */
  const commitBody = (cur: StudioDocument, next: StudioDocument, materialId: string, body: string, coalesceKey?: string) => {
    const committed = commitWithCuts(
      cur,
      next,
      (cut) => ({
        ...cut,
        passageLinks: cut.passageLinks?.map((link) => (link.material.materialId === materialId ? { ...link, material: { ...reanchorDurableTextRange(link.material, body), materialId } } : link)),
      }),
      { coalesceKey },
    )
    if (!committed) door().say(errorNotice('This Material was not edited because its Cut links could not be preserved.'))
  }
  /** An act on a link or a mark, on the page that keeps it: the open one, or another of the project, which is
   *  saved with it. One step of Undo either way. */
  const onItsPage = (key: Named, linkId: string, change: Change) => {
    const cur = current()
    if (!cur || cur[key]?.some((one) => one.id === linkId)) return door().apply(change)
    for (const [pageId, { page }] of naming) {
      const at = page[key]?.findIndex((one) => one.id === linkId) ?? -1
      if (at < 0) continue
      const was = page[key]![at]!
      const left = change({ ...cur, [key]: [was] })[key]?.[0]
      const go = (back: boolean) => {
        const to = back ? was : left
        const put = <T extends Pick<StudioDocument, Named>>(held: T): T => {
          const all = (held[key] ?? []) as { id: string }[]
          const found = all.findIndex((one) => one.id === linkId)
          const next = found < 0 ? [...all.slice(0, at), ...(to ? [to] : []), ...all.slice(at)] : all.flatMap((one, index) => (index === found ? (to ? [to] : []) : [one]))
          return { ...held, [key]: next }
        }
        const known = naming.get(pageId)
        if (known) known.page = put(known.page)
        void door()
          .changePage(pageId, put)
          .then((done) => {
            if (!done) door().say(errorNotice(NOT_CHANGED))
          })
      }
      go(false)
      const takes = door().takes()
      return door().commit({ doc: cur, takes }, { doc: cur, takes }, { also: go })
    }
  }
  const linkStamp = () => ({ linkId: id(), materialAnchorId: id(), manuscriptAnchorId: id(), now: now() })

  const acts = {
    addMaterial(seed?: { address: string }): string | null {
      if (!door().page()) return null
      const material: MaterialItem = { ...blankMaterial(), ...(seed && { address: seed.address }) }
      door().apply((page) => addMaterial(page, material))
      return material.id
    },
    editMaterial(materialId: string, patch: { title?: string; body?: string; address?: string }): void {
      // Typed field by field, so each field's letters are one step of their own.
      const fields = (['title', 'body', 'address'] as const).filter((field) => patch[field] !== undefined)
      const coalesceKey = fields.length === 1 ? `material:${materialId}:${fields[0]}` : undefined
      const cur = current()
      const next = cur && updateMaterial(cur, materialId, patch)
      if (!next || next === cur) return
      if (patch.body === undefined) door().apply((page) => updateMaterial(page, materialId, patch), { coalesceKey })
      else commitBody(cur, next, materialId, patch.body, coalesceKey)
    },
    /** Whether it went: a phone says so with Undo only then (ADR 0247 P2G). */
    removeMaterial: (materialId: string): Promise<boolean> =>
      Promise.resolve(removeMaterial({ current, cuts: door().cuts.list, apply: (next) => door().apply(() => next, { gone: materialId }), commitWithCuts: (cur, next, rewrite) => commitWithCuts(cur, next, rewrite, { gone: materialId }), say: door().say }, materialId)),

    addMaterialSource: (materialId: string) => door().apply((page) => addMaterialSource(page, materialId, blankMaterialSource())),
    editMaterialSource: (materialId: string, sourceId: string, text: string) =>
      door().apply((page) => updateMaterialSource(page, materialId, sourceId, text), { coalesceKey: `material:${materialId}:source:${sourceId}` }),
    removeMaterialSource: (materialId: string, sourceId: string) => door().apply((page) => removeMaterialSource(page, materialId, sourceId)),
    moveMaterialSource: (materialId: string, sourceId: string, delta: number) => door().apply((page) => moveMaterialSource(page, materialId, sourceId, delta)),

    linkMaterial: (materialId: string, sectionId: string) => door().apply((page) => linkMaterialToSection(page, materialId, sectionId, { id: id(), now: now() })),
    unlinkMaterial: (linkId: string) => onItsPage('links', linkId, (page) => unlinkFromDocument(page, linkId)),

    /**
     * What was pasted, linked to the material it is found in (`matchPastedText`): the section, and never a
     * claim of where the clipboard's words came from. Said once, in the line that passes; where nothing is
     * recognised nothing happens.
     */
    capturePaste(sectionId: string, pasted: string): void {
      const page = current()
      const match = page && matchPastedText(page.materials ?? [], pasted)
      if (!match || hasLink(documentLinks(page), match.materialId, sectionId)) return
      acts.linkMaterial(match.materialId, sectionId)
      door().say(infoNotice(`Linked to source: ${named(page.materials, match.materialId)}`))
    },

    // Refused without a notice, here and below: the reader's own control is greyed until there are words
    // and a place for them (ADR 0047; `notices-that-pass.md` step 6).
    linkMaterialPassage(materialId: string, materialStart: number, materialEnd: number, sectionId: string, start: number, end: number): string | null {
      const cur = current()
      if (!cur) return null
      const stamp = linkStamp()
      const next = addMaterialPassageLink(cur, materialId, materialStart, materialEnd, sectionId, start, end, stamp)
      if (next === cur) return null
      commit(cur, next)
      door().say(infoNotice('Link recorded; source not checked.'))
      return stamp.linkId
    },
    unlinkMaterialPassage: (linkId: string) => onItsPage('passageLinks', linkId, (page) => removeMaterialPassageLink(page, linkId)),
    /** An act, and never an autosave (ADR 0011, ADR 0228): it waits for Save with the page's words. */
    markMaterialPassage(materialId: string, start: number, end: number, keyword: string): void {
      const change: Change = (page) => markPassage(page, materialId, start, end, keyword, { passageId: id(), anchorId: id(), now: now() })
      // Words another page marked already take the keyword there, so they stay one passage.
      const same = ({ markedPassages }: Pick<StudioDocument, 'markedPassages'>) => markedPassages?.find(({ material }) => material.materialId === materialId && material.start === start && material.end === end)
      const cur = current()
      const there = cur && !same(cur) ? [...naming.values()].map(({ page }) => same(page)).find(Boolean) : undefined
      if (there) onItsPage('markedPassages', there.id, change)
      else door().apply(change)
    },
    unmarkMaterialPassage: (passageId: string, keyword: string) => onItsPage('markedPassages', passageId, (page) => unmarkPassage(page, passageId, keyword)),
    /**
     * The source's own words put into the writing with where they came from (ADR 0230), in ONE commit, so one
     * Undo takes both. `insert` is core's, which the page fetches with the rest of what it knows of exact
     * quotes (ADR 0257 VD-5).
     */
    insertMaterialPassage(
      materialId: string,
      start: number,
      end: number,
      target: { sectionId: string; at: number; replaceTo?: number },
      insert: typeof insertPassageIntoSection,
    ): { sectionId: string; start: number; end: number } | null {
      const cur = current()
      const landed = cur && insert(cur, { materialId, materialStart: start, materialEnd: end, ...target }, linkStamp())
      if (!landed) return null
      commit(cur, landed.doc)
      const title = landed.doc.sections.find((one) => one.id === target.sectionId)?.title.trim()
      door().say(infoNotice(`Inserted into ${isolateAuto(title || 'Untitled section')}, linked to ${named(landed.doc.materials, materialId)}.`))
      return { sectionId: target.sectionId, start: landed.start, end: landed.end }
    },
    reattachMaterialPassage(linkId: string, endpoint: 'material' | 'manuscript', ownerId: string, start: number, end: number): void {
      const change: Change = (page) => reattachMaterialPassageEndpoint(page, linkId, endpoint, ownerId, start, end)
      const cur = current()
      if (!cur) return
      if (!cur.passageLinks?.some((link) => link.id === linkId)) onItsPage('passageLinks', linkId, change)
      else {
        const next = change(cur)
        if (next === cur) return
        commit(cur, next)
      }
      door().say(infoNotice('Link reattached; source not checked.'))
    },
  }

  return {
    wholeOf,
    /** The page as whoever reads it has it: its own materials and those it names. */
    restingOf: (page: StudioDocument) => here(page)?.restingOf(page) ?? page,
    list: (page: StudioDocument) => here(page)?.list(page) ?? page.materials ?? [],
    /** What a Cut holds of materials, as they are now: a link to one that is gone lets go of it, as it
     *  does on the page (ADR 0244 §6). */
    readCut<T extends Pick<StudioDocument, 'passageLinks' | 'links'>>(page: StudioDocument, cut: T): T {
      const materials = here(page)
      if (!materials) return cut
      return readAgainst(cut, new Map(materials.list(page).map((one) => [one.id, one])), materials.whole)
    },
    homed,
    closed,
    arrived,
    stored,
    refresh,
    heard,
    namedElsewhere,
    commitWithCuts,
    commitBody,
    keepOfFile,
    acts,
  }
}

/** The project once a page of it is deleted for good. */
export const withoutPage = (project: Project, page: StudioDocument): Project => withoutPagesWords(withMaterialsOf(project, page), new Set([page.id]))

export type MaterialsHere = ReturnType<typeof materialsHere>
export type MaterialActs = MaterialsHere['acts']
