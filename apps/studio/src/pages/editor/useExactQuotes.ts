import { useEffect, useState } from 'react'
import type * as Quotes from './exactQuotes'

type ExactQuotes = typeof Quotes

/** What the studio knows of exact quotes, fetched when something on screen first needs it (ADR 0257
 *  VD-5; ADR 0129); null until it is here. */
export function useExactQuotes(needed: boolean): ExactQuotes | null {
  const [quotes, setQuotes] = useState<ExactQuotes | null>(null)
  useEffect(() => {
    let live = needed
    if (needed) void import('./exactQuotes').then((found) => live && setQuotes(found), () => undefined)
    return () => {
      live = false
    }
  }, [needed])
  return quotes
}
