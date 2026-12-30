/**
 * Katib core — the Project aggregate (ADR 0012).
 *
 * A Project is a CONTAINER that orders + groups documents and owns
 * project-shared materials (recurring sources, a later show lexicon). Documents
 * stay the atom (`StudioDocument` unchanged); the project only references them by
 * id, in order. A single document is simply a project of one. Projects are a
 * non-modal grouping in the library, never a "create a project first" gate
 * (Charter principle 3; ADR 0003).
 *
 * The helpers below are PURE (no I/O, no clock), immutable (return NEW objects,
 * never mutate the input) and mirror the document-helper style in document.ts —
 * including the "return the SAME reference on a no-op" convention so a caller can
 * skip a write. Like `reorderSections`, they do NOT stamp `updatedAt`; the state
 * layer does that on apply.
 */
import type { DeletedMaterial } from './deleteForGood'
import type { HandOver, OutPage } from './handOver'
import type { Fact } from './projectFacts'
import { type MaterialItem } from './document'
import { pageOrder } from './pageOrder'

/**
 * What a project keeps in its `metadata`, by name. One that a newer studio wrote is carried and not read, so
 * it is not here. A new name is given here first; then nothing compiles until it is decided whether somebody
 * who has only some of the project's pages is shown it (`sharedProject/reach.ts`, ADR 0259 point 10).
 */
export type ProjectFact =
  | 'projectTypeId' | 'nameChosen' | 'language' | 'numerals' | 'calendar' | 'timeZone' | 'weekStarts'
  | 'liveDocument' | 'lexicon' | 'brief' | 'briefReadBack' | 'constraints' | 'reviewList'
  | 'dayNotes' | 'mergeFields' | 'senders' | 'owed' | 'folders' | 'folderOrder' | 'inFolder' | 'otherLanguage'
  | 'outKeys' | 'adNames' | 'refused' | 'adFigures' | 'cameFrom'
export type ProjectMetadata = { [K in ProjectFact]?: unknown }

export interface Project {
  id: string
  title: string
  createdAt: string // ISO
  updatedAt: string // ISO
  /**
   * The project's documents, in display order — ids only. The documents
   * themselves live in their own store (`DocumentRepository`); the project just
   * orders + groups them.
   */
  documentIds: string[]
  /** Materials shared across the whole project (recurring sources, a later lexicon). */
  sharedMaterials: MaterialItem[]
  /**
   * The materials deleted for good (`deleteForGood.ts`, ADR 0259 point 2): each one's id, who and
   * when, so that nothing that comes back later brings one with it. Absent until there is one.
   */
  deletedMaterials?: DeletedMaterial[]
  /** What the project keeps once and says in many places (ADR 0259 point 5, `projectFacts.ts`). */
  facts?: Fact[]
  /** What went out, to whom and when, and the pages as they went (ADR 0259 point 9, `handOver.ts`). */
  handOvers?: HandOver[]
  wentOut?: OutPage[]
  /**
   * The project's id on the studio's server, once the writer has shared it (S-5, ADR 0236
   * §1 point 2): the one field that links this machine's copy to the shared project. The
   * server makes the id (`POST /api/projects`); this machine only keeps it. Absent for a
   * project that was never shared, which is every project until a writer shares one.
   * It stays on this machine: it is never sent to the server as part of the project
   * (`PROJECT_FIELD_HOMES` gives it the home `local`), and a copy imported elsewhere does
   * not carry it.
   */
  sharedId?: string
  /**
   * Free-form forward-compat bag (mirrors the optional-field posture of
   * `materials?` / `parentId?`). Optional so projects saved before a given key
   * existed still load fine.
   */
  metadata?: ProjectMetadata
}

export interface CreateProjectOptions {
  /** The project's stable id (injected, mirroring how document helpers inject ids). */
  id: string
  /** ISO timestamp; passed in so the function stays deterministic for tests. */
  now: string
  title?: string
}

/**
 * Mint a blank project — empty `documentIds` and `sharedMaterials`, both
 * timestamps set to `now`. Pure and deterministic (id + timestamp injected).
 */
export function createProject(opts: CreateProjectOptions): Project {
  return {
    id: opts.id,
    title: opts.title ?? 'Untitled Project',
    createdAt: opts.now,
    updatedAt: opts.now,
    documentIds: [],
    sharedMaterials: [],
  }
}

