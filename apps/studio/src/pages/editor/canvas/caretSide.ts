/**
 * THE CARET KEEPS ITS SIDE OF A SEAM BETWEEN ARABIC AND ENGLISH (VD-1, ADR 0257).
 *
 * Where an Arabic run meets an English one, one place in the text shows at two places on the
 * line: «Katib Studio كتبت» has its offset 13 both after "Studio " and at the far end of the
 * Arabic words. Firefox keeps which of the two the caret is at (its caret's bidi level), and
 * the arrows go on from that side, as they do in a plain textarea.
 *
 * ProseMirror asked Firefox the one question that loses it. To learn whether an arrow key,
 * Backspace or Delete leaves the paragraph, `endOfTextblock("forward" | "backward")` moves
 * the browser's selection one character with `Selection.modify`, looks, and puts it back with
 * `Selection.collapse` (`endOfTextblockHorizontal` in prosemirror-view). It tries to put the
 * bidi level back too, through `Selection.caretBidiLevel`, which Firefox does not give a web
 * page, so after every key in a paragraph with Arabic in it the caret stood at the default
 * side. The next arrow then skipped the Arabic words or went the wrong way, and a word move
 * stopped short (the qualification, `e2e/arabicTypingQualification.spec.ts`, against the
 * textarea).
 *
 * "forward" and "backward" follow the order of the text, so the document answers them: the
 * caret is at the paragraph's start or end, or it is not. That is the
 * answer ProseMirror itself gives for every paragraph with no right-to-left letter in it
 * (`maybeRTL`), and the one prosemirror-commands falls back to when it has no view
 * (`joinBackward`, `joinForward`, `selectNodeBackward`, `selectNodeForward`). So the page
 * answers those two directions from the document, and leaves "left", "right", "up" and
 * "down", which are about the screen, to ProseMirror.
 */
import type { EditorState } from 'prosemirror-state'
import type { EditorView } from 'prosemirror-view'

type Direction = Parameters<EditorView['endOfTextblock']>[0]

/** Whether the caret of `state` is at its textblock's start ("backward") or end ("forward"). */
export function atTextblockEdge(state: EditorState, dir: 'forward' | 'backward'): boolean {
  const { $head } = state.selection
  if (!$head.parent.isTextblock) return false
  return dir === 'backward' ? $head.parentOffset === 0 : $head.parentOffset === $head.parent.content.size
}

/** Answers `view.endOfTextblock` for the text's own order from the document (the head comment). */
export function keepCaretSide(view: EditorView): void {
  const onScreen = view.endOfTextblock.bind(view)
  view.endOfTextblock = (dir: Direction, state?: EditorState) =>
    dir === 'forward' || dir === 'backward' ? atTextblockEdge(state ?? view.state, dir) : onScreen(dir, state)
}
