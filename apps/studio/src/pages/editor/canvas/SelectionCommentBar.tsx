/**
 * The contextual SELECTION BAR (ADR 0019; extended by ADR 0025).
 *
 * Selecting body text raises this small bar just over the selection — the Google-Docs
 * margin button / Notion / Word-web convention, and the shape a ProseMirror bubble menu
 * takes. It is the visible, discoverable partner to the Edit menu, the command palette
 * and the keyboard: every action on it runs the SAME registry command its menu row does,
 * so there is never a second way in (ADR 0013).
 *
 * It now carries THREE anchored actions plus the FIVE formatting marks (ADR 0035 §7),
 * because they are all the same gesture — "I have these words in hand" — and a bubble
 * menu holding a formatting row above a row of actions is the shape Bear and Ulysses
 * both take, and the one Task 3's evidence recommends for a tool of this posture: small,
 * contextual, never a ribbon, and never the only route (⌘B / ⌘I / ⌘U and the Format menu
 * run the very same commands). They are here rather than in the menu alone because the menu
 * alone is exactly what the owner could not discover when comments shipped (NOW,
 * 2026-08-15); on-screen text and quote cards would have repeated that failure, since
 * their own views cannot start one — the manuscript is hidden while a project view shows.
 *
 * It renders through a portal in physical viewport coordinates read straight from the
 * engine (`view.coordsAtPos`), so it floats correctly at any reading-column width and
 * over an Arabic / RTL run — the coordinates already account for direction, and a plain
 * `translate(-50%, …)` keeps it centred without any left/right assumption.
 */
import { type TextMarkKind } from '@katib/core'
import { useCallback, useEffect, useLayoutEffect, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { CommentIcon } from '@/shared/icons'
import { FormatMarkControls } from './FormatMarkControls'
import { type SwatchMemory } from './swatches'
import { type SelectionRect } from './useProseCanvas'

/** Keep the bubble a hair inside the viewport edge so it never clips off-screen. */
const EDGE_MARGIN = 8
/**
 * A conservative half-width for the bubble. The bubble is centred on the selection with a
 * -50% translate, so its own half-width must be kept clear of each edge or a selection near
 * the margin would push half of it off-screen. The real button is ~110px wide; 64 leaves
 * headroom without measuring, which keeps it reachable on the narrowest layout.
 */
const HALF_WIDTH = 150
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
  /** Start an on-screen-text note — the same path as Edit ▸ Add on-screen text. */
  onAddOnScreenText?: () => void
  /** Start a quote card — the same path as Edit ▸ Add quote card. */
  onAddQuoteCard?: () => void
  /** Start a shot-list row over the selection — the same path as Insert ▸ Add to shot list. */
  onAddShotRow?: () => void
  /**
   * Writer-facing labels, from the deliverables pack, so no wording is invented here.
   * They name the ACTION, which is the name the Edit menu, the tree row and the view
   * this bar opens all use — see the note beside their source in `EditorPage`.
   */
  screenNoteLabels?: { onScreenText: string; quoteCard: string; shotList: string }
  /**
   * Why none of these actions applies to the current selection, in one sentence — set
   * for a selection that crosses a section break, which all three anchored kinds are
   * single-Section by their own models (ADR 0019/0025). The bar then shows with every
   * action GREYED and this sentence under them: greyed, never hidden, is the command
   * registry's own rule, and before N1 the bar simply vanished and said nothing (QA 4).
   */
  unavailableReason?: string
  /**
   * Turn one of the six formatting marks on or off over the selection (ADR 0035).
   * Absent leaves the formatting row out entirely, which is what a test that only cares
   * about the anchored actions passes.
   */
  onToggleMark?: (kind: TextMarkKind, value?: string) => void
  /** Which marks cover the WHOLE selection, so a button can read as pressed. */
  activeMarks?: readonly { kind: TextMarkKind; value?: string }[]
  /**
   * The shared last-used-swatch memory (see `swatches.ts`). It is owned by the page
   * rather than by either bar, so this one and the persistent toolbar cannot end up
   * offering different colours for the same next press.
   */
  lastSwatch?: SwatchMemory
  onSwatchPicked?: (kind: TextMarkKind, id: string) => void
}

