import { type StudioDocument } from '@katib/core'

/**
 * Crash-backup — a per-edit safety net in localStorage, SEPARATE from the durable
 * store. "Nothing is lost" (Charter). We restore only when the backup is newer than
 * the last saved version, and never silently — the editor surfaces a restore offer.
 */
const KEY_PREFIX = 'katib.backup.'
const backupKey = (id: string) => `${KEY_PREFIX}${id}`

export interface Backup {
  doc: StudioDocument
  /** ISO time the backup was written. */
  backedUpAt: string
}

export function writeBackup(doc: StudioDocument, backedUpAt: string): boolean {
  try {
    const encoded = JSON.stringify({ doc, backedUpAt } satisfies Backup)
    localStorage.setItem(backupKey(doc.id), encoded)
    return localStorage.getItem(backupKey(doc.id)) === encoded
  } catch {
    // A full or blocked localStorage must never break editing — the durable save
    // still protects the work. The backup is best-effort by design.
    return false
  }
}

export function readBackup(id: string): Backup | null {
  try {
    const raw = localStorage.getItem(backupKey(id))
    return raw ? (JSON.parse(raw) as Backup) : null
  } catch {
    return null
  }
}

export function clearBackup(id: string): void {
  try {
    localStorage.removeItem(backupKey(id))
  } catch {
    // ignore
  }
}
