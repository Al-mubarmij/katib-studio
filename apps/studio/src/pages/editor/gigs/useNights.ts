/** The project's gigs, read whole: which jokes were on each, and the places she has played (ADR 0262 SU-3). */
import { useMemo } from 'react'
import { nightsOfParts, placesOf, toldAt, type Outcome } from '@katib/core/nights'
import { todayIn } from '@katib/core/posts'
import { useHeldPages } from '../typeViews/heldPages'
import { isGig } from './gigActs'

export const MARKS: readonly { id: Outcome; label: string }[] = [
  { id: 'laugh', label: 'Laugh' },
  { id: 'no-laugh', label: 'No laugh' },
  { id: 'not-told', label: 'Not told' },
]
export const markWords = (outcome: Outcome | null) => MARKS.find(({ id }) => id === outcome)?.label ?? ''

export function useNights() {
  const { pages: gigs, ready } = useHeldPages(isGig)
  const of = useMemo(() => nightsOfParts(gigs), [gigs])
  const places = useMemo(() => placesOf(gigs), [gigs])
  return { gigs, ready, of, places }
}

/** The day each joke was last told at a place. */
export function useToldAt(gigs: ReturnType<typeof useNights>['gigs'], place: string) {
  return useMemo(() => toldAt(gigs, place, todayIn(undefined, new Date())), [gigs, place])
}
