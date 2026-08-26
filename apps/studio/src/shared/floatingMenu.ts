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

const FLOAT_MARGIN = 8
/** Matches the gap both menus' own former `calc(100% + var(--w-space-1))` used. */
const GAP = 4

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
    const rtl = getComputedStyle(document.documentElement).direction === 'rtl'
    const anchor = anchorEl.getBoundingClientRect()
    const { width } = el.getBoundingClientRect()

    // The PHYSICAL left edge that keeps the drop's own INLINE-END edge aligned with
    // the anchor's inline-end edge — the old `inset-inline-end: 0` read physically.
    const physicalLeft = rtl ? anchor.left : anchor.right - width

    // Converted to "distance from the viewport's OWN inline-start edge" — the value
    // `inset-inline-start` expects — so RTL still opens from the correct edge.
    const rawInlineStart = rtl ? window.innerWidth - (physicalLeft + width) : physicalLeft
    const blockStart = anchor.bottom + GAP

    const clamp = (value: number, max: number) => Math.max(FLOAT_MARGIN, Math.min(value, max))

    // A below-anchored drop NEVER rises over its own trigger (the same wrong-edge
    // clamp `MenuBar`'s `useFloatStyle` carried, fixed the same day — owner report
    // 2026-08-27): the top stays put at the anchor's bottom and the HEIGHT takes the
    // viewport bound instead, handing any excess to the drop's internal scroll.
    setPlaced({
      '--fm-inline-start': `${clamp(rawInlineStart, window.innerWidth - width - FLOAT_MARGIN)}px`,
      '--fm-block-start': `${blockStart}px`,
      '--fm-max-block': `${Math.max(0, window.innerHeight - blockStart - FLOAT_MARGIN)}px`,
    } as CSSProperties)
  }, [anchorEl, dropRef])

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
