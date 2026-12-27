/**
 * WHERE THE CARET GOES (N1) — the two answers that make the canvas one page.
 *
 * Both are geometry, and both exist because the manuscript is a document rather than a
 * stack of boxes (ADR 0003). Opening one has to put the writer IN it, and clicking the
 * empty space around the writing has to be a click on the writing — which is what every
 * editor does and what this one did not (QA 9: opening a document left focus on `<body>`
 * with no caret anywhere, and clicking the gap between two sections landed nowhere).
 *
 * It is its own file rather than part of `useProseCanvas` because both the React canvas
 * and the drawing plugin need it: a click in the editor's own padding is the plugin's to
 * claim (or ProseMirror answers it first, on mouse-up, with the heading below), while a
 * click on the page UNDER the editor never reaches the plugin at all.
 */
import { TextSelection } from 'prosemirror-state'
import { type Node as PMNode } from 'prosemirror-model'
import { type EditorView } from 'prosemirror-view'

/**
 * Where the writing STARTS: the first character of the first section's body.
 *
 * Not the title, and not the heading — a caret dropped in either of those puts the next
 * keystroke inside the NAME of something, and a writer opening a document means to
 * write. Returns -1 for a document with nothing to write in.
 */
export function firstBodyPos(doc: PMNode): number {
  let at = -1
  doc.forEach((section, sectionOffset) => {
    if (at >= 0 || section.type.name !== 'section') return
    section.forEach((block, blockOffset) => {
      if (at >= 0 || block.type.name !== 'paragraph') return
      at = sectionOffset + 1 + blockOffset + 1
    })
  })
  return at
}

/**
 * The nearest whole SECTION to a point, by vertical position alone — sections stack in
 * one column, so y is the only axis that means anything here. A point inside a
 * section's own box (top ≤ y ≤ bottom) belongs to that section outright, heading gutter
 * and all; a point in the true gap BETWEEN two sections belongs to whichever edge is
 * closer (C-012).
 */
function nearestSectionEl(view: EditorView, y: number): HTMLElement | null {
  let best: { el: HTMLElement; distance: number } | null = null
  for (const el of view.dom.querySelectorAll<HTMLElement>('.pc-section')) {
    const box = el.getBoundingClientRect()
    const distance = y < box.top ? box.top - y : y > box.bottom ? y - box.bottom : 0
    if (distance === 0) return el // inside this section's own box — nothing else can be closer.
    if (best && distance >= best.distance) continue
    best = { el, distance }
  }
  return best?.el ?? null
}

/**
 * The nearest place in the writing to a point on the screen.
 *
 * For a click ABOVE or BELOW the text it answers with a BODY paragraph, never a heading:
 * the gap between two sections, the editor's own padding, the run of empty page under the
 * last paragraph. A writer who clicks empty page means to write prose, not to rename a
 * section. (Left to itself ProseMirror resolves a click in the gap to the heading just
 * below it, which is how a stray click used to land in a section title.) A click LEVEL with
 * a line is that line's, a heading's as much as a paragraph's: the margin beside a heading
 * puts the caret in the heading, as it does in Google Docs and Word.
 *
 * SECTION-SCOPED FIRST (C-012). The search used to run over every `.pc-para` in the
 * whole document, picking whichever was vertically closest — no section boundary at
 * all. A section's heading carried a standing gutter reserved for its tool row (gone since
 * ADR 0242), and a click landing beside a heading's text hits the heading element itself
 * rather than its text, which sends it straight into this function; on a
 * short section, or one whose neighbour ran long, the closest paragraph by raw vertical
 * distance could belong to the PREVIOUS section instead of the one the click visually
 * landed in. So the point is resolved to its SECTION first — the section whose own box
 * contains it, or the nearer edge across a true gap — and only THEN to the nearest body
 * paragraph within that one section. A click anywhere inside a section's box, gutter
 * included, now always lands in that section's own writing.
 *
 * Two cases within the chosen section, and the difference matters for Arabic. When the
 * click is BESIDE a line (level with it, but out past the measure) the engine answers,
 * with the point pulled inside that paragraph first: it knows about lines, direction and
 * grapheme edges, so clicking left of an RTL line lands where an Arabic writer expects
 * rather than where a left-to-right assumption would put it. When the click is genuinely
 * ABOVE or BELOW the writing, geometry answers: the start of the nearest paragraph, or
 * its end when the click was under it — which is the "click below and carry on typing"
 * every editor has.
 */
