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
import {
  swatchesFor,
  TEXT_MARK_KINDS,
  type TextMarkKind,
  type TextMarkSwatch,
} from '@katib/core'
import { useCallback, useEffect, useLayoutEffect, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { type SelectionRect } from './useProseCanvas'

/** The one-letter faces the trade uses. Bold B, italic I, underline U — Bear's own row. */
const MARK_FACE: Record<TextMarkKind, string> = {
  bold: 'B',
  italic: 'I',
  underline: 'U',
  highlight: 'H',
  color: 'A',
}

const MARK_LABEL: Record<TextMarkKind, string> = {
  bold: 'Bold',
  italic: 'Italic',
  underline: 'Underline',
  highlight: 'Highlight',
  color: 'Text colour',
}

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
  /**
   * Writer-facing labels, from the deliverables pack, so no wording is invented here.
   * They name the ACTION, which is the name the Edit menu, the tree row and the view
   * this bar opens all use — see the note beside their source in `EditorPage`.
   */
  screenNoteLabels?: { onScreenText: string; quoteCard: string }
  /**
   * Why none of these actions applies to the current selection, in one sentence — set
   * for a selection that crosses a section break, which all three anchored kinds are
   * single-Section by their own models (ADR 0019/0025). The bar then shows with every
   * action GREYED and this sentence under them: greyed, never hidden, is the command
   * registry's own rule, and before N1 the bar simply vanished and said nothing (QA 4).
   */
  unavailableReason?: string
  /**
   * Turn one of the five formatting marks on or off over the selection (ADR 0035).
   * Absent leaves the formatting row out entirely, which is what a test that only cares
   * about the anchored actions passes.
   */
  onToggleMark?: (kind: TextMarkKind, value?: string) => void
  /** Which marks cover the WHOLE selection, so a button can read as pressed. */
  activeMarks?: readonly { kind: TextMarkKind; value?: string }[]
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

export function SelectionCommentBar({
  token,
  getRect,
  scrollRef,
  onAddComment,
  onAddOnScreenText,
  onAddQuoteCard,
  screenNoteLabels,
  unavailableReason,
  onToggleMark,
  activeMarks,
}: SelectionCommentBarProps) {
  const [place, setPlace] = useState<Placement | null>(null)
  const [openSwatch, setOpenSwatch] = useState<TextMarkKind | null>(null)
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
    // A new selection is a new question; a swatch list left open over the last one would
    // be answering the wrong words.
    setOpenSwatch(null)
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
        <div className="pc-format-row" role="group" aria-label="Formatting">
          {TEXT_MARK_KINDS.map((kind) => {
            const swatches = swatchesFor(kind)
            const active = activeMarks?.find((mark) => mark.kind === kind)
            return (
              <span className="pc-format-slot" key={kind}>
                <button
                  type="button"
                  className={`pc-format-btn pc-format-btn--${kind}`}
                  aria-label={MARK_LABEL[kind]}
                  title={MARK_LABEL[kind]}
                  aria-pressed={active !== undefined}
                  {...(swatches.length > 0
                    ? { 'aria-haspopup': 'menu' as const, 'aria-expanded': openSwatch === kind }
                    : {})}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    // A valued kind opens its swatches; the three plain ones just fire.
                    if (swatches.length === 0) onToggleMark(kind)
                    else setOpenSwatch((current) => (current === kind ? null : kind))
                  }}
                >
                  {MARK_FACE[kind]}
                </button>
                {openSwatch === kind && (
                  <span className="pc-swatches" role="menu" aria-label={MARK_LABEL[kind]}>
                    {swatches.map((swatch: TextMarkSwatch) => (
                      <button
                        key={swatch.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={active?.value === swatch.id}
                        /* The NAME is the label, never the colour alone (ADR 0004). */
                        aria-label={swatch.label}
                        title={swatch.label}
                        className={`pc-swatch w-mark-${kind}-${swatch.id}`}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => {
                          onToggleMark(kind, swatch.id)
                          setOpenSwatch(null)
                        }}
                      >
                        {swatch.label}
                      </button>
                    ))}
                  </span>
                )}
              </span>
            )
          })}
        </div>
      )}
      <button
        type="button"
        className="pc-comment-bar-btn"
        aria-label="Add comment"
        disabled={disabled}
        // Keep the writer's selection: a plain click would move focus and collapse it
        // before the command could read it back.
        onMouseDown={(event) => event.preventDefault()}
        onClick={onAddComment}
      >
        <CommentIcon />
        Add comment
      </button>
      {onAddOnScreenText && (
        <button
          type="button"
          className="pc-comment-bar-btn"
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={onAddOnScreenText}
        >
          {screenNoteLabels?.onScreenText ?? 'On-screen text'}
        </button>
      )}
      {onAddQuoteCard && (
        <button
          type="button"
          className="pc-comment-bar-btn"
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={onAddQuoteCard}
        >
          {screenNoteLabels?.quoteCard ?? 'Quote card'}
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