/**
 * Append a document id to the project's ordered list. Returns the SAME project
 * reference (no-op) if the id is already present — so a caller can skip a write.
 */
export function addDocumentToProject(project: Project, docId: string): Project {
  if (project.documentIds.includes(docId)) return project
  return { ...project, documentIds: [...project.documentIds, docId] }
}

/**
 * Remove a document id from the project's list. Returns the SAME project
 * reference (no-op) if the id is not present.
 */
export function removeDocumentFromProject(project: Project, docId: string): Project {
  if (!project.documentIds.includes(docId)) return project
  return { ...project, documentIds: project.documentIds.filter((id) => id !== docId) }
}

/**
 * Move document `fromId` to sit at `toId`'s position in the ordered list (the
 * drag-reorder move). Returns the SAME project reference (no-op) if the ids are
 * equal or either is missing. Mirrors `reorderSections` in document.ts.
 */
export function reorderProjectDocuments(project: Project, fromId: string, toId: string): Project {
  if (fromId === toId) return project
  const from = project.documentIds.indexOf(fromId)
  const to = project.documentIds.indexOf(toId)
  if (from === -1 || to === -1) return project
  const documentIds = [...project.documentIds]
  const [moved] = documentIds.splice(from, 1)
  if (moved === undefined) return project
  documentIds.splice(to, 0, moved)
  return { ...project, documentIds }
}

/* ---- The default project: the writer's own notes (ADR 0262) -----------------
 *
 * It was the hidden shelf called Writing, and is the Notebook: a place above the projects
 * that everybody has, first in the Library.
 *
 *  - every document with no `projectId` (which is every document written before this
 *    feature) belongs to the default project. That IS the migration: a read-time
 *    rule, so nothing on disk is rewritten, nothing can be half-migrated, and the
 *    whole thing is reversible by deleting one field;
 *  - the default project need not be STORED at all. `withDefaultProject` supplies it,
 *    so a library that has never heard of projects still has one;
 *  - it is never renamed, shared or deleted: it is the home unfiled work falls back to.
 *
 * On the account it has an id of its own there, and is known by its type, which only it has
 * (`isHomeProject`).
 */

/** The id of the project every unfiled document belongs to. Never minted, never deleted. */
export const DEFAULT_PROJECT_ID = 'default'

/** What the default project is called, whatever a record written before ADR 0262 calls it. */
export const DEFAULT_PROJECT_TITLE = 'Notebook'

/** The type of the default project, here and on the account. Its record is in the packs. */
export const HOME_TYPE_ID = 'project.home'

/** The key, and the id, it has on the account: one for each person, whichever device sends it first
 *  (the server makes a project's own id of the person's and this). */
export const HOME_CREATE_KEY = 'katib-home-project-1'

/** True for the one project that always exists and can never be deleted. */
export function isDefaultProject(id: string): boolean {
  return id === DEFAULT_PROJECT_ID
}

/**
 * The default project as a value — used when nothing has been stored for it (the
 * overwhelmingly common case). Timestamps are injected so this stays deterministic;
 * they are only cosmetic for the default, which is never really "created".
 */
export function defaultProject(now = ''): Project {
  return {
    id: DEFAULT_PROJECT_ID,
    title: DEFAULT_PROJECT_TITLE,
    createdAt: now,
    updatedAt: now,
    documentIds: [],
    sharedMaterials: [],
    metadata: { [PROJECT_TYPE_KEY]: HOME_TYPE_ID },
  }
}

/** The default project, kept in this browser or on the account. */
export const isHomeProject = (project: Pick<Project, 'metadata'>): boolean => projectTypeIdOf(project) === HOME_TYPE_ID

/** A project made from the default one's record, by a copy or a file: one of the writer's own, of no type. */
export function notHome(project: Project): Project {
  if (!isHomeProject(project)) return project
  const { [PROJECT_TYPE_KEY]: _type, ...metadata } = project.metadata!
  return { ...project, metadata }
}

/**
 * Which project a document is filed under — the ONE place the migration rule lives.
 * A missing (or blank) `projectId` means the default project. Accepts any object with
 * the field, so it works on a full `StudioDocument` and on a library summary alike.
 */
export function projectIdOf(doc: { projectId?: string }): string {
  const id = doc.projectId?.trim()
  return id ? id : DEFAULT_PROJECT_ID
}

