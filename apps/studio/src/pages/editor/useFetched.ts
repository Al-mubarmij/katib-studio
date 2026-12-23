import { useEffect, useState } from 'react'

/** A part of the studio fetched when something on screen first needs it (ADR 0129); null until it is
 *  here, and where it could not be fetched. `load` is a constant of its caller's file. */
export function useFetched<Part>(needed: boolean, load: () => Promise<Part>): Part | null {
  const [part, setPart] = useState<{ part: Part } | null>(null)
  useEffect(() => {
    let live = needed
    if (needed) void load().then((found) => live && setPart({ part: found }), () => undefined)
    return () => {
      live = false
    }
  }, [needed, load])
  return part?.part ?? null
}
