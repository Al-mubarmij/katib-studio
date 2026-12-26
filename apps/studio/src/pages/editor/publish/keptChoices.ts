/**
 * WHAT HAND OFF WAS LAST TOLD, kept while the studio is open (ADR 0037 §3). Which documents go,
 * which boxes were answered and the language are the writer's work: going back to a page to mend a
 * line and returning found all thirty-two documents ticked again. One project's choices are never
 * another's. A document made since is not among the ones left out, so it is ticked.
 */
import { useCallback, useState } from 'react'

const kept = new Map<string, unknown>()

/** Tests start from nothing. */
export const forgetKeptChoices = () => kept.clear()

/** `useState` that finds its last value again under the same key. */
export function useKeptChoice<T>(key: string, initial: () => T): [T, (next: T | ((current: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => (kept.has(key) ? (kept.get(key) as T) : initial()))
  const set = useCallback(
    (next: T | ((current: T) => T)) =>
      setValue((current) => {
        const chosen = typeof next === 'function' ? (next as (current: T) => T)(current) : next
        kept.set(key, chosen)
        return chosen
      }),
    [key],
  )
  return [value, set]
}