/**
 * The full project list as the library must see it: the default project FIRST (from the
 * store where it has a record, otherwise supplied; its name and type are always the
 * studio's), then every other
 * stored project oldest-first, so a project keeps its place in the list once created.
 * Pure — the input array is never mutated.
 */
export function withDefaultProject(stored: readonly Project[], now = ''): Project[] {
  const storedDefault = stored.find((p) => isDefaultProject(p.id))
  const rest = stored
    .filter((p) => !isDefaultProject(p.id))
    .slice()
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))
  const home = defaultProject(now)
  return [
    storedDefault ? withProjectType(storedDefault.title === home.title ? storedDefault : { ...storedDefault, title: home.title }, HOME_TYPE_ID) : home,
    ...rest,
  ]
}

/* ---- The project's TYPE: which production kind it is (ADR 0023) --------------
 *
 * A project type ("YouTube video") is DATA in the packs; core only owns WHERE the chosen
 * id is stored, so the resolver can live with the data it resolves. It goes in the
 * forward-compat `metadata` bag rather than a new required field, which is what makes
 * the migration lossless in both directions: a project written before types existed
 * simply has no key, reads as the plain type, and is never rewritten to gain one.
 */

/** The `metadata` key a project's chosen type id is stored under. Never renamed. */
export const PROJECT_TYPE_KEY = 'projectTypeId'

/**
 * The project's stored type id, or null when it has none (every project written before
 * types existed, and every plain project since). A non-string or blank value reads as
 * null rather than throwing — an unreadable bag must never make a project unopenable.
 */
export function projectTypeIdOf(project: { metadata?: ProjectMetadata }): string | null {
  const raw = project.metadata?.[PROJECT_TYPE_KEY]
  if (typeof raw !== 'string') return null
  const id = raw.trim()
  return id ? id : null
}

/**
 * Record a project's type. Returns the SAME reference (no-op) when the id is already
 * stored, so a caller can skip a write. Deliberately does NOT stamp `updatedAt`: the
 * type is chosen once, at creation, and is not an edit to the work.
 */
export function withProjectType(project: Project, typeId: string): Project {
  const id = typeId.trim()
  if (!id || projectTypeIdOf(project) === id) return project
  return { ...project, metadata: { ...project.metadata, [PROJECT_TYPE_KEY]: id } }
}

/** One project's header row plus the documents filed under it, ready to render. */
export interface ProjectGroup<T> {
  project: Project
  documents: T[]
}

/**
 * Add the one optional filing field to any caller-owned document shape without
 * replacing that shape with a weak `{ projectId?: string }` constraint. Keeping this
 * as an intersection lets TypeScript infer the caller's real fields first (`id`,
 * `title`, summary metadata, and so on), then verify the optional project field.
 */
type ProjectFiled<T extends object> = T & { projectId?: string }

/**
 * Group documents under their projects, in the given project order.
 *
 * Two rules make this lossless, and they are the reason grouping lives here rather
 * than inline in the page:
 *  - a document with no `projectId` lands in the default project (the migration);
 *  - a document pointing at a project that is NOT in the list — deleted elsewhere, or
 *    arrived from an older `.ktb` — ALSO lands in the default project rather than
 *    vanishing. A document must never be invisible because its label went missing.
 *
 * Within a group the input order is preserved, so the caller's sort still decides.
 * Pure and generic over the row type (a full document or a library summary).
 */
export function groupDocumentsByProject<T extends object>(
  documents: readonly ProjectFiled<T>[],
  projects: readonly Project[],
): ProjectGroup<ProjectFiled<T>>[] {
  const groups = projects.map((project) => ({ project, documents: [] as ProjectFiled<T>[] }))
  const byId = new Map(groups.map((g) => [g.project.id, g]))
  const fallback = byId.get(DEFAULT_PROJECT_ID) ?? groups[0]

  for (const doc of documents) {
    const target = byId.get(projectIdOf(doc)) ?? fallback
    target?.documents.push(doc)
  }
  for (const group of groups) {
    const position = new Map(pageOrder(group.project).map((id, index) => [id, index]))
    group.documents.sort((a, b) => {
      const aPos = position.get((a as { id?: string }).id ?? '')
      const bPos = position.get((b as { id?: string }).id ?? '')
      if (aPos === undefined && bPos === undefined) return 0
      if (aPos === undefined) return 1
      if (bPos === undefined) return -1
      return aPos - bPos
    })
  }
  return groups
}

