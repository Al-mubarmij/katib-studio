/**
 * THE NOTICE ONCE OFFLINE WORK HAS SYNCED (S-12) — said by the provider once the work made with
 * the connection down has all reached the server, in Figma's words (rows 37 to 41): "Your
 * offline changes were synced"; when someone else changed the project meanwhile, "Your offline
 * changes were synced, but there may be conflicts", with Review, which opens Version history on
 * the offline changes kept as a version. The notice's own ✕ is its Dismiss (`NoticeToast`). The
 * footer's words for the same record are the editor's (`pages/editor/SaveStatus.tsx`).
 *
 * Precedent: Figma's notices on reconnecting, copied from
 * `docs/studio/reference/patterns/working-offline-on-a-shared-item.md` (ADR 0237).
 */
import { infoNotice, type Notice } from '@/features/session/notice'

/** The notice once the work made offline has all reached the server (rows 37 to 41). */
export function offlineChangesSynced(conflicts: boolean, review: (() => void) | null): Notice {
  if (!conflicts) return infoNotice('Your offline changes were synced')
  const notice: Notice = { ...infoNotice('Your offline changes were synced, but there may be conflicts'), sticky: true }
  return review ? { ...notice, action: { label: 'Review', run: review } } : notice
}
