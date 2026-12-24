import { useId, useState, type ReactNode } from 'react'

/**
 * THE ONE BOUND ON AN ACCUMULATING LIST (ADR 0140).
 *
 * Precedent: research/alternate-versions-and-takes-across-tools.md — the
 * tucked-summary-plus-expand-on-demand shape that entry names as the answer for a list
 * that grows without limit, in the form every review sidebar already ships it: the first
 * few rows stand, and the rest sit behind one plain "Show N more" (Google Docs' comment
 * sidebar, GitHub's collapsed review threads, Notion's "Show N more" — the same control,
 * the same words, the same count).
 *
 * WHY IT IS A COMPONENT AND NOT A HABIT. The owner's own report was that the
 * grows-forever shape "afflicts every Inspector card", so the fix had to be the pattern
 * and not the one card that prompted it (ADR 0046: one pattern, one implementation —
 * `patterns.test.ts` holds the row, and a second hand-rolled "Show more" fails the
 * build). Comments, Sources, Promises and the Takes card's own removed-and-adrift lists
 * all take it from here.
 *
 * WHAT IT DELIBERATELY IS NOT. This is not the Takes SWITCHER. Choosing which of several
 * versions is live is a single-choice question and takes the studio's one popover, a
 * `ContextMenu` (Final Draft's own "x of y" form). A list of things you read and act on
 * one by one is a different question and takes this. Two patterns, two implementations,
 * one shared idea — say the current state compactly, keep the rest one click away.
 *
 * THE ROWS ARE NEVER UNMOUNTED BY THIS FILE ALONE… they are simply not rendered past the
 * limit, which is the honest reading of "hidden": nothing is lost, nothing is deleted,
 * and the count on the control says exactly how much is out of sight (ADR 0008: never
 * silent). Row indices are preserved because the slice always starts at zero, so a
 * caller whose row actions depend on position in the FULL list keeps working.
 */

/**
 * How many rows stand before the rest tuck away. Five, matching the surveyed sidebars,
 * and low enough that a narrow Inspector card cannot be swamped by one instrument.
 */
export const BOUNDED_LIST_LIMIT = 5

export interface BoundedListProps<T> {
  items: readonly T[]
  /** One row. Called with the item's index in the FULL list, not in the visible slice. */
  render: (item: T, index: number) => ReactNode
  /** The plural noun the control says out loud: "takes", "comments", "source links". */
  what: string
  /** The element the rows sit in — whatever the card already used. */
  as?: 'ul' | 'ol' | 'div'
  className?: string
  limit?: number
  /**
   * Render at least this many rows, whatever the limit says — the escape hatch for a
   * card that must REVEAL one particular row on demand (clicking a marked range in the
   * manuscript scrolls its comment card into view, ADR 0054). Without it a revealed row
   * past the bound would simply never appear and the click would do nothing visible,
   * which is the one way a bound on a list can lie.
   */
  showAtLeast?: number
  /** The control as another shape draws it: a phone's list has it as a row, with a row's target. */
  more?: (label: string, name: string, toggle: () => void) => ReactNode
}

export function BoundedList<T>({
  items,
  render,
  what,
  as = 'ul',
  className,
  limit = BOUNDED_LIST_LIMIT,
  showAtLeast = 0,
  more,
}: BoundedListProps<T>) {
  const [open, setOpen] = useState(false)
  const listId = useId()
  const bound = Math.max(limit, showAtLeast)
  // What the bound WOULD hide, computed whether or not the list is open — the control
  // has to survive its own click, and its count is what it will tuck away again.
  const over = Math.max(0, items.length - bound)
  const label = open ? 'Show fewer' : `Show ${over} more`
  // The visible words are the count; the spoken name says what is being counted, because a
  // screen-reader user meets this control without the card's heading in the same breath.
  const name = `${label} ${what}`
  const toggle = () => setOpen((was) => !was)
  const rows = items.slice(0, open ? items.length : bound).map((item, index) => render(item, index))

  return (
    <>
      {as === 'ul' ? (
        <ul id={listId} className={className}>
          {rows}
        </ul>
      ) : as === 'ol' ? (
        <ol id={listId} className={className}>
          {rows}
        </ol>
      ) : (
        <div id={listId} className={className}>
          {rows}
        </div>
      )}
      {over === 0 ? null : more ? (
        more(label, name, toggle)
      ) : (
        <button
          type="button"
          className="ed-link ed-list-more"
          aria-expanded={open}
          aria-controls={listId}
          aria-label={name}
          onClick={toggle}
        >
          {label}
        </button>
      )}
    </>
  )
}
