/**
 * WHAT IT CAME TO (ADR 0261): the number, never without how many were asked, the pile's name and the
 * day; the pile; and the ones answered Yes, to read. A press on one, or on its mark, goes back to it,
 * where its answer can be changed.
 *
 * Precedent: `reference/patterns/a-number-and-its-pile.md`.
 */
import { useEffect, useRef } from 'react'
import { tallyOf, type Pile } from '@katib/core/count'
import { autoDir } from '@katib/ui'
import { PileMarks } from './PileMarks'
import { QuestionField } from './QuestionField'
import type { Asking } from './useAsking'
import type { OpenCount } from './useCount'

export function EndPage({ count, pile, asking: { examples, go }, phone, arrives }: { count: OpenCount; pile: Pile; asking: Asking; phone: boolean; arrives: boolean }) {
  const { words } = count
  const tally = tallyOf(examples)
  const name = pile.name || words.pile
  const number = useRef<HTMLParagraphElement>(null)
  // The last answer's button has gone, and the number takes the keyboard's place.
  useEffect(() => {
    if (arrives) number.current?.focus({ preventScroll: true })
  }, [arrives])
  return (
    <div className="count-end">
      <div className="count-end__words">
        {phone ? null : <QuestionField count={count} />}
        <p className="count-end__name" {...autoDir(name)}>
          {name}
        </p>
        <p ref={number} tabIndex={-1} className="count-end__number">
          <span className="count-end__yes">{words.number(tally.yes)}</span> <span className="count-end__of">{words.of(words.number(tally.of))}</span>
        </p>
        <p className="count-quiet">{words.day(pile.day!)}</p>
        <ul className="count-lines">
          {examples
            .filter(({ answer }) => answer === 'yes')
            .map((one) => (
              <li key={one.id} className="count-line">
                <button type="button" className="count-line__go" onClick={() => go(one.id)}>
                  <span className="count-line__words" {...autoDir(one.text)}>
                    {one.text}
                  </span>
                  {one.from ? (
                    <span className="count-quiet" {...autoDir(one.from)}>
                      {one.from}
                    </span>
                  ) : null}
                </button>
              </li>
            ))}
        </ul>
      </div>
      <div className="count-end__pile">
        <PileMarks name={name} examples={examples} at={null} words={words} onGo={go} />
      </div>
    </div>
  )
}
