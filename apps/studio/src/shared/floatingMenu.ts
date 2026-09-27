/**
 * Positions a small, end-aligned dropdown BELOW its trigger, escaping any clipping
 * ancestor via a portal onto `document.body` — `MenuBar`'s own answer to "a floating
 * thing that must escape its container", shared here for the studio's other
 * below-anchored menus of the same shape: the
 * Keywords lane picker (`ManuscriptMasthead`) and, until the front door replaced the
 * document list it lived on (ADR 0049 §3), the library's Move-to menu. Both used to
 * sit inside `.ed-ms-scroll` / `.app-shell__view` (both scroll containers) as a plain
 * `position: absolute` child aligned with `inset-inline-end: 0` — reachable only
 * because the row happened to have enough room below it inside the scroller; a row
 * near the bottom of a long list did not.
 *
 * The measured position still goes through `inset-inline-start` / `inset-block-start`
 * — never raw `left`/`top` — via two custom properties this hook sets, `ContextMenu`'s
 * own technique (`pages/editor/ContextMenu.tsx`) for staying logical while the
 * position itself has to be physical.
 */
import { useLayoutEffect, useState, type CSSProperties, type RefObject } from 'react'

/** Keep a floating menu whole on screen: never closer to an edge of the window than this. */
export const FLOAT_MARGIN = 8
/** Matches the gap both menus' own former `calc(100% + var(--w-space-1))` used. */
const GAP = 4

/** Is the interface running right-to-left right now? Read from the live document, so a
 *  language switch mid-session measures correctly without anything being passed down. */
function isRtl(): boolean {
  return getComputedStyle(document.documentElement).direction === 'rtl'
}

/** The viewport-bounded value, never closer to an edge than `FLOAT_MARGIN`. */
function clampToViewport(value: number, max: number): number {
  return Math.max(FLOAT_MARGIN, Math.min(value, max))
}

/**
 * Measures `anchorEl` and the rendered `dropRef` element, then returns the CSS
 * custom properties `--fm-inline-start` / `--fm-block-start` a `position: fixed`
 * rule can consume — `null` until the first measurement, so the caller can render
 * `visibility: hidden` for that one frame (`ContextMenu`'s own pattern) rather than
 * flash at the wrong spot.
 */
export function useFloatingMenuStyle<T extends HTMLElement>(
  anchorEl: HTMLElement | null,
  dropRef: RefObject<T | null>,
): CSSProperties | null {
  const [placed, setPlaced] = useState<CSSProperties | null>(null)

  useLayoutEffect(() => {
    const el = dropRef.current
    if (!anchorEl || !el) return
    const rtl = isRtl()
    const anchor = anchorEl.getBoundingClientRect()
    const { width } = el.getBoundingClientRect()

    // The PHYSICAL left edge that keeps the drop's own INLINE-END edge aligned with
    // the anchor's inline-end edge — the old `inset-inline-end: 0` read physically.
    const physicalLeft = rtl ? anchor.left : anchor.right - width

    // Converted to "distance from the viewport's OWN inline-start edge" — the value
    // `inset-inline-start` expects — so RTL still opens from the correct edge.
    const rawInlineStart = rtl ? window.innerWidth - (physicalLeft + width) : physicalLeft
    const blockStart = anchor.bottom + GAP

    // A below-anchored drop NEVER rises over its own trigger (the same wrong-edge
    // clamp `MenuBar`'s `useFloatStyle` carried, fixed the same day — owner report
    // 2026-08-27): the top stays put at the anchor's bottom and the HEIGHT takes the
    // viewport bound instead, handing any excess to the drop's internal scroll.
    setPlaced({
      '--fm-inline-start': `${clampToViewport(rawInlineStart, window.innerWidth - width - FLOAT_MARGIN)}px`,
      '--fm-block-start': `${blockStart}px`,
      '--fm-max-block': `${Math.max(0, window.innerHeight - blockStart - FLOAT_MARGIN)}px`,
    } as CSSProperties)
  }, [anchorEl, dropRef])

  return placed
}

