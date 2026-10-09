import { useEffect, useState } from 'react'

/**
 * THE WINDOW'S SIZE CLASS, the studio's one size source (ADR 0247 point 8; ADR 0110):
 * compact under 600px wide OR under 480px tall, medium from 600 to 839 wide, expanded from
 * 840, read live from the window.
 *
 * Material 3's window size classes, https://m3.material.io/foundations/layout/applying-layout/window-size-classes:
 * "Compact (0-599)", medium 600 to 839, expanded from 840. The classes key on the WINDOW,
 * never the device: an iPad in Slide Over is compact, a desktop window narrowed below 600 is
 * compact too (HIG: "Determine layout based on size classes, not device type or
 * orientation"). A window under 480px tall is compact at any width, so a phone on its side
 * is still a phone (the phone design's Part 0 and §1.3; Android's compact height, "height <
 * 480dp", which 99.78% of phones are in landscape, `research/phone-app-map-and-notices.md`
 * §1). Range syntax (`width < 37.5rem`), so exactly 600 is medium as Material has it. The
 * studio's stylesheets ask the same query in the same words: `(width < 37.5rem), (height <
 * 30rem)`.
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

/** Under 600px wide or under 480px tall: a phone either way up, or any window that small. */
export const COMPACT_QUERY = '(width < 37.5rem), (height < 30rem)'
/**
 * From 600 to 839px wide and at least 480 tall: a tablet in portrait, or a window tiled
 * beside another. Asked as its own range rather than as "not compact and not expanded", so a
 * window that answers no query at all is the desk.
 */
export const MEDIUM_QUERY = '(37.5rem <= width < 52.5rem) and (height >= 30rem)'

const COMPACT_BELOW = 600
const COMPACT_BELOW_TALL = 480
const EXPANDED_FROM = 840

/** The class a window this wide and this tall is in (a window of unknown height is tall). */
export function windowClassOf(width: number, height = Number.POSITIVE_INFINITY): WindowClass {
  if (width < COMPACT_BELOW || height < COMPACT_BELOW_TALL) return 'compact'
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

/**
 * THE ARRANGEMENT (ADR 0247 point 8; the tablet design's Part 3.1): a phone is the compact
 * class; a tablet is any other window under 840 wide, or one whose first pointer is a finger;
 * the desk is 840 and wider with a fine first pointer. Width cannot tell an iPad on its side
 * (1024 to 1376 wide) from a laptop, and on an iPad `pointer` stays `coarse` with a trackpad
 * attached (`research/ipad-platform-rules-and-window-widths.md`), so the bars follow the
 * first pointer while the docks follow the width.
 */
export type Arrangement = 'phone' | 'tablet' | 'desk'
export const COARSE_QUERY = '(pointer: coarse)'

export function useArrangement(): Arrangement {
  const windowClass = useWindowClass()
  const coarse = useMediaMatch(COARSE_QUERY)
  if (windowClass === 'compact') return 'phone'
  return windowClass === 'medium' || coarse ? 'tablet' : 'desk'
}

/** Whether the window is compact: the phone's stack, either way up. */
export function useCompactShell(): boolean {
  return useMediaMatch(COMPACT_QUERY)
}
