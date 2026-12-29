import { isNamedVersion, migrateLegacyMaterials, type DocumentVersion } from '@katib/core'
import { readJsonStrict, writeJsonVerified } from './verifiedLocalStore'

/**
 * Version-history store — the "File → Version history" checkpoint list, kept in
 * localStorage under its OWN key so it stays independent of the document store
 * (`localStorageRepo.ts`) and of whichever adapter (localStorage/IndexedDB) holds
 * the live documents. Mirrors `localStorageRepo.ts`'s single-key/try-catch style:
 * a full or blocked localStorage must never throw and must never break editing —
 * version history is best-effort by design (same posture as `crashBackup.ts`).
 */
export const VERSIONS_KEY = 'katib.versions.v1'

/** Newest versions are kept first (index 0); older ones are dropped past this cap. Also the
 *  most a shared document brings back of its history when it leaves the server (S-8). */
export const MAX_VERSIONS_PER_DOC = 50

/**
 * Every stored version, with each snapshot read FORWARD (ADR 0170): a checkpoint saved
 * before the sources list carries the old single `source` line, and restoring it must
 * not put a document of the old shape back into the editor. `migrateLegacyMaterials`
 * returns the same object when there is nothing to fold, so the ordinary case costs one
 * `Array.isArray` per material and nothing is rewritten in localStorage — the same
 * read-time posture the open path and the `.ktb` reader take.
 */
function readAll(): Record<string, DocumentVersion[]> {
  try {
    const raw = localStorage.getItem(VERSIONS_KEY)
    if (!raw) return {}
    const stored = JSON.parse(raw) as Record<string, DocumentVersion[]>
    const out: Record<string, DocumentVersion[]> = {}
    for (const docId in stored) {
      out[docId] = (stored[docId] ?? []).map((version) => {
        const snapshot = migrateLegacyMaterials(version.snapshot)
        // The change note (ADR 0198) is read FORWARD the same way the snapshot is: a
        // version saved before notes existed has none, and reads as an empty one rather
        // than as `undefined` leaking into a template.
        const note = version.note ?? ''
        if (snapshot === version.snapshot && version.note !== undefined) return version
        return { ...version, snapshot, note }
      })
    }
    return out
  } catch {
    return {}
  }
}

function writeAll(map: Record<string, DocumentVersion[]>): void {
  try {
    localStorage.setItem(VERSIONS_KEY, JSON.stringify(map))
  } catch {
    // A full or blocked localStorage must never break editing — the durable
    // document save already protects the work; version history is best-effort.
  }
}

/** The newest of them, up to the cap: the oldest saves go first, and a version somebody named, or an email as it
 *  was sent, only when there is nothing else to drop. */
function capped(versions: readonly DocumentVersion[]): DocumentVersion[] {
  let over = versions.length - MAX_VERSIONS_PER_DOC
  if (over <= 0) return [...versions]
  const kept = [...versions].reverse().filter((version) => over <= 0 || isNamedVersion(version) || over-- <= 0).reverse()
  return kept.slice(0, MAX_VERSIONS_PER_DOC)
}

/** Record a new version, newest-first, capped at MAX_VERSIONS_PER_DOC. */
export function appendVersion(v: DocumentVersion): void {
  const all = readAll()
  const existing = all[v.docId] ?? []
  all[v.docId] = capped([v, ...existing])
  writeAll(all)
}

/** All versions for a document, newest first. Empty array if none exist. */
export function listVersions(docId: string): DocumentVersion[] {
  return readAll()[docId] ?? []
}

/** Every stored version, across the library. Used only to reserve archive import ids. */
export function listAllVersions(): DocumentVersion[] {
  return Object.values(readAll()).flat()
}

/** A single version by id, regardless of which document it belongs to. */
export function getVersion(id: string): DocumentVersion | undefined {
  const all = readAll()
  for (const docId in all) {
    const found = all[docId]?.find((v) => v.id === id)
    if (found) return found
  }
  return undefined
}

/**
 * WRITE THE CHANGE NOTE on a stored version (ADR 0198), or clear it. No-op if the id is
 * unknown. Sibling of `updateVersionLabel` below in every respect — the label is what the
 * version is called, the note is what changed in it.
 */
export function updateVersionNote(id: string, note: string): void {
  const all = readAll()
  for (const docId in all) {
    const list = all[docId]
    if (!list) continue
    const idx = list.findIndex((v) => v.id === id)
    if (idx !== -1) {
      const found = list[idx]
      if (found) {
        list[idx] = { ...found, note: note.trim() }
        writeAll(all)
      }
      return
    }
  }
}

/** Rename a stored version's label (naming a milestone). No-op if the id is unknown. */
export function updateVersionLabel(id: string, label: string): void {
  const all = readAll()
  for (const docId in all) {
    const list = all[docId]
    if (!list) continue
    const idx = list.findIndex((v) => v.id === id)
    if (idx !== -1) {
      const found = list[idx]
      if (found) {
        list[idx] = { ...found, label }
        writeAll(all)
      }
      return
    }
  }
}

/** Drop every version for a document — used when the document itself is deleted. */
export function clearVersions(docId: string): void {
  const all = readAll()
  delete all[docId]
  writeAll(all)
}

export function readVersionsState(): Record<string, DocumentVersion[]> {
  return readJsonStrict(VERSIONS_KEY, {})
}

export function writeVersionsStateVerified(state: Record<string, DocumentVersion[]>): void {
  writeJsonVerified(VERSIONS_KEY, state)
}

export function replaceVersionsVerified(docId: string, versions: readonly DocumentVersion[]): void {
  const all = readVersionsState()
  if (versions.length === 0) delete all[docId]
  else all[docId] = [...versions]
  writeVersionsStateVerified(all)
}
