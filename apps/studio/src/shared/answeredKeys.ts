/**
 * WHETHER A KEY WAS ANSWERED. A listener on the document or the window that gives a key a
 * meaning of its own (Escape lets go of a picked comment, Escape closes the Find bar) first
 * asks whether something nearer the key already answered it: an edit that cancelled, the "@"
 * menu that closed, a comment that let go. One Escape does one thing.
 *
 * `defaultPrevented` answers that everywhere but in the writing. There ProseMirror prevents
 * the default of every Escape, answered or not (`captureKeyDown` in prosemirror-view: "Enter,
 * Esc"), so a listener reading it never heard Escape from the page. The canvas marks the
 * Escape none of its own props answered (`pages/editor/canvas/keymap.ts`, the last plugin of
 * its stack); `keyAnswered` reads that mark in place of `defaultPrevented`, and a listener
 * that answers the key calls `answerKey`, so the ones after it leave the key alone.
 */
const unanswered = new WeakSet<Event>()

/** The canvas's mark on a key none of its props answered, whatever its default became. */
export function leaveUnanswered(event: Event): void {
  unanswered.add(event)
}

/** Whether something nearer the key already answered it: read in place of `defaultPrevented`. */
export function keyAnswered(event: Event): boolean {
  return event.defaultPrevented && !unanswered.has(event)
}

/** Answer the key, so the listeners after this one leave it alone. */
export function answerKey(event: Event): void {
  unanswered.delete(event)
  event.preventDefault()
}
