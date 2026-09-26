import { useEffect, useState } from 'react'

/**
 * THE WINDOW'S SIZE CLASS, the studio's one width source (ADR 0247 point 8; ADR 0110):
 * compact under 600px, medium from 600 to 839, expanded from 840, read live from the
 * window's width.
 *
 * Material 3's window size classes, https://m3.material.io/foundations/layout/applying-layout/window-size-classes:
 * "Compact (0-599)", medium 600 to 839, expanded from 840. The classes key on the WINDOW's
 * width, never the device: an iPad in Slide Over is compact, a desktop window narrowed below
 * 600 is compact too (HIG: "Determine layout based on size classes, not device type or
 * orientation"). Range syntax (`width < 37.5rem`), so exactly 600 is medium as Material has
 * it. The studio's stylesheets ask the same two queries in the same words.
 *
 *  · compact: the phone's stack, one screen at a time (ADR 0247 point 1); the wall
 *    (ADR 0150) reads this too.
 *  · medium: the project's list as a sidebar beside the page, the panels as sheets.
 *  · expanded: the desk.
 *
 * The SHAPE keys on width; a coarse pointer keys the touch sizes instead (`app/mobile.css`,
 * ADR 0110 AC-1.1). Read live via `matchMedia` and its `change` event, so a rotation, a
 * resize, Split View or Slide Over re-shapes the studio, never sampled once (AC-1.2). Where
 * the window cannot be asked (no `matchMedia`) the class is expanded: nothing phone-shaped
 * reaches a desk by accident. Lives in `shared/` (the bottom FSD layer) so `app/` and
 * `pages/` may both use it.
 *
 * Precedent: Material's window size classes, as `reference/patterns/the-tablet-sidebar-and-split-layouts.md`
 * copies them for the studio (ADR 0247).
 */
export type WindowClass = 'compact' | 'medium' | 'expanded'

/** Under 600px: a phone, or any window that narrow. */
export const COMPACT_QUERY = '(width < 37.5rem)'
/**
 * From 600 to 839px: a tablet in portrait, or a window tiled beside another. Asked as its
 * own range rather than as "not compact and not expanded", so a window that answers no
 * width query at all is the desk.
 */
export const MEDIUM_QUERY = '(37.5rem <= width < 52.5rem)'

const COMPACT_BELOW = 600
const EXPANDED_FROM = 840

/** The class a window this wide is in. */
export function windowClassOf(width: number): WindowClass {
  if (width < COMPACT_BELOW) return 'compact'
  if (width < EXPANDED_FROM) return 'medium'
  return 'expanded'
}

function canAsk(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
}

/** The class the window is in now, asked of the window itself. */
export function currentWindowClass(): WindowClass {
  if (!canAsk()) return 'expanded'
  if (window.matchMedia(COMPACT_QUERY).matches) return 'compact'
  if (window.matchMedia(MEDIUM_QUERY).matches) return 'medium'
  return 'expanded'
}

/** One media query, as a live boolean: the matchMedia + `change` listener the class shares. */
export function useMediaMatch(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => canAsk() && window.matchMedia(query).matches)

  useEffect(() => {
    if (!canAsk()) return
    const mql = window.matchMedia(query)
    const onChange = (event: MediaQueryListEvent) => setMatches(event.matches)
    mql.addEventListener('change', onChange)
    // Re-sync once, in case the match changed between the initial render and this effect.
    setMatches(mql.matches)
    return () => mql.removeEventListener('change', onChange)
  }, [query])

  return matches
}

/**
 * The window's class, as live state: read on the first render (so the first paint is the
 * right shape) and again whenever either query's answer changes.
 */
export function useWindowClass(): WindowClass {
  const compact = useMediaMatch(COMPACT_QUERY)
  const medium = useMediaMatch(MEDIUM_QUERY)
  if (compact) return 'compact'
  return medium ? 'medium' : 'expanded'
}

/** Whether the window is compact: the phone's stack. */
export function useCompactShell(): boolean {
  return useMediaMatch(COMPACT_QUERY)
}
