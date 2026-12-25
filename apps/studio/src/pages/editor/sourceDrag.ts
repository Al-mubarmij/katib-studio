/**
 * A SOURCE DRAGGED ONTO THE PAGE (VD-21, ADR 0257): words dragged out of the material's reader land
 * where the line stands, as Insert into the writing puts them (ADR 0230), and a material's row
 * dragged out of the project tree onto a section links it, as Edit ▸ Link to source does.
 *
 * Precedent: `reference/patterns/dragging-a-source-onto-the-page.md` (Zotero's text dragged into an
 * open note; ProseMirror's drop cursor for the line; SortableJS for the page that scrolls).
 *
 * The browser carries the drag and draws what is in the hand. While it lasts this listens ahead of
 * the page: over the writing it answers every move itself, so the page's own drop, which would put
 * the words in with no link, never sees one. Any other drag, a selection moved inside the page or
 * one from another application, is the page's as it always was: nothing here is listening.
 *
 * Fetched with the reader, or as the first row is lifted; never at the start (ADR 0129).
 */
import type { EditorView } from 'prosemirror-view'
import { firstStrongDirection, type ParagraphDirection } from '@katib/core'
import { bodyPointPosition } from './canvas/find'
import { bodyOffsetAt } from './canvas/useProseCanvas'

/** What is in the hand: a material's row, words of its text, or a paragraph of its own. */
export interface DraggedSource {
  materialId: string
  /** A paragraph of its own (a show's question): what a drop beside the paragraph at `at` does, or
   *  null where it may not go. */
  between?: (place: { sectionId: string; at: number; before: boolean }) => (() => void) | null
  /** A part of its own (a line to talk about): what a drop beside a part does. */
  betweenParts?: (place: { sectionId: string; before: boolean }) => () => void
  /** The words' place in the material, or null where Insert would refuse them; absent for a row. */
  words?: { start: number; end: number; text: string } | null
  /** The words are in the writing. */
  onLanded?: () => void
}

export interface SourceDragSeams {
  view: EditorView | null
  /** Whether this person may change the project (`roleLimits.ts`). */
  mayEdit: boolean
  land: (materialId: string, start: number, end: number, place: { sectionId: string; at: number }) => void
  link: (materialId: string, sectionId: string) => void
}

/** SortableJS's own two numbers, how near an edge the pointer scrolls the page and how far a step
 *  goes, and the time between two steps. */
const EDGE_PX = 30
const STEP_PX = 10
const STEP_MS = 24
/** The studio's drop line and drop outline (`projectTree.css`). */
const LINE_PX = 2
/** How far the outline stands off the section's sides, so it does not cross the lines' first letters. */
const CLEAR_PX = 8

const DIGIT = /\p{N}/u
const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u

/**
 * The way the character at `at` runs on the line, in a paragraph read `base`: a letter its script's,
 * a number left to right, and a space or a sign with the letters on both its sides, or with the
 * paragraph where they differ (Unicode's bidirectional rules W7, N1 and N2).
 */
function runs(text: string, at: number, base: ParagraphDirection): ParagraphDirection {
  const own = text.charAt(at)
  if (DIGIT.test(own)) return 'ltr'
  const strong = firstStrongDirection(own)
  if (strong) return strong
  const before = firstStrongDirection([...text.slice(0, at)].reverse().join('')) ?? base
  const next = LETTER_OR_DIGIT.exec(text.slice(at + 1))?.[0]
  const after = next === undefined ? base : (firstStrongDirection(next) ?? before)
  return before === after ? before : base
}

/**
 * Where the line stands for words put in at `pos`: the edge they will touch. Where Arabic meets
 * English one place in the text shows at two places on the line, and words land beside the ones
 * that run their way; where a line wraps, the place is at the pointer's own line. `coordsAtPos`,
 * which ProseMirror's own drop cursor reads, gives one of the two whichever words are coming.
 */
