/**
 * One `useAccountState` shared by every reader (`AccountCorner.tsx` in both places it
 * mounts, `App.tsx`'s own read for the two windows' open state). This file only threads the
 * hook through context; it mounts nothing and states no words itself. Inside the studio's
 * storage door it hands the hook this device's record of who is signed in (S-12), so a studio
 * opened with no connection opens as that person.
 */
import { createContext, useContext, type ReactNode } from 'react'
import { StudioStorageContext } from '@/shared/persistence/studioStorage'
import { holdsUnsentWork } from '@/shared/persistence/sharedCopiesStore'
import { useAccountState, type AccountState, type UseAccountStateOptions } from './useAccountState'

/** The account, for `useOpenSignIn.ts`, which reads it outside a provider too. */
export const AccountReactContext = createContext<AccountState | null>(null)

export function AccountProvider({ children, ...options }: UseAccountStateOptions & { children: ReactNode }) {
  const storage = useContext(StudioStorageContext)
  const state = useAccountState({
    ...options,
    device: options.device ?? storage?.sharedCopies ?? null,
    // S-12b: a project open here with changes on their way, or a copy holding some. The typing a
    // batch holds goes first (ADR 0249 point 2), so only work that cannot reach the server asks.
    unsentWork:
      options.unsentWork ??
      (storage
        ? async (userId: string) => {
            await storage.live.sendNow()
            return storage.live.hasUnsent() || (await storage.sharedCopies.list(userId)).some(holdsUnsentWork)
          }
        : null),
  })
  return <AccountReactContext.Provider value={state}>{children}</AccountReactContext.Provider>
}

/** Throws outside an `AccountProvider` — every reader is inside one by construction (`App.tsx`). */
export function useAccountContext(): AccountState {
  const state = useContext(AccountReactContext)
  if (!state) throw new Error('useAccountContext used outside AccountProvider')
  return state
}
