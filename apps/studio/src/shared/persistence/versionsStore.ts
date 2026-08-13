import { type DocumentVersion } from '@katib/core'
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

/** Newest versions are kept first (index 0); older ones are dropped past this cap. */
const MAX_VERSIONS_PER_DOC = 50

function readAll(): Record<string, DocumentVersion[]> {
  try {
    const raw = localStorage.getItem(VERSIONS_KEY)
    return raw ? (JSON.parse(raw) as Record<string, DocumentVersion[]>) : {}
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

/** Record a new version, newest-first, capped at MAX_VERSIONS_PER_DOC (oldest dropped). */
export function appendVersion(v: DocumentVersion): void {
  const all = readAll()
  const existing = all[v.docId] ?? []
  all[v.docId] = [v, ...existing].slice(0, MAX_VERSIONS_PER_DOC)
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
