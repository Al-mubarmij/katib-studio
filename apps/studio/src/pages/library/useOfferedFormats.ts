/**
 * The Formats older writing can come in as: every one a writer may start in, DATA (ADR 0002).
 * A type's own arrive with it and never at the start (`lateTypes.ts`), so they are asked for
 * when the import is, and null says they are on their way. A part that could not be fetched is
 * told in the studio's words, and the import opens on the Formats that are here.
 */
import { useEffect, useMemo, useState } from 'react'
import type { Format } from '@katib/core'
import { fetchOfferedTypeData, listOfferedFormats } from '@katib/packs'
import { partNotLoaded, type Notice } from '@/features/session/notice'

export function useOfferedFormats(wanted: boolean, tell: (notice: Notice) => void): readonly Format[] | null {
  const [asked, setAsked] = useState(false)
  useEffect(() => {
    if (!wanted || asked) return
    void Promise.resolve(fetchOfferedTypeData())
      .catch(() => tell(partNotLoaded()))
      .then(() => setAsked(true))
  }, [wanted, asked, tell])
  return useMemo(() => (asked ? listOfferedFormats() : null), [asked])
}
