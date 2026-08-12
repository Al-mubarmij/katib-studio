/**
 * undoStack — the studio's undo model, as plain data.
 *
 * The shape is the classic one: two piles of whole-document snapshots, `past` and
 * `future`, with the document the writer is looking at held OUTSIDE the stack (in
 * React state). Each entry in `past` is "what the document looked like just before
 * one step"; each entry in `future` is "what it looked like just before that step
 * was taken back". That keeps this file free of React and free of the document
 * type — it is generic, so the tests can push strings instead of manuscripts.
 *
 * Two rules make it feel like a real writing tool rather than a keystroke logger:
 *
 *  - COALESCING. Typing is not one step per letter. Edits that carry the same
 *    `coalesceKey` (the same logical field — this section's body, that material's
 *    source) and land within `UNDO_COALESCE_MS` of the previous one fold into the
 *    step already on the pile. Pause, or move to a different field, and the next
 *    keystroke starts a fresh step. Structural moves (add / remove / reorder a
 *    section, change status, restore a version) pass NO key, so they always cut
 *    their own step and never swallow — or get swallowed by — a run of typing.
 *
 *  - A CAP. History is bounded at `UNDO_LIMIT` steps; past that, the oldest step
 *    falls off the bottom. Snapshots are shared immutable references, never copies,
 *    so the cost of a step is one pointer — the cap is about honest bounds, not memory
 *    panic.
 *
 * Every function here is pure: it returns a NEW stack and never touches the one it
 * was given.
 */

/** How close together two edits to the same field must be to count as one step. */
export const UNDO_COALESCE_MS = 800

/** How many steps history keeps before the oldest starts falling off. */
export const UNDO_LIMIT = 100

export interface UndoStack<T> {
  /** Snapshots to go BACK to, oldest first. The last one is what Undo returns. */
  readonly past: readonly T[]
  /** Snapshots to go FORWARD to, oldest first. The last one is what Redo returns. */
  readonly future: readonly T[]
  /**
   * The coalescing key of the step currently on top of `past`, or null when the next
   * edit must start a fresh step no matter what (after a structural move, an undo, or
   * a reset).
   */
  readonly lastKey: string | null
  /** When the top step was last written to, in ms. Only meaningful with `lastKey`. */
  readonly lastAt: number
}

export interface RecordOptions {
  /**
   * Names the logical field being edited, e.g. `section:<id>:body`. Two edits merge
   * only if they share this key and are close enough in time. Omit it for anything
   * structural — that is what forces a new step.
   */
  coalesceKey?: string
  /** Now, in ms. Injectable so the tests don't have to sleep. */
  at?: number
  /** The coalescing window; defaults to `UNDO_COALESCE_MS`. */
  windowMs?: number
  /** The history cap; defaults to `UNDO_LIMIT`. */
  limit?: number
}

export interface UndoResult<T> {
  /** The stack after the move. */
  stack: UndoStack<T>
  /** The snapshot to show — the new working document. */
  value: T
}

/** A fresh, empty history. Also what a reset returns. */
export function emptyUndoStack<T>(): UndoStack<T> {
  return { past: [], future: [], lastKey: null, lastAt: 0 }
}

/** True when there is something to go back to. */
export function canUndo<T>(stack: UndoStack<T>): boolean {
  return stack.past.length > 0
}

/** True when a step has been taken back and can be put forward again. */
export function canRedo<T>(stack: UndoStack<T>): boolean {
  return stack.future.length > 0
}

/**
 * Record one edit. `before` is the document as it stood BEFORE the edit — that is the
 * snapshot Undo will bring back.
 *
 * Any recorded edit throws away the redo pile, because the writer has just taken a new
 * branch and the old forward path no longer belongs to this document.
 */
export function recordEdit<T>(
  stack: UndoStack<T>,
  before: T,
  options: RecordOptions = {},
): UndoStack<T> {
  const {
    coalesceKey,
    at = Date.now(),
    windowMs = UNDO_COALESCE_MS,
    limit = UNDO_LIMIT,
  } = options

  // Still typing in the same field: the step already on the pile covers this keystroke
  // too. Slide the clock forward so an unbroken run keeps merging, and a pause cuts.
  const merges =
    coalesceKey !== undefined &&
    coalesceKey === stack.lastKey &&
    stack.past.length > 0 &&
    at - stack.lastAt <= windowMs
  if (merges) {
    return { past: stack.past, future: [], lastKey: stack.lastKey, lastAt: at }
  }

  const grown = [...stack.past, before]
  return {
    past: grown.length > limit ? grown.slice(grown.length - limit) : grown,
    future: [],
    lastKey: coalesceKey ?? null,
    lastAt: at,
  }
}

/**
 * Take one step back. `current` is the document on screen right now; it goes onto the
 * redo pile so Redo can bring it forward again. Returns null when there is nothing to
 * undo, which the caller should treat as a silent no-op.
 */
export function undo<T>(stack: UndoStack<T>, current: T): UndoResult<T> | null {
  const value = stack.past[stack.past.length - 1]
  if (value === undefined) return null
  return {
    value,
    stack: {
      past: stack.past.slice(0, -1),
      future: [...stack.future, current],
      // An undo always breaks a typing run: the next keystroke starts its own step.
      lastKey: null,
      lastAt: 0,
    },
  }
}

/** Put back a step that was taken away. The mirror image of `undo`. */
export function redo<T>(stack: UndoStack<T>, current: T): UndoResult<T> | null {
  const value = stack.future[stack.future.length - 1]
  if (value === undefined) return null
  return {
    value,
    stack: {
      past: [...stack.past, current],
      future: stack.future.slice(0, -1),
      lastKey: null,
      lastAt: 0,
    },
  }
}
