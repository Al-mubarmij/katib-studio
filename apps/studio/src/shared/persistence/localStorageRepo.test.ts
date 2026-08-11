import { beforeEach, describe, expect, it } from 'vitest'
import { type StudioDocument } from '@katib/core'
import { createLocalStorageRepository } from './localStorageRepo'

function doc(id: string, updatedAt: string, body = ''): StudioDocument {
  return {
    id,
    title: `Doc ${id}`,
    formatId: 'format.long-video',
    status: 'draft',
    sections: [{ id: `${id}-s1`, title: 'Hook', body }],
    createdAt: updatedAt,
    updatedAt,
  }
}

describe('localStorage repository (the always-available fallback)', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('saves and gets a document back', async () => {
    const repo = createLocalStorageRepository()
    await repo.save(doc('a', '2026-01-01T00:00:00.000Z', 'one two three'))
    const got = await repo.get('a')
    expect(got?.id).toBe('a')
    expect(got?.sections[0]?.body).toBe('one two three')
  })

  it('returns undefined for a missing id', async () => {
    const repo = createLocalStorageRepository()
    expect(await repo.get('nope')).toBeUndefined()
  })

  it('lists summaries newest-updated first with correct word counts', async () => {
    const repo = createLocalStorageRepository()
    await repo.save(doc('a', '2026-01-01T00:00:00.000Z', 'one two'))
    await repo.save(doc('b', '2026-02-01T00:00:00.000Z', 'one two three four'))
    const list = await repo.list()
    expect(list.map((d) => d.id)).toEqual(['b', 'a'])
    expect(list[0]?.wordCount).toBe(4)
    expect(list[1]?.wordCount).toBe(2)
  })

  it('deletes a document', async () => {
    const repo = createLocalStorageRepository()
    await repo.save(doc('a', '2026-01-01T00:00:00.000Z'))
    await repo.delete('a')
    expect(await repo.get('a')).toBeUndefined()
    expect(await repo.list()).toHaveLength(0)
  })
})
