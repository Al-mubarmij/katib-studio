/**
 * The Focus lens, done properly (ADR 0014 stage 2; the grammar ADR 0013 asked for).
 *
 * On the old canvas "Focus" could only dim a whole SECTION, because a section was the
 * smallest thing the page knew about — a text box. That is not what Focus means in the
 * tools writers use: in iA Writer, Ulysses and Iowa the page dims everything except the
 * PARAGRAPH the cursor is in, and the light moves with you as you write.
 *
 * One document made that possible, so this is that: the paragraph holding the caret
 * stays lit, everything else steps back. Paragraph granularity, decoration-driven.
 *
 * THE ONE RULE THAT MATTERS MOST: the page must never go all-dim. A writer who clicks
 * away, or opens the lens before touching the page, must still be able to read. So the
 * lit block is resolved from the last caret position the editor holds — and if even
 * that cannot be resolved, the FIRST block is lit rather than none.
 *
 * Pure — no editor, no React — so "which paragraph is lit" is proved by tests.
 */
import { type Node as PMNode } from 'prosemirror-model'

/** The lit block: where it starts and ends in the document. */
export interface LitBlock {
  from: number
  to: number
  /** Its type name — `paragraph`, `heading` or `title`. Handy for tests and comments. */
  name: string
}

function clampPos(doc: PMNode, pos: number): number {
  if (!Number.isFinite(pos)) return 0
  return Math.max(0, Math.min(pos, doc.content.size))
}

/** The first block that can hold a caret — the fallback that stops an all-dim page. */
function firstBlock(doc: PMNode): LitBlock | null {
  let found: LitBlock | null = null
  doc.descendants((node, pos) => {
    if (found) return false
    if (!node.isTextblock) return true
    found = { from: pos, to: pos + node.nodeSize, name: node.type.name }
    return false
  })
  return found
}

/**
 * Which block the caret is standing in — the one Focus keeps lit.
 *
 * `pos` is the caret's position (`state.selection.head`). Positions that land between
 * blocks, or outside the document entirely, fall back to the first block rather than
 * lighting nothing: a lens that can blank the whole page is worse than no lens.
 */
export function litBlockAt(doc: PMNode, pos: number): LitBlock | null {
  const $pos = doc.resolve(clampPos(doc, pos))
  for (let depth = $pos.depth; depth > 0; depth -= 1) {
    const node = $pos.node(depth)
    if (node.isTextblock) {
      return { from: $pos.before(depth), to: $pos.after(depth), name: node.type.name }
    }
  }
  // The caret is sitting between blocks (a node selection, or a gap). Take the block
  // it is pointing AT if there is one, and the first block otherwise.
  const at = $pos.nodeAfter ?? $pos.nodeBefore
  if (at?.isTextblock) {
    const from = $pos.nodeAfter ? $pos.pos : $pos.pos - at.nodeSize
    return { from, to: from + at.nodeSize, name: at.type.name }
  }
  return firstBlock(doc)
}

/** The class the lens puts on the editor while it is on. */
export const FOCUS_ON_CLASS = 'pc-focus'
/** The class on the one block that stays lit. */
export const FOCUS_LIT_CLASS = 'pc-lit'
