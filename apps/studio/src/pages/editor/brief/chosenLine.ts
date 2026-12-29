/** The line of Must say whose pages the Inspector shows (`OwedBy.tsx`), while the Brief is up. */
import { useSyncExternalStore } from 'react'

let chosen: string | null = null
const listeners = new Set<() => void>()
export const chooseLine = (line: string | null) => {
  if (line === chosen) return
  chosen = line
  for (const tell of listeners) tell()
}
export const useChosenLine = () =>
  useSyncExternalStore(
    (tell) => {
      listeners.add(tell)
      return () => void listeners.delete(tell)
    },
    () => chosen,
  )
