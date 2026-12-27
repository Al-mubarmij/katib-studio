/**
 * What Preferences ▸ Backups says of the backup folder and of this browser's storage, each a sentence from
 * what the stores have read. Fetched with the window, never at the start (ADR 0129).
 */
import type { BackupFolderStatus, LastBackupRecord } from '@/shared/persistence/backupFolderStore'
import { approxGB, approxMB, type StorageEstimateResult, type StoragePersistedStatus } from '@/shared/persistence/storagePersistence'
import { when } from '@/shared/when'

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

/**
 * The ONE honest sentence for what `StoragePersistedStatus` means, read by both the
 * status bar's `BasisCard` and the Preferences ▸ Backups fact row (ADR 0114) — plain
 * English, no colour, no verdict (ADR 0004), and never overselling `persist()`: a
 * `true` protects against storage-pressure eviction only, which is the honest claim,
 * not "your data is safe" (the corpus entry's own explicit warning, §1).
 */
export function storagePersistedSentence(status: StoragePersistedStatus): string {
  if (status === true) {
    return 'Your work is protected from being cleared automatically to free up space in this browser.'
  }
  if (status === false) {
    // It used to stop at "See Help", which left the owner's own question unanswered
    // (2026-09-03: "why is there and when will it disappear"). The writer is told what
    // moves it, because that IS knowable: browsers decide this themselves, and one of
    // Chrome's named criteria is whether the site has been installed as an app
    // (`research/local-first-data-safety.md` §1, web.dev's own list) — which this studio
    // ships (ADR 0113). Worded as what browsers COUNT, never as a promise that
    // installing grants it: the decision stays theirs, and overselling `persist()` is
    // the one thing the corpus entry warns about by name.
    // Said as a fact, never as a risk: no "may clear", no "lose" (the owner, 2026-09-27,
    // ADR 0162 point 6). What moves it stays, because that is the owner's own question.
    return 'Not yet. Browsers decide this themselves, and installing the studio as an app is one of the things they count.'
  }
  if (status === 'unsupported') {
    return 'This browser does not report whether your storage is protected.'
  }
  return 'Not checked yet.'
}

/**
 * The plain-labeled sentence the Preferences ▸ Backups pane shows for `estimate()` —
 * "about" on the available figure because a quota is the browser's own estimate, never
 * a hard promise (ADR 0004: no fake precision). Never a percentage bar or colour.
 */
export function formatStorageEstimate(result: StorageEstimateResult): string {
  if (result === 'unsupported') {
    return 'This browser does not report how much storage is used or available.'
  }
  return `${approxMB(result.usedBytes)} used, of about ${approxGB(result.quotaBytes)} available.`
}
