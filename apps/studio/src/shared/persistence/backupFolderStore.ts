import { KTB_EXTENSION } from '@katib/core'
import {
  BACKUP_HANDLE_KEY,
  BACKUP_HANDLE_STORE,
  getDb,
  type StoredBackupHandle,
} from './db'
import { suggestedKtbFileName } from './ktbFileName'
import type { KtbBundle } from '@katib/core'

/**
 * backupFolderStore — the automatic `.ktb` safety copy's OWN state (ADR 0115): the
 * remembered backup-folder handle (`db.ts`'s v3 `backupHandle` store), the small
 * per-project "last backup" record (localStorage, `crashBackup.ts`'s key idiom),
 * the feature-detected File System Access primitives the chooser and the engine
 * both need (`showDirectoryPicker`, `queryPermission`/`requestPermission`,
 * directory iteration), and the filename/rotation rules for what gets written.
 *
 * `navigator.storage`-style feature detection throughout — Chromium only
 * (caniuse, checked 2026-08-25, `research/local-first-data-safety.md` §3): Firefox
 * and Safari ship none of `showDirectoryPicker`/`queryPermission`/`requestPermission`,
 * so `'unsupported'` is always representable and never confused with "checked and
 * denied", the same discipline `storagePersistence.ts` already established.
 *
 * One concern: everything about WHERE the backup folder is and WHETHER writing to
 * it is currently possible. What actually gets WRITTEN there is `ktbArchive.ts`'s
 * own `writeKtbToDirectory()`, beside `saveKtb()` — the one place `.ktb` bytes
 * touch a real filesystem, matching this directory's own one-concern-per-file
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
  const db = await getDb()
  await db.put(BACKUP_HANDLE_STORE, { handle, grantedAt }, BACKUP_HANDLE_KEY)
}

export async function loadBackupHandle(): Promise<StoredBackupHandle | null> {
  const db = await getDb()
  const record = await db.get(BACKUP_HANDLE_STORE, BACKUP_HANDLE_KEY)
  return record ?? null
}

export async function clearBackupHandle(): Promise<void> {
  const db = await getDb()
  await db.delete(BACKUP_HANDLE_STORE, BACKUP_HANDLE_KEY)
}

/* ---- the folder-connection status a writer sees ------------------------------- */

export type BackupFolderStatus =
  | { kind: 'unsupported' }
  | { kind: 'none' }
  | { kind: 'active'; name: string }
  | { kind: 'paused'; name: string; reason: 'prompt' | 'denied' }

/* ---- filenames — reusing the manual export's own sanitizer, never a second one - */

/** The safe base name the manual export already builds (ADR 0107 territory), minus
 *  its `.ktb` extension — reused, not reimplemented, per the spec's own instruction. */
function backupBaseName(projectTitle: string): string {
  const withExtension = suggestedKtbFileName(projectTitle)
  return withExtension.slice(0, -KTB_EXTENSION.length)
}

/** "2026-08-26T14:32:05.123Z" → "2026-08-26 14-32-05" — colons are invalid in a
 *  Windows filename, and second-level granularity is what lets several same-day
 *  backups coexist for rotation to actually prune between. */
function backupTimestamp(iso: string): string {
  return iso.slice(0, 19).replace('T', ' ').replaceAll(':', '-')
}

/** The em dash `publish.ts`'s own `publishArchiveFilename` joins a date onto a
 *  title with (ADR 0086/0107 territory) — the same field-separator convention,
 *  reused rather than invented, now carrying a full timestamp instead of a date. */
const FIELD_DASH = '—'

export function suggestedBackupFileName(projectTitle: string, iso: string): string {
  return `${backupBaseName(projectTitle)} ${FIELD_DASH} ${backupTimestamp(iso)}${KTB_EXTENSION}`
}

/* ---- rotation — mirrors versionsStore.ts's own cap shape, smaller (ADR 0115) --- */

/** Whole project archive files on the writer's real disk are heavier than the
 *  in-app version history, so the cap is deliberately smaller than
 *  `versionsStore.ts`'s 50 — an owner call, open to override. */
export const MAX_BACKUPS_PER_PROJECT = 5

/** Every backup filename this project's OWN prefix produced, out of everything a
 *  shared folder may hold for OTHER projects too. */