export function lineAt(view: EditorView, pos: number, words: string, pointerY: number): { x: number; top: number; bottom: number } | null {
  const $pos = view.state.doc.resolve(pos)
  const paragraph = view.nodeDOM($pos.before())
  if (!(paragraph instanceof HTMLElement)) return null
  const base = getComputedStyle(paragraph).direction === 'rtl' ? 'rtl' : 'ltr'
  const text = $pos.parent.textContent
  const at = $pos.parentOffset
  const edge = (from: number, end: boolean) => {
    // A mark over a letter has no width of its own: the letter with its marks is one box.
    let to = from + 1
    while (/^\p{M}/u.test(text.slice(to))) to += 1
    const range = document.createRange()
    const start = view.domAtPos(pos - at + from, 1)
    const stop = view.domAtPos(pos - at + to, -1)
    range.setStart(start.node, start.offset)
    range.setEnd(stop.node, stop.offset)
    const boxes = range.getClientRects()
    const box = boxes[end ? boxes.length - 1 : 0]
    const way = runs(text, from, base)
    return box ? { way, x: (way === 'rtl') === end ? box.left : box.right, top: box.top, bottom: box.bottom } : null
  }
  let last = at - 1
  while (last > 0 && /^\p{M}/u.test(text.slice(last))) last -= 1
  const before = at > 0 ? edge(last, true) : null
  const after = at < text.length ? edge(at, false) : null
  if (!before || !after) {
    if (before || after) return before ?? after
    // An empty paragraph with no direction of its own takes the first words'.
    const way = (paragraph.dir === 'auto' && firstStrongDirection(words)) || base
    const box = paragraph.getBoundingClientRect()
    return { x: way === 'rtl' ? box.right : box.left, top: box.top, bottom: box.bottom }
  }
  if (after.top >= before.bottom) return pointerY < after.top ? before : after
  const way = firstStrongDirection(words) ?? base
  return before.way !== way && after.way === way ? after : before
}

/** The place in the writing at a point of the screen. */
function bodyAt(page: EditorView, x: number, y: number) {
  const found = page.posAtCoords({ left: x, top: y })
  const body = found && bodyOffsetAt(page.state, found.pos)
  const pos = body && bodyPointPosition(page.state.doc, body.sectionId, body.offset)
  return body && pos !== null ? { ...body, pos } : null
}

let endLast: (() => void) | null = null

