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
 * It answers with a BODY paragraph, never a heading: this is only asked for clicks that
 * MISSED the text — the gap between two sections, the editor's own padding, the run of
 * empty page under the last paragraph — and a writer who clicks empty page means to
 * write prose, not to rename a section. (Left to itself ProseMirror resolves a click in
 * the gap to the heading just below it, which is how a stray click used to land in a
 * section title.)
 *
 * SECTION-SCOPED FIRST (C-012). The search used to run over every `.pc-para` in the
 * whole document, picking whichever was vertically closest — no section boundary at
 * all. A section's heading carries a standing gutter reserved for its tool row
 * (`padding-inline-end: 10rem`, canvas.css), and a click landing there hits the heading
 * element itself rather than its text, which sent it straight into this function; on a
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
  for (const el of scope.querySelectorAll<HTMLElement>('.pc-para')) {
    const box = el.getBoundingClientRect()
    const distance = y < box.top ? box.top - y : y > box.bottom ? y - box.bottom : 0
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
