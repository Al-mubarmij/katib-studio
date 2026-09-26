import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { openDB } from 'idb'
import {
  BACKUP_HANDLE_STORE,
  DB_NAME,
  DOCUMENTS_STORE,
  PROJECTS_STORE,
  getDb,
} from './db'

/**
 * The v2 → v3 upgrade (ADR 0115) — additive only, exactly as `db.ts`'s own header
 * comment promises: a fresh `backupHandle` store appears, and nothing already
 * written to `documents`/`projects` is touched, rewritten or re-keyed.
 *
 * `getDb()` memoises one connection per module instance, and every OTHER test file
 * in this directory imports `./db` at its current version already — so the only way to prove
 * the UPGRADE PATH itself (not just the fresh-install shape) is to open the same
 * database by hand at v2 first, exactly as a real browser holding an existing
 * library would have it, then let `getDb()` open it and run the real upgrade.
 */
describe('the v2 → v3 schema upgrade (ADR 0115)', () => {
  it('adds backupHandle without touching an existing v2 library', async () => {
    // Simulate a real writer's existing v2 database: `documents` + `projects` only,
    // one document already in it.
    const v2 = await openDB(DB_NAME, 2, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(DOCUMENTS_STORE)) {
          db.createObjectStore(DOCUMENTS_STORE, { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains(PROJECTS_STORE)) {
          db.createObjectStore(PROJECTS_STORE, { keyPath: 'id' })
        }
      },
    })
    await v2.put(DOCUMENTS_STORE, { id: 'doc-1', title: 'Pre-existing', sections: [] })
    v2.close()

    // The real module, at its real version (`DB_VERSION`), opens the SAME database and must
    // upgrade it — additively — rather than fail or wipe it.
    const db = await getDb()
    expect([...db.objectStoreNames]).toEqual(
      expect.arrayContaining([DOCUMENTS_STORE, PROJECTS_STORE, BACKUP_HANDLE_STORE]),
    )
    const survivor = await db.get(DOCUMENTS_STORE, 'doc-1')
    expect(survivor).toEqual({ id: 'doc-1', title: 'Pre-existing', sections: [] })
  })
})
