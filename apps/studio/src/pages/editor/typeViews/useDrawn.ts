/** The rows of a long list drawn some at a time, more as the foot of the list comes near. */
import { useState } from 'react'

/** How many rows are drawn before the writer goes further down. */
const DRAWN = 150

export function useDrawn(typed: string, step = DRAWN): [number, (foot: HTMLElement | null) => (() => void) | undefined] {
  const [drawn, setDrawn] = useState({ typed, rows: step })
  const rows = drawn.typed === typed ? drawn.rows : step
  const [watch] = useState(() => (foot: HTMLElement | null) => {
    if (!foot) return undefined
    const seen = new IntersectionObserver(([entry]) => entry!.isIntersecting && setDrawn((now) => ({ ...now, rows: now.rows + step })), { rootMargin: '600px' })
    seen.observe(foot)
    return () => seen.disconnect()
  })
  if (drawn.typed !== typed) setDrawn({ typed, rows: step })
  return [rows, watch]
}