/**
 * Rebuild Project-side document ids as validated display order from the sole
 * membership owner (`document.projectId`). Existing valid relative order survives;
 * missing members are appended in the supplied document order and foreign/duplicate
 * ids are removed. No document is changed or discarded.
 */
export function reconcileProjectDocumentOrder<T extends { id: string; projectId?: string }>(
  projects: readonly Project[],
  documents: readonly T[],
): Project[] {
  const memberIds = new Map<string, string[]>()
  for (const document of documents) {
    const id = projectIdOf(document)
    const list = memberIds.get(id) ?? []
    list.push(document.id)
    memberIds.set(id, list)
  }

  return projects.map((project) => {
    const members = memberIds.get(project.id) ?? []
    const allowed = new Set(members)
    const seen = new Set<string>()
    const ordered = project.documentIds.filter((id) => {
      if (!allowed.has(id) || seen.has(id)) return false
      seen.add(id)
      return true
    })
    for (const id of members) {
      if (!seen.has(id)) ordered.push(id)
    }
    if (
      ordered.length === project.documentIds.length &&
      ordered.every((id, index) => id === project.documentIds[index])
    ) {
      return project
    }
    return { ...project, documentIds: ordered }
  })
}

/**
 * Take the server's link off a project, keeping everything else exactly as it is: what Stop
 * sharing leaves the owner's copy (`keepProjectHere` in `apps/studio`), and what a copy this
 * machine still points at is left as, once the server itself is out of reach — access ended
 * (a member removed, S-8's stated limit) or the account's own list no longer holds it. Returns
 * the SAME reference (no-op) when the project carries no `sharedId`, so a caller can skip the
 * write.
 */
export function unshareProject(project: Project): Project {
  if (project.sharedId === undefined) return project
  const { sharedId: _link, ...rest } = project
  return rest
}

/**
 * Rename a project. Returns the SAME reference (no-op) when the trimmed title is
 * unchanged or empty — a project always keeps a name, so a blank rename is refused
 * rather than storing an untitled row.
 *
 * A rename is also the writer NAMING the project, so it stamps that fact (see
 * `PROJECT_NAMED_KEY` below): a project named on purpose is never asked again.
 */
export function renameProject(project: Project, title: string, now: string): Project {
  const next = title.trim()
  if (!next || next === project.title) return project
  return {
    ...project,
    title: next,
    updatedAt: now,
    metadata: { ...project.metadata, [PROJECT_NAMED_KEY]: true },
  }
}

/* ---- has the writer named it? (the first-save prompt) -----------------------
 *
 * A typed project is named after its TYPE until the writer says otherwise, which is
 * how four unrelated videos end up all called "YouTube video" with only a timestamp
 * between them (walkthrough, 2026-08-16). The studio therefore asks for a name at the
 * first explicit save — the moment Word, Pages and TextEdit ask, and the only moment
 * this studio has, since a project here is not a file that has to exist on disk before
 * you can type into it (which is why Scrivener, Premiere and Resolve ask up front).
 *
 * The fact lives in the forward-compat `metadata` bag, exactly like the project TYPE
 * above and for the same reason: a project written before this existed simply has no
 * key, and is never rewritten to gain one.
 */

/** The `metadata` key recording that the writer has named this project. Never renamed. */
export const PROJECT_NAMED_KEY = 'nameChosen'

/**
 * True once the writer has named this project themselves — by renaming it, or by
 * accepting the name they were asked for. Anything other than the literal `true`
 * reads as "not yet": an unreadable bag must never make a project unopenable.
 */
export function projectIsNamed(project: { metadata?: ProjectMetadata }): boolean {
  return project.metadata?.[PROJECT_NAMED_KEY] === true
}

/**
 * Record that the writer has named this project — including when they looked at the
 * suggested name and kept it, which is a decision and must not be asked again.
 *
 * Returns the SAME reference (no-op) when it is already recorded, so a caller can skip
 * the write. Deliberately does NOT stamp `updatedAt`: answering the question is not an
 * edit to the work, the same posture `withProjectType` takes.
 */
export function withProjectNamed(project: Project): Project {
  if (projectIsNamed(project)) return project
  return { ...project, metadata: { ...project.metadata, [PROJECT_NAMED_KEY]: true } }
}