export function nearestWritingPos(view: EditorView, x: number, y: number): number | null {
  const scope: ParentNode = nearestSectionEl(view, y) ?? view.dom
  let best: { el: HTMLElement; box: DOMRect; distance: number } | null = null
  for (const el of scope.querySelectorAll<HTMLElement>('.pc-para, .pc-heading-text')) {
    const box = el.getBoundingClientRect()
    const distance = y < box.top ? box.top - y : y > box.bottom ? y - box.bottom : 0
    if (distance > 0 && !el.classList.contains('pc-para')) continue
    if (best && distance >= best.distance) continue
    best = { el, box, distance }
  }
  if (!best) return null
  if (best.distance === 0) {
    const lo = best.box.left + 1
    const inside = Math.min(Math.max(x, lo), Math.max(lo, best.box.right - 1))
    const hit = view.posAtCoords({ left: inside, top: y })
    if (hit) return hit.pos
  }
  const at = view.posAtDOM(best.el, y > best.box.bottom ? best.el.childNodes.length : 0)
  return at < 0 ? null : at
}

/**
 * Put the caret at the nearest writing to a point, and take the focus with it. Answers
 * whether it found somewhere to go, so a caller can leave an unhandled click alone.
 *
 * Measuring needs a layout engine. A real browser always has one; a headless environment
 * does not and throws, so a click that cannot be resolved is simply not answered — never
 * a crash over the writer's page.
 */
export function placeCaretNear(view: EditorView, x: number, y: number): boolean {
  let at: number | null = null
  try {
    at = nearestWritingPos(view, x, y)
  } catch {
    return false
  }
  if (at === null) return false
  const clamped = Math.max(0, Math.min(at, view.state.doc.content.size))
  view.dispatch(view.state.tr.setSelection(TextSelection.near(view.state.doc.resolve(clamped), 1)))
  view.focus()
  return true
}

/** The box of the letter that starts at a place in the page's text, where there is one. */
function letterBox(node: Node, offset: number): DOMRect | null {
  if (!(node instanceof Text) || offset < 0 || offset >= node.length) return null
  const range = node.ownerDocument.createRange()
  range.setStart(node, offset)
  range.setEnd(node, offset + 1)
  return range.getClientRects()[0] ?? null
}

/** How far `y` is above or below a place in the page: the nearer of the letters each side of
 *  it, or the block when it is empty. The letters, because WebKit gives no box at all for the
 *  place itself at the end of a right-to-left line. */
function awayFrom(node: Node, offset: number, y: number): number {
  const beside = [letterBox(node, offset - 1), letterBox(node, offset)].filter((box) => box !== null)
  const boxes = beside.length > 0 ? beside : [(node instanceof Element ? node : node.parentElement!).getBoundingClientRect()]
  return Math.min(...boxes.map((box) => Math.max(box.top - y, y - box.bottom, 0)))
}

/**
 * A TAP AT THE HEIGHT OF A LINE KEEPS THE CARET ON THAT LINE.
 *
 * The caret of a press on the words, or in the empty space beside them, is the browser's. In
 * WebKit a finger's caret then goes to the edge of a word
 * (`EventHandler::handleMousePressEventSingleClick`, `wordBoundaryForPositionWithoutCrossingLine`),
 * and at the end of a right-to-left line where spaces are kept (`white-space: pre-wrap`, which
 * an editor needs) it does not see that the line has ended: after a full stop it takes the end
 * of the next word, on the next line. So a tap after a short Arabic paragraph put the caret in
 * the paragraph below, or in the next section. An iPhone asks for that caret on the tap that
 * opens the keyboard (`WebPage::shouldAllowSingleClickToChangeSelection`).
 *
 * ProseMirror's own reading of the point is right (`posAtCoords`). The browser's caret is moved
 * there only when it stands on another line, on the mouse-up, where ProseMirror already puts the
 * caret itself when it cannot trust the browser (`updateSelection`), and
 * ProseMirror reads it as it reads any caret the browser places.
 * A tap on a word keeps the word's edge, and a mouse, which WebKit does not move, keeps its caret.
 */
