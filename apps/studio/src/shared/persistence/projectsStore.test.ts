import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  createProject,
  DEFAULT_PROJECT_ID,
  DEFAULT_PROJECT_TITLE,
  groupDocumentsByProject,
  withDefaultProject,
  type DocumentSummary,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { createIndexedDbRepository } from './indexeddbRepo'
import {
  createIndexedDbProjectRepository,
  createLocalStorageProjectRepository,
} from './projectsStore'

const NOW = '2026-08-12T00:00:00.000Z'

/**
 * Both adapters must behave identically — that is the whole point of the port
 * (ADR 0011), and ADR 0008 forbids shipping one half of a pair. So the same suite is
 * run against each, and a difference between them fails the build.
 */
const ADAPTERS: [string, () => ProjectRepository][] = [
  ['IndexedDB', createIndexedDbProjectRepository],
  ['localStorage', createLocalStorageProjectRepository],
]

for (const [name, make] of ADAPTERS) {
  describe(`projects store — ${name}`, () => {
    const repo = make()

    beforeEach(async () => {
      localStorage.clear()
      for (const p of await repo.list()) await repo.delete(p.id)
    })

    it('starts EMPTY — loading the app never seeds a default project', async () => {
      expect(await repo.list()).toEqual([])
    })

    it('supplies the default project at read time, so the writer always has one', async () => {
      const projects = withDefaultProject(await repo.list(), NOW)
      expect(projects).toHaveLength(1)
      expect(projects[0]?.id).toBe(DEFAULT_PROJECT_ID)
      expect(projects[0]?.title).toBe(DEFAULT_PROJECT_TITLE)
    })

    it('roundtrips a project through save then list', async () => {
      const project = createProject({ id: 'series', now: NOW, title: 'The Column' })
      await repo.save(project)
      expect(await repo.list()).toEqual([project])
    })

    it('replaces on a second save with the same id (a rename)', async () => {
      await repo.save(createProject({ id: 'series', now: NOW, title: 'Old name' }))
      await repo.save(createProject({ id: 'series', now: NOW, title: 'New name' }))
      const all = await repo.list()
      expect(all).toHaveLength(1)
      expect(all[0]?.title).toBe('New name')
    })

    it('stores the DEFAULT project record, and the reader gives it its one name (ADR 0262)', async () => {
      await repo.save(createProject({ id: DEFAULT_PROJECT_ID, now: NOW, title: 'Longform' }))
      const projects = withDefaultProject(await repo.list(), NOW)
      expect(projects).toHaveLength(1)
      expect(projects[0]?.id).toBe(DEFAULT_PROJECT_ID)
      expect(projects[0]?.title).toBe('Notebook')
    })

    it('deletes a project record', async () => {
      await repo.save(createProject({ id: 'series', now: NOW }))
      await repo.delete('series')
      expect(await repo.list()).toEqual([])
    })
  })
}

/**
 * The migration, end to end against the REAL stores: documents written before
 * projects existed carry no `projectId`, and they must still all be visible — in the
 * default project — with nothing on disk rewritten.
 */
describe('lossless migration of a pre-projects library', () => {
  const documents = createIndexedDbRepository()
  const projects = createIndexedDbProjectRepository()

  function oldDoc(id: string, updatedAt: string): StudioDocument {
    return {
      id,
      title: id,
      formatId: 'short-story',
      status: 'draft',
      sections: [{ id: `${id}-s1`, title: 'Opening', body: 'some words here' }],
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt,
    }
  }

  beforeEach(async () => {
    for (const s of await documents.list()) await documents.delete(s.id)
    for (const p of await projects.list()) await projects.delete(p.id)
  })

  it('shows every old document under the default project, and rewrites nothing', async () => {
    const a = oldDoc('a', '2026-03-01T00:00:00.000Z')
    const b = oldDoc('b', '2026-01-01T00:00:00.000Z')
    await documents.save(a)
    await documents.save(b)

    const list = await documents.list()
    const groups = groupDocumentsByProject(list, withDefaultProject(await projects.list(), NOW))

    expect(groups).toHaveLength(1)
    expect(groups[0]?.project.id).toBe(DEFAULT_PROJECT_ID)
    expect(groups[0]?.documents.map((d) => d.id)).toEqual(['a', 'b'])
    // Untouched on disk — byte-for-byte the documents that were saved.
    expect(await documents.get('a')).toEqual(a)
    expect(await documents.get('b')).toEqual(b)
    // And still nothing in the projects store: the default costs no storage.
    expect(await projects.list()).toEqual([])
  })

  it('carries projectId into the library summary so grouping needs no full load', async () => {
    await documents.save({ ...oldDoc('a', NOW), projectId: 'series' })
    const summary = (await documents.list()).find((s) => s.id === 'a')
    expect(summary?.projectId).toBe('series')
  })

  it('an old document keeps NO projectId key at all (no residue)', async () => {
    await documents.save(oldDoc('a', NOW))
    const summaries: DocumentSummary[] = await documents.list()
    expect(summaries[0]?.projectId).toBeUndefined()
    expect(Object.hasOwn((await documents.get('a')) ?? {}, 'projectId')).toBe(false)
  })
})
