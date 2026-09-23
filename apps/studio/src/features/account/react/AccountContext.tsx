/**
 * One `useAccountState` shared by every reader (`AccountCorner.tsx` in both places it
 * mounts, `App.tsx`'s own read for the two windows' open state) — the same wiring
 * `CoWritingHostContext.tsx` gives `useCoWritingHost`. This file only threads the hook
 * through context; it mounts nothing and states no words itself.
 */
import { createContext, useContext, type ReactNode } from 'react'
import { useAccountState, type AccountState, type UseAccountStateOptions } from './useAccountState'

const AccountReactContext = createContext<AccountState | null>(null)

export function AccountProvider({ children, ...options }: UseAccountStateOptions & { children: ReactNode }) {
  const state = useAccountState(options)
  return <AccountReactContext.Provider value={state}>{children}</AccountReactContext.Provider>
}

/** Throws outside an `AccountProvider` — every reader is inside one by construction (`App.tsx`). */
export function useAccountContext(): AccountState {
  const state = useContext(AccountReactContext)
  if (!state) throw new Error('useAccountContext used outside AccountProvider')
  return state
}
