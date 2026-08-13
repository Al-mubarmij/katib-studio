import { type SavedLine } from '@katib/core'
import { writeJsonVerified } from './verifiedLocalStore'

/**
 * Saved-lines store — the craft drawer's MEMORY: lines the writer chose to keep.
 *
 * A sibling of `cutsStore.ts` / `takesStore.ts` in posture (its own localStorage key,
 * one read/write pair, try-catch so a full or blocked store can never break editing),
 * with one deliberate difference: this list is LIBRARY-WIDE, not keyed by document.
 * That is the whole point of the feature — a line only resurfaces once you are working
 * on something else, so the memory has to outlive the document it came from.
 *
 * It is also a safe list to lose: every saved line is a COPY, and the words are still
 * in the document they were taken from.
 */
export const SAVED_LINES_KEY = 'katib.savedLines.v1'

/** Everything kept, newest first. A missing or garbled store reads as "nothing yet". */
export function readSavedLines(): SavedLine[] {
  try {
    const raw = localStorage.getItem(SAVED_LINES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    // Drop anything that isn't a usable record rather than handing the UI a hole.
    return parsed.filter(
      (l): l is SavedLine =>
        typeof l === 'object' &&
        l !== null &&
        typeof (l as SavedLine).id === 'string' &&
        typeof (l as SavedLine).text === 'string' &&
        typeof (l as SavedLine).docId === 'string',
    )
  } catch {
    return []
  }
}

/** Replace the whole memory. Best-effort: a blocked store never throws. */
export function writeSavedLines(lines: readonly SavedLine[]): void {
  try {
    localStorage.setItem(SAVED_LINES_KEY, JSON.stringify(lines))
  } catch {
    // A full or blocked localStorage must never break editing. The words the writer
    // kept are still in the document they came from — nothing is lost by this failing.
  }
}

export function writeSavedLinesVerified(lines: readonly SavedLine[]): void {
  writeJsonVerified(SAVED_LINES_KEY, [...lines])
}
