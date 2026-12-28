/**
 * WHAT IT CAME TO (ADR 0261): every pile, one beside another at the desk and one under another on a
 * phone, each with its marks. A press on a mark, as on a line, goes to its example. At the foot is the
 * writer's own sentence, and what is done with it.
 *
 * Precedent: `reference/patterns/a-number-and-its-pile.md`.
 */
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { examplesIn, type Counted, type Pile } from '@katib/core/count'
import { autoDir } from '@katib/ui'
import { Column } from './Column'
import { PileMarks } from './PileMarks'
import { QuestionField } from './QuestionField'
import { SentenceFoot } from './SentenceFoot'
import type { Asking } from './useAsking'
import type { OpenCount } from './useCount'

interface EndPageProps {
  count: OpenCount
  /** The pile that was being counted, and its examples as the last press left them. */
  pile: Pile
  asking: Asking
  phone: boolean
  add: ReactNode
  /** Come to by the last answer. */
  arrives: boolean
  /** To an example of a pile, or to the first of it still to answer. */
  onGo: (pile: string, at?: string) => void
  onLists: () => void
}

export function EndPage({ count, pile, asking, phone, add, arrives, onGo, onLists }: EndPageProps) {
  const { words, piles, doc } = count
  const { counted } = doc
  const each = useMemo(
    () => piles.map((one): { one: Pile; examples: Counted[] } => ({ one, examples: one.id === pile.id ? asking.examples : examplesIn({ counted }, one.id) })),
    [piles, pile.id, asking.examples, counted],
  )
  const number = useRef<HTMLParagraphElement>(null)
  // The last answer's button has gone, and the number takes the keyboard's place.
  useEffect(() => {
    if (arrives) number.current?.focus({ preventScroll: true })
  }, [arrives])

  const columns = each.map(({ one, examples }) => (
    <Column key={one.id} count={count} pile={one} examples={examples} number={one.id === pile.id ? number : undefined} onGo={(at) => onGo(one.id, at)} onLists={onLists} />
  ))
  const marks = each.map(({ one, examples }) => {
    if (!one.day) return null
    const name = one.name || words.pile
    // Side by side, a pile's marks have room for one word over them.
    const short = phone || each.length === 1 ? null : name.split(/\s/)[0]!
    return (
      <div key={one.id} className="count-end__pile">
        {short ? (
          <span className="count-side__name" aria-hidden="true" {...autoDir(name)}>
            {short}
          </span>
        ) : null}
        <PileMarks name={name} examples={examples} at={null} words={words} onGo={(id) => onGo(one.id, id)} />
      </div>
    )
  })

  return (
    <>
      {phone ? (
        <div className="count-ends">
          {columns.map((column, at) => (
            <div key={column.key} className="count-end">
              {column}
              {marks[at]}
            </div>
          ))}
        </div>
      ) : (
        <div className="count-end">
          <div className="count-end__words">
            <div className="count-end__ask">
              <QuestionField count={count} />
              {add}
            </div>
            <div className="count-columns">{columns}</div>
          </div>
          <div className="count-end__piles">{marks}</div>
        </div>
      )}
      <SentenceFoot count={count} />
    </>
  )
}
