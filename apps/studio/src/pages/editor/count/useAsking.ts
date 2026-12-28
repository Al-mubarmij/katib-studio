/**
 * GOING THROUGH A PILE (ADR 0261): which example is on the page, and what a press does.
 *
 * A PRESS NEVER WAITS. It answers the example on the page and the next is there in the same moment; the
 * rest of the studio, which redraws for every change of the document, follows when the thumb lets it
 * (React's transition). Meanwhile the page draws the pile as the press left it. Where the writer is, is
 * kept in a ref as well, so two presses in one moment answer two examples.
 *
 * TAKING BACK. Back takes back this person's own last press, and shows that example again. Somebody
 * else may have answered the same one since: theirs is left, and the example only shows. The studio's
 * own Undo takes the same press back, and the page goes to it too. With no press of theirs left to
 * take back, Back goes to the example before.
 */
import { useLayoutEffect, useMemo, useRef, useState, useTransition } from 'react'
import { answerExample, examplesIn, nextToAsk, type Answer, type Counted, type Pile } from '@katib/core/count'
import type { OpenCount } from './useCount'

interface Press {
  id: string
  was: Answer | undefined
  gave: Answer
}

const answerOf = (examples: readonly Counted[], id: string) => examples.find((one) => one.id === id)?.answer

export function useAsking({ doc, changeDocument }: OpenCount, pile: Pile, first: string | null | undefined) {
  const { counted } = doc
  const kept = useMemo(() => examplesIn({ counted }, pile.id), [counted, pile.id])
  const [drawing, startDrawing] = useTransition()
  const [ahead, setAhead] = useState(kept)
  const examples = drawing ? ahead : kept
  // With no place asked for, the first example still to answer.
  const [at, setAt] = useState(() => (first === undefined ? nextToAsk(kept, null) : first))
  const here = useRef(at)
  const go = (id: string | null) => {
    here.current = id
    setAt(id)
  }
  const presses = useRef<Press[]>([])

  /** One change of the pile, on the page now and in the document with it. */
  const change = (make: (was: Counted[]) => { id: string; answer: Answer | undefined } | null): Counted[] => {
    let now: Counted[] = examples
    startDrawing(() => {
      void changeDocument(doc.id, (was) => {
        const to = make(examplesIn(was, pile.id))
        const next = to ? answerExample(was, to.id, to.answer) : was
        now = examplesIn(next, pile.id)
        return next
      })
    })
    setAhead(now)
    return now
  }

  const answer = (gave: Answer) => {
    const id = here.current
    if (id === null) return
    let was: Answer | undefined
    const now = change((before) => {
      was = answerOf(before, id)
      return { id, answer: gave }
    })
    if (was !== gave) presses.current.push({ id, was, gave })
    go(nextToAsk(now, id))
  }

  const back = () => {
    const last = presses.current.pop()
    if (last) {
      change((now) => (answerOf(now, last.id) === last.gave ? { id: last.id, answer: last.was } : null))
      return go(last.id)
    }
    const place = here.current === null ? examples.length : examples.findIndex(({ id }) => id === here.current)
    const before = examples[place - 1]
    if (before) go(before.id)
  }

  // The studio's Undo took a press back: the page goes to its example. In the commit itself, so no
  // press can come between a pile that is drawn and the reading of it.
  useLayoutEffect(() => {
    const last = presses.current.at(-1)
    if (drawing || !last) return
    const now = answerOf(kept, last.id)
    if (now === last.gave || now !== last.was) return
    presses.current.pop()
    go(last.id)
  }, [kept, drawing])

  return { examples, at: at !== null && examples.some(({ id }) => id === at) ? at : null, go, answer, back }
}

export type Asking = ReturnType<typeof useAsking>
