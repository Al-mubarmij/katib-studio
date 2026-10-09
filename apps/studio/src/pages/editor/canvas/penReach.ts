/**
 * THE PAGE WITHIN A PEN'S REACH (ADR 0252 point 2, PEN-1).
 *
 * The iPad's handwriting, Scribble, writes where an editable element's box is: WebKit
 * answers "what can be written in here" with the editable elements a hit test finds in the
 * pen's rectangle (`Page::editableElementsInRect`). The page's editable box ends at its last
 * line, so on a short page the blank half under it took no writing. Apple asks for the
 * opposite (HIG, Apple Pencil and Scribble: "Make Scribble available everywhere people might
 * want to enter text", Reminders taking a new reminder "in the blank space below the last
 * item").
 *
 * So the editable box is carried down to the end of the visible page, or of the column where
 * the writing is longer than the window. It grows by padding, and a negative margin takes the
 * padding back, so nothing on screen moves and nothing new scrolls. What follows the writing
 * in the column ("Add section") is later in the page's order, so it stays on top and takes its
 * own taps.
 *
 * Fetched only where a pen exists (`onPen`), never on a desk. Research:
 * `docs/studio/research/apple-pencil-and-hardware-gestures.md` §3.
 */

/** How far the editable box is carried past the writing's own end. Whole pixels, never over. */
export function reachFor(ends: { page: number; column: number; writing: number }): number {
  return Math.max(0, Math.floor(Math.max(ends.page, ends.column) - ends.writing))
}

const EDITOR = '.pc-mount:not([hidden]) > .pc-editor'

function carry(editor: HTMLElement, padding: number, margin: number): void {
  editor.style.paddingBlockEnd = padding ? `${padding}px` : ''
  editor.style.marginBlockEnd = margin ? `${-margin}px` : ''
}

const endOf = (element: Element) => element.getBoundingClientRect().bottom

/**
 * Carry `editor`'s box down to the end of the page or of `column`, leaving every other box
 * where it was.
 *
 * Padding at the box's end stops the last line's own margin from passing through that end,
 * as it does on the plain page, so the margin lands inside the box and the column grows by
 * what used to overlap. Both are measured, not assumed: the box's overshoot comes off the
 * padding, and what the column grew by goes onto the margin.
 */
function reach(scroll: HTMLElement, column: HTMLElement, editor: HTMLElement): void {
  carry(editor, 0, 0)
  // The page scrolls in its own box on a tablet and a desk, and with the window where the
  // phone's layout is shown (a narrow split view). Either way the page's end is where the
  // visible page ends before any scrolling.
  const own = /auto|scroll/.test(getComputedStyle(scroll).overflowY)
  const page = own ? scroll.getBoundingClientRect().top - scroll.scrollTop + scroll.clientHeight : window.innerHeight - window.scrollY
  const writing = endOf(editor)
  const columnEnd = endOf(column)
  const far = reachFor({ page, column: columnEnd, writing })
  if (!far) return
  carry(editor, far, far)
  const padding = Math.max(0, far - Math.ceil(endOf(editor) - (writing + far)))
  carry(editor, padding, padding)
  if (padding) carry(editor, padding, padding + (endOf(column) - columnEnd))
}

/**
 * Keep the page's editable box within reach inside `scroll` (the manuscript's scroller) while
 * the writing, the column and the window change. Returns what stops it and puts the box back.
 */
export function keepPageInReach(scroll: HTMLElement): () => void {
  let frame = 0
  let editor: HTMLElement | null = null

  const measure = () => {
    frame = 0
    const column = scroll.querySelector<HTMLElement>('.ed-column')
    const found = scroll.querySelector<HTMLElement>(EDITOR)
    if (editor && editor !== found) carry(editor, 0, 0)
    editor = found
    if (column && editor) reach(scroll, column, editor)
  }
  const soon = () => {
    if (!frame) frame = requestAnimationFrame(measure)
  }

  // The window and the column change size; the editor is made again when the document changes.
  const sizes = new ResizeObserver(soon)
  sizes.observe(scroll)
  const column = scroll.querySelector('.ed-column')
  const made = new MutationObserver(soon)
  if (column) {
    sizes.observe(column)
    made.observe(column, { childList: true, subtree: true })
  }
  window.addEventListener('resize', soon)
  soon()

  return () => {
    sizes.disconnect()
    made.disconnect()
    window.removeEventListener('resize', soon)
    if (frame) cancelAnimationFrame(frame)
    if (editor) carry(editor, 0, 0)
  }
}