export function keepTapOnItsLine(view: EditorView, x: number, y: number): void {
  const drawn = view.dom.ownerDocument.getSelection()
  if (!view.editable || !drawn?.isCollapsed || !drawn.anchorNode || !view.dom.contains(drawn.anchorNode)) return
  try {
    const at = view.posAtCoords({ left: x, top: y })
    if (!at) return
    const { node, offset } = view.domAtPos(at.pos)
    if (awayFrom(drawn.anchorNode, drawn.anchorOffset, y) <= awayFrom(node, offset, y)) return
    // Where a line breaks at a space, the place after the space is drawn on the next line.
    const next = letterBox(node, offset)
    const broken = next !== null && next.top > y && /\s/.test(node.textContent!.charAt(offset - 1))
    drawn.collapse(node, broken ? offset - 1 : offset)
  } catch {
    // No layout engine to measure with (`placeCaretNear`): the browser's caret stands.
  }
}

/** The last word of a line, or the marks that close it, or the spaces after it. */
const LINE_END = /(?:[\p{L}\p{M}\p{N}_'’]+|[^\s\p{L}\p{M}\p{N}_]+|\s+)$/u

const lettersOf = (text: string) => text.replace(/\s/g, '')

/**
 * A DOUBLE-CLICK BESIDE THE END OF A LINE SELECTS ITS LAST WORD.
 *
 * The browser's own answer there is the line's break: in Chromium and WebKit the place between
 * this line and the next one, so what was typed next joined the paragraph below, or the next
 * part's title and words, to this one. Firefox takes the whole paragraph. CodeMirror takes what
 * the line ends with (`groupAt`: at a line's end it looks back), and so does ProseMirror since it
 * chooses the word itself (1.43, `getWordAt`): the last word, or the marks that close it.
 *
 * It is done on the `dblclick`, when the button is up, so a press held and dragged selects word
 * by word as the browser does; and only where the browser selected the break or the whole
 * paragraph. ProseMirror is told at once, so a third press quick after it finds the word selected
 * and takes the paragraph.
 *
 * Two presses are one gesture only where both are on the page. When the first of them opened the
 * page (`begun` false), the second is one press here: nothing is selected, a word included, or the
 * next letter would take it away, and the caret stands where the press was.
 */
export function takeLastWordOfLine(view: EditorView, x: number, y: number, begun: boolean): void {
  const drawn = view.dom.ownerDocument.getSelection()
  if (!drawn) return
  try {
    const { doc } = view.state
    const end = view.posAtCoords({ left: x, top: y })!.pos
    const $end = doc.resolve(end)
    const selected = lettersOf(drawn.toString())
    if (begun && $end.nodeAfter && $end.nodeAfter.type.name !== 'hardBreak') return
    if (begun && selected && selected !== lettersOf($end.parent.textContent)) return
    const line = doc.textBetween($end.start(), end, undefined, '\n').split('\n').at(-1)!
    const start = end - ((begun && LINE_END.exec(line)?.[0].length) || 0)
    const from = view.domAtPos(start)
    const to = view.domAtPos(end)
    drawn.setBaseAndExtent(from.node, from.offset, to.node, to.offset)
    view.dispatch(view.state.tr.setSelection(TextSelection.create(doc, start, end)))
  } catch {
    // Nothing there to select, or no layout engine to measure with (`placeCaretNear`): the
    // browser's selection stands.
  }
}
