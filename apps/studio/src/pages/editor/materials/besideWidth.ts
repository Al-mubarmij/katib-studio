/**
 * HOW WIDE THE PANE BESIDE THE WRITING RENDERS (ADR 0244 §3, `the-window-splitter.md`).
 *
 * The divider used to change a number and not the pane. The pane's width was a flex
 * BASIS that could shrink (`flex: 0 1 var(--ed-beside-w)`), beside a writing column with
 * a 34rem floor and under its own `max-inline-size: 50%`, so at 1440px with both docks
 * open (an 886px stage) any value above 342px rendered as 342px: the variable moved and
 * the pane did not (`reference/materials-journey-2026-09-25.md` §3.2, point 3).
 *
 * The record's fix is in the numbers: the pane holds its width (`flex: 0 0`), the
 * writing gives way down to its own floor, and the pane's maximum is the room the stage
 * leaves above that floor, never a share of it. So the one width the divider states
 * (`aria-valuenow`), the one the drag moves, and the one the pane is drawn at are the
 * same number: the writer's width, held inside what the stage can give it.
 */

/** The pane's own default, floor and ceiling in CSS pixels (ADR 0040 §3). */
export const BESIDE_DEFAULT = 416
export const BESIDE_MIN = 288
export const BESIDE_MAX = 640

/** The writing's floor beside the pane (`.ed-stage > .ed-manuscript`, `editor.css`). */
export const WRITING_FLOOR_REM = 34

/**
 * The widest the pane can be on a stage this wide, keeping the writing at its floor.
 * Never below the pane's own floor (when even that does not fit, the writing yields below
 * its floor beside it, `materials.css`), and never above its ceiling. A stage not yet measured (0,
 * or a test's layout-less DOM) leaves the ceiling as it is.
 */
export function besideMaxOnStage(stageWidth: number, remPx: number): number {
  if (!(stageWidth > 0)) return BESIDE_MAX
  const room = Math.floor(stageWidth - WRITING_FLOOR_REM * remPx)
  return Math.max(BESIDE_MIN, Math.min(BESIDE_MAX, room))
}

/** The width the pane is drawn at: the writer's, held inside the room the stage has. */
export function besideWidthOnStage(width: number, stageWidth: number, remPx: number): number {
  return Math.min(Math.max(width, BESIDE_MIN), besideMaxOnStage(stageWidth, remPx))
}

/* ---- the docks that give way to the pane (ADR 0244 §3, the rework) -------------------
 *
 * The pane is never a strip under the writing on the desk. When the stage cannot hold the
 * writing at its floor beside the pane at a readable measure, a side dock gives way:
 *
 *  1. The Navigator first. It is the studio's sidebar (`the-tablet-sidebar-and-split-
 *     layouts.md`, Elements row 1), and Apple's Sidebars page: "Consider automatically
 *     hiding and revealing a sidebar when its container window resizes. For example,
 *     reducing the size of a Mail viewer window can automatically collapse its sidebar".
 *  2. Then the Properties dock. It is the studio's inspector, and Apple's
 *     `inspector(isPresented:content:)` says only that an inspector "can present as a
 *     trailing column in a horizontally regular size class, but adapt to a sheet in a
 *     horizontally compact size class": nothing about a regular width running out of
 *     room. That case is the main session's ruling: it gives way after the Navigator.
 *
 * Each comes back by itself when the room returns, and from its own button (Apple's Split
 * views: "Provide multiple ways to reveal hidden panes"). A dock the writer brings back
 * is KEPT: it does not give way again until the pane closes or the room returns, no other
 * dock gives way in its place, and the pane keeps its width while the writing yields
 * beside it (Apple's `holdingPriority`, `the-window-splitter.md` row 8).
 */

/**
 * The measure a person can read: Butterick's comfortable line is "an average of 45–90
 * characters" (Practical Typography, "Line length"), and the page itself cites the same
 * range (`--w-reading-measure`, `packages/ui/src/base.css`). A character of the reading
 * face (Newsreader) averages this share of the reading size, measured on the source's own
 * lines in Chromium, Firefox and WebKit (`e2e/materials.spec.ts`).
 */
export const READING_LINE_CHARACTERS = 45
export const READING_CHARACTER_EM = 0.435

/** The pane body's inline padding each side: `--w-space-4` (`materials.css`). */
export const PANE_BODY_INLINE_PX = 16

/** The narrowest the layout draws the pane: 45 characters of the reading face, and its padding. */
export function readingFloorPx(readingSizePx: number): number {
  return Math.ceil(READING_LINE_CHARACTERS * READING_CHARACTER_EM * readingSizePx) + 2 * PANE_BODY_INLINE_PX
}

/** A side dock the writer shows: its width, and whether they brought it back while it had given way. */
export interface DockRoom {
  width: number
  kept: boolean
}

export interface DocksGivingWay {
  navigator: boolean
  properties: boolean
}

export const NO_DOCK_GIVES_WAY: DocksGivingWay = { navigator: false, properties: false }

/**
 * Which side docks give way to the pane, on a body this wide. `navigator` and
 * `properties` are the docks the writer shows (`null`: hidden), `paneFloor` the
 * narrowest the pane is drawn at (the writer's own width, or the reading floor when that
 * is narrower). A body not yet measured gives way to nothing.
 */
export function docksGivingWay(
  bodyWidth: number,
  navigator: DockRoom | null,
  properties: DockRoom | null,
  paneFloor: number,
  remPx: number,
): DocksGivingWay {
  if (!(bodyWidth > 0)) return NO_DOCK_GIVES_WAY
  const needed = WRITING_FLOOR_REM * remPx + paneFloor
  const nav = navigator?.width ?? 0
  const props = properties?.width ?? 0
  if (bodyWidth - nav - props >= needed) return NO_DOCK_GIVES_WAY
  // A Navigator the writer brought back stays, and nothing gives way in its place: the
  // writing yields beside the pane (showing one dock never hides the other).
  if (navigator?.kept) return NO_DOCK_GIVES_WAY
  const navigatorGives = navigator !== null
  if (bodyWidth - (navigatorGives ? 0 : nav) - props >= needed) return { navigator: navigatorGives, properties: false }
  return { navigator: navigatorGives, properties: properties !== null && !properties.kept }
}
