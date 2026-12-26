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
 * steps it can take back. Every step the studio records remembers that depth twice, before
 * the step and after it. The step's words, when it changes any, are a step of the canvas's
 * history too (`CanvasHistory.land`), so the two numbers differ by what the act added, and
 * together they say what stands above the act and what under it:
 *
 *     type                 canvas depth 1
 *     Replace all          canvas depth 2, a studio step from 1 to 2
 *     keep a take          canvas depth 2, a studio step from 2 to 2
 *     type                 canvas depth 3
 *     ⌘Z → depth 3 > 2     the typing      (canvas)
 *     ⌘Z → depth 2 = 2     the kept take   (studio, no words)
 *     ⌘Z → depth 2 = 2     Replace all     (studio, and the canvas goes back to 1)
 *     ⌘Z → depth 1 > none  the first typing (canvas)
 *
 * Taking an act back takes its words back FROM the canvas's history, so the typing before it
 * is then on the very page it was made on, and comes back whole: an act kept out of that
 * history moved the steps under it through its own change, and dropped the ones it replaced.
 *
 * Redo is the mirror image: the step to put back first is the OLDEST of the ones taken
 * back, so a studio step goes back only once the canvas is level with where it began.
 *
 * THE CAPS. The editor's history keeps the last 100 to 120 steps. The ones it lets go of are
 * counted (`forgotten`), so a depth is a place in the whole timeline and the order holds however
 * long the writer works. A studio step older than what the canvas let go is let go with it: its
 * snapshot is of a page before typing that can no longer be taken back by itself, and landing on
 * it would take all that typing away in one press. What is past the cap is no longer undoable,
 * and is in the document still.
 *
 * Pure and tiny on purpose: the rule is the thing worth proving, not the plumbing.
 */

import type { StudioDocument } from '@katib/core'

/** Where a request to undo (or redo) should go. */
export type UndoRoute = 'canvas' | 'provider' | 'none'

/** What the canvas's own history can do right now. Null when there is no canvas. */
export interface CanvasHistoryState {
  /** How many steps the canvas can take back. */
  undoDepth: number
  /** How many it can put forward again. */
  redoDepth: number
  /** How many it has let go of, older than those. */
  forgotten: number
}

/**
 * The live handle the canvas registers with the studio. The studio never reaches into
 * the editor; it asks these questions and gives these orders.
 */
export interface CanvasHistory {
  undoDepth: () => number
  redoDepth: () => number
  forgotten: () => number
  /**
   * A studio step's document, for the page: the words it changed become a step of the canvas's
   * history (`act`), or part of the one before when no branch was started since. A shared
   * document's reach its page through the shared state instead (`LiveStorage.write`).
   */
  land: (document: StudioDocument, act: boolean) => boolean
  /** Go back or forward to a place in the timeline (`undoPosition`), telling the studio nothing:
   *  it is its own step it is taking back. Answers whether the page moved. */
  goTo: (position: number) => boolean
  /**
   * A new studio-side edit is about to land. Close the canvas's current typing group
   * and abandon any canvas redo branch before the studio timestamps its own step.
   */
  startBranch: () => void
  /** The page and its history as they stand, for when the document is shown again
   *  (`openPages.ts`). Only the canvas reads what is in it. */
  keep: () => unknown
  /** Take one step back inside the canvas. */
  undo: () => void
  /** Put one back. */
  redo: () => void
}

/** Read the live handle as plain numbers (or null when nothing is mounted). */
export function readCanvasHistory(handle: CanvasHistory | null): CanvasHistoryState | null {
  return handle ? { undoDepth: handle.undoDepth(), redoDepth: handle.redoDepth(), forgotten: handle.forgotten() } : null
}

/** Where the canvas stands in the timeline: every step it has taken, the ones let go included. */
export const undoPosition = (canvas: CanvasHistoryState): number => canvas.undoDepth + canvas.forgotten

/**
 * Which ledger holds the last thing that happened.
 *
 * `providerTop` is where the canvas stood after the studio's newest step, or null when the
 * studio has nothing to take back.
 */
export function routeUndo(
  canvas: CanvasHistoryState | null,
  providerTop: number | null,
): UndoRoute {
  if (canvas && canvas.undoDepth > 0 && (providerTop === null || undoPosition(canvas) > providerTop)) return 'canvas'
  if (providerTop !== null && providerTop >= (canvas?.forgotten ?? 0)) return 'provider'
  return 'none'
}

/**
 * The mirror image: which ledger holds the OLDEST of the steps that were taken back.
 *
 * `providerNext` is where the canvas stood before the studio's next step to put back, or null
 * when there is none.
 */
export function routeRedo(
  canvas: CanvasHistoryState | null,
  providerNext: number | null,
): UndoRoute {
  if (canvas && canvas.redoDepth > 0 && (providerNext === null || providerNext > undoPosition(canvas))) return 'canvas'
  if (providerNext !== null) return 'provider'
  return 'none'
}
