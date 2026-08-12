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
