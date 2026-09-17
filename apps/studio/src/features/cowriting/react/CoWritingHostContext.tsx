/**
 * One `useCoWritingHost` shared by however many surfaces T1-4 ends up building on top
 * of it (a File-menu row, a "who's here" strip, a copy-link control all need the same
 * running session, not one each). This file only wires the hook through context; it
 * mounts nothing itself and states no words — T1-4 owns every surface that reads it.
 */
import { createContext, useContext, type ReactNode } from 'react'
import { useCoWritingHost, type CoWritingHost, type UseCoWritingHostOptions } from './useCoWritingHost'

const CoWritingHostReactContext = createContext<CoWritingHost | null>(null)

export function CoWritingHostProvider({
  documentId,
  relayUrl,
  appOrigin,
  children,
}: UseCoWritingHostOptions & { children: ReactNode }) {
  const host = useCoWritingHost({ documentId, relayUrl, appOrigin })
  return <CoWritingHostReactContext.Provider value={host}>{children}</CoWritingHostReactContext.Provider>
}

/** Throws outside a `CoWritingHostProvider` — every reader is inside one by construction. */
export function useCoWritingHostContext(): CoWritingHost {
  const host = useContext(CoWritingHostReactContext)
  if (!host) throw new Error('useCoWritingHostContext used outside CoWritingHostProvider')
  return host
}
