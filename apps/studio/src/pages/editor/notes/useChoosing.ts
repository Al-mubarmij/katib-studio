/**
 * SEVERAL NOTES CHOSEN IN THEIR LIST (ADR 0262 point 6, drawing 10), at the desk and on a phone.
 *
 * The first one chosen is number 1, and the numbers are the order they are merged in, and read out in.
 *
 * At a desk ⌘ or Ctrl and a press adds one and Shift takes all between, as lists do; the note that is
 * open is the first of them, and a plain press goes back to opening. Select notes, in the list's menu,
 * gives each row a mark to tap, and a press chooses until Cancel.
 */
import { useCallback, useMemo, useState } from 'react'

/** By marks to tap, or by the keys held down with a press. */
type Way = 'marks' | 'keys'

export interface Choosing {
  way: Way | null
  /** In the order they were chosen. */
  ids: readonly string[]
  start: () => void
  end: () => void
  toggle: (id: string) => void
  all: () => void
  /** A press on a row, with the keys held: true where it chose, false where it is to open. */
  press: (id: string, keys: { metaKey: boolean; ctrlKey: boolean; shiftKey: boolean }) => boolean
  /** Everything from the first one chosen to this one, by Shift and an arrow. */
  reach: (id: string) => void
}

const NONE: readonly string[] = []

export function useChoosing(rows: readonly { id: string }[], openId: string | null): Choosing {
  const [state, setState] = useState<{ way: Way | null; ids: readonly string[] }>({ way: null, ids: NONE })
  // One that went meanwhile is not chosen.
  const ids = useMemo(() => {
    if (state.ids.length === 0) return NONE
    const here = new Set(rows.map(({ id }) => id))
    return state.ids.filter((id) => here.has(id))
  }, [state.ids, rows])

  const start = useCallback(() => setState({ way: 'marks', ids: NONE }), [])
  const end = useCallback(() => setState({ way: null, ids: NONE }), [])
  const toggle = useCallback(
    (id: string) =>
      setState((now) => {
        const next = now.ids.includes(id) ? now.ids.filter((one) => one !== id) : [...now.ids, id]
        return next.length === 0 && now.way !== 'marks' ? { way: null, ids: NONE } : { way: now.way ?? 'keys', ids: next }
      }),
    [],
  )
  const all = useCallback(() => setState((now) => ({ way: now.way ?? 'keys', ids: rows.map(({ id }) => id) })), [rows])
  const reach = useCallback(
    (id: string) =>
      setState((now) => {
        const first = now.ids[0] ?? openId ?? id
        const [from, to] = [rows.findIndex((row) => row.id === first), rows.findIndex((row) => row.id === id)]
        const between = rows.slice(Math.min(from < 0 ? to : from, to), Math.max(from, to) + 1).map((row) => row.id)
        return { way: now.way ?? 'keys', ids: from > to ? between.reverse() : between }
      }),
    [rows, openId],
  )
  const press = useCallback<Choosing['press']>(
    (id, { metaKey, ctrlKey, shiftKey }) => {
      if (shiftKey) reach(id)
      else if (metaKey || ctrlKey) {
        // The one on the page is selected in the list already.
        if (state.way === null && openId !== null && openId !== id && rows.some((row) => row.id === openId)) setState({ way: 'keys', ids: [openId, id] })
        else toggle(id)
      } else if (state.way === 'marks') toggle(id)
      else {
        if (state.way) end()
        return false
      }
      return true
    },
    [reach, toggle, end, state.way, openId, rows],
  )
  return useMemo(() => ({ way: state.way, ids, start, end, toggle, all, press, reach }), [state.way, ids, start, end, toggle, all, press, reach])
}
