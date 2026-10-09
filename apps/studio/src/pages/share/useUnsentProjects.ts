/**
 * THE PROJECTS WITH WORK NOT YET ON THE SERVER, READ LIVE (`OfflineChangesWindow.tsx`, the list
 * Sign out's "Show changes" opens; S-12): read from this device's copies while the window shows
 * them, and again whenever one of the person's copies changes, here or in another tab
 * (`storeChanges.ts`), so a project whose work reaches the server leaves the list as it goes.
 */
import { useEffect, useState } from 'react'
import { copyName, holdsUnsentWork } from '@/shared/persistence/sharedCopiesStore'
import { oneAtATime, type SharedCopies } from '@/shared/persistence/studioStorage'
import type { UnsyncedProject } from './OfflineChangesWindow'

const NONE: readonly UnsyncedProject[] = []

export function useUnsentProjects(copies: SharedCopies, userId: string | null, shown: boolean): readonly UnsyncedProject[] {
  const [rows, setRows] = useState<readonly UnsyncedProject[]>(NONE)
  useEffect(() => {
    if (!shown) return
    if (userId === null) {
      setRows(NONE)
      return
    }
    let stopped = false
    const readRows = oneAtATime(async () => {
      const kept = await copies.list(userId).catch(() => [])
      if (!stopped) setRows(kept.filter(holdsUnsentWork).map((copy) => ({ id: copy.sharedId, name: copyName(copy) })))
    })
    readRows()
    const stop = copies.watch((change) => {
      if (change.userId === userId) readRows()
    })
    return () => {
      stopped = true
      stop()
    }
  }, [copies, userId, shown])
  return rows
}