/* ---- WHICH ONE GOES IN THE HAND-OFF, AND WHICH ARE SET ASIDE (ADR 0231) -------
 *
 * A copywriter writes two or three whole alternatives from the same brief and culls to
 * the one the client sees; the rest stay, because "never send one" and "only show the
 * good stuff" are both real and the studio resolves neither
 * (`research/copywriting-discovery-client-side-edges-and-unbuilt.md` F5, F13). So a job
 * may hold several documents of one Format, exactly one of them live, and any of the
 * others marked as set aside.
 *
 * THE CULL IS A MARK ON THE PROJECT, NOT A CUT AND NOT A DELETION, and that was checked
 * against both trays before it was written. A `Cut` is one SECTION under one document id
 * (`cutsStore.ts`) — a whole document does not fit in it and putting one there would
 * make the tray hold a third kind of thing at a different grain. Trash already keeps a
 * whole document losslessly (`trashStore.ts`), and a set-aside alternative is not
 * deleted: it stays in the project, stays in the tree, and is one press from coming
 * back. Nothing is dropped by omission (ADR 0008).
 *
 * The record lives in the project's forward-compat `metadata` bag, where every
 * project-level fact this studio keeps already lives (`projectTypeId`, `nameChosen`,
 * the brief), for the reason given above: a project written before the key existed
 * simply has no key, and reading one never writes.
 *
 * RESOLUTION IS READ-TIME AND TOLERANT, the way `resolveProjectBrief` migrates: a
 * stored id that names a document the job no longer holds, or one that has changed
 * Format, falls back to the first document of the Format in the project's own order
 * that is not set aside. So the key can never be the reason a job reads as having no
 * source, and deleting it puts the job back exactly where it started.
 *
 * THE ONE LINE OF WHY SITS HERE TOO (ADR 0232). The trade's own practice is that an
 * alternative is never handed over bare: each one carries a one-line reason for
 * existing — "straightforward, can feed into the SEO keyword" against "playful, with
 * use of an expression" (the same F5). That line is a fact about which document the job
 * holds, not a line of the writing, so it lives beside the choice it explains rather
 * than inside a document: one string per document id, on the same key, under the same
 * residue-free rule.
 */

/** The `metadata` key the live document and the set-aside ones are stored under. Never renamed. */
export const PROJECT_LIVE_DOCUMENT_KEY = 'liveDocument'

/** The narrow shape these helpers need of a project — its bag, and nothing else. */
export interface LiveDocumentCarrier {
  metadata?: ProjectMetadata
}

/** What the writer has said about which alternative is which. Both halves optional. */
export interface LiveDocumentRecord {
  /** The document the writer put in the hand-off, by id. Absent means "not chosen yet". */
  liveId?: string
  /** The documents the writer set aside, by id, in the order they were set aside. */
  setAsideIds?: readonly string[]
  /**
   * The one line of why, per document id (ADR 0232). A document with nothing written
   * about it has no entry — never an empty string, so the record stays residue-free.
   */
  reasons?: Readonly<Record<string, string>>
}

/**
 * The project's own record, or null when it has none.
 *
 * TOLERANT in the same way `projectBriefOf` and `readBackConfirmationOf` are: a project
 * written before this record existed has no key, and a damaged value reads as null
 * rather than throwing — an unreadable bag must never make a project unopenable. A
 * half-readable value keeps the half that reads.
 */
export function liveDocumentRecordOf(project: LiveDocumentCarrier): LiveDocumentRecord | null {
  const raw = project.metadata?.[PROJECT_LIVE_DOCUMENT_KEY]
  if (typeof raw !== 'object' || raw === null) return null
  const { liveId, setAsideIds, reasons } = raw as {
    liveId?: unknown
    setAsideIds?: unknown
    reasons?: unknown
  }
  const id = typeof liveId === 'string' && liveId.trim() !== '' ? liveId : undefined
  const aside = Array.isArray(setAsideIds)
    ? setAsideIds.filter((value): value is string => typeof value === 'string' && value.trim() !== '')
    : undefined
  // The same tolerance one level down: a bag whose `reasons` is not an object, or whose
  // entries are not strings, keeps the entries that read and drops the rest.
  const why = readReasons(reasons)
  if (id === undefined && (aside === undefined || aside.length === 0) && why === undefined) return null
  return {
    ...(id === undefined ? {} : { liveId: id }),
    ...(aside === undefined || aside.length === 0 ? {} : { setAsideIds: aside }),
    ...(why === undefined ? {} : { reasons: why }),
  }
}

