/**
 * Find and replace, drawn ON the writing (ADR 0014, stage 2).
 *
 * The old canvas could only ever show ONE match at a time, because each section was a
 * separate text box and a text box can only hold one selection. The whole piece is one
 * document now, so every hit can be painted at once — all of them quietly, the one you
 * are standing on brightly — which is what find looks like in every editor a writer
 * already knows (browser Ctrl+F, VS Code, Word).
 *
 * THE ONE HARD PART is that the two halves count differently:
 *
 *  · The search (`findMatches` in @katib/core) counts CHARACTERS inside a section's
 *    stored strings: "the 12th character of this section's body".
 *  · The editor counts POSITIONS in the document: every paragraph costs two positions
 *    of its own (its open and its close), and the blank line BETWEEN two stored
 *    paragraphs is not a character in the document at all — it is the boundary.
 *
 * So this file does the arithmetic between them, and only that. It is pure: no editor,
 * no React — the mapping is proved by tests instead of by squinting at highlights.
 *
 * WHAT IT DELIBERATELY DOES NOT DO: invent matches the search did not find. The search
 * looks in section titles and section bodies (never the document's own title), so the
 * canvas paints exactly there and nowhere else.
 */
import { type Node as PMNode } from 'prosemirror-model'
import { Decoration, DecorationSet } from 'prosemirror-view'
import { attrString, boundaryLength, innerOf, writtenLength } from './schema'

/** One hit, exactly as `findMatches` reports it: character offsets into a stored field. */
export interface CanvasMatch {
  sectionId: string
  field: 'title' | 'body'
  start: number
  end: number
}

/** A stretch of the editor's document — what a decoration is drawn over. */
export interface CanvasRange {
  from: number
  to: number
}

/** Every hit gets this; only the one the writer is standing on also gets `-current`. */
export const FIND_HIT_CLASS = 'pc-find-hit'
export const FIND_CURRENT_CLASS = 'pc-find-current'

/** Find the section node with this id, and where it sits. */
function locateSection(doc: PMNode, id: string): { node: PMNode; pos: number } | null {
  let found: { node: PMNode; pos: number } | null = null
  doc.forEach((child, offset) => {
    if (found) return
    if (child.type.name !== 'section') return
    if (attrString(child, 'id') !== id) return
    found = { node: child, pos: offset }
  })
  return found
}

/**
 * The stretch of a single text block covered by `[start, end)` of a longer string that
 * begins at `base` — or nothing, when the two don't overlap. `blockPos` is the block's
 * own position, so `blockPos + 1` is where its first character lives.
 */
function sliceOfBlock(blockPos: number, block: PMNode, base: number, start: number, end: number): CanvasRange | null {
  const lo = Math.max(start, base)
  const hi = Math.min(end, base + writtenLength(block))
  if (hi <= lo) return null
  // Suggested text is on the page but not in the writing (S-17): the offsets step over it.
  return { from: blockPos + 1 + innerOf(block, lo - base, true), to: blockPos + 1 + innerOf(block, hi - base) }
}

/**
 * Where one match lands in the editor's document.
 *
 * Usually one stretch — but a search for something that spans the blank line between
 * two paragraphs is still a real hit, and the honest drawing is a stretch in EACH
 * paragraph it touches rather than one impossible box across the gap. A match against a
 * section that is no longer there (the document moved on a frame ahead of the search)
 * simply lands nowhere, which is why this can never throw.
 */
export function matchRanges(doc: PMNode, match: CanvasMatch): CanvasRange[] {
  if (match.end <= match.start) return []
  const located = locateSection(doc, match.sectionId)
  if (!located) return []
  const { node: section, pos: sectionPos } = located

  const ranges: CanvasRange[] = []
  // A section node's own content starts one position inside it.
  const contentStart = sectionPos + 1
  let bodyBase = 0

  section.forEach((block, offset) => {
    const blockPos = contentStart + offset

    if (block.type.name === 'heading') {
      if (match.field !== 'title') return
      const range = sliceOfBlock(blockPos, block, 0, match.start, match.end)
      if (range) ranges.push(range)
      return
    }
    if (block.type.name !== 'paragraph') return
    if (match.field === 'body') {
      const range = sliceOfBlock(blockPos, block, bodyBase, match.start, match.end)
      if (range) ranges.push(range)
    }
    // The blank line that followed this paragraph is a boundary in the editor, but it
    // IS characters in the stored body — so the next paragraph starts that much later.
    bodyBase += writtenLength(block) + boundaryLength(block)
  })

  return ranges
}

/**
 * Where a single BODY OFFSET — a POINT, not a range — lands in the editor's document.
 * The same arithmetic `matchRanges` runs for a `[start,end)` pair, run for one position
 * instead: a breath mark (ADR 0091 piece 2) needs exactly this, a point BETWEEN two
 * graphemes, which `matchRanges` cannot express (`match.end <= match.start` returns
 * nothing, on purpose — the same zero-width-drop rule `normaliseTextMarks` applies to a
 * formatting span). `null` when the section is gone or the offset falls outside every
 * paragraph (a title, a heading, a stale offset past the end).
 */
export function bodyPointPosition(doc: PMNode, sectionId: string, position: number): number | null {
  const located = locateSection(doc, sectionId)
  if (!located) return null
  const { node: section, pos: sectionPos } = located
  const contentStart = sectionPos + 1
  let bodyBase = 0
  let result: number | null = null
  section.forEach((block, offset) => {
    if (result !== null || block.type.name !== 'paragraph') return
    const length = writtenLength(block)
    if (position >= bodyBase && position <= bodyBase + length) {
      result = contentStart + offset + 1 + innerOf(block, position - bodyBase)
    }
    bodyBase += length + boundaryLength(block)
  })
  return result
}

/**
 * Every match painted, with the current one told apart.
 *
 * `current` is the index of the hit the find bar is standing on, or -1 for none. An
 * index that no longer exists just means nothing is highlighted brightly — never an
 * error, because the search and the page can be one render apart while typing.
 */
export function findHighlights(
  doc: PMNode,
  matches: readonly CanvasMatch[],
  current: number,
): Decoration[] {
  const decorations: Decoration[] = []
  for (let i = 0; i < matches.length; i += 1) {
    const match = matches[i]
    if (!match) continue
    const isCurrent = i === current
    const className = isCurrent ? `${FIND_HIT_CLASS} ${FIND_CURRENT_CLASS}` : FIND_HIT_CLASS
    for (const range of matchRanges(doc, match)) {
      // The class is what the writer sees; the spec is what the code can ask about
      // afterwards (which is how the "exactly one current hit" rule is tested).
      decorations.push(
        Decoration.inline(range.from, range.to, { class: className }, { find: true, current: isCurrent }),
      )
    }
  }
  return decorations
}

/** The same highlights as a ready-made set — the shape the editor consumes. */
export function findDecorations(
  doc: PMNode,
  matches: readonly CanvasMatch[],
  current: number,
): DecorationSet {
  const decorations = findHighlights(doc, matches, current)
  if (decorations.length === 0) return DecorationSet.empty
  return DecorationSet.create(doc, decorations)
}
