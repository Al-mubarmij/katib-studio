/**
 * WHERE A SHARED PROJECT'S WORK IS SAVED (S-6a; rebuilt from its pattern record by S-12) — the
 * footer's words for a shared project, which saves as it changes, and the notice once the work
 * made with the connection down has all reached the server.
 *
 * The footer, in the record's terms, with its Differences (the studio names no store):
 *  - with the connection, every change on the server: "Saved", and on hover the status panel's
 *    own line, "All changes saved" (Docs, row 2);
 *  - with the connection, changes on their way: "Syncing" and how many wait (Linear, rows 17 and
 *    18);
 *  - without it: "Offline" (Notion, row 19), and "Saved to this device" (Docs, row 16) once this
 *    device's copy holds every change made.
 *
 * The notice (Figma, rows 37 to 41): "Your offline changes were synced"; when someone else changed
 * the project meanwhile, "Your offline changes were synced, but there may be conflicts", with
 * Review, which opens Version history on the offline changes kept as a version. The notice's own
 * ✕ is its Dismiss (`NoticeToast`).
 *
 * The browser's own warning before a tab with unsent changes closes (rows 21 to 23) has words the
 * page cannot set; the provider asks for it (`StudioProvider.tsx`, `beforeunload`).
 *
 * Precedent: Google Docs' save status, Linear's Syncing, Notion's Offline and Figma's notices on
 * reconnecting, copied from `docs/studio/reference/patterns/working-offline-on-a-shared-item.md`
 * (ADR 0237).
 */
import { infoNotice, type Notice } from '@/features/session/notice'
import type { LiveSaveState } from '@/shared/persistence/studioStorage'
import { Tooltip } from '@/shared/Tooltip'

export interface SaveStatusProps {
  state: LiveSaveState
  /** How many changes wait to be sent. */
  waiting: number
  /** This device's copy holds every change made. */
  onDevice: boolean
}

export function SaveStatus({ state, waiting, onDevice }: SaveStatusProps) {
  if (state === 'saved') {
    return (
      <Tooltip label="All changes saved">
        <span className="ed-statusbar-item ed-statusbar-saved">Saved</span>
      </Tooltip>
    )
  }
  if (state === 'saving') {
    return (
      <>
        <span className="ed-statusbar-item ed-statusbar-saved">Syncing</span>
        <span className="ed-statusbar-item">{waiting}</span>
      </>
    )
  }
  return (
    <>
      <span className="ed-statusbar-item ed-statusbar-saved">Offline</span>
      {onDevice && (
        <>
          <span className="ed-statusbar-sep" aria-hidden="true" />
          <span className="ed-statusbar-item">Saved to this device</span>
        </>
      )}
    </>
  )
}

/** The notice once the work made offline has all reached the server (rows 37 to 41). */
export function offlineChangesSynced(conflicts: boolean, review: (() => void) | null): Notice {
  if (!conflicts) return infoNotice('Your offline changes were synced')
  const notice: Notice = { ...infoNotice('Your offline changes were synced, but there may be conflicts'), sticky: true }
  return review ? { ...notice, action: { label: 'Review', run: review } } : notice
}
