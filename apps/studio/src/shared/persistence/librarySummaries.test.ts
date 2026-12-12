import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type StudioDocument } from '@katib/core'
import { DOCUMENTS_STORE, PROJECTS_STORE, getDb } from './db'
import { createIndexedDbRepository } from './indexeddbRepo'
import { createLocalStorageRepository } from './localStorageRepo'
import { createIndexedDbProjectRepository, createLocalStorageProjectRepository } from './projectsStore'
import { readableProjects, readableSummaries, readableSummary } from './librarySummaries'
import { TRASH_KEY, listTrash, trashSummaries } from './trashStore'

/**
 * One record the library cannot read is left out of the list and left where it is, in every
 * store the library lists (roadmap row L13): until then one such record threw for all of them.
 */
function doc(id: string, updatedAt: string, overrides: Record<string, unknown> = {}): StudioDocument {
  return {
    id,
    title: `Title of ${id}`,
    formatId: 'format.long-video',
    status: 'draft',
    sections: [{ id: `${id}-s1`, title: 'Opening', body: 'one two three' }],
    createdAt: updatedAt,
    updatedAt,
    ...overrides,
  }
}

/** Records as a store can really hold them: each lacks something the list reads. */
const UNREADABLE: Record<string, unknown>[] = [
  { id: 'no-change-time', title: 'x', sections: [] },
  { id: 'no-sections', title: 'x', updatedAt: '2026-01-03T00:00:00.000Z' },
  { id: 'no-title', sections: [], updatedAt: '2026-01-03T00:00:00.000Z' },
  { id: 'a-section-with-no-body', title: 'x', updatedAt: '2026-01-03T00:00:00.000Z', sections: [{ id: 's' }] },
]

beforeEach(() => {
  localStorage.clear()
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

// Vitest 4 hands back the same spy when a method is spied again, so each test restores it.
afterEach(() => {
  vi.restoreAllMocks()
})

describe('the rows of what a store holds', () => {
  it('lists the readable records newest first and names the rest to the console', () => {
    const rows = readableSummaries([doc('older', '2026-01-01T00:00:00.000Z'), ...UNREADABLE, null, 'text', doc('newer', '2026-01-02T00:00:00.000Z')])
    expect(rows.map((row) => row.id)).toEqual(['newer', 'older'])
    expect(rows[0]).toMatchObject({ title: 'Title of newer', wordCount: 3 })
    expect(console.error).toHaveBeenCalledWith('Documents the library could not read were left out of the list', [
      'no-change-time',
      'no-sections',
      'no-title',
      'a-section-with-no-body',
      '(no id)',
      '(no id)',
    ])
  })

  it('says nothing when every record reads', () => {
    expect(readableSummaries([doc('only', '2026-01-01T00:00:00.000Z')])).toHaveLength(1)
    expect(console.error).not.toHaveBeenCalled()
    expect(readableSummary(UNREADABLE[0])).toBeNull()
  })
})

describe('the IndexedDB library', () => {
  it('lists around a record it cannot read, and keeps that record', async () => {
    const repository = createIndexedDbRepository()
    await repository.save(doc('good', '2026-01-01T00:00:00.000Z'))
    const db = await getDb()
    for (const record of UNREADABLE) await db.put(DOCUMENTS_STORE, record as unknown as StudioDocument)

    expect((await repository.list()).map((row) => row.id)).toEqual(['good'])
    // Nothing was deleted or rewritten: each is still there, as it was written.
    for (const record of UNREADABLE) expect(await repository.get(record.id as string)).toEqual(record)
  })

  it('lists the projects around a record it cannot read, and keeps that record', async () => {
    const projects = createIndexedDbProjectRepository()
    const good = { id: 'p-good', title: 'Good', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z', documentIds: [], sharedMaterials: [] }
    await projects.save(good)
    const db = await getDb()
    await db.put(PROJECTS_STORE, { id: 'p-bad', title: 'No dates, no list' } as never)

    expect(await projects.list()).toEqual([good])
    expect(await db.get(PROJECTS_STORE, 'p-bad')).toEqual({ id: 'p-bad', title: 'No dates, no list' })
  })
})

describe('the localStorage library', () => {
  it('lists around a record it cannot read, and keeps that record', async () => {
    localStorage.setItem('katib.documents.v1', JSON.stringify({ good: doc('good', '2026-01-01T00:00:00.000Z'), bad: UNREADABLE[0] }))
    const repository = createLocalStorageRepository()
    expect((await repository.list()).map((row) => row.id)).toEqual(['good'])
    expect(await repository.get('bad')).toEqual(UNREADABLE[0])
  })

  it('lists the projects around a record it cannot read', async () => {
    const good = { id: 'p-good', title: 'Good', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z', documentIds: [], sharedMaterials: [] }
    localStorage.setItem('katib.projects.v1', JSON.stringify({ good, bad: { id: 'p-bad' } }))
    expect(await createLocalStorageProjectRepository().list()).toEqual([good])
    expect(readableProjects([good, null, 7])).toEqual([good])
  })
})

describe('the Trash', () => {
  it('lists around a record with no document or no time, and keeps both', () => {
    const good = { id: 'good', deletedAt: '2026-02-02T00:00:00.000Z', state: 'trashed', document: doc('good', '2026-01-01T00:00:00.000Z'), versions: [], cuts: [], takes: { anchors: [], takes: [] } }
    const records = {
      good,
      'no-document': { id: 'no-document', deletedAt: '2026-02-03T00:00:00.000Z', state: 'trashed' },
      'no-time': { id: 'no-time', state: 'trashed', document: doc('no-time', '2026-01-01T00:00:00.000Z') },
    }
    localStorage.setItem(TRASH_KEY, JSON.stringify(records))

    expect(trashSummaries().map((row) => [row.id, row.deletedAt])).toEqual([
      ['good', '2026-02-02T00:00:00.000Z'],
      ['no-time', ''],
    ])
    expect(listTrash()).toHaveLength(3)
    expect(JSON.parse(localStorage.getItem(TRASH_KEY)!)).toEqual(records)
  })
})
