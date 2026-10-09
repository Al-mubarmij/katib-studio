/**
 * THE ONE POSITIONER: measure a floating surface and place it by its anchor (ADR 0046).
 *
 * Every surface that floats over the studio goes through here: the menu bar's drops and
 * flyouts, the menus that hang from a button (the account corner, the Keywords lane
 * picker), the tooltip, the "@" menu at the caret, the menu at the pointer, and a phone's
 * pull-down. Each is portalled onto `document.body` so no scroll container clips it, is
 * hidden for the one frame before it is measured (`floatingMenuStyle`), and takes its
 * place through `--fm-inline-start` / `--fm-block-start`, so a stylesheet stays logical
 * while the measurement is physical.
 *
 * The mechanism is Floating UI's (`research/placing-a-floating-surface.md`): an anchor
 * box, a side and an alignment, and four named steps a surface asks for or leaves out.
 *
 *  · `gap` and `inset` are its `offset`: the space between anchor and surface, and a
 *    push along the edge they share.
 *  · `flip` is its `flip`: the other side when the first has no room and the other has.
 *    When neither has, the surface stays on its first side (`initialPlacement`).
 *  · The surface is always kept inside the window along its aligned edge, and with
 *    `slide` along its side too: its `shift`, with `FLOAT_MARGIN` as the padding.
 *  · `fit` is its `size`: the room left under the surface, for a menu that scrolls
 *    inside itself rather than rising over its own trigger.
 *
 * An anchor is an element or a box. A box is Floating UI's virtual element: the caret,
 * which only ProseMirror can measure (`coordsAtPos`), and the pointer, a box of no size.
 */
import { useLayoutEffect, useState, type CSSProperties, type RefObject } from 'react'

/** Keep a floating menu whole on screen: never closer to an edge of the window than this. */
export const FLOAT_MARGIN = 8

/** An anchor's box in viewport pixels, as `getBoundingClientRect` and `coordsAtPos` give it. */
export interface AnchorBox {
  left: number
  right: number
  top: number
  bottom: number
}

export interface Placement {
  /** Under the anchor, or beside it on its inline-end side (a flyout). */
  side: 'below' | 'beside'
  /** Which of the anchor's edges the surface lines up with, across the side. */
  align: 'start' | 'center' | 'end'
  /** Pixels between the anchor and the surface. */
  gap: number
  /** Pixels the surface is pushed inward from the edge it is aligned to. */
  inset?: number
  /** Take the other side when this one has no room; `'first'` takes it whenever it fits. */
  flip?: boolean | 'first'
  /** Line up with the other edge when the surface would run past the window. */
  flipAlign?: boolean
  /** Keep the surface inside the window along its side too, over the anchor if it must. */
  slide?: boolean
  /** Give the room left under the surface as `--fm-max-block`. */
  fit?: boolean
  /** Measure the foot of the window as what is seen: above a phone's keyboard. */
  seen?: boolean
}

/** A menu hanging from a button, their inline-end edges in line. */
export const BELOW_END: Placement = { side: 'below', align: 'end', gap: 4, fit: true }
/** A tooltip: centred on what it names, above it where there is no room below. */
export const TOOLTIP: Placement = { side: 'below', align: 'center', gap: 4, flip: true }
/** A menu at the caret, and a phone's list of people, which opens above its field. */
export const AT_CARET: Placement = { side: 'below', align: 'start', gap: 4, flip: true, fit: true, seen: true }
export const ABOVE_CARET: Placement = { ...AT_CARET, flip: 'first' }
/** A menu opened at a point, and the same menu at the pointer, which flips there. */
export const AT_POINT: Placement = { side: 'below', align: 'start', gap: 0, slide: true }
export const AT_POINTER: Placement = { ...AT_POINT, flip: true, flipAlign: true }

const within = (value: number, size: number, room: number): number =>
  Math.max(FLOAT_MARGIN, Math.min(value, room - size - FLOAT_MARGIN))

/**
 * Where a surface `size` big goes in a window `room` big, by `anchor`. Pixels from the
 * window's inline-start edge and its top, so a right-to-left interface opens from the
 * right; `maxBlock` is the room under it when the placement asks to `fit`.
 */
