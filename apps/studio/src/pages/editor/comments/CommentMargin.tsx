/**
 * THE MARGIN BESIDE THE WORDS (ADR 0237 C-4): a lane at the inline end of the page where each
 * comment's card stands level with the words it was left on, inside the manuscript's own
 * scroller so the cards move with the page and the page's scroll is the only scroll.
 *
 * Precedent: `reference/patterns/comments-in-a-document.md` — rows 9 and 10 (the words
 * highlighted, the card beside them on the right; a click on the words lights the card and
 * picking the card lights the words), rows 37 to 39 (View ▸ Comments: Expand comments, Minimize
 * comments, Hide comments) and Steps 9 (many at once: every card beside its words, or each an
 * icon that says who is commenting when the pointer is on it). Its Differences: row 5, a
 * right-to-left paragraph keeps its cards in the page's one margin, on the interface's side,
 * since no source gives a rule; row 4, a comment written signed out has no name or picture,
 * so its minimized card is the comment's own mark. A centre too narrow for the column and the lane
 * minimizes the cards on its own, and gives them back when it widens; there the box for a new
 * comment floats over the page's end side as a card opened from its icon does, and neither
 * ever narrows the page.
 *
 * HOW A CARD FINDS ITS WORDS. The page draws each open comment's words as spans carrying
 * `data-comment-id` (`canvas/chrome.ts`); the lane reads the first span's top and the last
 * span's bottom in the scroller's content (`wordsBoxIn`): a card in the lane stands level with
 * the first line, and one floating over the page stands under the last (`cardWantsTop`).
 * Positions are read from the DOM, not from React: a MutationObserver on
 * the scroller says which sections a transaction touched, and only the comments in those
 * sections and the ones after them are measured again — nothing above an edit moved (ADR 0153:
 * a keystroke re-renders this lane at most, never the studio). A resize of the scroller, the
 * fonts arriving, or a change in the list measures everything. Cards then stack by
 * `stackCards`, the picked one holding its exact place.
 */
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react'
import type { CommentAuthor, RangeComment } from '@katib/core'
import { cn } from '@katib/ui'
import { initialOf } from '@/features/account/initialOf'
import { useSuggestionBoard } from '@/features/sharing/suggestionBoard'
import { CommentIcon } from '@/shared/icons'
import { Tooltip } from '@/shared/Tooltip'
import type { CanvasBodySelection } from '../canvas/useProseCanvas'
import { startPulse } from '../pulse'
import type { CommentCard } from './CommentCard'
import type { CommentComposer } from './CommentComposer'
import { composeDraftKey, useCommentDrafts, useDraft } from './commentDrafts'
import { byLink, commentTime } from './commentTime'
import { cardWantsTop, cardsFit, columnWidthWanted, laneWidthOf, sectionsTouched, spanTopIn, stackCards, wordsBoxIn, type WordsBox } from './commentPositions'
import './comments.css'

export type CommentsView = 'expand' | 'minimize'

/**
 * The centre's width below which the cards minimize on their own, where the column cannot be
 * asked what it wants (a page with no stylesheet): the reading column at its studied default
 * (`--w-reading-column`, 70ch) beside the lane (`--ed-comment-lane`, 300px), with the column's
 * own padding. In the studio the column answers for itself (`columnWidthWanted`), so the
 * writer's View ▸ Editor width decides.
 */
export const EXPANDED_MIN_WIDTH = 960

/** A card's height before it has been measured, and a minimized icon's. */
const CARD_HEIGHT_GUESS = 96
const ICON_HEIGHT = 32
/** The slot of the box for a new comment, in the maps the cards share. */
const COMPOSE_ID = 'compose'

export interface CommentMarginProps {
  /** The manuscript's scroller — where the words are, and what the lane hangs in. */
  scrollRef: RefObject<HTMLDivElement | null>
  comments: readonly RangeComment[]
  view: CommentsView
  /**
   * The picked comment; a new token scrolls its card into view and pulses it. `from: 'icon'`
   * when it was opened from its icon in the minimized lane: the keyboard goes into the card,
   * since the icon it was on gives way to it.
   */
  picked: { id: string; token: number; reply?: boolean; from?: 'icon' } | null
  onPick: (id: string, from?: 'icon') => void
  /** Let go of the picked comment: its Reply field's Cancel (`CommentCard.tsx`). */
  onRelease?: () => void
  /**
   * Whether the picked card holds its Reply field: false while the Comments tab does, the
   * writer having picked the comment there last (one field on screen for one comment).
   */
  replyHere?: boolean
  /** The address a link to a comment opens the project at, in a shared project (row 19). */
  linkTo?: (commentId: string) => string | null
  /** The words a new comment is being written on (rows 5 to 8), while the box is open. */
  composing?: CanvasBodySelection | null
  /** Where those words stand in the viewport, from the page's own view; null when they cannot be found. */
  measureRange?: (sectionId: string, start: number, end: number) => { top: number; bottom: number } | null
  onCompose?: (selection: CanvasBodySelection, text: string, mentions: readonly CommentAuthor[]) => void
  onCancelCompose?: (selection: CanvasBodySelection) => void
  /**
   * The writer's View ▸ Editor width. The column is measured for it, not read from it; it is
   * here so a new choice asks again whether the cards fit, where no resize would.
   */
  editorWidth?: string
}

