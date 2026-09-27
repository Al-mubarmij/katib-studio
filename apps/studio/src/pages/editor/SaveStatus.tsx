/**
 * WHERE A SHARED PROJECT'S WORK IS SAVED (S-6a; rebuilt from its pattern record by S-12) — the
 * footer's words for a shared project, which saves as it changes. It lives with the editor's
 * page, whose status bar it is in and whose sheet styles it (`editor.css`).
 *
 * The footer, in the record's terms, with its Differences (the studio names no store):
 *  - with the connection and no change late: "Saved" (row 1), which opens the status
 *    panel headed "All changes saved" (row 2; S-12b), as Docs' status opens its own. Docs'
 *    panel goes on, for a file not kept on the device, with the way to turn offline on (rows 3
 *    to 5); a shared project always is kept on the device (ADR 0236 §1 point 2), so the panel
 *    holds its heading alone. It is the status bar's disclosure (`basisCard.css`, the runtime
 *    target's own): a `<details>` opening upward from the foot of the screen;
 *  - with the connection, a change late on its way: "Syncing" and how many wait (Linear, rows 17
 *    and 18, "when sending changes take longer than expected"). Late is still not on the server
 *    one window after it was due to go (`SharedProjectClient.late`). Typing goes in batches (ADR
 *    0249 point 2), so a batch waiting for its turn is expected, and this device's copy holds it
 *    within a second: the footer reads "Saved" (the record's Differences, rows 17 and 18);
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
import '@/shared/basisCard.css'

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
      <details className="basis-card basis-card--open-up">
        <summary className="basis-card__trigger ed-statusbar-item ed-statusbar-saved">Saved</summary>
        <div className="basis-card__panel">
          <p className="w-note basis-card__formula">All changes saved</p>
        </div>
      </details>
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
