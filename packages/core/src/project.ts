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
import { type MaterialItem } from './document'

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
   * Free-form forward-compat bag (mirrors the optional-field posture of
   * `materials?` / `parentId?`). Optional so projects saved before a given key
   * existed still load fine.
   */
  metadata?: Record<string, unknown>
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

/* ---- The default project: where everything lives until it doesn't -----------
 *
 * Surface brief 003's first law is ZERO-STATE INVISIBILITY: with only the default
 * project the library must look EXACTLY as it did before projects existed — no group
 * headers, no project chrome at all. That is only possible if "no project" is a real,
 * named place rather than a special case scattered through the UI, so:
 *
 *  - every document with no `projectId` (which is every document written before this
 *    feature) belongs to the default project. That IS the migration: a read-time
 *    rule, so nothing on disk is rewritten, nothing can be half-migrated, and the
 *    whole thing is reversible by deleting one field;
 *  - the default project need not be STORED at all. `withDefaultProject` supplies it,
 *    so a library that has never heard of projects still has one;
 *  - it can be renamed like any other project (that stores a record), but it can
 *    never be deleted — it is the home unfiled work falls back to.
 */

/** The id of the project every unfiled document belongs to. Never minted, never deleted. */
export const DEFAULT_PROJECT_ID = 'default'

/** What the default project is called until the writer renames it. Plain writer language. */
export const DEFAULT_PROJECT_TITLE = 'Writing'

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
  }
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
 * The full project list as the library must see it: the default project FIRST (taken
 * from the store if the writer has renamed it, otherwise supplied), then every other
 * stored project oldest-first, so a project keeps its place in the list once created.
 * Pure — the input array is never mutated.
 */
export function withDefaultProject(stored: readonly Project[], now = ''): Project[] {
  const storedDefault = stored.find((p) => isDefaultProject(p.id))
  const rest = stored
    .filter((p) => !isDefaultProject(p.id))
    .slice()
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))
  return [storedDefault ?? defaultProject(now), ...rest]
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
export function projectTypeIdOf(project: { metadata?: Record<string, unknown> }): string | null {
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
    const position = new Map(group.project.documentIds.map((id, index) => [id, index]))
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
export function projectIsNamed(project: { metadata?: Record<string, unknown> }): boolean {
  return project.metadata?.[PROJECT_NAMED_KEY] === true
}

/**
 * Is this project worth drawing a shelf for? (N10)
 *
 * Every project the writer MADE is, always — including an empty one, because it is a
 * place to move things to and the only place its own delete lives. That reasoning was
 * already written into the library and it is unchanged here.
 *
 * The DEFAULT project is the one case it does not cover, and the library was applying it
 * to that too. The default project is not a shelf the writer made; it is the fallback an
 * unfiled document resolves to (`projectIdOf`), it cannot be deleted, and nobody chooses
 * to move something into it. Empty, it drew a full card — a name, "No documents", an
 * "Open" into nothing, a "Save a copy" of nothing, and an empty-state box saying
 * "Nothing in here yet." — for a container the writer never asked for.
 *
 * So the rule is the one ADR 0023 already set for the project tree, applied one level up:
 * **never show a container with nothing behind it.** There, a project with no type shows
 * only the nodes it really has; here, the fallback shelf appears once it holds something.
 *
 * Renaming it counts as making it. A writer who names the default project has claimed it,
 * and from then on it behaves like any other — `projectIsNamed` is the same record that
 * decides whether the studio asks for a name at all, so there is one answer to "is this
 * the writer's project" and not two.
 *
 * It lives in core rather than in the library view because it is a fact about a project,
 * and any other surface that lists projects must get the same answer.
 */
export function projectIsWorthShowing(
  project: { id: string; metadata?: Record<string, unknown> },
  held: number,
): boolean {
  if (held > 0) return true
  if (!isDefaultProject(project.id)) return true
  return projectIsNamed(project)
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