export function backupFileNamesForProject(
  allNames: readonly string[],
  projectTitle: string,
): string[] {
  const prefix = `${backupBaseName(projectTitle)} ${FIELD_DASH} `
  return allNames.filter((name) => name.startsWith(prefix) && name.endsWith(KTB_EXTENSION))
}

/**
 * PURE: which of this project's own backup filenames survive, and which are
 * pruned — newest first, oldest dropped past `keep`. The timestamp format sorts
 * correctly as a plain string (fixed-width, zero-padded, ISO-ordered fields), so
 * no date parsing is needed to rank them.
 */
export function pruneBackupFileNames(
  names: readonly string[],
  keep: number = MAX_BACKUPS_PER_PROJECT,
): { toKeep: string[]; toRemove: string[] } {
  const newestFirst = [...names].sort((a, b) => (a < b ? 1 : a > b ? -1 : 0))
  return { toKeep: newestFirst.slice(0, keep), toRemove: newestFirst.slice(keep) }
}

/**
 * List this project's own backups already in the folder, and remove everything
 * past the cap. Best-effort and silent on failure: a rotation that cannot list or
 * remove files must never turn a backup that just succeeded into a reported
 * failure — a stale extra copy is a smaller problem than a false failure notice.
 */
export async function rotateProjectBackups(
  directory: BackupDirectoryHandle,
  projectTitle: string,
  keep: number = MAX_BACKUPS_PER_PROJECT,
): Promise<void> {
  const names: string[] = []
  try {
    for await (const name of directory.keys()) names.push(name)
  } catch {
    return
  }
  const { toRemove } = pruneBackupFileNames(backupFileNamesForProject(names, projectTitle), keep)
  for (const name of toRemove) {
    try {
      await directory.removeEntry(name)
    } catch {
      // Best-effort — the next successful backup's own rotation retries.
    }
  }
}

/** Write this project's bundle into the remembered folder, then rotate it —
 *  the two steps `StudioProvider`'s engine would otherwise have to sequence
 *  itself, kept together here since a caller always wants both. */
export async function writeAndRotateBackup(
  directory: BackupDirectoryHandle,
  bundle: KtbBundle,
  projectTitle: string,
  iso: string,
): Promise<void> {
  const fileName = suggestedBackupFileName(projectTitle, iso)
  const { writeKtbToDirectory } = await import('./ktbArchive')
  await writeKtbToDirectory(bundle, directory, fileName)
  await rotateProjectBackups(directory, projectTitle)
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

/* ---- the unsupported-browser export reminder ---------------------------------- */

/** Reasoned, not cited (Safari's own storage-eviction window is seven days) — open
 *  to owner override, named explicitly in ADR 0115. */
const REMINDER_STALE_DAYS = 7

/** Whether the reminder should fire: no protective copy (manual or automatic) is
 *  on record for this project, or the newest one is older than the stale window. */
export function isBackupReminderDue(record: LastBackupRecord, nowIsoStamp: string): boolean {
  if (!record.lastSuccessAt) return true
  const ageMs = Date.parse(nowIsoStamp) - Date.parse(record.lastSuccessAt)
  return ageMs > REMINDER_STALE_DAYS * 24 * 60 * 60 * 1000
}

/* ---- the one sentence the Preferences pane reads ------------------------------ */

function formatBackupTime(iso: string): string {
  const time = new Date(iso)
  return Number.isNaN(time.getTime()) ? '' : time.toLocaleString()
}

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
      'This browser cannot give the studio a folder to write to (no File System ' +
      'Access support). Use File > “Download a copy (.ktb)…” now and ' +
      'then to keep a safety copy outside the browser.'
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
    return successAt ? `${paused} Last backup: ${formatBackupTime(successAt)}.` : paused
  }
  if (failureIsNewer && record.lastFailureAt) {
    return `Last backup failed ${formatBackupTime(record.lastFailureAt)} — ${
      record.lastFailureReason ?? 'unknown reason'
    }.`
  }
  if (successAt) {
    return `Last backup: ${formatBackupTime(successAt)} to “${status.name}”.`
  }
  return `Connected to “${status.name}”. No backup written yet.`
}