export function placeFloating(
  anchor: AnchorBox,
  size: { width: number; height: number },
  room: { width: number; height: number },
  rtl: boolean,
  how: Placement,
): { inlineStart: number; blockStart: number; maxBlock?: number } {
  const inline = [
    rtl ? room.width - anchor.right : anchor.left,
    rtl ? room.width - anchor.left : anchor.right,
    size.width,
    room.width,
  ] as const
  const block = [anchor.top, anchor.bottom, size.height, room.height] as const
  const beside = how.side === 'beside'

  const [sideStart, sideEnd, sideSize, sideRoom] = beside ? inline : block
  const after = sideEnd + how.gap
  const before = sideStart - how.gap - sideSize
  const fitsAfter = after + sideSize <= sideRoom - FLOAT_MARGIN
  const fitsBefore = before >= FLOAT_MARGIN
  const flipped = fitsBefore && (how.flip === 'first' || (how.flip === true && !fitsAfter))
  const onSide = flipped ? before : after
  const alongSide = how.slide ? within(onSide, sideSize, sideRoom) : onSide

  const [start, end, length, across] = beside ? block : inline
  const inset = how.inset ?? 0
  const aligned =
    how.align === 'start' ? start + inset : how.align === 'end' ? end - length - inset : (start + end - length) / 2
  const runsPast = how.flipAlign === true && aligned + length > across - FLOAT_MARGIN
  const onEdge = within(runsPast ? start - length : aligned, length, across)

  const blockStart = beside ? onEdge : alongSide
  return {
    inlineStart: beside ? alongSide : onEdge,
    blockStart,
    ...(how.fit ? { maxBlock: Math.max(0, room.height - blockStart - FLOAT_MARGIN) } : null),
  }
}

type Placed = CSSProperties | null

/**
 * Measures `el` and `anchor` now and returns the placed style, for `setPlaced`: the same
 * object while nothing has moved, so a placement effect that runs again cannot start a
 * render loop, and `null` while there is nothing to measure.
 */
export function measureFloating(
  el: HTMLElement | null,
  anchor: HTMLElement | AnchorBox | null,
  how: Placement,
): (previous: Placed) => Placed {
  if (!el || !anchor) return () => null
  // Read from the live document, so a language switch mid-session measures correctly.
  const rtl = getComputedStyle(document.documentElement).direction === 'rtl'
  const viewport = how.seen ? window.visualViewport : null
  const room = {
    width: window.innerWidth,
    height: viewport ? Math.min(window.innerHeight, viewport.offsetTop + viewport.height) : window.innerHeight,
  }
  const box = anchor instanceof HTMLElement ? anchor.getBoundingClientRect() : anchor
  const size = el.getBoundingClientRect()
  const at = placeFloating(box, size, room, rtl, how)
  // `inset-inline-start` is read in the surface's own direction, and a surface that
  // holds a writer's words sets one (a tooltip): its place is given from its own start.
  // (jsdom resolves no direction for it at all; it then reads as the document does.)
  const own = getComputedStyle(el).direction
  const inlineStart = !own || (own === 'rtl') === rtl ? at.inlineStart : room.width - at.inlineStart - size.width
  const next: Record<string, string> = {
    '--fm-inline-start': `${inlineStart}px`,
    '--fm-block-start': `${at.blockStart}px`,
  }
  if (at.maxBlock !== undefined) next['--fm-max-block'] = `${at.maxBlock}px`
  return (previous) => {
    const current = previous as Record<string, string> | null
    const same = current !== null && Object.keys(next).every((name) => current[name] === next[name])
    return same ? previous : next
  }
}

/**
 * The placed style of the surface in `floatRef`, by `anchor`: `null` until it has been
 * measured, and whenever there is no anchor, so the caller draws `floatingMenuStyle` and
 * the surface is never seen at the wrong spot. Placed after mount because placing needs
 * the rendered size. It is placed again when the anchor element changes, when an anchor
 * box moves, and when `how` changes; `how` is one of the constants, never a new object.
 */
export function useFloating<T extends HTMLElement>(
  anchor: HTMLElement | AnchorBox | null,
  floatRef: RefObject<T | null>,
  how: Placement,
): Placed {
  const [placed, setPlaced] = useState<Placed>(null)
  const element = anchor instanceof HTMLElement ? anchor : null
  // A box is a new object every render; its place stands in for it.
  const key = anchor && !(anchor instanceof HTMLElement) ? `${Math.round(anchor.left)}:${Math.round(anchor.bottom)}` : ''

  useLayoutEffect(() => {
    setPlaced(measureFloating(floatRef.current, anchor, how))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [element, key, floatRef, how])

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
