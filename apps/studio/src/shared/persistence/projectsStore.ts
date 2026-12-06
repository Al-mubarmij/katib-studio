/**
 * The projects store — a SIBLING of the documents store, not a layer above it
 * (ADR 0012: the document stays the atom; a project just groups and orders them).
 *
 * Two adapters behind one port, exactly like the documents store: IndexedDB is the
 * real one (same database, same connection — see `db.ts`), and localStorage is the
 * always-available fallback for when IndexedDB is blocked or missing. ADR 0008
 * forbids shipping one half of a pair, so the fallback is WIRED, not just written.
 *
 * Three rules this file keeps, and the reasons they matter:
 *
 *  1. THE DEFAULT PROJECT IS NEVER SEEDED. A library that has never heard of
 *     projects has an empty store, and `withDefaultProject` (in @katib/core) supplies
 *     the default at read time. So loading the app writes nothing, ever, and a writer
 *     who never makes a second project has no project data on disk at all. This is
 *     what makes the migration lossless AND invisible.
 *  2. DELETING A PROJECT NEVER TOUCHES A DOCUMENT. There is no cascade here and there
 *     is no cascade anywhere: the caller only deletes a project once it is empty.
 *  3. A DOCUMENT'S PROJECT LIVES ON THE DOCUMENT (`StudioDocument.projectId`), not in
 *     a list here. One fact, one home — so the two can never drift apart, and a
 *     document can never end up filed in two places or in none.
 */
import { type Project, type ProjectRepository } from '@katib/core'
import { PROJECTS_STORE, readEachRecord, withDb } from './db'
import { readableProjects } from './librarySummaries'

/** The fallback's single localStorage key — mirrors `katib.documents.v1`'s shape. */
const KEY = 'katib.projects.v1'

export function createIndexedDbProjectRepository(): ProjectRepository {
  return {
    async list() {
      // Without a record the list cannot read (`librarySummaries.ts`; L13).
      return readableProjects(await readEachRecord(PROJECTS_STORE))
    },
    async save(project) {
      await withDb((db) => db.put(PROJECTS_STORE, project))
    },
    async delete(id) {
      await withDb((db) => db.delete(PROJECTS_STORE, id))
    },
  }
}

function readAll(): Record<string, Project> {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Record<string, Project>) : {}
  } catch {
    return {}
  }
}

function writeAll(map: Record<string, Project>): void {
  localStorage.setItem(KEY, JSON.stringify(map))
}

export function createLocalStorageProjectRepository(): ProjectRepository {
  return {
    list() {
      return Promise.resolve(readableProjects(Object.values(readAll())))
    },
    save(project) {
      const all = readAll()
      all[project.id] = project
      writeAll(all)
      return Promise.resolve()
    },
    delete(id) {
      const all = readAll()
      delete all[id]
      writeAll(all)
      return Promise.resolve()
    },
  }
}

/**
 * Select the durable projects adapter. IndexedDB is the production store; when it is
 * unavailable (private mode, disabled, or a non-browser context) we fall back to
 * localStorage — the same choice, made the same way, as `createRepository()` for
 * documents, so a writer's projects live wherever their documents live.
 */
export function createProjectRepository(): ProjectRepository {
  const hasIndexedDb = typeof indexedDB !== 'undefined' && indexedDB !== null
  return hasIndexedDb
    ? createIndexedDbProjectRepository()
    : createLocalStorageProjectRepository()
}
