/**
 * Notice — the studio's single one-line status slot (the toast strip). It is a small
 * typed record rather than a bare string, so whoever renders it can tell three things
 * apart without guessing: is this good news or a failure, may it fade on its own, and
 * is there something the writer can DO about it (Undo, Retry).
 *
 * The contract with the renderer:
 *  - `kind: 'info'` fades on its own after a few seconds — UNLESS `sticky` is set.
 *  - `kind: 'error'` and anything `sticky` stay until the writer dismisses them.
 *  - `action`, when present, is shown as one button labelled `label`.
 */
export type Notice = {
  kind: 'info' | 'error'
  text: string
  action?: { label: string; run: () => void }
  /** Keep it on screen until dismissed, even for an `info` (e.g. a delete's Undo). */
  sticky?: boolean
}

/** A passing status line — an import result, a confirmation. Fades on its own. */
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
