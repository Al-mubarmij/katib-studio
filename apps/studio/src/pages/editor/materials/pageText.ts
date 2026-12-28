/**
 * A MATERIAL'S BODY AS A PAGE, AND WHERE A SELECTION IN IT FALLS (ADR 0244 §3).
 *
 * The body used to be a `<textarea>`, and a selection was its `selectionStart` and
 * `selectionEnd`. It is a rendered page now (`a-materials-own-page.md` Differences row
 * 2), so a selection is a DOM range, and every anchor the studio keeps on a material is
 * still an offset into `material.body` (ADR 0020). These are the two directions between
 * them: the text offset of a point in the page, and the range that covers two offsets.
 *
 * The page holds the body's text in text nodes. While the writer edits it, the browser's
 * own editing can also put a `<br>` or a line wrapped in a block element in it, and each
 * of those is one line break of the text. `plainTextOf` reads the page back to the body
 * by that same rule, so an offset read here always lands in the string that is saved.
 *
 * A TABLE'S PAGE (C9-3) holds each cell in an element that says where its words begin in the body
 * (`data-at`), since rows stand in the reader's order and not the text's, and not all of them are drawn. A
 * selection there is the words of one cell.
 */

/** One piece of the page's text: a text node, or a line break a `<br>` or a new block makes. */
interface Piece {
  node: Node
  text: string
}

const BLOCKS = new Set(['DIV', 'P'])

function piecesOf(root: Node): Piece[] {
  const pieces: Piece[] = []
  const endsInBreak = () => pieces.length === 0 || (pieces[pieces.length - 1]?.text.endsWith('\n') ?? true)
  const visit = (node: Node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === Node.TEXT_NODE) pieces.push({ node: child, text: (child as Text).data })
      else if (child.nodeName === 'BR') pieces.push({ node: child, text: '\n' })
      else {
        if (BLOCKS.has(child.nodeName) && !endsInBreak()) pieces.push({ node: child, text: '\n' })
        visit(child)
      }
    }
  }
  visit(root)
  return pieces
}

/** The page's text, as the body string it saves to. */
export function plainTextOf(root: Node): string {
  return piecesOf(root)
    .map((piece) => piece.text)
    .join('')
}

/** The cell of a table's page that holds `node`, or null in any other page. */
function cellAround(root: Node, node: Node | null): HTMLElement | null {
  const cell = (node instanceof Element ? node : node?.parentElement)?.closest<HTMLElement>('[data-at]')
  return cell && root.contains(cell) ? cell : null
}
/** The cell that holds the text at `offset`: the last that begins by it. */
function cellAt(root: Node, offset: number): HTMLElement | null {
  let found: HTMLElement | null = null
  if (root instanceof Element)
    for (const cell of root.querySelectorAll<HTMLElement>('[data-at]')) if (Number(cell.dataset.at) <= offset && Number(cell.dataset.at) >= Number(found?.dataset.at ?? 0)) found = cell
  return found
}

/** The text offset of one DOM point inside `root`. */
export function offsetOf(root: Node, container: Node, offset: number): number {
  const cell = cellAround(root, container)
  if (cell && cell !== root) return Number(cell.dataset.at) + offsetOf(cell, container, offset)
  const pieces = piecesOf(root)
  let at = 0
  if (container.nodeType === Node.TEXT_NODE) {
    for (const piece of pieces) {
      if (piece.node === container) return at + offset
      at += piece.text.length
    }
    return at
  }
  // A point between two children: everything that starts before it counts.
  const boundary = document.createRange()
  boundary.setStart(container, offset)
  for (const piece of pieces) {
    if (boundary.comparePoint(piece.node, 0) >= 0) break
    at += piece.text.length
  }
  return at
}

/** The DOM point at one text offset inside `root`. */
function pointAt(root: Node, offset: number): [Node, number] {
  const cell = cellAt(root, offset)
  if (cell) return pointAt(cell, offset - Number(cell.dataset.at))
  let at = 0
  for (const piece of piecesOf(root)) {
    const length = piece.text.length
    if (piece.node.nodeType === Node.TEXT_NODE) {
      if (offset <= at + length) return [piece.node, offset - at]
    } else if (offset <= at) {
      const parent = piece.node.parentNode ?? root
      return [parent, Array.from(parent.childNodes).indexOf(piece.node as ChildNode)]
    }
    at += length
  }
  return [root, root.childNodes.length]
}
/** The range over the text from `start` to `end` inside `root`. */
export function rangeAt(root: Node, start: number, end: number): Range {
  const range = document.createRange()
  const [startNode, startOffset] = pointAt(root, start)
  const [endNode, endOffset] = pointAt(root, end)
  range.setStart(startNode, startOffset)
  range.setEnd(endNode, endOffset)
  return range
}

/**
 * Where the document's selection falls in `root`: its two offsets, `null` when it is a
 * caret inside `root`, and `undefined` when it is not inside `root` at all. The last case
 * is not "nothing selected": pressing into the keyword field or a button moves the
 * document's selection out of the page, and the words the writer picked are still the
 * words in hand, as a `<textarea>`'s own selection was.
 */
export function selectionIn(root: Node): { start: number; end: number } | null | undefined {
  const selection = root.ownerDocument?.getSelection()
  if (!selection || selection.rangeCount === 0) return undefined
  const range = selection.getRangeAt(0)
  if (!root.contains(range.startContainer) || !root.contains(range.endContainer)) return undefined
  if (range.collapsed) return null
  const cell = cellAround(root, selection.anchorNode)
  if (cell && !(cell.contains(range.startContainer) && cell.contains(range.endContainer))) {
    // Dragged out of its cell: the words are the cell's own, to whichever side it went.
    const at = Number(cell.dataset.at)
    const anchor = offsetOf(root, selection.anchorNode!, selection.anchorOffset)
    const back = selection.anchorNode === range.endContainer && selection.anchorOffset === range.endOffset
    const words = back ? { start: at, end: anchor } : { start: anchor, end: at + plainTextOf(cell).length }
    return words.end > words.start ? words : null
  }
  const start = offsetOf(root, range.startContainer, range.startOffset)
  const end = offsetOf(root, range.endContainer, range.endOffset)
  return end > start ? { start, end } : null
}

/** Put the document's selection on the text from `start` to `end` inside `root`. */
export function selectInPage(root: Node, start: number, end: number): void {
  const selection = root.ownerDocument?.getSelection()
  if (!selection) return
  selection.removeAllRanges()
  selection.addRange(rangeAt(root, start, end))
}
