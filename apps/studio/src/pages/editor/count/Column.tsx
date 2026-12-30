/**
 * ONE PILE AT THE END (ADR 0261): its name, the number and never without how many were asked, its day,
 * and the ones answered Yes, to read. A press on one goes back to it, where its answer can be changed.
 *
 * REPEATS. Two of them that look like the same thing stand together over the others, and the writer says.
 * What is joined shows once, with how many times it was there; that figure brings them together again.
 * Nothing is joined by itself, and the number stays what was answered: how many it is without the
 * repeats stands under it.
 *
 * COUNTED AGAIN, it is to read: nothing is asked of it, and a press on a line shows the answer it had.
 *
 * Precedent: `reference/patterns/a-number-and-its-pile.md`.
 */
import { useMemo, useState, type Ref } from 'react'
import { joinRepeat, partRepeats, tallyOf, yesOnce, type Counted, type Pile } from '@katib/core/count'
import { nextRepeat } from '@katib/core/repeats'
import { Words } from '@katib/ui'
import { useWrites } from '@/shared/projectLimit'
import type { CountWords } from './countWords'
import type { OpenCount } from './useCount'

/** The pile's name, its number, and its day. */
export function Head({ pile, examples, words, number }: { pile: Pile; examples: readonly Counted[]; words: CountWords; number?: Ref<HTMLParagraphElement> }) {
  const name = pile.name || words.pile
  return (
    <>
      <Words as="p" className="count-end__name">
        {name}
      </Words>
      {pile.day ? (
        <>
          <p ref={number} tabIndex={number ? -1 : undefined} className="count-end__number">
            <Came examples={examples} words={words} />
          </p>
          <Once examples={examples} words={words} />
          <p className="count-quiet">{words.day(pile.day)}</p>
        </>
      ) : (
        <p className="count-quiet">{words.number(examples.filter(({ aside }) => !aside).length)}</p>
      )}
    </>
  )
}

/** "31 of 100", large. */
export function Came({ examples, words }: { examples: readonly Counted[]; words: CountWords }) {
  const { yes, of } = tallyOf(examples)
  return (
    <>
      <span className="count-end__yes">{words.number(yes)}</span> <span className="count-end__of">{words.of(words.number(of))}</span>
    </>
  )
}

function Once({ examples, words }: { examples: readonly Counted[]; words: CountWords }) {
  const once = yesOnce(examples).length
  return once < tallyOf(examples).yes ? <p className="count-quiet">{words.once(words.number(once))}</p> : null
}

interface ColumnProps {
  count: OpenCount
  pile: Pile
  examples: readonly Counted[]
  number?: Ref<HTMLParagraphElement>
  /** Its name, its number and its day stand over it already. */
  headed?: boolean
  /** To an example, or to the first still to answer. */
  onGo: (id?: string) => void
  onLists: () => void
}

export function Column({ count: { doc, words, closed, whens, changeDocument }, pile, examples, number, headed, onGo, onLists }: ColumnProps) {
  const edits = useWrites()
  const [again, setAgain] = useState<string | null>(null)
  const groups = useMemo(() => yesOnce(examples), [examples])
  const open = !closed.has(pile.id)
  const unfinished = open && (!pile.day || tallyOf(examples).left > 0)
  const asks = open && !unfinished && edits.limit === null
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
    <section className="count-column" aria-label={[pile.name || words.pile, whens.get(pile.id)].filter(Boolean).join(' ')}>
      {headed ? <Once examples={examples} words={words} /> : <Head pile={pile} examples={examples} words={words} number={number} />}
      {unfinished ? (
        <button type="button" className="ed-control count-button count-column__on" {...edits.press(() => (pile.day ? onGo() : onLists()))}>
          {words.goOn}
        </button>
      ) : null}
      {pair.length > 0 ? (
        <div className="count-pair">
          <ul className="count-pair__two">
            {pair.map(({ id, text }) => (
              <Words as="li" key={id}>
                {text}
              </Words>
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
                  <Said of={one} />
                </button>
              ) : (
                <Said of={one} />
              )}
              {same.length > 0 ? <Times words={words} many={same.length + 1} of={one} onPress={asks ? () => setAgain(one.id) : undefined} /> : null}
            </li>
          ),
        )}
      </ul>
    </section>
  )
}

function Said({ of }: { of: Counted }) {
  return (
    <>
      <Words className="count-line__words">
        {of.text}
      </Words>
      {of.from ? (
        <Words className="count-quiet">
          {of.from}
        </Words>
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
