/** The fact whose proof is being chosen, while its writer reads the source for the words. */
import { useSyncExternalStore } from 'react'

let waiting: string | null = null
const listeners = new Set<() => void>()
export const waitForProof = (factId: string | null) => {
  waiting = factId
  for (const tell of listeners) tell()
}
export const useWaitingProof = () =>
  useSyncExternalStore(
    (tell) => {
      listeners.add(tell)
      return () => void listeners.delete(tell)
    },
    () => waiting,
  )
