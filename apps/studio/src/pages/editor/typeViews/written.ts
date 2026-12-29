/** A page that is not open, written in by somebody else in the project: a number that goes up each time, for
 *  whatever has read the page to read it again. When it was last saved is told to the others once a minute at
 *  the most (`STAMP_EVERY_MS`), and does not say it. */
import { useEffect, useState } from 'react'
import { useStudioStorage } from '@/shared/persistence/studioStorage'

export function useWritten(id: string | undefined): number {
  const { live } = useStudioStorage()
  const [times, setTimes] = useState(0)
  useEffect(
    () =>
      live.subscribe((change) => {
        if (change.kind === 'document' && change.documentId === id) setTimes((now) => now + 1)
      }),
    [live, id],
  )
  return times
}
