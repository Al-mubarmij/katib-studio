import {
  projectTypeIdOf,
  type DocumentRepository,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import {
  eraseTrashPermanently,
  moveToTrash,
  restoreFromTrash,
} from './trashStore'
import { readJsonStrict, writeJsonVerified } from './verifiedLocalStore'

export const PROJECT_TRASH_KEY = 'katib.projectTrash.v1'

/**
 * A PROJECT in durable Trash — the sibling of `TrashRecord`, and new code rather than a
 * relabelling (`reference/build-wave-grounding-2026-08-27.md` §G15).
 *
 * Documents have had a real soft-delete since Trash shipped; projects never did. A
 * project could only be deleted once it was EMPTY, so a project that still held work
 * could not be removed at all — see `deleteProjectAction` in `StudioProvider.tsx` and
 * ADR 0141 for what that actually looked like on screen.
 *
 * The record holds the project itself, so nothing about it has to be reconstructed, plus
 * the two lists that keep Restore honest:
 *
 *  · `documentIds` — documents that were LIVE in the project and went to Trash WITH it.
 *    Restore brings them back, because the writer never threw THEM away.
 *  · `keptInTrashIds` — documents already sitting in Trash when the project went. They
 *    STAY in Trash when the project comes back: the writer deleted those on purpose, and
 *    a Restore that resurrected them would undo a decision nobody asked to undo.
 *
 * Both lists are erased together by `eraseProjectPermanently`, which is what stops a
 * document being stranded in Trash naming a project that no longer exists anywhere — the
 * orphan the front door's old delete guard was written against (ADR 0049).
 *
 * READ-FORWARD: `readJsonStrict` is a plain parse and validates nothing, so a record
 * written by an older build (or hand-edited since) can be missing any field. Every read
 * below tolerates that — a missing `deletedAt` reads as an empty string and prints no
 * time rather than inventing one (ADR 0004); a missing id list reads as empty. Nothing is
 * migrated and nothing is rewritten to make that true.
 */
export interface ProjectTrashRecord {
  id: string
  deletedAt: string
  /** Mirrors `TrashRecord.state` — see `recoverProjectTrash` for the window it closes. */
  state: 'prepared' | 'trashed'
  project: Project
  /** Live documents that went to Trash with the project. Restore brings these back. */
  documentIds: string[]
  /** Documents already in Trash when the project went. Restore leaves these in Trash. */
  keptInTrashIds: string[]
}

/** A trashed project as the Trash page lists it — plain facts, no pack knowledge here. */
export interface ProjectTrashSummary {
  id: string
  title: string
  /** The production kind's id, for the page to resolve to a label (ADR 0002). */
  typeId: string | null
  deletedAt: string
  /** How many documents are in Trash under it — both lists, because both are in there. */
  documentCount: number
}

function readAll(): Record<string, ProjectTrashRecord> {
  return readJsonStrict(PROJECT_TRASH_KEY, {})
}

function writeAll(records: Record<string, ProjectTrashRecord>): void {
  writeJsonVerified(PROJECT_TRASH_KEY, records)
}

/** The id lists, read forward: anything that is not an array of strings reads as empty. */
function idsOf(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return raw.filter((id): id is string => typeof id === 'string')
}

export function listProjectTrash(): ProjectTrashRecord[] {
  return Object.values(readAll()).sort((a, b) =>
    (typeof b.deletedAt === 'string' ? b.deletedAt : '').localeCompare(
      typeof a.deletedAt === 'string' ? a.deletedAt : '',
    ),
  )
}

export function projectTrashSummaries(): ProjectTrashSummary[] {
  return listProjectTrash().map((record) => ({
    id: record.id,
    title: record.project?.title ?? '',
    typeId: typeOf(record.project),
    deletedAt: typeof record.deletedAt === 'string' ? record.deletedAt : '',
    documentCount: idsOf(record.documentIds).length + idsOf(record.keptInTrashIds).length,
  }))
}

/**
 * The stored production kind. `projectTypeIdOf` is core's own reader and is already
 * defensive about the bag; the `?? {}` covers the one thing it does not — a record whose
 * `project` never made it to disk at all.
 */
function typeOf(project: Project | undefined): string | null {
  return projectTypeIdOf(project ?? {})
}

/**
 * Delete a project by moving it — and the work inside it — to Trash.
 *
 * THE ORDER IS THE SAFETY, and it is chosen so that a crash at any point leaves work
 * findable and nothing orphaned:
 *
 *  1. the live documents go to Trash first, each through `moveToTrash` itself (which is
 *     already read-back verified and already recovered by `recoverTrash`) — a crash here
 *     leaves a project that is still live holding fewer documents, with the rest sitting
 *     in Trash under a project that still exists. Ordinary state, nothing lost;
 *  2. the project's own record is written to the project Trash, marked `prepared`;
 *  3. the project record is deleted from its store, and the Trash record is marked
 *     `trashed`. The window between 2 and 3 is the only inconsistent state possible, and
 *     `recoverProjectTrash` finishes it forward on the next load.
 *
 * `.ktb` archives are untouched by any of this: an export reads the projects store and
 * the documents store, and a trashed project is in neither.
 */
export async function moveProjectToTrash(
  project: Project,
  documents: StudioDocument[],
  keptInTrashIds: readonly string[],
  repository: DocumentRepository,
  projects: ProjectRepository,
  deletedAt: string,
): Promise<void> {
  for (const document of documents) await moveToTrash(document, repository, deletedAt)

  const records = readAll()
  const record: ProjectTrashRecord = {
    id: project.id,
    deletedAt,
    state: 'prepared',
    project: structuredClone(project),
    documentIds: documents.map((document) => document.id),
    keptInTrashIds: [...keptInTrashIds],
  }
  records[project.id] = record
  writeAll(records)

  await projects.delete(project.id)
  if ((await projects.list()).some((stored) => stored.id === project.id)) {
    throw new Error('project remained after Trash move')
  }
  records[project.id] = { ...record, state: 'trashed' }
  writeAll(records)
}

/**
 * Finish an interrupted project-Trash move. The record already holds the whole project,
 * so the honest completion is FORWARD — delete the live record the move was about to
 * remove — rather than backward, which would have to re-file documents that are already
 * in Trash. Deleting an id the store no longer has is a no-op, so this is safe to run on
 * every load, which is what `recoverLifecycle` does.
 */
export async function recoverProjectTrash(projects: ProjectRepository): Promise<void> {
  const records = readAll()
  let changed = false
  for (const [id, record] of Object.entries(records)) {
    if (record.state !== 'prepared') continue
    await projects.delete(id)
    records[id] = { ...record, state: 'trashed' }
    changed = true
  }
  if (changed) writeAll(records)
}

/**
 * Put a trashed project back, with the documents that went down with it — and only
 * those. Read-back verified against the projects store the same way `restoreFromTrash`
 * verifies a document, so a restore that did not actually land keeps its Trash record
 * instead of quietly reporting success.
 */
export async function restoreProjectFromTrash(
  id: string,
  repository: DocumentRepository,
  projects: ProjectRepository,
): Promise<void> {
  const records = readAll()
  const record = records[id]
  if (!record) return

  await projects.save(record.project)
  if (!(await projects.list()).some((stored) => stored.id === id)) {
    throw new Error('restored project could not be verified')
  }
  for (const documentId of idsOf(record.documentIds)) {
    await restoreFromTrash(documentId, repository)
  }
  delete records[id]
  writeAll(records)
}

/**
 * Erase a trashed project for good — and everything of its own that is in Trash, both
 * the documents that went down with it and the ones already in there. Anything else
 * would leave a document in Trash whose project can never come back, which is exactly
 * the orphan this feature exists to stop.
 */
export function eraseProjectPermanently(id: string): void {
  const records = readAll()
  const record = records[id]
  if (!record) return
  for (const documentId of [...idsOf(record.documentIds), ...idsOf(record.keptInTrashIds)]) {
    eraseTrashPermanently(documentId)
  }
  delete records[id]
  writeAll(records)
}

/** The ids of every project currently in Trash — the Trash page's own fold rule. */
export function trashedProjectIds(): Set<string> {
  return new Set(Object.keys(readAll()))
}
