/**
 * THE BYTES OF THE FILES MATERIALS KEEP (ADR 0244 §1).
 *
 * A material made from a file keeps the file as it was received. Its name, type and size
 * ride in the document (`MaterialItem.file`); the bytes are kept here, under the key the
 * document names, in the studio's one IndexedDB database (`db.ts`, `materialFiles`).
 *
 * A key is minted once and never names other bytes. So:
 *
 *  - `put` writes bytes under a key just minted, and `putIfAbsent` writes bytes that
 *    arrive under a key already named (a `.ktb` brought in). What is here already stays:
 *    an import only adds (ADR 0012), and the two are the same bytes by construction.
 *  - Nothing here deletes. Removing a material is undone with ⌘Z, and a History version,
 *    a copy of the document or an older version kept as its own material can still name
 *    the key, so the bytes stay. A file whose every material is gone for good keeps its
 *    room until the browser's own storage for the studio is cleared.
 *
 * The bytes are an ArrayBuffer, not a Blob. IndexedDB keeps either in every browser, but
 * an ArrayBuffer reads back as itself everywhere, the in-memory IndexedDB the tests run
 * on included, which hands a stored Blob back as a plain object.
 */
import { getDb, MATERIAL_FILES_STORE, type StoredMaterialFile } from './db'

export type { StoredMaterialFile } from './db'

export interface MaterialFileStore {
  put: (key: string, file: StoredMaterialFile) => Promise<void>
  /** Writes the bytes only when nothing is kept under this key yet. */
  putIfAbsent: (key: string, file: StoredMaterialFile) => Promise<void>
  get: (key: string) => Promise<StoredMaterialFile | null>
  /** Whether bytes are kept under this key, without reading them. */
  has: (key: string) => Promise<boolean>
}

export function createBrowserMaterialFiles(): MaterialFileStore {
  return {
    async put(key, file) {
      const db = await getDb()
      await db.put(MATERIAL_FILES_STORE, file, key)
    },
    async putIfAbsent(key, file) {
      const db = await getDb()
      const tx = db.transaction(MATERIAL_FILES_STORE, 'readwrite')
      if ((await tx.store.getKey(key)) === undefined) await tx.store.put(file, key)
      await tx.done
    },
    async get(key) {
      const db = await getDb()
      return (await db.get(MATERIAL_FILES_STORE, key)) ?? null
    },
    async has(key) {
      const db = await getDb()
      return (await db.getKey(MATERIAL_FILES_STORE, key)) !== undefined
    },
  }
}

/** The same, held in memory: a browser with no IndexedDB, and the tests. */
export function createMemoryMaterialFiles(): MaterialFileStore {
  const files = new Map<string, StoredMaterialFile>()
  // A copy in and a copy out, as IndexedDB's structured clone gives: nothing a caller
  // does to its buffer afterwards reaches what is kept.
  const copy = (file: StoredMaterialFile): StoredMaterialFile => ({ type: file.type, bytes: file.bytes.slice(0) })
  return {
    put(key, file) {
      files.set(key, copy(file))
      return Promise.resolve()
    },
    putIfAbsent(key, file) {
      if (!files.has(key)) files.set(key, copy(file))
      return Promise.resolve()
    },
    get(key) {
      const file = files.get(key)
      return Promise.resolve(file ? copy(file) : null)
    },
    has(key) {
      return Promise.resolve(files.has(key))
    },
  }
}