type MeasureRequest = { all: true } | { all: false; sectionIds: Set<string> }

/**
 * THE CARD AND THE BOX, FETCHED ON DEMAND (ADR 0129's budget): `commentParts.ts` is a chunk of
 * its own, loaded the first time the margin has a card to show or a box to open, and kept for
 * the rest of the session. Until it arrives a slot stands placed and empty; the icons of the
 * minimized lane need nothing from it.
 */
interface CardParts {
  CommentCard: typeof CommentCard
  CommentComposer: typeof CommentComposer
}
let cardParts: CardParts | null = null
let cardPartsLoading: Promise<CardParts> | null = null
export function loadCardParts(): Promise<CardParts> {
  cardPartsLoading ??= import('./commentParts').then((parts) => {
    cardParts = { CommentCard: parts.CommentCard, CommentComposer: parts.CommentComposer }
    return cardParts
  })
  return cardPartsLoading
}

/** Whether two readings of the words' place are the same, so nothing needs drawing again. */
function sameWords(a: WordsBox | undefined, b: WordsBox | undefined): boolean {
  return a === b || (a !== undefined && b !== undefined && a.top === b.top && a.bottom === b.bottom)
}

export const CommentMargin = memo(function CommentMargin({
  scrollRef,
  comments,
  view,
  picked,
  onPick,
  onRelease,
  replyHere = true,
  linkTo,
  composing = null,
  measureRange,
  onCompose,
  onCancelCompose,
  editorWidth,
}: CommentMarginProps) {
  // Only an open comment with words on the page stands in the margin: a resolved one leaves
  // it (row 15), and one whose words were deleted has nothing to stand beside; both are in
  // the Comments tab.
  // A shared project's suggestions stand here too, each with its card (S-17; the suggestions
  // record, rows 18 to 26), told by the page (`suggestionBoard.ts`).
  const cards = useSuggestionBoard()?.cards
  const shown = useMemo(() => [...comments.filter((comment) => comment.anchor.state === 'attached' && comment.state === 'open'), ...(cards ?? [])], [comments, cards])
  const shownRef = useRef(shown)
  shownRef.current = shown
  const composingRef = useRef(composing)
  composingRef.current = composing
  const composeKey = composing ? composeDraftKey(composing) : null

  // The card and the box arrive the first time there is one to show; the icons do not wait.
  const [parts, setParts] = useState<CardParts | null>(() => cardParts)
  const needsParts = shown.length > 0 || composing !== null
  useEffect(() => {
    if (parts || !needsParts) return
    let live = true
    void loadCardParts().then((loaded) => {
      if (live) setParts(loaded)
    })
    return () => {
      live = false
    }
  }, [parts, needsParts])
  const partsReady = parts !== null

  // THE DRAFT BELONGS TO THE WORDS, NOT TO THE BOX (F4, C-038): keyed by the selection it
  // was typed about, in the page's drafts (`commentDrafts.ts`), so a route out that is not
  // Comment or Cancel keeps the typing, and the same words picked again bring it back.
  // Cancel is the writer saying to throw it away.
  const drafts = useCommentDrafts()
  const draft = useDraft(drafts, composeKey)
  const setDraftText = useCallback(
    (key: string, text: string) => drafts.set(key, { text, mentions: drafts.get(key)?.mentions ?? [] }),
    [drafts],
  )
  const addDraftMention = useCallback(
    (key: string, person: CommentAuthor) => {
      const current = drafts.get(key) ?? { text: '', mentions: [] }
      drafts.set(key, { ...current, mentions: [...current.mentions, person] })
    },
    [drafts],
  )
  const forgetDraft = useCallback((key: string) => drafts.set(key, null), [drafts])

  const anchors = useRef(new Map<string, WordsBox>())
  const composeWords = useRef<WordsBox | undefined>(undefined)
  const heights = useRef(new Map<string, number>())
  const slots = useRef(new Map<string, HTMLDivElement | null>())
  // Bumped when a measurement changed something; the render below reads the maps.
  const [, setVersion] = useState(0)
  const bump = useCallback(() => setVersion((v) => v + 1), [])
  const [fits, setFits] = useState(true)
  // The box for a new comment never narrows the page. Where the cards fit beside the
  // column it stands in the expanded lane, whatever the view says; where they do not, the
  // lane stays minimized and the box floats over the page's end side, as a card opened
  // from its icon does (`comments.css`, the held slot).
  const effectiveView: CommentsView = !fits ? 'minimize' : composing ? 'expand' : view

  /** Read each card's height where it stands; true when one changed. */
  const readHeights = useCallback((): boolean => {
    let changed = false
    for (const [id, slot] of slots.current) {
      const height = slot?.firstElementChild instanceof HTMLElement ? slot.firstElementChild.offsetHeight : undefined
      if (height === undefined || height === heights.current.get(id)) continue
      heights.current.set(id, height)
      changed = true
    }
    return changed
  }, [])

  /**
   * Measure where the words stand, their first line's top and their last line's bottom:
   * every shown comment, or only those in the sections named and the sections after them
   * (a taller section moves everything below it; nothing above it moved).
   */
  const measure = useCallback(
    (request: MeasureRequest) => {
      const scroller = scrollRef.current
      const root = scroller?.querySelector('.ProseMirror')
      if (!scroller || !root) return
      let firstMoved = -1
      let order: Map<string, number> | null = null
      if (!request.all) {
        order = new Map<string, number>()
        root.querySelectorAll('[data-section-id]').forEach((el, index) => order?.set(el.getAttribute('data-section-id') ?? '', index))
        for (const id of request.sectionIds) {
          const index = order.get(id)
          if (index !== undefined && (firstMoved < 0 || index < firstMoved)) firstMoved = index
        }
        if (firstMoved < 0) return
      }
      // The first and the last span of each comment's words, in the page's order.
      const firstSpans = new Map<string, Element>()
      const lastSpans = new Map<string, Element>()
      for (const span of root.querySelectorAll('[data-comment-id]')) {
        const id = span.getAttribute('data-comment-id')
        if (!id) continue
        if (!firstSpans.has(id)) firstSpans.set(id, span)
        lastSpans.set(id, span)
      }
      let changed = false
      for (const comment of shownRef.current) {
        if (order && (order.get(comment.anchor.sectionId) ?? Number.POSITIVE_INFINITY) < firstMoved) continue
        const first = firstSpans.get(comment.id)
        const last = lastSpans.get(comment.id)
        const words = first && last ? wordsBoxIn(first, last, scroller) : undefined
        if (sameWords(anchors.current.get(comment.id), words)) continue
        if (words === undefined) anchors.current.delete(comment.id)
        else anchors.current.set(comment.id, words)
        changed = true
      }
      // The box for a new comment stands beside the selected words, which carry no span:
      // the view says where they are; failing that, their section's top; failing that,
      // the top of the page — it is never left without a place, since it holds the caret.
      const selection = composingRef.current
      if (selection) {
        const box = measureRange?.(selection.sectionId, selection.start, selection.end) ?? null
        let words: WordsBox = { top: 0, bottom: 0 }
        if (box) {
          const origin = scroller.getBoundingClientRect().top - scroller.scrollTop
          words = { top: box.top - origin, bottom: box.bottom - origin }
        } else {
          const section = root.querySelector(`[data-section-id="${selection.sectionId}"]`)
          if (section) {
            const top = spanTopIn(section, scroller)
            words = { top, bottom: top }
          }
        }
        if (!sameWords(composeWords.current, words)) {
          composeWords.current = words
          changed = true
        }
      }
      if (readHeights()) changed = true
      if (changed) bump()
    },
    [scrollRef, measureRange, readHeights, bump],
  )

  // Requests are joined and answered once a frame, so a burst of mutations costs one read.
  const pending = useRef<{ all: boolean; sectionIds: Set<string> } | null>(null)
  const frame = useRef<number | null>(null)
  const schedule = useCallback(
    (request: MeasureRequest) => {
      const joined = pending.current ?? { all: false, sectionIds: new Set<string>() }
      if (request.all) joined.all = true
      else for (const id of request.sectionIds) joined.sectionIds.add(id)
      pending.current = joined
      if (frame.current !== null) return
      let ran = false
      const handle = requestAnimationFrame(() => {
        ran = true
        frame.current = null
        const next = pending.current
        pending.current = null
        if (!next) return
        measure(next.all ? { all: true } : { all: false, sectionIds: next.sectionIds })
      })
      if (!ran) frame.current = handle
    },
    [measure],
  )
  // The frame goes with the lane, and the guard on it goes too: React's Strict Mode
  // (`main.tsx`) runs this cleanup once on mount and mounts the effects again, and a handle
  // left here would turn every request after it away — the box for a new comment, measured
  // on the spot, would be placed, and the card posted from it never.
  useEffect(
    () => () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current)
      frame.current = null
      pending.current = null
    },
    [],
  )

  const laneRef = useRef<HTMLElement>(null)

  // WHAT A TRANSACTION MOVED. The observer watches the whole scroller so the editor's root
  // is caught arriving; a mutation inside the editor names its section, one in this lane is
  // the lane's own drawing and is ignored, and anything else moved the page as a whole.
  useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller || typeof MutationObserver === 'undefined') return
    const observer = new MutationObserver((records) => {
      const lane = laneRef.current
      const root = scroller.querySelector('.ProseMirror')
      const inEditor: MutationRecord[] = []
      let outside = false
      for (const record of records) {
        const target = record.target instanceof Element ? record.target : record.target.parentElement
        if (!target || (lane && lane.contains(target))) continue
        if (root && root.contains(target)) inEditor.push(record)
        else outside = true
      }
      if (outside || !root) {
        if (outside) schedule({ all: true })
        return
      }
      if (inEditor.length === 0) return
      const touched = sectionsTouched(inEditor, root)
      schedule(touched.all ? { all: true } : { all: false, sectionIds: touched.sectionIds })
    })
    observer.observe(scroller, { childList: true, subtree: true, characterData: true, attributes: true })
    return () => observer.disconnect()
  }, [scrollRef, schedule])

  // Whether the cards fit beside the column: the centre's width against the column at the
  // width the writer chose (View ▸ Editor width) and the lane. Any resize of the scroller (a
  // dock dragged) or of the column (a new editor width or text size) moves the words, so
  // measure all.
  useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller) return
    const column = scroller.querySelector('.ed-column')
    const read = () => {
      const wanted = column ? columnWidthWanted(column) : undefined
      const lane = laneWidthOf(scroller)
      setFits(wanted === undefined ? scroller.clientWidth === 0 || scroller.clientWidth >= EXPANDED_MIN_WIDTH : cardsFit(scroller.clientWidth, wanted, lane))
      schedule({ all: true })
    }
    read()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(read)
    observer.observe(scroller)
    if (column) observer.observe(column)
    return () => observer.disconnect()
  }, [scrollRef, schedule, editorWidth])

  // The fonts arriving reflow every line.
  useEffect(() => {
    const fonts = typeof document !== 'undefined' ? document.fonts : undefined
    if (!fonts?.ready) return
    let live = true
    void fonts.ready.then(() => {
      if (live) schedule({ all: true })
    })
    return () => {
      live = false
    }
  }, [schedule])

  // The list, the view or the picked card changed: the cards' own heights may have, too.
  // A box opening for a new comment is measured before the paint, so it opens beside its
  // words with the caret already in it, never at the top of the lane for a frame.
  const shownKey = shown.map((comment) => comment.id).join(',')
  useLayoutEffect(() => {
    if (composingRef.current) {
      measure({ all: true })
      return
    }
    composeWords.current = undefined
    schedule({ all: true })
  }, [shownKey, effectiveView, picked?.id, composeKey, partsReady, schedule, measure])

  // The scroller makes room for the lane (`comments.css` reads this). A passive effect:
  // the lane is the scroller's child, and a child's layout effects run before the
  // parent's ref is set on first mount.
  useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller) return
    scroller.dataset.commentLane = effectiveView
    return () => {
      delete scroller.dataset.commentLane
    }
  }, [scrollRef, effectiveView])

  // A new pick scrolls the card into view and pulses it — the studio's one jump-pulse voice
  // (`pulse.ts`, ADR 0054). No focus move: the caret may have just landed in the words.
  useEffect(() => {
    if (!picked) return
    const card = slots.current.get(picked.id)?.firstElementChild
    if (!(card instanceof HTMLElement)) return
    card.scrollIntoView({ block: 'nearest' })
    startPulse(card)
    // A comment email's Reply (S-9): the one pick that moves the caret, to the card's
    // Reply field, because that is what the reader pressed for.
    if (picked.reply) card.querySelector<HTMLTextAreaElement>('.ed-comment-reply-form textarea')?.focus()
    // A card opened from its icon takes the keyboard the icon had: the icon gives way to it,
    // and Escape hands the keyboard back to the icon (`commentRelease.ts`).
    else if (picked.from === 'icon') card.focus({ preventScroll: true })
    // The card's code arriving is the first time a card picked before it can be reached.
  }, [picked, partsReady])

  // In the minimized lane a card shown in full, and the box for a new comment, float over
  // the page: each stands under the line that holds its words, never over them. An icon
  // stands level with its words, as every card in the expanded lane does.
  const floating = effectiveView === 'minimize'
  const entries = shown.flatMap((comment) => {
    const words = anchors.current.get(comment.id)
    if (words === undefined) return []
    const minimized = floating && picked?.id !== comment.id
    return [
      {
        id: comment.id,
        anchorTop: cardWantsTop(words, floating && !minimized),
        height: minimized ? ICON_HEIGHT : (heights.current.get(comment.id) ?? CARD_HEIGHT_GUESS),
      },
    ]
  })
  if (composing && composeWords.current !== undefined) {
    entries.push({ id: COMPOSE_ID, anchorTop: cardWantsTop(composeWords.current, floating), height: heights.current.get(COMPOSE_ID) ?? CARD_HEIGHT_GUESS })
  }
  // The box holds its exact place while it is open; otherwise the picked card does.
  const tops = stackCards(entries, composing ? COMPOSE_ID : (picked?.id ?? null))
  const composeSlotTop = tops.get(COMPOSE_ID)

  return (
    <aside ref={laneRef} className="ed-comment-margin" data-view={effectiveView} aria-label="Comments">
      {composing && composeKey !== null && (
        <div
          ref={(el) => {
            slots.current.set(COMPOSE_ID, el)
          }}
          // Never inert: the field takes the caret the moment the box opens (Steps 1), and
          // the box is placed before its first paint.
          className={cn('ed-comment-slot is-held', composeSlotTop === undefined && 'is-unplaced')}
          style={composeSlotTop === undefined ? undefined : { insetBlockStart: composeSlotTop }}
        >
          {parts && (
            <parts.CommentComposer
              key={composeKey}
              draft={draft?.text ?? ''}
              chosen={draft?.mentions ?? []}
              onDraftChange={(text) => setDraftText(composeKey, text)}
              onMention={(person) => addDraftMention(composeKey, person)}
              onComment={(text, mentions) => {
                forgetDraft(composeKey)
                onCompose?.(composing, text, mentions)
              }}
              onCancel={() => {
                forgetDraft(composeKey)
                onCancelCompose?.(composing)
              }}
            />
          )}
        </div>
      )}
      {shown.map((comment) => {
        const top = tops.get(comment.id)
        const minimized = effectiveView === 'minimize' && picked?.id !== comment.id
        const who = comment.author ? comment.author.name + byLink(comment) : commentTime(comment.createdAt)
        return (
          <div
            key={comment.id}
            ref={(el) => {
              slots.current.set(comment.id, el)
            }}
            // A card whose words have not been measured yet waits unseen where it is,
            // for the frame it takes, and inert: nothing in it can be reached or focused
            // until it stands beside its words.
            className={cn('ed-comment-slot', minimized && 'is-minimized', top === undefined && 'is-unplaced', picked?.id === comment.id && 'is-held')}
            inert={top === undefined}
            style={top === undefined ? undefined : { insetBlockStart: top }}
          >
            {minimized ? (
              // The icon says who is commenting when the pointer is on it (row 38), and a
              // press opens that one card (Notion: "click on a comment icon to open").
              <Tooltip label={who}>
                <button
                  type="button"
                  className={cn('acct-avatar ed-comment-icon', 'colour' in comment && comment.colour !== null && 'people-face')}
                  data-comment-id={comment.id}
                  data-color-index={'colour' in comment ? (comment.colour ?? undefined) : undefined}
                  aria-label={who}
                  onClick={() => onPick(comment.id, 'icon')}
                >
                  {comment.author ? initialOf(comment.author.name) : <CommentIcon size={14} />}
                </button>
              </Tooltip>
            ) : (
              parts && (
                <parts.CommentCard
                  comment={comment}
                  picked={picked?.id === comment.id}
                  onPick={onPick}
                  onRelease={onRelease}
                  replyHere={replyHere}
                  linkTo={linkTo?.(comment.id) ?? null}
                />
              )
            )}
          </div>
        )
      })}
    </aside>
  )
})