/** Follow the drag that has just begun, until it is dropped, given up or another begins. */
export function followDrag(source: DraggedSource, { view, mayEdit, land, link }: SourceDragSeams): void {
  endLast?.()
  const mark = document.createElement('div')
  let row: HTMLElement | null = null
  let timer = 0
  let pointer = { x: 0, y: 0 }
  const scroller = view?.dom.closest<HTMLElement>('.ed-ms-scroll') ?? null

  const clear = () => {
    mark.remove()
    row?.style.removeProperty('outline')
    row = null
  }
  const rest = () => {
    window.clearTimeout(timer)
    timer = 0
  }

  /** Draw the line or the outline over the page, in its own scroll, so it moves with the words. */
  const draw = (kind: 'line' | 'section' | 'between', box: { left: number; top: number; width: number; height: number }) => {
    const parent = view?.dom.offsetParent
    if (!parent) return
    const frame = parent.getBoundingClientRect()
    mark.dataset.sourceDrop = kind
    // Borders, not a fill: a forced-colours window keeps a border and drops a background.
    mark.style.cssText = `position:absolute;box-sizing:border-box;pointer-events:none;z-index:1;border:0 solid var(--w-accent-nile);border-width:${{ line: `0 0 0 ${LINE_PX}px`, between: `${LINE_PX}px 0 0`, section: `${LINE_PX}px` }[kind]};left:${box.left - frame.left - parent.clientLeft + parent.scrollLeft}px;top:${box.top - frame.top - parent.clientTop + parent.scrollTop}px;width:${box.width}px;height:${box.height}px`
    parent.append(mark)
  }

  /** What a drop at this point would do, with its place shown; null where it would do nothing. */
  const over = (target: Element | null, x: number, y: number): (() => void) | null => {
    clear()
    if (!mayEdit || !target) return null
    const page = view?.dom.contains(target) ? view : null
    if (source.between) {
      const body = page?.editable ? bodyAt(page, x, y) : null
      const paragraph = body && page!.nodeDOM(page!.state.doc.resolve(body.pos).before())
      if (!(paragraph instanceof HTMLElement)) return null
      const box = paragraph.getBoundingClientRect()
      const before = y < box.top + box.height / 2
      const drop = source.between({ sectionId: body!.sectionId, at: body!.offset, before })
      // The middle of the space between two paragraphs: each has half of it.
      const top = before ? box.top - parseFloat(getComputedStyle(paragraph).marginBlockStart) : box.bottom
      if (drop) draw('between', { left: box.left, top: top - LINE_PX / 2, width: box.width, height: LINE_PX })
      return drop
    }
    if (source.betweenParts) {
      if (!page?.editable) return null
      const parts = [...page.dom.querySelectorAll<HTMLElement>('.pc-section[data-section-id]')]
      const boxes = parts.map((part) => part.getBoundingClientRect())
      // The nearest edge between two parts: before the first one whose middle is under the pointer.
      const next = boxes.findIndex((box) => y < box.top + box.height / 2)
      const at = next === -1 ? parts.length : next
      const [above, below] = [boxes[at - 1], boxes[at]]
      const box = below ?? above
      const beside = parts[below ? at : at - 1]?.dataset.sectionId
      if (!box || !beside) return null
      const top = above && below ? (above.bottom + below.top) / 2 : below ? below.top : box.bottom
      draw('between', { left: box.left, top: top - LINE_PX / 2, width: box.width, height: LINE_PX })
      return source.betweenParts({ sectionId: beside, before: below !== undefined })
    }
    if (source.words === undefined) {
      const section = target.closest<HTMLElement>('[data-tree-section-id], .pc-section[data-section-id]')
      const id = section?.dataset.treeSectionId ?? (page ? section?.dataset.sectionId : undefined)
      if (!section || !id) return null
      if (page) {
        const { left, top, width, height } = section.getBoundingClientRect()
        draw('section', { left: left - CLEAR_PX, top, width: width + 2 * CLEAR_PX, height })
      } else {
        row = section
        row.style.outline = `${LINE_PX}px solid var(--w-accent-nile)`
        row.style.outlineOffset = `-${LINE_PX}px`
      }
      return () => link(source.materialId, id)
    }
    const { words } = source
    if (!page?.editable || !words) return null
    const body = bodyAt(page, x, y)
    if (!body) return null
    const line = lineAt(page, body.pos, words.text, y)
    if (line) draw('line', { left: line.x - LINE_PX / 2, top: line.top, width: LINE_PX, height: line.bottom - line.top })
    return () => {
      land(source.materialId, words.start, words.end, { sectionId: body.sectionId, at: body.offset })
      source.onLanded?.()
    }
  }

  /** One step of the page, and the next while the pointer stays near its edge. */
  const scroll = () => {
    timer = 0
    if (!scroller) return
    const box = scroller.getBoundingClientRect()
    const by = pointer.y < box.top + EDGE_PX ? -STEP_PX : pointer.y > box.bottom - EDGE_PX ? STEP_PX : 0
    if (!by) return
    const top = scroller.scrollTop
    timer = window.setTimeout(() => {
      // Chromium scrolls a page under a drag by itself, nearer the edge: one of the two at a time.
      if (scroller.scrollTop === top) scroller.scrollTop += by
      over(document.elementFromPoint(pointer.x, pointer.y), pointer.x, pointer.y)
      scroll()
    }, STEP_MS)
  }

  const onOver = (event: DragEvent) => {
    const target = event.target instanceof Element ? event.target : (event.target as Node | null)?.parentElement ?? null
    pointer = { x: event.clientX, y: event.clientY }
    const drop = over(target, pointer.x, pointer.y)
    if (!scroller?.contains(target)) rest()
    else if (!timer) scroll()
    if (!drop && !view?.dom.contains(target)) return
    event.preventDefault()
    event.stopPropagation()
    if (event.dataTransfer) event.dataTransfer.dropEffect = !drop ? 'none' : source.words === undefined && !source.between && !source.betweenParts ? 'link' : 'copy'
  }
  const onLeave = (event: DragEvent) => {
    // Out of the window. A browser that never says where the pointer went (WebKit) draws the
    // place again with the next move.
    if (event.relatedTarget) return
    clear()
    rest()
  }
  const onDrop = (event: DragEvent) => {
    const target = event.target instanceof Element ? event.target : null
    const drop = over(target, event.clientX, event.clientY)
    const here = drop !== null || view?.dom.contains(target)
    end()
    if (!here) return
    event.preventDefault()
    event.stopPropagation()
    drop?.()
  }
  // The words' own text can be drawn again as they land, and a drag's end is told to the text it
  // began on: the drop ends it too, and so does the next press.
  const endings = ['dragend', 'pointerdown'] as const
  function end() {
    clear()
    rest()
    document.removeEventListener('dragenter', onOver, true)
    document.removeEventListener('dragover', onOver, true)
    document.removeEventListener('dragleave', onLeave, true)
    document.removeEventListener('drop', onDrop, true)
    for (const name of endings) document.removeEventListener(name, end, true)
    if (endLast === end) endLast = null
  }
  endLast = end
  document.addEventListener('dragenter', onOver, true)
  document.addEventListener('dragover', onOver, true)
  document.addEventListener('dragleave', onLeave, true)
  document.addEventListener('drop', onDrop, true)
  for (const name of endings) document.addEventListener(name, end, true)
}
