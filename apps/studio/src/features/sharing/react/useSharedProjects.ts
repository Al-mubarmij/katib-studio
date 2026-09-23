/**
 * The person's shared projects, for the library (S-5, ADR 0236 §1 point 3): every project they
 * are in on the server, with their role, the owner's name and when it last changed
 * (`GET /api/projects`). Asked once each time the library mounts while the person is signed in,
 * and again when `read` changes (S-8: after they leave or delete one there), and never otherwise: signed out, or with accounts not shown at all, it answers `null` and
 * makes no call, so the library is exactly what it was for a writer who never signs in.
 *
 * The client module arrives through a dynamic `import()`, the account corner's own idiom
 * (`features/account/react/useAccountState.ts`). Nothing is written to the browser's storage.
 */
import { useEffect, useState } from 'react'
import type { AccountStatus } from '@/features/account/react/useAccountState'
import type { SharedProjectListing } from '../sharingClient'

export function useSharedProjects(status: AccountStatus, read = 0): SharedProjectListing[] | null {
  const [projects, setProjects] = useState<SharedProjectListing[] | null>(null)
  const signedInAs = status.kind === 'signed-in' ? status.person.id : null

  useEffect(() => {
    if (signedInAs === null) {
      setProjects(null)
      return
    }
    let cancelled = false
    void (async () => {
      const { fetchMyProjects } = await import('../sharingClient')
      const listed = await fetchMyProjects()
      if (!cancelled) setProjects(listed)
    })()
    return () => {
      cancelled = true
    }
  }, [signedInAs, read])

  return projects
}
