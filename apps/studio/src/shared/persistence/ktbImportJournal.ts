/**
 * ktbImportJournal — the small localStorage record an interrupted Add-a-Copy
 * leaves behind (ADR 0141's forward-recovery discipline), and the one question
 * startup asks about it.
 *
 * It sits in its own module because of WHEN it is read: the studio checks for a
 * half-finished import on every open, and that check must not be a reason to
 * download the whole `.ktb` archive (ADR 0190). `hasPendingKtbImport()` reads one
 * localStorage key; only when it says yes does the rollback code arrive.
 */
import { readJsonStrict, writeJsonVerified } from './verifiedLocalStore'
import type { SavedLine } from '@katib/core'
import type { readCutsState } from './cutsStore'
import type { readTakesState } from './takesStore'
import type { readVersionsState } from './versionsStore'

const IMPORT_JOURNAL_KEY = 'katib.ktb-import-journal.v1'

export interface ImportJournal {
  documentIds: string[]
  projectIds: string[]
  versions: ReturnType<typeof readVersionsState>
  cuts: ReturnType<typeof readCutsState>
  takes: ReturnType<typeof readTakesState>
  savedLines: SavedLine[]
}

export function writeImportJournal(journal: ImportJournal): void {
  writeJsonVerified(IMPORT_JOURNAL_KEY, journal)
}

export function readImportJournal(): ImportJournal | null {
  return readJsonStrict<ImportJournal | null>(IMPORT_JOURNAL_KEY, null)
}

export function clearImportJournal(): void {
  localStorage.removeItem(IMPORT_JOURNAL_KEY)
  if (localStorage.getItem(IMPORT_JOURNAL_KEY) !== null) throw new Error('import journal remained')
}

/** Whether an Add-a-Copy was interrupted and still has to be rolled back. Cheap on
 *  purpose: one key, no parsing, so the answer costs nothing on an ordinary open. */
export function hasPendingKtbImport(): boolean {
  if (typeof localStorage === 'undefined') return false
  return localStorage.getItem(IMPORT_JOURNAL_KEY) !== null
}