export function SelectionCommentBar({
  token,
  getRect,
  scrollRef,
  onAddComment,
  onAddOnScreenText,
  onAddQuoteCard,
  onAddShotRow,
  screenNoteLabels,
  unavailableReason,
  onToggleMark,
  activeMarks,
  lastSwatch,
  onSwatchPicked,
}: SelectionCommentBarProps) {
  const [place, setPlace] = useState<Placement | null>(null)
  const disabled = unavailableReason !== undefined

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
  //
  // `selectionchange` is here for the STALENESS the QA pass found: the bar is placed
  // from a rectangle it asks for, and it only asked when its token changed, so a
  // selection that moved or collapsed by a route that did not change the token left the
  // bar drawn at its old coordinates. The browser fires `selectionchange` for every one
  // of those routes — drag, keyboard, a click that collapses it — so the bar re-measures
  // and, when there is nothing left to measure, takes itself off the page.
  useEffect(() => {
    const scroller = scrollRef.current
    const onMove = () => reposition()
    scroller?.addEventListener('scroll', onMove, { passive: true })
    window.addEventListener('resize', onMove)
    document.addEventListener('selectionchange', onMove)
    return () => {
      scroller?.removeEventListener('scroll', onMove)
      window.removeEventListener('resize', onMove)
      document.removeEventListener('selectionchange', onMove)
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
      {/*
        THE FORMATTING ROW. Deliberately NOT disabled by `unavailableReason`: that
        sentence is about the three ANCHORED kinds, every one of which is single-Section
        by its own model. A formatting mark is not anchored — each section keeps its own
        spans over its own string — so a selection crossing a section break can be made
        bold perfectly safely, and greying the row would be refusing something that works.
      */}
      {onToggleMark && (
        <FormatMarkControls
          activeMarks={activeMarks ?? []}
          onToggleMark={onToggleMark}
          selectionToken={token}
          lastSwatch={lastSwatch}
          onSwatchPicked={onSwatchPicked}
        />
      )}
      {/*
        GREYED WITH `aria-disabled`, NEVER THE ATTRIBUTE (ADR 0047 §2). These three used
        the native `disabled` until F5's walkthrough — in the very component whose own
        mark row two lines above does it correctly, which is exactly how a rule with one
        correct example and three wrong ones survives a review. A natively disabled
        button takes no pointer events, so it cannot be hovered, cannot be focused, and
        can never show the reason it is greyed. The reason is printed as a note at the
        foot of this bar either way; `title` now carries it too, so it is reachable from
        the control itself rather than only from a line the eye may not connect to it.
        The click is suppressed in code, because `aria-disabled` suppresses nothing.
      */}
      <button
        type="button"
        className="pc-comment-bar-btn"
        aria-label="Add comment"
        aria-disabled={disabled || undefined}
        title={disabled ? unavailableReason : undefined}
        // Keep the writer's selection: a plain click would move focus and collapse it
        // before the command could read it back.
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          if (!disabled) onAddComment()
        }}
      >
        <CommentIcon size={14} />
        Add comment
      </button>
      {onAddOnScreenText && (
        <button
          type="button"
          className="pc-comment-bar-btn"
          aria-disabled={disabled || undefined}
          title={disabled ? unavailableReason : undefined}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            if (!disabled) onAddOnScreenText()
          }}
        >
          {screenNoteLabels?.onScreenText ?? 'On-screen text'}
        </button>
      )}
      {onAddQuoteCard && (
        <button
          type="button"
          className="pc-comment-bar-btn"
          aria-disabled={disabled || undefined}
          title={disabled ? unavailableReason : undefined}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            if (!disabled) onAddQuoteCard()
          }}
        >
          {screenNoteLabels?.quoteCard ?? 'Quote card'}
        </button>
      )}
      {onAddShotRow && (
        <button
          type="button"
          className="pc-comment-bar-btn"
          aria-disabled={disabled || undefined}
          title={disabled ? unavailableReason : undefined}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            if (!disabled) onAddShotRow()
          }}
        >
          {screenNoteLabels?.shotList ?? 'Shot list'}
        </button>
      )}
      {unavailableReason && (
        <p className="w-note pc-comment-bar-why" role="note">
          {unavailableReason}
        </p>
      )}
    </div>,
    document.body,
  )
}
