/**
 * WHERE EACH COMMENT CARD STANDS IN THE MARGIN (ADR 0237 C-4; `reference/patterns/comments-in-a-document.md`
 * rows 9 and 10: the card beside its words, on the right).
 *
 * Pure and window-free (the house pattern, per `scrollSpy.ts`): the lane measures where each
 * comment's words are and how tall each card is, and this module answers where the cards go.
 * A card wants to stand level with its words. Two cards whose words are close would overlap,
 * so each is pushed down until it clears the one above — the stacking every margin of comments
 * does (Google Docs, Word's balloons). The PICKED card is the one the writer is looking at, so
 * it alone keeps its exact place and the others give way, above it and below it.
 *
 * Also here: the two small readings of the DOM the lane makes, so they can be tested without a
 * browser. `spanTopIn` is a span's top in the scroller's content, which does not change when
 * the page scrolls; `sectionsTouched` names which sections a batch of DOM mutations reached, so
 * the lane measures again only what a transaction moved (ADR 0153).
 */

export interface LaneEntry {
  id: string
  /** The top of the entry's words, in the scroller's content. */
  anchorTop: number
  /** The card's height, or the icon's. */
  height: number
}

/** The space kept between two stacked cards. */
export const CARD_GAP = 8

/**
 * The top of every entry, keyed by id. Entries are laid out in the order of their words; the
 * picked one holds its place and pushes the rest apart. Nothing is placed above the top of the
 * page: if the cards above the picked one would not fit, the whole stack is laid from the top
 * down instead and the picked card takes what room is left.
 */
export function stackCards(entries: readonly LaneEntry[], pickedId: string | null, gap = CARD_GAP): Map<string, number> {
  const ordered = [...entries].sort((a, b) => a.anchorTop - b.anchorTop)
  const tops = new Array<number>(ordered.length)
  const downFrom = (index: number, start: number) => {
    let previousBottom = start
    for (let i = index; i < ordered.length; i += 1) {
      const entry = ordered[i]!
      const top = Math.max(entry.anchorTop, previousBottom)
      tops[i] = top
      previousBottom = top + entry.height + gap
    }
  }
  const picked = pickedId === null ? -1 : ordered.findIndex((entry) => entry.id === pickedId)
  if (picked < 0) {
    downFrom(0, 0)
  } else {
    const held = ordered[picked]!
    tops[picked] = held.anchorTop
    for (let i = picked - 1; i >= 0; i -= 1) {
      const entry = ordered[i]!
      tops[i] = Math.min(entry.anchorTop, tops[i + 1]! - gap - entry.height)
    }
    downFrom(picked + 1, held.anchorTop + held.height + gap)
    if (tops[0]! < 0) downFrom(0, 0)
  }
  const result = new Map<string, number>()
  ordered.forEach((entry, index) => result.set(entry.id, tops[index]!))
  return result
}

/**
 * A span's top in the scroller's content: the same number whether the page is scrolled or
 * not, so a card placed by it stays beside its words as the page moves.
 */
export function spanTopIn(span: Element, scroller: HTMLElement): number {
  return span.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop
}

/** The lane's width when the stylesheet cannot be asked (`comments.css`, `--ed-comment-lane`). */
export const LANE_WIDTH = 300

/**
 * The width the writing's column asks for, read off the column itself: its cap, which is the
 * writer's View ▸ Editor width (`--ed-column` over `--w-reading-column`, `editor.css`), and its
 * own padding. A cap that is not a length (Full is the whole pane; the prompter has none) asks
 * for all the room there is, so no lane fits beside it. Undefined where no stylesheet answers,
 * as in a test's page, so the caller keeps its studied default.
 */
export function columnWidthWanted(column: Element): number | undefined {
  const style = getComputedStyle(column)
  const cap = style.maxInlineSize || style.maxWidth
  if (!cap) return undefined
  if (cap === 'none' || cap.endsWith('%')) return Number.POSITIVE_INFINITY
  const width = Number.parseFloat(cap)
  if (!Number.isFinite(width)) return undefined
  const padding = (Number.parseFloat(style.paddingInlineStart) || 0) + (Number.parseFloat(style.paddingInlineEnd) || 0)
  return width + padding
}

/** The lane's width, read off the scroller that keeps room for it. */
export function laneWidthOf(scroller: Element): number {
  const width = Number.parseFloat(getComputedStyle(scroller).getPropertyValue('--ed-comment-lane'))
  return Number.isFinite(width) && width > 0 ? width : LANE_WIDTH
}

/**
 * Whether the cards fit beside the column: the centre holds the column at the width the writer
 * chose and the lane beside it. A centre not laid out yet (0 wide) is given the benefit.
 */
export function cardsFit(centreWidth: number, columnWidth: number, laneWidth: number): boolean {
  return centreWidth === 0 || centreWidth >= columnWidth + laneWidth
}

/** Where a comment's words stand in the scroller's content: the top of their first line, the bottom of their last. */
export interface WordsBox {
  top: number
  bottom: number
}

/**
 * The box of a comment's words, from the first and the last of the spans the page draws them
 * in (one span when nothing else is drawn over them). A span that runs over several lines
 * reports the bottom of its last, which is the line a floating card stands under.
 */
export function wordsBoxIn(first: Element, last: Element, scroller: HTMLElement): WordsBox {
  const origin = scroller.getBoundingClientRect().top - scroller.scrollTop
  const firstBox = first.getBoundingClientRect()
  const lastBox = last === first ? firstBox : last.getBoundingClientRect()
  return { top: firstBox.top - origin, bottom: lastBox.bottom - origin }
}

/**
 * Where a card wants to stand beside its words. In the lane it stands level with their first
 * line. Floating over the page — a card opened from its icon, or the box for a new comment,
 * while the cards are minimized — it stands just under their last line, so it never hides the
 * words it is about (the comments record's Differences row for rows 5, 10 and 38).
 */
export function cardWantsTop(words: WordsBox, floating: boolean, gap = CARD_GAP): number {
  return floating ? words.bottom + gap : words.top
}

/**
 * Which sections a batch of DOM mutations reached. A mutation inside a section names it; one
 * to the editor root's children (a section added, removed or moved) means everything, since
 * every section below may have moved. An attribute of the root itself changing moves no words:
 * the editor marks its root focused on every transaction, which is no reason to read a page.
 */
export function sectionsTouched(records: readonly MutationRecord[], root: Element): { all: boolean; sectionIds: Set<string> } {
  const sectionIds = new Set<string>()
  let all = false
  for (const record of records) {
    const target = record.target instanceof Element ? record.target : record.target.parentElement
    if (target === root && record.type === 'attributes') continue
    if (!target || target === root) {
      all = true
      continue
    }
    const section = target.closest('[data-section-id]')
    const id = section?.getAttribute('data-section-id')
    if (!id || !root.contains(section)) all = true
    else sectionIds.add(id)
  }
  return { all, sectionIds }
}
