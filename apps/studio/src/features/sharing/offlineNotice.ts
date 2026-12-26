/**
 * THE NOTICE ONCE OFFLINE WORK HAS SYNCED (S-12) — said by the provider once the work made with
 * the connection down has all reached the server, in Figma's words (rows 37 to 41): "Your
 * offline changes were synced"; when someone else changed the project meanwhile, "Your offline
 * changes were synced, but there may be conflicts", with Review, which opens Version history on
 * the offline changes kept as a version. The notice's own ✕ is its Dismiss (`NoticeToast`). The
 * When the server kept a page because those changes took out words somebody else had written since
 * (C9-1), that person is told too, whose changes they were, and Review opens the two versions
 * beside each other for both. The footer's words for the same record are the editor's (`pages/editor/SaveStatus.tsx`).
 *
 * Precedent: Figma's notices on reconnecting, copied from
 * `docs/studio/reference/patterns/working-offline-on-a-shared-item.md` (ADR 0237).
 */
import { isolateAuto } from '@katib/core'
import { infoNotice } from '@/features/session/notice'
import type { OfflineNotice } from '@/shared/persistence/studioStorage'

/** The same, to the person whose words the changes took out: whose they were. */
function somebodyElsesSynced(name: string): string {
  if (name.trim() === '') return 'Offline changes were synced, but there may be conflicts'
  return `${isolateAuto(name.trim())}'s offline changes were synced, but there may be conflicts`
}

/** The notice once the work made offline has all reached the server (rows 37 to 41). */
export function offlineChangesSynced(conflicts: boolean, review: (() => void) | null, by?: string): OfflineNotice {
  if (!conflicts) return infoNotice('Your offline changes were synced')
  const told = by === undefined ? 'Your offline changes were synced, but there may be conflicts' : somebodyElsesSynced(by)
  const notice: OfflineNotice = { ...infoNotice(told), sticky: true }
  return review ? { ...notice, action: { label: 'Review', run: review } } : notice
}
