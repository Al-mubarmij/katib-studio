/**
 * ONE PILE AT THE END (ADR 0261): its name, the number and never without how many were asked, its day,
 * and the ones answered Yes, to read. A press on one goes back to it, where its answer can be changed.
 *
 * REPEATS. Two of them that look like the same thing stand together over the others, and the writer says.
 * What is joined shows once, with how many times it was there; that figure brings them together again.
 * Nothing is joined by itself, and the number stays what was answered: how many it is without the
 * repeats stands under it.
 *
 * Precedent: `reference/patterns/a-number-and-its-pile.md`.
 */
import { useMemo, useState, type Ref } from 'react'
import { joinRepeat, partRepeats, tallyOf, yesOnce, type Counted, type Pile } from '@katib/core/count'
import { nextRepeat } from '@katib/core/repeats'
import { autoDir } from '@katib/ui'
import { useWrites } from '@/shared/projectLimit'
import type { CountWords } from './countWords'
import type { OpenCount } from './useCount'

/** The pile's name, its number, and its day. */
export function Head({ pile, examples, words, number }: { pile: Pile; examples: readonly Counted[]; words: CountWords; number?: Ref<HTMLParagraphElement> }) {
  const tally = tallyOf(examples)
  const once = yesOnce(examples).length
  const name = pile.name || words.pile
  return (
    <>
      <p className="count-end__name" {...autoDir(name)}>
        {name}
      </p>
      {pile.day ? (
        <>
          <p ref={number} tabIndex={number ? -1 : undefined} className="count-end__number">
            <span className="count-end__yes">{words.number(tally.yes)}</span> <span className="count-end__of">{words.of(words.number(tally.of))}</span>
          </p>
          {once < tally.yes ? <p className="count-quiet">{words.once(words.number(once))}</p> : null}
          <p className="count-quiet">{words.day(pile.day)}</p>
        </>
      ) : (
        <p className="count-quiet">{words.number(examples.filter(({ aside }) => !aside).length)}</p>
      )}
    </>
  )
}

interface ColumnProps {
  count: OpenCount
  pile: Pile
  examples: readonly Counted[]
  number?: Ref<HTMLParagraphElement>
  /** To an example, or to the first still to answer. */
  onGo: (id?: string) => void
  onLists: () => void
}

export function Column({ count: { doc, words, changeDocument }, pile, examples, number, onGo, onLists }: ColumnProps) {
  const edits = useWrites()
  const [again, setAgain] = useState<string | null>(null)
  const groups = useMemo(() => yesOnce(examples), [examples])
  const unfinished = !pile.day || tallyOf(examples).left > 0
  const asks = !unfinished && edits.limit === null
  const next = useMemo(() => (asks ? nextRepeat(examples) : null), [asks, examples])
  const joined = asks ? groups.find(({ one, with: same }) => one.id === again && same.length > 0) : undefined
  const pair: readonly Counted[] = joined ? [joined.one, ...joined.with] : (next ?? [])

  const say = (same: boolean) => {
    const [first, ...rest] = pair
    if (joined) setAgain(null)
    if (joined && same) return
    void changeDocument(doc.id, (was) => {
      const now = joined ? partRepeats(was, new Set(pair.map(({ id }) => id))) : was
      // Three or more that are parted are looked at again two by two.
      return rest.length === 1 ? joinRepeat(now, rest[0]!.id, first!.id, same) : now
    })
  }

  const lines = pile.day ? groups : examples.flatMap((one) => (one.aside ? [] : [{ one, with: [] }]))
  return (
    <section className="count-column" aria-label={pile.name || words.pile}>
      <Head pile={pile} examples={examples} words={words} number={number} />
      {unfinished ? (
        <button type="button" className="ed-control count-button count-column__on" {...edits.press(() => (pile.day ? onGo() : onLists()))}>
          {words.goOn}
        </button>
      ) : null}
      {pair.length > 0 ? (
        <div className="count-pair">
          <ul className="count-pair__two">
            {pair.map(({ id, text }) => (
              <li key={id} {...autoDir(text)}>
                {text}
              </li>
            ))}
          </ul>
          <div className="count-pair__acts">
            <button type="button" className="ed-control count-button" onClick={() => say(true)}>
              {words.same}
            </button>
            <button type="button" className="ed-control count-button" onClick={() => say(false)}>
              {words.apart}
            </button>
          </div>
        </div>
      ) : null}
      <ul className="count-lines">
        {lines.map(({ one, with: same }) =>
          pair.some(({ id }) => id === one.id) ? null : (
            <li key={one.id} className="count-line">
              {pile.day ? (
                <button type="button" className="count-line__go" onClick={() => onGo(one.id)}>
                  <Words of={one} />
                </button>
              ) : (
                <Words of={one} />
              )}
              {same.length > 0 ? <Times words={words} many={same.length + 1} of={one} onPress={asks ? () => setAgain(one.id) : undefined} /> : null}
            </li>
          ),
        )}
      </ul>
    </section>
  )
}

function Words({ of }: { of: Counted }) {
  return (
    <>
      <span className="count-line__words" {...autoDir(of.text)}>
        {of.text}
      </span>
      {of.from ? (
        <span className="count-quiet" {...autoDir(of.from)}>
          {of.from}
        </span>
      ) : null}
    </>
  )
}

/** "×2": how many times the thing was in the list. */
export function Times({ words, many, of, onPress }: { words: CountWords; many: number; of: Counted; onPress?: () => void }) {
  const times = `×${words.number(many)}`
  return onPress ? (
    <button type="button" className="count-times" aria-label={`${times} ${of.text}`} onClick={onPress}>
      {times}
    </button>
  ) : (
    <span className="count-times">{times}</span>
  )
}
