/**
 * The two alerts for room on the account (ACCT-7; ADR 0248 point 9;
 * `reference/patterns/a-limit-on-use.md` rows 5 to 7, step 4): "Storage low" once as nine
 * tenths of the limit is held, "Storage full" once as all of it is, each with "Free up space".
 * The numbers are the server's, read with the person's list (`sharingClient.ts`'s
 * `fetchMyList`); the line each alert is said at is core's (`storageLevel`, `limits.ts`). Only
 * the server refuses an act for want of room.
 *
 * The view state keeps the last alert said on this device. It goes back as room is made, so
 * crossing a line again says its alert again. Sign-out clears it (`sharedProjectsEngine.ts`).
 */
import { storageLevel, type StorageLevel, type StorageOnTheAccount } from '@katib/core/sharedProject/limits'
import type { KeyValueStore } from '@/shared/persistence/studioStorage'

export const STORAGE_TOLD_KEY = 'katib.account.storageTold'

const RANK: Record<StorageLevel, number> = { room: 0, low: 1, full: 2 }

/** The alert to show for these numbers, if one is due, remembering that it was. */
export function storageAlertDue(viewState: KeyValueStore, storage: StorageOnTheAccount): 'low' | 'full' | null {
  const level = storageLevel(storage)
  const kept = viewState.get(STORAGE_TOLD_KEY)
  const told: StorageLevel = kept === 'low' || kept === 'full' ? kept : 'room'
  if (level === told) return null
  viewState.set(STORAGE_TOLD_KEY, level === 'room' ? '' : level)
  return level !== 'room' && RANK[level] > RANK[told] ? level : null
}

/** The alert's words (the record's rows 5 and 6). */
export const STORAGE_ALERT_WORDS = { low: 'Storage low', full: 'Storage full' } as const

/** The alert's one button (row 7): to the Trash, whose projects still count. */
export const FREE_UP_SPACE = 'Free up space'