/**
 * THE SAME PLACEMENT DISCIPLINE, FOR A TOOLTIP (ADR 0142).
 *
 * A tooltip is a floating surface of the same family as the menus above — portalled
 * onto `document.body`, hidden for the frame before it has been measured, positioned
 * through the same `--fm-inline-start` / `--fm-block-start` custom properties so the
 * physical numbers never reach a stylesheet as `left`/`top` — and it lives here rather
 * than in `Tooltip.tsx` so there is still only ONE home for "measure a thing and float
 * it beside its anchor".
 *
 * Two deliberate differences from `useFloatingMenuStyle`, both from the tooltip's own
 * form rather than taste:
 *
 *  · It is CENTRED on the anchor, not end-aligned. A menu hangs from the edge of the
 *    control that opened it; a tooltip points at the middle of the thing it names.
 *
 *  · It FLIPS above when there is no room below, instead of keeping the block start and
 *    shrinking. A menu can hand its overflow to an internal scroll; a tooltip is one
 *    short line of prose with nowhere to put the rest, and the studio's own status bar
 *    sits at the very bottom of the screen, where "below" is never available. What both
 *    keep is the harder half of the same rule: the surface NEVER covers its own trigger,
 *    which for a tooltip would hide the very control it is explaining.
 *
 * `open` is a parameter rather than left to the caller's mounting, because the tooltip
 * component stays mounted between showings: without it the second showing would use the
 * first one's measurement for a frame, at whatever anchor that was.
 */
export function useTooltipPosition<T extends HTMLElement>(
  anchorEl: HTMLElement | null,
  bubbleRef: RefObject<T | null>,
  open: boolean,
): CSSProperties | null {
  const [placed, setPlaced] = useState<CSSProperties | null>(null)

  useLayoutEffect(() => {
    const el = bubbleRef.current
    if (!open || !anchorEl || !el) {
      // React bails out when the updater returns the identical value, so this cannot
      // loop on a tooltip that is already closed and already unmeasured.
      setPlaced((previous) => (previous === null ? previous : null))
      return
    }
    const rtl = isRtl()
    const anchor = anchorEl.getBoundingClientRect()
    const { width, height } = el.getBoundingClientRect()

    // Centred on the anchor, expressed physically first, then converted to "distance
    // from the viewport's own inline-start edge" — exactly the conversion the menu
    // hook above does, so RTL comes out right for the same reason.
    const physicalLeft = anchor.left + anchor.width / 2 - width / 2
    const rawInlineStart = rtl ? window.innerWidth - (physicalLeft + width) : physicalLeft

    const below = anchor.bottom + GAP
    const above = anchor.top - GAP - height
    const fitsBelow = below + height + FLOAT_MARGIN <= window.innerHeight
    const blockStart = fitsBelow ? below : above >= FLOAT_MARGIN ? above : below

    setPlaced({
      '--fm-inline-start': `${clampToViewport(rawInlineStart, window.innerWidth - width - FLOAT_MARGIN)}px`,
      '--fm-block-start': `${blockStart}px`,
    } as CSSProperties)
  }, [anchorEl, bubbleRef, open])

  return placed
}

/**
 * THE SAME PLACEMENT DISCIPLINE, FOR A MENU HANGING FROM THE CARET (ADR 0145).
 *
 * The "@" menu has no trigger ELEMENT to measure: what it hangs from is a position
 * inside the writing, whose real screen box only ProseMirror can answer for
 * (`coordsAtPos`). So this hook takes the measured box instead of an element, and is
 * otherwise the same machinery as the two above — portalled, hidden until measured,
 * positioned through the same two custom properties so no physical `left`/`top` ever
 * reaches a stylesheet.
 *
 * Two behaviours it takes from the tooltip rather than the menu: it aligns to the
 * caret's own inline START (a menu hangs from the edge of the control that opened it;
 * for a caret THAT edge is the caret), and it FLIPS above when there is no room below,
 * because the writing runs to the bottom of the window and a menu that shrank there
 * would be one row tall.
 *
 * The caret box arrives in VIEWPORT coordinates, which is what `coordsAtPos` gives and
 * what `position: fixed` consumes — and it is the caret's VISUAL position, so an Arabic
 * paragraph's caret is measured where it actually is on screen, not where a
 * left-to-right reading of the text would put it.
 *
 * "Below" ends where the reader can see: the visual viewport's foot. A phone's keyboard
 * covers the window's foot and shrinks only the visual viewport (`visualViewportFrame.ts`),
 * so a list measured against the window would open under the keyboard; measured against
 * what is seen, it opens above the field, over the keyboard (the phone design's §6.11, a
 * mention in a comment's field). On a desk the two are the same. A phone's list of people
 * opens above its field wherever it fits there (`preferAbove`), as a messaging app's does, so
 * it never covers the field's own act under it.
 */
export interface CaretBox {
  left: number
  top: number
  bottom: number
}

