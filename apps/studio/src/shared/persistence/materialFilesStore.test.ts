import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { openDB } from 'idb'
import {
  BACKUP_HANDLE_STORE,
  DB_NAME,
  DOCUMENTS_STORE,
  MATERIAL_FILES_STORE,
  PROJECTS_STORE,
  getDb,
} from './db'
import { createBrowserMaterialFiles, createMemoryMaterialFiles, type MaterialFileStore } from './materialFilesStore'

const bytes = (...values: number[]): ArrayBuffer => new Uint8Array(values).buffer
const read = (buffer: ArrayBuffer | undefined): number[] => [...new Uint8Array(buffer ?? new ArrayBuffer(0))]

/**
 * The v3 → v4 upgrade (ADR 0244 §1), proved the way `db.test.ts` proves v2 → v3: the same
 * database is opened by hand at v3 first, as a writer's browser holds it, and then the real
 * module opens it and runs the real upgrade. `getDb()` keeps one connection per module
 * instance, so this file does it once, first.
 */
describe('the v3 → v4 schema upgrade (ADR 0244 §1)', () => {
  it('adds materialFiles without touching an existing v3 library', async () => {
    const v3 = await openDB(DB_NAME, 3, {
      upgrade(db) {
        db.createObjectStore(DOCUMENTS_STORE, { keyPath: 'id' })
        db.createObjectStore(PROJECTS_STORE, { keyPath: 'id' })
        db.createObjectStore(BACKUP_HANDLE_STORE)
      },
    })
    await v3.put(DOCUMENTS_STORE, { id: 'doc-1', title: 'Pre-existing', sections: [] })
    v3.close()

    const db = await getDb()
    expect([...db.objectStoreNames]).toEqual(
      expect.arrayContaining([DOCUMENTS_STORE, PROJECTS_STORE, BACKUP_HANDLE_STORE, MATERIAL_FILES_STORE]),
    )
    expect(await db.get(DOCUMENTS_STORE, 'doc-1')).toEqual({ id: 'doc-1', title: 'Pre-existing', sections: [] })
  })
})

const stores: [string, () => MaterialFileStore][] = [
  ['in IndexedDB', createBrowserMaterialFiles],
  ['in memory', createMemoryMaterialFiles],
]

describe.each(stores)('the kept bytes, %s (ADR 0244 §1)', (_where, create) => {
  it('gives back the bytes and the type kept under a key, and nothing for a key it does not hold', async () => {
    const store = create()
    await store.put('file-1', { type: 'application/pdf', bytes: bytes(37, 80, 68, 70) })
    const kept = await store.get('file-1')
    expect(kept?.type).toBe('application/pdf')
    expect(read(kept?.bytes)).toEqual([37, 80, 68, 70])
    expect(await store.get('no-such-key')).toBeNull()
  })

  it('keeps what it holds when the same key arrives again from a file brought in', async () => {
    const store = create()
    await store.put('file-2', { type: 'image/png', bytes: bytes(1, 2, 3) })
    await store.putIfAbsent('file-2', { type: 'image/png', bytes: bytes(9, 9, 9) })
    await store.putIfAbsent('file-3', { type: 'text/plain', bytes: bytes(4) })
    expect(read((await store.get('file-2'))?.bytes)).toEqual([1, 2, 3])
    expect(read((await store.get('file-3'))?.bytes)).toEqual([4])
  })

  it('keeps its own copy: a buffer changed after it was kept changes nothing kept', async () => {
    const store = create()
    const buffer = bytes(5, 6)
    await store.put('file-4', { type: '', bytes: buffer })
    new Uint8Array(buffer)[0] = 0
    expect(read((await store.get('file-4'))?.bytes)).toEqual([5, 6])
  })
})
