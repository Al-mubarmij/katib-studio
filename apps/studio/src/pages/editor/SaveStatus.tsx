/**
 * WHERE A SHARED PROJECT'S WORK IS SAVED (S-6a; rebuilt from its pattern record by S-12) — the
 * footer's words for a shared project, which saves as it changes. It lives with the editor's
 * page, whose status bar it is in and whose sheet styles it (`editor.css`).
 *
 * The footer, in the record's terms, with its Differences (the studio names no store):
 *  - with the connection, every change on the server: "Saved", and on hover the status panel's
 *    own line, "All changes saved" (Docs, row 2);
 *  - with the connection, changes on their way: "Syncing" and how many wait (Linear, rows 17 and
 *    18);
 *  - without it: "Offline" (Notion, row 19), and "Saved to this device" (Docs, row 16) once this
 *    device's copy holds every change made.
 *
 * The notice once the connection is back, from the same record, is the provider's
 * (`features/sharing/offlineNotice.ts`).
 *
 * The browser's own warning before a tab with unsent changes closes (rows 21 to 23) has words the
 * page cannot set; the provider asks for it (`StudioProvider.tsx`, `beforeunload`).
 *
 * Precedent: Google Docs' save status, Linear's Syncing and Notion's Offline, copied from
 * `docs/studio/reference/patterns/working-offline-on-a-shared-item.md` (ADR 0237).
 */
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
