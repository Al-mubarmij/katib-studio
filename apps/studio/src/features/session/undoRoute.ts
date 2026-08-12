/**
 * ONE visible undo, kept in two ledgers (ADR 0014, stage 3).
 *
 * THE PROBLEM. Since the manuscript became one real editable document, two things can
 * take an edit back, and they know different amounts:
 *
 *  · THE CANVAS. Inside the writing, undo has to work at TEXT grain — take back the
 *    phrase I just typed, and put the caret back where it was. That is what the editor's
 *    own history does, and nothing above it can do as well: the studio only ever sees
 *    whole sections of text, so its undo would swallow a paragraph and drop the caret.
 *
 *  · THE STUDIO (`undoStack.ts`). Plenty of moves never pass through the writing at all:
 *    keeping a take, swapping to one, restoring a version, putting a cut back, marking a
 *    section for a reel. Some of them (a take swap) change words AND the alternates filed
 *    beside them, and only the studio's snapshot can put BOTH halves back together — an
 *    undo that restored the words alone would quietly lose a take.
 *
 * THE CHOICE. Neither ledger can hold the other's work, so we keep both — but the writer
 * must never see two histories. So the two are read as ONE timeline, and ⌘Z always takes
 * back the LAST thing that happened, whichever ledger holds it.
 *
 * HOW THE ORDER IS KEPT, without a clock. The canvas's history has a depth: how many
 * steps it can take back. That number only ever grows when the writer edits INSIDE the
 * canvas — changes arriving from the studio are applied to the page with
 * `addToHistory: false`, so they leave it alone (see `patch.ts`). So every step the
 * studio records remembers the canvas depth at the moment it happened, and that is enough
 * to interleave the two perfectly:
 *
 *     type · type          canvas depth 1
 *     swap a take          studio step, remembered at depth 1
 *     type                 canvas depth 2
 *     ⌘Z → depth 2 > 1     the typing (canvas)
 *     ⌘Z → depth 1 = 1     the swap    (studio)
 *     ⌘Z → depth 1 > none  the earlier typing (canvas)
 *
 * Redo is the mirror image: the step to put back first is the OLDEST of the ones taken
 * back, so a studio step goes back only once the canvas is level with it again.
 *
 * The one place this can misread the order is an extreme one: the editor's history caps
 * at 100 steps, so past that its depth stops growing and a studio step recorded later
 * looks the same age as older typing. The cost is an unexpected ORDER in a 100-edit run
 * with no save in it, never a lost edit — both ledgers still hold everything.
 *
 * Pure and tiny on purpose: the rule is the thing worth proving, not the plumbing.
 */

/** Where a request to undo (or redo) should go. */
export type UndoRoute = 'canvas' | 'provider' | 'none'

/** What the canvas's own history can do right now. Null when there is no canvas. */
export interface CanvasHistoryState {
  /** How many steps the canvas can take back. */
  undoDepth: number
  /** How many it can put forward again. */
  redoDepth: number
}

/**
 * The live handle the canvas registers with the studio. The studio never reaches into
 * the editor; it asks these four questions and gives these two orders.
 */
export interface CanvasHistory {
  undoDepth: () => number
  redoDepth: () => number
  /**
   * A new studio-side edit is about to land. Close the canvas's current typing group
   * and abandon any canvas redo branch before the studio timestamps its own step.
   */
  startBranch: () => void
  /** Take one step back inside the canvas. */
  undo: () => void
  /** Put one back. */
  redo: () => void
}

/** Read the live handle as a plain pair of numbers (or null when nothing is mounted). */
export function readCanvasHistory(handle: CanvasHistory | null): CanvasHistoryState | null {
  return handle ? { undoDepth: handle.undoDepth(), redoDepth: handle.redoDepth() } : null
}

/**
 * Which ledger holds the last thing that happened.
 *
 * `providerTopDepth` is the canvas depth remembered with the studio's newest step, or
 * null when the studio has nothing to take back.
 */
export function routeUndo(
  canvas: CanvasHistoryState | null,
  providerTopDepth: number | null,
): UndoRoute {
  const depth = canvas?.undoDepth ?? 0
  if (depth > 0 && (providerTopDepth === null || depth > providerTopDepth)) return 'canvas'
  if (providerTopDepth !== null) return 'provider'
  return 'none'
}

/**
 * The mirror image: which ledger holds the OLDEST of the steps that were taken back.
 *
 * `providerNextDepth` is the canvas depth remembered with the studio's next step to put
 * back, or null when there is none.
 */
export function routeRedo(
  canvas: CanvasHistoryState | null,
  providerNextDepth: number | null,
): UndoRoute {
  const depth = canvas?.undoDepth ?? 0
  const forward = canvas?.redoDepth ?? 0
  if (forward > 0 && (providerNextDepth === null || providerNextDepth > depth)) return 'canvas'
  if (providerNextDepth !== null) return 'provider'
  return 'none'
}

/** Is there ANYTHING to take back, in either ledger? What the menu row greys out on. */
export function anyUndo(canvas: CanvasHistoryState | null, providerCanUndo: boolean): boolean {
  return providerCanUndo || (canvas?.undoDepth ?? 0) > 0
}

/** …and anything to put forward again. */
export function anyRedo(canvas: CanvasHistoryState | null, providerCanRedo: boolean): boolean {
  return providerCanRedo || (canvas?.redoDepth ?? 0) > 0
}
