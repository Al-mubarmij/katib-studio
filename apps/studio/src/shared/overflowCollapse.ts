/**
 * THE RESPONSIVE ITEM-COLLAPSE — one dynamic overflow, one implementation.
 *
 * Fluent UI CommandBar's "dynamic overflow" + PatternFly's Toolbar/Overflow-menu
 * (research/icon-systems.md, G12 section; research/toolbars-and-formatting-controls.md,
 * eighth pass), first shipped by `FormattingToolbar.tsx` (ADR 0136 addendum) and
 * extracted here when the status bar became the second surface that collapses into a
 * kebab instead of clipping (ADR 0137 addendum — the view-switchers corpus's fourth
 * addendum checked VS Code's status bar and macOS's menu bar, and BOTH just clip, so
 * the studio's own already-proven mechanism is the evidenced form, by precedent and by
 * elimination). `patterns.test.ts` guards it the way it guards Resizer and Tooltip: a
 * third hand-rolled copy fails the build (ADR 0046).
 *
 * ── HOW THE COLLAPSE DECIDES (`useOverflowCollapse`) ────────────────────────────
 *
 * Priority order = declaration order: the trailing item is the first to tuck away.
 * After every render a layout effect asks one plain question — does the root's content
 * overflow its box (`scrollWidth > clientWidth`)? If yes, one more trailing item
 * collapses and the question is asked again: a converging loop, at most one pass per
 * item, synchronous before paint. The other direction is the `ResizeObserver`'s job:
 * any width change resets the count to zero and lets the same effect re-collapse to
 * the new width's truth. jsdom has neither layout nor `ResizeObserver` (HANDOFF
 * constraint 7, blindness 6), so there the count stays 0 and every item renders — the
 * geometry claim is proven in the real-browser suite (`e2e/toolbar.spec.ts`,
 * `e2e/statusBar.spec.ts`), never in jsdom.
 *
 * ── THE KEBAB'S OWN STATE (`useKebabMenu`) ──────────────────────────────────────
 *
 * The collapsed items land in a "More actions" button opening the SAME `ContextMenu`
 * the right-click menu already is (ADR 0046) — this half owns where that menu is open
 * (anchored to the button's own rect, start-edge aligned the way a menu-bar drop
 * aligns to its title, mirrored with the UI language), the latch that stops the click
 * closing a menu from immediately reopening it, and the rule that a kebab that
 * vanished mid-open (the bar widened) takes its menu with it. `ContextMenu` clamps
 * itself back inside the viewport, which is how the same anchor serves a bar at the
 * top of a pane and a bar at the bottom of the window.
 */
import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'

export interface OverflowCollapse<T extends HTMLElement> {
  /** Put this on the element whose width is the question. */
  rootRef: React.RefObject<T | null>
  /** How many trailing collapsible items are tucked into the kebab right now. */
  hiddenCount: number
}

/**
 * The converging measure loop. `collapsibleCount` is how many items MAY collapse —
 * the loop never hides more than that, which is what makes it converge.
 */
