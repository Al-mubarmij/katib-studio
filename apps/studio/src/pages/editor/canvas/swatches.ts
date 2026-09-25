/**
 * WHICH SWATCH A PRESS APPLIES — decided once, for every route (F5).
 *
 * Highlight and text colour are the two marks that carry a value (ADR 0035 §2), so a
 * press of either has to answer a question the other three never ask: *which* colour?
 * Word's convention, cited in this studio's research corpus and already followed by the
 * toolbar's split button, is a three-step fallback:
 *
 *   1. the swatch already on these words — so a second press takes the mark OFF
 *      rather than swapping it for something else;
 *   2. else the swatch the writer last picked from the list;
 *   3. else the pack's own default.
 *
 * ── WHY THIS IS A MODULE AND NOT A LINE INSIDE THE BUTTON ──────────────────────
 *
 * It used to be a line inside `FormatMarkControls`, and that had two consequences that
 * only look small until you find them:
 *
 *  · **The Edit menu and the palette painted the wrong colour.** `edit.mark.highlight`
 *    reaches `toggleFormatMark(kind)` with NO value, so nothing resolved a swatch at
 *    all: the mark was created with the schema's empty-string default, whose class
 *    (`w-mark-highlight`, no suffix) matches no rule in `marks.css`, so a `<mark>` fell
 *    through to the BROWSER's default background — yellow. ADR 0035 §2 states in terms
 *    that this studio has no yellow, and ADR 0004 forbids storing a value a later reader
 *    cannot name. `Edit ▸ Text colour` was the same bug with the opposite symptom: a
 *    `<span>` with no rule behind it, so the row did nothing visible whatsoever.
 *  · **The two surfaces that mounted `FormatMarkControls` disagreed with each other.**
 *    `lastSwatch` was local component state, and both the persistent toolbar and the
 *    floating selection bar (removed, ADR 0055) mounted their own copy, so picking
 *    Purple in one left the other still offering Green.
 *
 * Both are the same root: the rule lived in one of its callers. It now lives here, the
 * memory lives above all of them in `ProseCanvas`, and every route — the toolbar, the
 * Edit menu and the command palette — resolves through this one function.
 */
import { resolveSwatch, swatchesFor, type TextMarkKind } from '@katib/core'

/**
 * The swatch each valued kind applies on a plain press, until the writer picks another.
 * Session state, deliberately not persisted: it is a repeat-the-last-action convenience,
 * not a preference the writer set (N6's boundary refused a per-writer accent).
 */
export type SwatchMemory = Partial<Record<TextMarkKind, string>>

/**
 * THE VALUE OF A COLOUR MENU'S "No colour" ROW (ADR 0245 §4; `stepping-out-of-a-mark.md`
 * element 4, Word's "No Color"): take this colour off. It travels the one formatting
 * route every swatch does (`onToggleMark(kind, value)` → `toggleMark` →
 * `markToggleTransaction`), which reads it as a removal rather than a toggle: over a
 * selection the colour comes off every word, at a caret it comes off the next letters.
 *
 * The empty string, because it is already the value no mark may carry: `resolveSwatch`
 * never returns it, so no press of a real swatch can arrive as it, and a mark stored with
 * it was the defect this module's head describes.
 */
export const NO_COLOUR = ''

/**
 * Which swatch a plain press of `kind` should apply right now.
 *
 * Returns `undefined` for bold, italic and underline — they carry no value — so every
 * caller can hand the result straight to `toggleMark` without asking which kind it has.
 * That is what lets the registry's five rows stay one generated block rather than
 * growing a special case for the two that are different.
 */
export function swatchToApply(
  kind: TextMarkKind,
  activeMarks: readonly { kind: TextMarkKind; value?: string }[],
  lastSwatch: SwatchMemory,
): string | undefined {
  if (swatchesFor(kind).length === 0) return undefined
  const active = activeMarks.find((mark) => mark.kind === kind)
  // The answer goes through core's own validator rather than straight out. `??` alone
  // would pass an EMPTY string through — the exact shape of the defect this fixes — and
  // it would pass a stale swatch id from an older pack through too. `resolveSwatch` is
  // the same function `readTextMarks` uses on the way IN, so what the studio applies and
  // what it reads back can never disagree about which swatches are real.
  return resolveSwatch(kind, active?.value || lastSwatch[kind])
}
