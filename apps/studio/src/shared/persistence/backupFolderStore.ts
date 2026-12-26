import {
  BACKUP_HANDLE_KEY,
  BACKUP_HANDLE_STORE,
  withDb,
  type StoredBackupHandle,
} from './db'
import type { KtbBundle } from '@katib/core'
import { when } from '@/shared/when'

/**
 * backupFolderStore — the automatic `.ktb` safety copy's OWN state (ADR 0115): the
 * remembered backup-folder handle (`db.ts`'s v3 `backupHandle` store), the small
 * per-project "last backup" record (localStorage, `crashBackup.ts`'s key idiom),
 * the feature-detected File System Access primitives the chooser and the engine
 * both need (`showDirectoryPicker`, `queryPermission`/`requestPermission`).
 *
 * `navigator.storage`-style feature detection throughout — Chromium only
 * (caniuse, checked 2026-08-25, `research/local-first-data-safety.md` §3): Firefox
 * and Safari ship none of `showDirectoryPicker`/`queryPermission`/`requestPermission`,
 * so `'unsupported'` is always representable and never confused with "checked and
 * denied", the same discipline `storagePersistence.ts` already established.
 *
 * One concern: everything about WHERE the backup folder is and WHETHER writing to
 * it is currently possible. What actually gets WRITTEN there is `ktbArchive.ts`'s
 * own `writeBackupFile()`, beside `saveKtb()`, with the filename and rotation rules — the one place
 * `.ktb` bytes touch a real filesystem, matching this directory's own one-concern-per-file
 * convention (`crashBackup.ts`, `cutsStore.ts`, `versionsStore.ts`, …). That
 * writer arrives through `import()` at the moment a backup is actually written
 * (ADR 0190), so the folder's own state — which Preferences reads on every open —
 * no longer drags the whole archive onto the startup chunk.
 */

/* ---- File System Access primitives lib.dom.d.ts does not declare -------------- */

export type FileSystemPermissionStateValue = 'granted' | 'denied' | 'prompt'

interface FileSystemPermissionDescriptor {
  mode?: 'read' | 'readwrite'
}

/** The subset of a real directory handle beyond what lib.dom.d.ts's
 *  `FileSystemDirectoryHandle` already declares — permission re-checks and
 *  iteration, both shipped by Chromium but absent from TypeScript's own (partial)
 *  DOM lib, the same gap `ktbArchive.ts`'s header comment names for the picker
 *  functions. `name`/`getFileHandle`/`removeEntry` already come from the real type. */
export interface BackupDirectoryHandle extends FileSystemDirectoryHandle {
  queryPermission(descriptor?: FileSystemPermissionDescriptor): Promise<FileSystemPermissionStateValue>
  requestPermission(descriptor?: FileSystemPermissionDescriptor): Promise<FileSystemPermissionStateValue>
  keys(): AsyncIterableIterator<string>
}

interface BackupPickerWindow {
  showDirectoryPicker?: (options?: { mode?: 'read' | 'readwrite' }) => Promise<BackupDirectoryHandle>
}

/** Whether this browser can offer a real, write-capable folder at all. */
export function hasDirectoryPickerSupport(): boolean {
  if (typeof window === 'undefined') return false
  return typeof (window as unknown as BackupPickerWindow).showDirectoryPicker === 'function'
}

/**
 * The one real picker call — always from inside a real click handler (Chrome
 * requires the gesture to invoke it at all). Any dismissal or rejection is a quiet
 * "nothing chosen", never an error notice — the writer said no, that is a valid
 * answer.
 */
export async function pickBackupDirectory(): Promise<
  BackupDirectoryHandle | 'unsupported' | 'cancelled'
> {
  const picker = window as unknown as BackupPickerWindow
  if (typeof picker.showDirectoryPicker !== 'function') return 'unsupported'
  try {
    return await picker.showDirectoryPicker({ mode: 'readwrite' })
  } catch {
    return 'cancelled'
  }
}

/** A silent re-check — never prompts on its own (Chrome's persistent-permissions
 *  design, checked 2026-08-25: a writer who granted "every visit" may never see
 *  this prompt again at all). */
export async function queryBackupPermission(
  handle: BackupDirectoryHandle,
): Promise<FileSystemPermissionStateValue> {
  try {
    return await handle.queryPermission({ mode: 'readwrite' })
  } catch {
    return 'denied'
  }
}

/** The possibly-prompting request — ONLY ever call this from inside a real click
 *  handler (the reconnect notice's action, "Reconnect…" in Preferences, or
 *  `file.backupNow`'s own click). */
export async function requestBackupPermission(
  handle: BackupDirectoryHandle,
): Promise<FileSystemPermissionStateValue> {
  try {
    return await handle.requestPermission({ mode: 'readwrite' })
  } catch {
    return 'denied'
  }
}

/* ---- the remembered handle (IndexedDB, db.ts v3) ------------------------------ */

export async function storeBackupHandle(handle: BackupDirectoryHandle, grantedAt: string): Promise<void> {
  await withDb((db) => db.put(BACKUP_HANDLE_STORE, { handle, grantedAt }, BACKUP_HANDLE_KEY))
}