/** The stored `reasons` map, cleaned of anything that is not a written line. */
function readReasons(raw: unknown): Record<string, string> | undefined {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return undefined
  const kept: Record<string, string> = {}
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof value === 'string' && value.trim() !== '') kept[id] = value
  }
  return Object.keys(kept).length === 0 ? undefined : kept
}

/** Has the writer set this document aside? False for every project with no record. */
export function documentIsSetAside(project: LiveDocumentCarrier, id: string): boolean {
  return (liveDocumentRecordOf(project)?.setAsideIds ?? []).includes(id)
}

/** The one line the writer wrote about this document, or '' when they wrote none. */
export function documentReasonOf(project: LiveDocumentCarrier, id: string): string {
  return liveDocumentRecordOf(project)?.reasons?.[id] ?? ''
}

/**
 * WHICH document of this Format the job is read against — the hand-off's one, the job
 * findings' source, and the reach card's subject, all one answer.
 *
 * `documents` is the job's own documents in the PROJECT's order, which is the order the
 * writer can see and rearrange, so two reads of one job can never disagree. The Format
 * comes from the project type (`liveDocumentFormatFor`); a type that declares none never
 * calls this.
 *
 * Null when the job holds no document of that Format at all — a real state, since a
 * campaign whose Message has been deleted is still a campaign.
 */
export function resolveLiveDocument(
  project: LiveDocumentCarrier,
  documents: readonly { id: string; formatId: string }[],
  formatId: string,
): string | null {
  const ofFormat = documents.filter((doc) => doc.formatId === formatId)
  if (ofFormat.length === 0) return null
  const record = liveDocumentRecordOf(project)
  const stored = record?.liveId
  if (stored !== undefined && ofFormat.some((doc) => doc.id === stored)) return stored
  const aside = new Set(record?.setAsideIds ?? [])
  // Every one set aside can only happen to a project edited outside this studio (the
  // live one can never be set aside through it), and the honest answer is still the
  // first: a job reads against something rather than nothing.
  return (ofFormat.find((doc) => !aside.has(doc.id)) ?? ofFormat[0]!).id
}

/**
 * Put this document in the hand-off.
 *
 * It also takes the document OUT of the set-aside list, because the two facts are one
 * fact from two sides: the one in the hand-off is by definition not set aside, and a
 * record saying both would make `resolveLiveDocument` contradict itself.
 *
 * Returns the SAME reference (no-op) when nothing moves, so a caller can skip the write.
 * Deliberately does NOT stamp `updatedAt` — the posture every project-level fact here
 * takes (`withProjectType`, `withProjectNamed`, `withProjectBrief`): this is a fact
 * about the job, not an edit to the writing (ADR 0226 §4).
 */
export function withLiveDocument<T extends LiveDocumentCarrier>(project: T, id: string): T {
  const current = liveDocumentRecordOf(project)
  const aside = (current?.setAsideIds ?? []).filter((candidate) => candidate !== id)
  if (current?.liveId === id && aside.length === (current?.setAsideIds ?? []).length) return project
  // The lines of why are carried through untouched: they say why each alternative
  // exists, which does not change because a different one went in the hand-off.
  return writeLiveDocumentRecord(project, {
    liveId: id,
    setAsideIds: aside,
    ...(current?.reasons === undefined ? {} : { reasons: current.reasons }),
  })
}

/**
 * Set this document aside, or bring it back.
 *
 * `live` is the resolved live document's id, which the caller has already worked out —
 * it is passed in rather than re-derived here because resolving it needs the job's
 * documents and the type's Format, neither of which is a fact about the project record.
 * Setting the live one aside is REFUSED (the same reference comes back), because the
 * document in the hand-off is the one thing that cannot be an alternative: the writer
 * puts another one in the hand-off first, which is one press and says what it does.
 *
 * Returns the SAME reference on a no-op, and never stamps `updatedAt`.
 */
