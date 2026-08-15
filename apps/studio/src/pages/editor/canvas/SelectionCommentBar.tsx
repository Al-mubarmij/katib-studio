/**
 * The contextual "Add comment" affordance (ADR 0019, the required follow-up interaction).
 *
 * Selecting body text raises this small button just over the selection — the Google-Docs
 * margin button / Notion / Word-web convention for "comment on this", and the shape a
 * ProseMirror bubble menu takes. It is the visible, discoverable partner to Edit ▸ Add
 * comment, the command palette and ⌥⌘M: every one of them starts the SAME comment through
 * the one `edit.addComment` command, so there is never a second way in (ADR 0013).
 *
 * It renders through a portal in physical viewport coordinates read straight from the
 * engine (`view.coordsAtPos`), so it floats correctly at any reading-column width and
 * over an Arabic / RTL run — the coordinates already account for direction, and a plain
 * `translate(-50%, …)` keeps it centred without any left/right assumption.
 */
import { useCallback, useEffect, useLayoutEffect, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { type SelectionRect } from './useProseCanvas'

/** Keep the bubble a hair inside the viewport edge so it never clips off-screen. */
const EDGE_MARGIN = 8
/**
 * A conservative half-width for the bubble. The bubble is centred on the selection with a
 * -50% translate, so its own half-width must be kept clear of each edge or a selection near
 * the margin would push half of it off-screen. The real button is ~110px wide; 64 leaves
 * headroom without measuring, which keeps it reachable on the narrowest layout.
 */
const HALF_WIDTH = 64
/** The gap left between the selection and the bubble. */
const GAP = 8
/** How much room the bubble needs above the selection before it flips below instead. */
const ROOM_ABOVE = 44

interface Placement {
  x: number
  y: number
  below: boolean
}

interface SelectionCommentBarProps {
  /** Identity of the current selection; the bar re-anchors whenever it changes. */
  token: string
  /** The selection's viewport rectangle, or null when there is nothing to anchor to. */
  getRect: () => SelectionRect | null
  /** The scrolling manuscript element, so the bar tracks the writing as it moves under it. */
  scrollRef: RefObject<HTMLElement | null>
  /** Start a comment on the current selection — the same path as Edit ▸ Add comment. */
  onAddComment: () => void
}

function CommentIcon() {
  return (
    <svg
      className="pc-comment-bar-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path
        d="M20 4H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h4v3l4-3h8a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1Z"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function SelectionCommentBar({ token, getRect, scrollRef, onAddComment }: SelectionCommentBarProps) {
  const [place, setPlace] = useState<Placement | null>(null)

  const reposition = useCallback(() => {
    const rect = getRect()
    if (!rect) {
      setPlace(null)
      return
    }
    // Clamp the CENTRE by the bubble's own half-width, so neither edge of it can run off
    // the viewport on a narrow layout. If the viewport is narrower than the bubble itself,
    // just centre it.
    const rawX = (rect.left + rect.right) / 2
    const minX = EDGE_MARGIN + HALF_WIDTH
    const maxX = window.innerWidth - EDGE_MARGIN - HALF_WIDTH
    const centreX = maxX >= minX ? Math.min(Math.max(rawX, minX), maxX) : window.innerWidth / 2
    const paneTop = scrollRef.current?.getBoundingClientRect().top ?? 0
    const below = rect.top - paneTop < ROOM_ABOVE
    setPlace({ x: centreX, y: below ? rect.bottom + GAP : rect.top - GAP, below })
  }, [getRect, scrollRef])

  // Re-anchor the moment the selection changes.
  useLayoutEffect(() => {
    reposition()
  }, [reposition, token])

  // Follow the writing as the page scrolls under it, and stay put on a resize.
  useEffect(() => {
    const scroller = scrollRef.current
    const onMove = () => reposition()
    scroller?.addEventListener('scroll', onMove, { passive: true })
    window.addEventListener('resize', onMove)
    return () => {
      scroller?.removeEventListener('scroll', onMove)
      window.removeEventListener('resize', onMove)
    }
  }, [reposition, scrollRef])

  if (!place) return null

  return createPortal(
    <div
      className="pc-comment-bar"
      style={{
        top: `${place.y}px`,
        left: `${place.x}px`,
        transform: place.below ? 'translate(-50%, 0)' : 'translate(-50%, -100%)',
      }}
    >
      <button
        type="button"
        className="pc-comment-bar-btn"
        aria-label="Add comment"
        // Keep the writer's selection: a plain click would move focus and collapse it
        // before the command could read it back.
        onMouseDown={(event) => event.preventDefault()}
        onClick={onAddComment}
      >
        <CommentIcon />
        Add comment
      </button>
    </div>,
    document.body,
  )
}