export async function loadBackupHandle(): Promise<StoredBackupHandle | null> {
  const record = await withDb((db) => db.get(BACKUP_HANDLE_STORE, BACKUP_HANDLE_KEY))
  return record ?? null
}

export async function clearBackupHandle(): Promise<void> {
  await withDb((db) => db.delete(BACKUP_HANDLE_STORE, BACKUP_HANDLE_KEY))
}

/* ---- the folder-connection status a writer sees ------------------------------- */

export type BackupFolderStatus =
  | { kind: 'unsupported' }
  | { kind: 'none' }
  | { kind: 'active'; name: string }
  | { kind: 'paused'; name: string; reason: 'prompt' | 'denied' }

/** Write a project's copy into the remembered folder and drop its oldest past the cap: the
 *  writer, its names and its rotation are `ktbArchive.ts`'s, fetched as one is written. */
export async function writeAndRotateBackup(
  directory: BackupDirectoryHandle,
  bundle: KtbBundle,
  projectTitle: string,
  iso: string,
): Promise<void> {
  const { writeBackupFile } = await import('./ktbArchive')
  await writeBackupFile(directory, bundle, projectTitle, iso)
}

/* ---- the small per-project "last backup" record (localStorage) ---------------- */

export type BackupOrigin = 'automatic' | 'manual'

/** One project's own protective-copy history — never the bytes, only the facts
 *  the Preferences pane and the export reminder read (`crashBackup.ts`'s
 *  `katib.backup.<id>` key idiom, one prefix per concern). */
export interface LastBackupRecord {
  lastSuccessAt?: string
  lastSuccessOrigin?: BackupOrigin
  /** Present only for an `'automatic'` success — a manual export has no folder to name. */
  lastSuccessFolderName?: string
  lastFailureAt?: string
  lastFailureReason?: string
}

const RECORD_KEY_PREFIX = 'katib.autobackup.'
const recordKey = (projectId: string): string => `${RECORD_KEY_PREFIX}${projectId}`

export function getLastBackupRecord(projectId: string): LastBackupRecord {
  try {
    const raw = localStorage.getItem(recordKey(projectId))
    return raw ? (JSON.parse(raw) as LastBackupRecord) : {}
  } catch {
    return {}
  }
}

function writeLastBackupRecord(projectId: string, record: LastBackupRecord): void {
  try {
    localStorage.setItem(recordKey(projectId), JSON.stringify(record))
  } catch {
    // Best-effort, like crashBackup.ts's own writes: a lost record loses only a
    // status readout, never the backup itself or the durable save.
  }
}

/** Record a real protective copy — from the automatic engine OR a successful
 *  manual export (both genuinely put a fresh `.ktb` outside the browser, so both
 *  count toward "when was this last protected", the fact the export reminder
 *  reads). Only an `'automatic'` success carries a folder name. */
export function recordBackupSuccess(
  projectId: string,
  at: string,
  origin: BackupOrigin,
  folderName?: string,
): void {
  const existing = getLastBackupRecord(projectId)
  writeLastBackupRecord(projectId, {
    ...existing,
    lastSuccessAt: at,
    lastSuccessOrigin: origin,
    lastSuccessFolderName: origin === 'automatic' ? folderName : undefined,
  })
}

/** Only the automatic engine ever calls this — a manual export's own failure
 *  already gets its own generic error notice and needs no separate record. */
export function recordBackupFailure(projectId: string, at: string, reason: string): void {
  const existing = getLastBackupRecord(projectId)
  writeLastBackupRecord(projectId, { ...existing, lastFailureAt: at, lastFailureReason: reason })
}

/* ---- the one sentence the Preferences pane reads ------------------------------ */

/**
 * The Preferences ▸ Backups "Automatic backups" fact, in every reachable state —
 * written ONCE so the pane cannot say something the engine's own state disagrees
 * with. Only ever describes the AUTOMATIC engine (an `origin: 'manual'` success is
 * deliberately excluded here — see `recordBackupSuccess`'s own comment — a manual
 * export must never be reported as an automatic backup, ADR 0004's honesty rule
 * applied to which mechanism gets the credit).
 */
export function describeAutomaticBackup(status: BackupFolderStatus, record: LastBackupRecord): string {
  if (status.kind === 'unsupported') {
    return (
      'This browser cannot keep a backup folder. File > “Download a copy ' +
      '(.ktb)…” saves a copy wherever you choose.'
    )
  }
  if (status.kind === 'none') {
    return 'None yet — choose a backup folder above to turn this on.'
  }
  const successAt = record.lastSuccessOrigin === 'automatic' ? record.lastSuccessAt : undefined
  const failureIsNewer =
    record.lastFailureAt !== undefined &&
    (successAt === undefined || Date.parse(record.lastFailureAt) > Date.parse(successAt))
  if (status.kind === 'paused') {
    const paused = `Paused — reconnect “${status.name}” to resume automatic backups.`
    return successAt ? `${paused} Last backup: ${when(successAt)}.` : paused
  }
  if (failureIsNewer && record.lastFailureAt) {
    return `Last backup failed ${when(record.lastFailureAt)} — ${
      record.lastFailureReason ?? 'unknown reason'
    }.`
  }
  if (successAt) {
    return `Last backup: ${when(successAt)} to “${status.name}”.`
  }
  return `Connected to “${status.name}”. No backup written yet.`
}
