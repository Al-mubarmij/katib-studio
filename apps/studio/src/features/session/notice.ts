/**
 * Notice — the studio's one passing message (the toast). It is a small typed record rather
 * than a bare string, so whoever renders it can tell apart, without guessing, a confirmation
 * from a failure, whether it goes by itself, and what the person can DO about it.
 *
 * The contract with the renderer (`shared/NoticeToast.tsx`, from
 * `reference/patterns/notices-that-pass.md`):
 *  - `kind: 'info'` passes on the one clock of ten seconds — unless `sticky` or `progress`.
 *  - `kind: 'error'` stays until the person dismisses it (record step 6).
 *  - `sticky` stays too: for an action that has no other way (record step 4).
 *  - `progress` is a job that has not ended; its owner clears it when the job does.
 *  - `action`, when present, is one button labelled `label`; pressing it closes the toast.
 */
export type Notice = {
  kind: 'info' | 'error'
  text: string
  action?: { label: string; run: () => void }
  /** Stays until acted on or dismissed: its action has no other way (record step 4). */
  sticky?: boolean
  /** A job still running, off the clock until its owner clears it. */
  progress?: boolean
}

/** A passing line — an import result, a confirmation. Goes by itself. */
export function infoNotice(text: string): Notice {
  return { kind: 'info', text }
}

/**
 * A failure the writer must actually see. Never auto-cleared, so a silent failure
 * can't be mistaken for a success — a failed action always says so.
 */
export function errorNotice(text: string): Notice {
  return { kind: 'error', text }
}

/** A part of the studio that a press needed and could not fetch (ADR 0129). A browser remembers a
 *  part it could not fetch, so a second press would fail as this one did. */
export const partNotLoaded = (): Notice => ({
  ...errorNotice('Sorry, part of the studio could not load.'),
  action: { label: 'Reload', run: () => window.location.reload() },
})

/** A job under way ("Preparing the Word file…"): stays until its owner takes it down. */
export function progressNotice(text: string): Notice {
  return { kind: 'info', text, progress: true }
}
