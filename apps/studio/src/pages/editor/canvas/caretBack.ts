/**
 * THE CARET STAYS WHERE IT WAS PUT when the page takes the keyboard, so the next words go there.
 *
 *  - A window with a text field takes the browser's selection with it. When it closes and the page has
 *    the keyboard again, the browser puts its own caret at the very start and says so, and ProseMirror
 *    takes it for the writer's. The page's own selection is put back at once instead (`focus`).
 *  - ProseMirror puts its selection back 20 ms after the page takes the keyboard, unless it has heard of
 *    another. The press that gave the page the keyboard was undone by it where the browser was slow to
 *    tell: the words after it, and Move up, went to where the caret had been. The page hears the caret
 *    first, on a timer set just before ProseMirror's (`focus`). A press after that, and before
 *    ProseMirror's own (Firefox leaves 40 ms between the two on a page still opening), is said again
 *    when it lifts (`click`).
 *  - The browser tells of a caret put down a frame later. A redraw from outside in between (somebody
 *    else's caret, a mark) put the old one back, so the page hears it first (`hearTheCaret`).
 *
 * A press says its own place, so the page's selection is not put back for one. A finger held down
 * gives the page the keyboard half a second later.
 */
import { TextSelection } from 'prosemirror-state'
import type { EditorView } from 'prosemirror-view'
import { hearTheCaret } from '@/shared/hearTheCaret'

/** ProseMirror's own wait (`handlers.focus`, prosemirror-view). */
const PUT_BACK_MS = 20

export function caretStays() {
  let [pressed, settling, undone] = [false, false, false]
  let lifted: ReturnType<typeof setTimeout> | undefined
  const press = (ms: number) => () => {
    pressed = true
    undone = settling
    clearTimeout(lifted)
    lifted = setTimeout(() => (pressed = false), ms)
    return false
  }
  return {
    events: {
      mousedown: press(0),
      touchstart: press(1000),
      focus: (view: EditorView) => {
        if (!pressed) view.focus()
        settling = true
        setTimeout(() => {
          if (view.hasFocus()) hearTheCaret()
          // Not before ProseMirror's own timer, which is due after this one.
          setTimeout(() => (settling = false), PUT_BACK_MS)
        }, PUT_BACK_MS)
        return false
      },
    },
    click: (view: EditorView, at: number) => {
      if (undone) view.dispatch(view.state.tr.setSelection(TextSelection.near(view.state.doc.resolve(at))))
      undone = false
    },
  }
}
