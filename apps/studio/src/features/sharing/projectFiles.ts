/**
 * A PROJECT'S KEPT FILES, BETWEEN THIS DEVICE AND THE SERVER (ADR 0244 §1, ADR 0248 points 4
 * and 5, ADR 0249 point 8). The server keeps a material's file under its project's id
 * (`apps/share/src/projectRoom.ts`, `storedFileKey`), so a project can read only its own. Two
 * acts follow from that, each the same wherever it runs:
 *
 *  - A project that arrives on the account already naming files (a project moved there, a
 *    duplicate, a project brought in from a `.ktb`) has none of them in its own place until a
 *    device that holds them sends them: `sendFilesToServer`, which the move runs before this
 *    device lets its own copy go (`sharedProjectsEngine.ts`, `adoptOpen`).
 *  - A copy made of a project on the account (a duplicate, a downloaded copy) and a material
 *    opened on a device that never held its file need the bytes from the project's place:
 *    `filesFromServer`, this device's store with a key it does not hold fetched and kept, as
 *    opening a material already did (MB-3).
 *
 * Loaded on demand, with the sharing client, never for a writer who does not sign in.
 */
import type { MaterialFileStore, StoredMaterialFile } from '@/shared/persistence/materialFilesStore'
import { fetchMaterialFile, uploadMaterialFile } from './sharingClient'

/**
 * This device's store for project `sharedId`: a key this device holds is read here; one it does
 * not is fetched from the project's place on the server and kept here for next time. `null` when
 * neither has it (this device is offline, or the server holds no such file for the project).
 */
export function filesFromServer(store: MaterialFileStore, sharedId: string): MaterialFileStore {
  return {
    put: (key, file) => store.put(key, file),
    putIfAbsent: (key, file) => store.putIfAbsent(key, file),
    has: (key) => store.has(key),
    delete: (key) => store.delete(key),
    async get(key) {
      const kept = await store.get(key)
      if (kept) return kept
      const fetched = await fetchMaterialFile(sharedId, key)
      if (!fetched) return null
      const stored: StoredMaterialFile = { type: fetched.type, bytes: fetched.bytes }
      await store.putIfAbsent(key, stored)
      return stored
    },
  }
}

/**
 * How sending a project's files went. `ok: false`: the server could not be reached, so nothing
 * of the project here may be let go yet; the same files sent again are kept once. `withheld`: a
 * file the account had no room for stays on this device only, in the limit's own sentence.
 */
export type FilesSent = { ok: true; withheld: string | null } | { ok: false }

/**
 * Every file of `keys` this device holds, sent to project `sharedId`'s place on the server, one
 * at a time. A key this device does not hold is not its to send, and a file the server refuses
 * for a reason that is not a limit (a role that may not add files) is left as it is.
 */
export async function sendFilesToServer(sharedId: string, keys: readonly string[], store: MaterialFileStore): Promise<FilesSent> {
  let withheld: string | null = null
  for (const key of keys) {
    const kept = await store.get(key)
    if (!kept) continue
    const answer = await uploadMaterialFile(sharedId, key, kept.bytes, kept.type)
    if (answer.ok || answer.reason === 'refused') continue
    if (answer.reason === 'unreachable') return { ok: false }
    withheld ??= answer.message
  }
  return { ok: true, withheld }
}