export function useCaretMenuStyle<T extends HTMLElement>(
  caret: CaretBox | null,
  dropRef: RefObject<T | null>,
  /** Open above the caret wherever it fits there: a phone's list over its field (§6.11). */
  preferAbove = false,
): CSSProperties | null {
  const [placed, setPlaced] = useState<CSSProperties | null>(null)
  const key = caret ? `${Math.round(caret.left)}:${Math.round(caret.bottom)}` : ''

  useLayoutEffect(() => {
    const el = dropRef.current
    if (!caret || !el) {
      setPlaced((previous) => (previous === null ? previous : null))
      return
    }
    const rtl = isRtl()
    const { width, height } = el.getBoundingClientRect()

    // The menu's own inline-start edge sits at the caret. Expressed physically first,
    // then converted to "distance from the viewport's own inline-start edge" — the same
    // conversion the two hooks above make, so an RTL interface opens from the right.
    const physicalLeft = rtl ? caret.left - width : caret.left
    const rawInlineStart = rtl ? window.innerWidth - (physicalLeft + width) : physicalLeft

    const viewport = window.visualViewport
    const seenFoot = viewport ? Math.min(window.innerHeight, viewport.offsetTop + viewport.height) : window.innerHeight
    const below = caret.bottom + GAP
    const above = caret.top - GAP - height
    const fitsBelow = below + height + FLOAT_MARGIN <= seenFoot
    const blockStart = preferAbove && above >= FLOAT_MARGIN ? above : fitsBelow ? below : above >= FLOAT_MARGIN ? above : below

    setPlaced({
      '--fm-inline-start': `${clampToViewport(rawInlineStart, window.innerWidth - width - FLOAT_MARGIN)}px`,
      '--fm-block-start': `${blockStart}px`,
      '--fm-max-block': `${Math.max(0, seenFoot - blockStart - FLOAT_MARGIN)}px`,
    } as CSSProperties)
    // `key` stands in for the caret box itself: a fresh object every keystroke would
    // re-measure (and re-render) on every character even when the trigger has not moved.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, dropRef, preferAbove])

  return placed
}

/**
 * THE STYLE A FLOATING MENU WEARS BEFORE IT HAS BEEN MEASURED — and the reason it
 * has one home rather than four (F4, C-037).
 *
 * A menu that measures itself after mounting has one frame in which it exists at the
 * wrong place, so it is hidden for that frame. `visibility: hidden` is the right
 * answer and every floating surface here uses it — but it carries a cost that is
 * invisible in the source: **a `visibility: hidden` subtree cannot take focus**, and
 * `focus()` on one is a no-op that reports nothing. `ContextMenu` found that out and
 * wrote it down; `MenuBar` then shipped the identical defect anyway, because the
 * hazard was hand-rolled in each file and the warning lived in only one of them
 * (measured live: ArrowDown opened the File menu and left the keyboard on the title).
 *
 * So the hazard and its remedy now sit together, in the ONE place a caller has to go
 * through. `floatingMenuStyle` is the style; `isPlacedForFocus` is the question to
 * ask before focusing anything inside such a menu. `app/patterns.test.ts` fails the
 * build on a fifth hand-rolled copy.
 */
const UNPLACED: CSSProperties = { visibility: 'hidden' }

/** The measured style, or the hidden-for-one-frame style until there is one. */
export function floatingMenuStyle(placed: CSSProperties | null): CSSProperties {
  return placed ?? UNPLACED
}

/**
 * Can `el` actually take focus yet — that is, has the floating menu it sits in been
 * measured? Read off the exact inline style `floatingMenuStyle` writes, rather than
 * a guess at which computed styles make an element focusable, so it answers the same
 * way in a browser and in jsdom (which has no focusability rules at all and would
 * otherwise report every hidden element as focusable).
 *
 * An element that is not inside a floating menu is simply focusable.
 */
export function isPlacedForFocus(el: Element, floatClass: string): boolean {
  const drop = el.closest<HTMLElement>(`.${floatClass}`)
  return drop === null || drop.style.visibility !== 'hidden'
}

/**
 * True while `target` sits inside `containerEl` (the trigger's own wrapper) OR
 * inside a currently-rendered floating drop carrying `floatClass` — both count as
 * "still in the menu" for click-outside. The drop is no longer a DOM descendant of
 * the wrapper (that is the whole point of the portal), so a plain
 * `containerEl.contains(target)` would say a click INSIDE an open menu was outside
 * it, closing the menu on its own row.
 */
export function isWithinFloatingMenu(
  containerEl: HTMLElement | null,
  target: Node | null,
  floatClass: string,
): boolean {
  if (!target) return false
  if (containerEl?.contains(target)) return true
  const drops = document.querySelectorAll(`.${floatClass}`)
  for (const drop of drops) {
    if (drop.contains(target)) return true
  }
  return false
}
