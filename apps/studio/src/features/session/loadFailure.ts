/**
 * WHAT THE WRITER IS TOLD WHEN THE LIBRARY OR THE PROJECTS COULD NOT BE READ (roadmap row L13).
 *
 * Until 2026-09-28 every failure of the read said "Sorry, your documents could not be loaded."
 * and left the writer nothing to do; the owner had it hidden that day. A failure is told again
 * only when the writer can act on it, each in the form `reference/patterns/notices-that-pass.md`
 * gives (step 6, an act that did not happen: a toast that stays, with "Try again" when running
 * it again may work):
 *
 *  - the database is newer than this tab's studio (another tab runs a newer one): the notice a
 *    new version already raises, with its reload (ADR 0113);
 *  - another tab's older studio holds the database: close it, then Try again;
 *  - the browser refuses this site its storage: nothing is said. Trying again cannot help, and
 *    a project on the account still opens (the console keeps the error);
 *  - anything else, after the connection has already been opened again once
 *    (`keptConnection.ts`): the read's own sentence, with Try again.
 */
import { isBlockedByAnotherTab, isNewerDatabase, isStorageRefused } from '@/shared/persistence/keptConnection'
import type { Notice } from './notice'

/** A new version of the studio is ready: `reload` brings it in (ADR 0113). */
export function newVersionNotice(reload: () => void): Notice {
  return { kind: 'info', text: 'A new version of Katib Studio is ready.', action: { label: 'Reload to update', run: reload }, sticky: true }
}

/**
 * The notice for a read that failed with `error`, or `null` when nothing is said. `failed` is
 * the read's own sentence; `retry` runs the read again; `reload` brings in the newer studio.
 */
export function loadFailureNotice(error: unknown, failed: Notice, retry: () => void, reload: () => void): Notice | null {
  if (isStorageRefused(error)) return null
  if (isNewerDatabase(error)) return newVersionNotice(reload)
  const again = { label: 'Try again', run: retry }
  if (isBlockedByAnotherTab(error)) return { kind: 'error', text: 'Katib Studio is open in another tab. Close the other tabs, then try again.', action: again }
  return { ...failed, action: again }
}
