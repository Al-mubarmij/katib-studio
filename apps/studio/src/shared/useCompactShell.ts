import { useEffect, useState } from 'react'

/**
 * The studio's compact/phone breakpoint, as a LIVE boolean (ADR 0110). The mobile shell's
 * SHAPE — one surface at a time plus a bottom nav — keys on viewport WIDTH, Material's Compact
 * upper bound of 37.5rem / 600px (research/touch-targets-and-responsive-strategy §5), not on
 * pointer, which keys the touch AFFORDANCES instead (AC-1.1). Read live via matchMedia + a
 * `change` listener so it re-evaluates on rotation / resize / dock-undock, never sampled once
 * (AC-1.2).
 *
 * A wide desktop is always `false` here, so nothing this gates can reach it; a desktop window
 * narrowed below 600px correctly gets the compact layout — the researched, space-based behaviour
 * (SHELL Q7), not device sniffing (AC-1.4). Lives in `shared/` (the bottom FSD layer) so both
 * `app/` and `pages/` may use it.
 */
const COMPACT_QUERY = '(max-width: 37.5rem)'

/**
 * Where the desk's side docks stop being columns beside the stage and stack as rows above
 * and below it (`editor.css`, `@media (max-width: 48rem)`). Hiding a dock gives the stage
 * no width there, so a dock gives way to the pane beside the writing only above it
 * (ADR 0244 §3).
 */
export const DOCKS_STACKED_QUERY = '(max-width: 48rem)'

/** One media query, as a live boolean: the matchMedia + `change` listener both queries share. */
export function useMediaMatch(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(query).matches
      : false,
  )

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mql = window.matchMedia(query)
    const onChange = (event: MediaQueryListEvent) => setMatches(event.matches)
    mql.addEventListener('change', onChange)
    // Re-sync once, in case the match changed between the initial render and this effect.
    setMatches(mql.matches)
    return () => mql.removeEventListener('change', onChange)
  }, [query])

  return matches
}

export function useCompactShell(): boolean {
  return useMediaMatch(COMPACT_QUERY)
}
