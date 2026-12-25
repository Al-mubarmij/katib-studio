import { useEffect, useState } from 'react'
import type { StudioDocument } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'

/** A page of the show that is not open, read whole, and again as it is saved: undefined while it is
 *  on its way, null where there is none and where it would not load. */
export function useSaved(row: Pick<StudioDocument, 'id' | 'updatedAt'> | undefined): StudioDocument | null | undefined {
  const { readDocument } = useStudio()
  const [held, setHeld] = useState<{ id: string; doc: StudioDocument | null }>()
  const [id, at] = [row?.id, row?.updatedAt]
  useEffect(() => {
    if (id === undefined) return
    let live = true
    void readDocument(id).then(
      (doc) => live && setHeld({ id, doc: doc ?? null }),
      () => live && setHeld({ id, doc: null }),
    )
    return () => {
      live = false
    }
  }, [id, at, readDocument])
  if (id === undefined) return null
  return held?.id === id ? held.doc : undefined
}
