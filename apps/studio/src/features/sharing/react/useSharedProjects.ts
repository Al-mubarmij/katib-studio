/**
 * The person's shared projects, for the library (S-5, ADR 0236 §1 point 3): every project they
 * are in on the server, with their role, the owner's name and when it last changed
 * (`GET /api/projects`). Asked once each time the library mounts while the person is signed in,
 * again when `read` changes (S-8: after they leave or delete one there), and again when the page
 * comes back into view or the connection comes back, so a project made on another device reaches
 * this one's list, and its copy (ACCT-6), without a reload. Signed out, or with accounts not
 * shown at all, it answers `null` and makes no call, so the library is exactly what it was for a
 * writer who never signs in. With the list comes when it was asked for (`askedAt`): a list asked
 * for before a person's access to a project ended keeps nothing of it on this device (`keepEvery`).
 * And with it comes the room the person's own projects take on the account (`storage`, ACCT-7).
 *
 * The client module arrives through a dynamic `import()`, the account corner's own idiom
 * (`features/account/react/useAccountState.ts`). Nothing is written to the browser's storage.
 */
import { useEffect, useState } from 'react'
import type { AccountStatus } from '@/features/account/react/useAccountState'
import type { StorageOnTheAccount } from '@katib/core/sharedProject/limits'
import type { SharedProjectListing } from '../sharingClient'

export interface SharedProjectsList {
  projects: SharedProjectListing[] | null
  /** When the list was asked for (ms); 0 with none. */
  askedAt: number
  /** What the person's own projects hold on the account and what they may; `null` unread. */
  storage: StorageOnTheAccount | null
}

const NO_LIST: SharedProjectsList = { projects: null, askedAt: 0, storage: null }

export function useSharedProjects(status: AccountStatus, read = 0): SharedProjectsList {
  const [list, setList] = useState<SharedProjectsList>(NO_LIST)
  const signedInAs = status.kind === 'signed-in' ? status.person.id : null
  const [back, setBack] = useState(0)

  useEffect(() => {
    if (signedInAs === null) return
    const again = () => {
      if (document.visibilityState === 'visible') setBack((count) => count + 1)
    }
    document.addEventListener('visibilitychange', again)
    window.addEventListener('online', again)
    return () => {
      document.removeEventListener('visibilitychange', again)
      window.removeEventListener('online', again)
    }
  }, [signedInAs])

  useEffect(() => {
    if (signedInAs === null) {
      setList(NO_LIST)
      return
    }
    let cancelled = false
    void (async () => {
      const { fetchMyList } = await import('../sharingClient')
      const askedAt = Date.now()
      const listed = await fetchMyList()
      if (!cancelled) setList(listed === null ? NO_LIST : { projects: listed.projects, askedAt, storage: listed.storage })
    })()
    return () => {
      cancelled = true
    }
  }, [signedInAs, read, back])

  return list
}