export function withDocumentSetAside<T extends LiveDocumentCarrier>(
  project: T,
  id: string,
  aside: boolean,
  live: string | null,
): T {
  if (aside && id === live) return project
  const current = liveDocumentRecordOf(project)
  const held = current?.setAsideIds ?? []
  if (aside === held.includes(id)) return project
  const next = aside ? [...held, id] : held.filter((candidate) => candidate !== id)
  return writeLiveDocumentRecord(project, {
    ...(current?.liveId === undefined ? {} : { liveId: current.liveId }),
    setAsideIds: next,
    // Setting one aside keeps its line: the writer said why it exists, and putting it
    // out of the hand-off is not unsaying it.
    ...(current?.reasons === undefined ? {} : { reasons: current.reasons }),
  })
}

/**
 * Write, change or clear the ONE LINE OF WHY on a document (ADR 0232).
 *
 * The line belongs to the document it explains, so it is keyed by document id and no
 * other fact moves with it — a writer can say why an alternative exists long before
 * deciding which one goes in the hand-off, and the two acts never overwrite each other.
 *
 * RESIDUE-FREE at both grains: a line the writer empties deletes its entry, and the last
 * entry deleted takes the `reasons` map with it, so a project ends byte-identical to one
 * that never carried a line — the rule the whole record already follows, which is what
 * makes ⌘Z leave nothing behind. The text is stored EXACTLY as typed (never trimmed),
 * because trimming would move the caret while the writer is between two words; it is
 * only the emptiness test that ignores whitespace.
 *
 * Returns the SAME reference on a no-op, and never stamps `updatedAt`: a fact about the
 * job, not an edit to the writing (ADR 0226 §4).
 */
export function withDocumentReason<T extends LiveDocumentCarrier>(
  project: T,
  id: string,
  text: string,
): T {
  const current = liveDocumentRecordOf(project)
  const held = current?.reasons ?? {}
  const written = text.trim() === '' ? undefined : text
  if ((held[id] ?? undefined) === written) return project
  const next: Record<string, string> = { ...held }
  if (written === undefined) delete next[id]
  else next[id] = written
  return writeLiveDocumentRecord(project, {
    ...(current?.liveId === undefined ? {} : { liveId: current.liveId }),
    ...(current?.setAsideIds === undefined ? {} : { setAsideIds: current.setAsideIds }),
    ...(Object.keys(next).length === 0 ? {} : { reasons: next }),
  })
}

/**
 * Store the record, RESIDUE-FREE: a record with nothing in it deletes its key rather
 * than storing an empty object, so bringing back the last set-aside document leaves a
 * project byte-identical to one that never had the key — which is what makes ⌘Z on
 * these acts leave nothing behind to prove they happened (`fileDocumentInProject`'s
 * own rule, one level up).
 */
function writeLiveDocumentRecord<T extends LiveDocumentCarrier>(
  project: T,
  record: LiveDocumentRecord,
): T {
  const aside = record.setAsideIds ?? []
  const reasons = record.reasons ?? {}
  const anyReason = Object.keys(reasons).length > 0
  if (record.liveId === undefined && aside.length === 0 && !anyReason) {
    if (project.metadata?.[PROJECT_LIVE_DOCUMENT_KEY] === undefined) return project
    const metadata = { ...project.metadata }
    delete metadata[PROJECT_LIVE_DOCUMENT_KEY]
    return { ...project, metadata }
  }
  const stored: LiveDocumentRecord = {
    ...(record.liveId === undefined ? {} : { liveId: record.liveId }),
    ...(aside.length === 0 ? {} : { setAsideIds: aside }),
    ...(anyReason ? { reasons } : {}),
  }
  return { ...project, metadata: { ...project.metadata, [PROJECT_LIVE_DOCUMENT_KEY]: stored } }
}

/**
 * File a document under a project — the "Move to" move, as a pure value change.
 *
 * Moving it back to the DEFAULT project deletes the key rather than storing the
 * default id, so an unfiled document is byte-identical to one written before projects
 * existed. That is what makes the move fully reversible: undoing it leaves nothing
 * behind to prove it ever happened.
 *
 * Returns the SAME reference (no-op) when the document is already there, so a caller
 * can skip the write. Deliberately does NOT stamp `updatedAt`: filing a piece on a
 * different shelf is not writing, and it must not push the document to the top of a
 * "last updated" list.
 */
export function fileDocumentInProject<T extends object>(
  doc: ProjectFiled<T>,
  projectId: string,
): ProjectFiled<T> {
  if (projectIdOf(doc) === projectId) return doc
  const next: ProjectFiled<T> = { ...doc }
  if (isDefaultProject(projectId)) delete next.projectId
  else next.projectId = projectId
  return next
}
