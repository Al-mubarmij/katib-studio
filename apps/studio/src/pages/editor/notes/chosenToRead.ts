import { useSyncExternalStore } from 'react'

/** Those chosen at the desk, whose Teleprompter stands in the page's place. */
let chosen: readonly string[] = []
const ears = new Set<() => void>()
export function chooseToRead(ids: readonly string[]): void {
  chosen = ids
  for (const tell of ears) tell()
}
const hear = (tell: () => void) => {
  ears.add(tell)
  return () => void ears.delete(tell)
}
export const useChosenToRead = () => useSyncExternalStore(hear, () => chosen)
