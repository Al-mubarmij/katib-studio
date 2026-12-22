import 'fake-indexeddb/auto'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { type StudioDocument } from '@katib/core'
import { createIndexedDbRepository } from './indexeddbRepo'

/**
 * The adapter memoises ONE connection for the whole process, so every repo
 * instance shares the same fake-indexeddb store. We clear it through the public
 * API before each test to keep them independent.
 */
const repo = createIndexedDbRepository()

function makeDoc(overrides: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id: 'doc-1',
    title: 'A Sample',
    formatId: 'short-story',
    status: 'draft',
    sections: [
      { id: 's1', title: 'Opening', body: 'one two three' },
      { id: 's2', title: 'Turn', body: 'four five' },
    ],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

beforeEach(async () => {
  const existing = await repo.list()
  for (const summary of existing) {
    await repo.delete(summary.id)
  }
})

describe('createIndexedDbRepository', () => {
  it('roundtrips a document through save then get', async () => {
    const doc = makeDoc()
    await repo.save(doc)
    const loaded = await repo.get(doc.id)
    expect(loaded).toEqual(doc)
  })

  it('returns undefined for a missing id', async () => {
    expect(await repo.get('does-not-exist')).toBeUndefined()
  })

  it('replaces the document on a second save with the same id', async () => {
    await repo.save(makeDoc({ title: 'First' }))
    await repo.save(makeDoc({ title: 'Second' }))
    const loaded = await repo.get('doc-1')
    expect(loaded?.title).toBe('Second')
    expect(await repo.list()).toHaveLength(1)
  })

  it('summarises with the correct word count', async () => {
    // Bodies: "one two three" (3) + "four five" (2) = 5 words.
    await repo.save(makeDoc())
    const [summary] = await repo.list()
    expect(summary).toEqual({
      id: 'doc-1',
      title: 'A Sample',
      formatId: 'short-story',
      status: 'draft',
      updatedAt: '2026-01-01T00:00:00.000Z',
      wordCount: 5,
    })
  })

  it('lists summaries newest-updated first', async () => {
    await repo.save(makeDoc({ id: 'old', updatedAt: '2026-01-01T00:00:00.000Z' }))
    await repo.save(makeDoc({ id: 'newest', updatedAt: '2026-06-01T00:00:00.000Z' }))
    await repo.save(makeDoc({ id: 'middle', updatedAt: '2026-03-01T00:00:00.000Z' }))

    const ids = (await repo.list()).map((s) => s.id)
    expect(ids).toEqual(['newest', 'middle', 'old'])
  })

  it('deletes a document', async () => {
    const doc = makeDoc()
    await repo.save(doc)
    await repo.delete(doc.id)
    expect(await repo.get(doc.id)).toBeUndefined()
    expect(await repo.list()).toHaveLength(0)
  })
})

describe('a record the browser cannot read back', () => {
  it('leaves that record out and lists the rest, when the whole read fails', async () => {
    await repo.save(makeDoc({ id: 'good' }))
    await repo.save(makeDoc({ id: 'broken' }))
    // The shape Chrome gives when the file behind one large record is gone.
    const unreadable = () => {
      throw new DOMException('Failed to read large IndexedDB value', 'UnknownError')
    }
    const realGet: IDBObjectStore['get'] = Reflect.get(IDBObjectStore.prototype, 'get')
    const getAll = vi.spyOn(IDBObjectStore.prototype, 'getAll').mockImplementation(unreadable)
    const get = vi.spyOn(IDBObjectStore.prototype, 'get').mockImplementation(function (this: IDBObjectStore, key: IDBValidKey | IDBKeyRange) {
      return key === 'broken' ? unreadable() : realGet.call(this, key)
    })
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      expect((await repo.list()).map((row) => row.id)).toEqual(['good'])
      expect(quiet).toHaveBeenCalled()
    } finally {
      quiet.mockRestore()
      getAll.mockRestore()
      get.mockRestore()
    }
    expect((await repo.list()).map((row) => row.id).sort()).toEqual(['broken', 'good'])
  })

  it('fails the read when not one record can be read, never an empty list', async () => {
    await repo.save(makeDoc({ id: 'one' }))
    await repo.save(makeDoc({ id: 'two' }))
    const unreadable = () => {
      throw new DOMException('Failed to read large IndexedDB value', 'UnknownError')
    }
    const getAll = vi.spyOn(IDBObjectStore.prototype, 'getAll').mockImplementation(unreadable)
    const get = vi.spyOn(IDBObjectStore.prototype, 'get').mockImplementation(unreadable)
    try {
      await expect(repo.list()).rejects.toThrow('Failed to read large IndexedDB value')
    } finally {
      getAll.mockRestore()
      get.mockRestore()
    }
    expect(await repo.list()).toHaveLength(2)
  })
})
