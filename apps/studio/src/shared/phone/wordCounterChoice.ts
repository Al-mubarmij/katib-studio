/**
 * THE WORD COUNT COUNTER'S CHOICE ON A PHONE (the phone design's §6.14): whether the writer
 * turned it on (View options ▸ Show Word Count), and the corner they dragged it to, kept by this
 * browser as the editor's layout is (`EditorPage.tsx`'s `katib.editor.*`). The document's More
 * ticks its row from it (`pages/phone/documentScreen.tsx`) and the page draws the counter from it
 * (`StatusReadout.tsx`), so the two cannot disagree.
 */
import { useCallback, useSyncExternalStore } from 'react'
import { useStudioStorage } from '@/shared/persistence/studioStorage'

/** Where the counter stands: near the bottom, where it starts, or one of the four corners. */
export type CounterPlace = 'bottom' | 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'

export const COUNTER_PLACES: readonly CounterPlace[] = ['bottom', 'bottom-start', 'bottom-end', 'top-start', 'top-end']

export function isCounterPlace(value: unknown): value is CounterPlace {
  return typeof value === 'string' && (COUNTER_PLACES as readonly string[]).includes(value)
}

/** The counter's choice: whether the writer turned it on, and where they put it. */
export interface WordCounterChoice {
  shown: boolean
  place: CounterPlace
}

const COUNTER_KEY = 'katib.editor.wordCounter'
const COUNTER_OFF: WordCounterChoice = { shown: false, place: 'bottom' }
const counterListeners = new Set<() => void>()
let counterRead: { raw: string | null; choice: WordCounterChoice } | null = null

function parseCounterChoice(raw: string | null): WordCounterChoice {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : null
    if (typeof parsed !== 'object' || parsed === null) return COUNTER_OFF
    const { shown, place } = parsed as Record<string, unknown>
    return { shown: shown === true, place: isCounterPlace(place) ? place : COUNTER_OFF.place }
  } catch {
    return COUNTER_OFF
  }
}

function subscribeCounter(listener: () => void): () => void {
  counterListeners.add(listener)
  return () => counterListeners.delete(listener)
}

/**
 * The counter's choice, shared by the document's More (its "Show Word Count" tick) and the page
 * (the counter itself), and kept by the browser.
 */
export function useWordCounterChoice(): [WordCounterChoice, (next: WordCounterChoice) => void] {
  const { viewState } = useStudioStorage()
  const read = useCallback(() => {
    let raw: string | null = null
    try {
      raw = viewState.get(COUNTER_KEY)
    } catch {
      // storage out of reach: the counter stays off
    }
    if (!counterRead || counterRead.raw !== raw) counterRead = { raw, choice: parseCounterChoice(raw) }
    return counterRead.choice
  }, [viewState])
  const choice = useSyncExternalStore(subscribeCounter, read, () => COUNTER_OFF)
  const choose = useCallback(
    (next: WordCounterChoice) => {
      viewState.set(COUNTER_KEY, JSON.stringify(next))
      for (const listener of counterListeners) listener()
    },
    [viewState],
  )
  return [choice, choose]
}