export function useOverflowCollapse<T extends HTMLElement>(
  collapsibleCount: number,
): OverflowCollapse<T> {
  const rootRef = useRef<T>(null)
  const [hiddenCount, setHiddenCount] = useState(0)
  // The observer's way of forcing a fresh look even when the count is already 0 —
  // a bare reset would bail out of rendering and the layout effect would never re-ask.
  const [, remeasure] = useReducer((n: number) => n + 1, 0)

  // One more trailing item tucks away per pass while the root's content overflows.
  // Deliberately no dependency array — the question is about what was JUST rendered,
  // and a dependency list would miss the observer's remeasure bumps and any content
  // change that widens the bar without resizing it. The count guard makes the chain
  // converge: at most one pass per item, then it stops asking.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const rootEl = rootRef.current
    if (!rootEl) return
    if (rootEl.scrollWidth > rootEl.clientWidth && hiddenCount < collapsibleCount) {
      setHiddenCount(hiddenCount + 1)
    }
  })

  // Width changes re-open the question from zero — grow and shrink look the same from
  // here: show everything, and the layout effect above collapses back down before
  // paint. Guarded because jsdom has no `ResizeObserver` (and no layout to measure);
  // there the count simply stays 0 and every item renders (HANDOFF constraint 7).
  //
  // Attached by IDENTITY CHECK after every render, not once on mount: the status bar's
  // page renders nothing until its document loads, so on the first commit the root is
  // null and a mount-only effect would never observe anything (found by
  // `ViewRail.integration.test.tsx` on this module's first day). Re-observing is
  // guarded on the element actually CHANGING, because `observe()` schedules its own
  // initial delivery — re-observing every render would remeasure forever.
  const observerRef = useRef<ResizeObserver | null>(null)
  const observedRef = useRef<T | null>(null)
  useEffect(() => {
    const rootEl = rootRef.current
    if (typeof ResizeObserver === 'undefined' || observedRef.current === rootEl) return
    observerRef.current?.disconnect()
    observerRef.current = null
    observedRef.current = rootEl
    if (!rootEl) return
    const observer = new ResizeObserver(() => {
      setHiddenCount(0)
      remeasure()
    })
    observerRef.current = observer
    observer.observe(rootEl)
  })
  useEffect(() => () => observerRef.current?.disconnect(), [])

  return { rootRef, hiddenCount }
}

export interface KebabMenu {
  /** Where the menu is open, or null — feed it to `ContextMenu`'s `x`/`y`. */
  at: { x: number; y: number } | null
  /** Put this on the kebab button itself: its rect is the menu's anchor. */
  buttonRef: React.RefObject<HTMLButtonElement | null>
  onKebabMouseDown: (event: { preventDefault(): void }) => void
  onKebabClick: () => void
  close: () => void
}

/**
 * The kebab button's open/close contract. `kebabNeeded` is the consumer's own fact —
 * "does the menu currently hold anything runnable?" — and the moment it goes false an
 * open menu closes, so a bar that widened cannot leave a stale menu position armed.
 */
export function useKebabMenu(kebabNeeded: boolean): KebabMenu {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  // `ContextMenu` closes itself on any outside MOUSEDOWN — including the one starting
  // a click on this very button — so without this latch the click that follows would
  // reopen the menu the writer just closed.
  const suppressReopenRef = useRef(false)
  const close = useCallback(() => setAt(null), [])

  useEffect(() => {
    if (!kebabNeeded) setAt(null)
  }, [kebabNeeded])

  const onKebabMouseDown = (event: { preventDefault(): void }) => {
    // Keep the keyboard's place — the rows may act on a selection the click would
    // otherwise dissolve; and latch an already-open menu (see the ref above).
    event.preventDefault()
    if (at !== null) suppressReopenRef.current = true
  }

  const onKebabClick = () => {
    if (suppressReopenRef.current) {
      suppressReopenRef.current = false
      return
    }
    const rect = buttonRef.current?.getBoundingClientRect()
    if (!rect) return
    // Start edges aligned to the button, the way a menu-bar drop aligns to its
    // title: the chrome mirrors with the UI language, so in RTL the anchor is the
    // button's right edge (the same question `MenuBar` and `floatingMenu` ask).
    const rtl = getComputedStyle(document.documentElement).direction === 'rtl'
    setAt({ x: rtl ? rect.right : rect.left, y: rect.bottom + 4 })
  }

  return { at, buttonRef, onKebabMouseDown, onKebabClick, close }
}

/**
 * Strip the separators a slice boundary orphans: never leading, never trailing, never
 * doubled — the same rules `contextMenus.ts`'s own `buildRows` applies when it builds
 * a whole menu, applied here because splitting a built list can strand one at an edge.
 * Generic over the row shape so the editor's `MenuBarItem`s pass through unimported
 * (this module sits below the pages layer).
 */
export function withoutOrphanSeparators<T extends { kind: string }>(items: readonly T[]): T[] {
  const out: T[] = []
  for (const item of items) {
    if (item.kind === 'separator' && (out.length === 0 || out[out.length - 1]?.kind === 'separator'))
      continue
    out.push(item)
  }
  while (out.length > 0 && out[out.length - 1]?.kind === 'separator') out.pop()
  return out
}
