/**
 * A PLACE OPENED FROM FIND IN PROJECT, on a page a Format draws itself (`Format.ownPage`): Find says
 * which one, and the page takes it as soon as it is there, which may be a moment after. The words of a
 * page of writing are gone to by the page itself (`goToPlace.ts`).
 */
import { useEffect, useRef } from 'react'

let found: { page: string; id: string | null } | null = null
const waiting = new Set<() => void>()

export function placeFound(page: string, id: string | null) {
  found = { page, id }
  for (const take of waiting) take()
}

export function usePlaceFound(page: string, go: (id: string | null) => void) {
  const goes = useRef(go)
  useEffect(() => {
    goes.current = go
  })
  useEffect(() => {
    const take = () => {
      if (found?.page !== page) return
      const { id } = found
      found = null
      goes.current(id)
    }
    take()
    waiting.add(take)
    return () => void waiting.delete(take)
  }, [page])
}
