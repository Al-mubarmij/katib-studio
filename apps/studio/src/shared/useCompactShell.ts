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

export function useCompactShell(): boolean {
  const [isCompact, setIsCompact] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(COMPACT_QUERY).matches
      : false,
  )

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mql = window.matchMedia(COMPACT_QUERY)
    const onChange = (event: MediaQueryListEvent) => setIsCompact(event.matches)
    mql.addEventListener('change', onChange)
    // Re-sync once, in case the match changed between the initial render and this effect.
    setIsCompact(mql.matches)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  return isCompact
}
