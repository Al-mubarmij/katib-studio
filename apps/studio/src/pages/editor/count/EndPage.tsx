/**
 * WHAT IT CAME TO (ADR 0261): every pile, one beside another at the desk and one under another on a
 * phone, each with its marks. A list counted more than once has its times beside each other, the newest
 * first and those before it quieter, on a phone as at the desk; there, more than three run on to the side
 * with each one's marks at its own side, and a page too narrow for two is laid out as a phone's. A press on a mark, as on a line, goes to its example. At the foot is the
 * writer's own sentence, and what is done with it.
 *
 * Precedent: `reference/patterns/a-number-and-its-pile.md`.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react'
import { examplesIn, type Counted, type Pile } from '@katib/core/count'
import { autoDir, cn, Words } from '@katib/ui'
import { Came, Column } from './Column'
import type { CountWords } from './countWords'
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

/** A pile, its examples, and what tells it apart from the other times its list was counted. */
interface Each {
  one: Pile
  examples: Counted[]
  when: string | undefined
}

export function EndPage({ count, pile, asking, phone, add, arrives, onGo, onLists }: EndPageProps) {
  const { words, lists, closed, whens, doc } = count
  const { counted } = doc
  const each = useMemo(
    () => lists.map((list) => list.map((one): Each => ({ one, examples: one.id === pile.id ? asking.examples : examplesIn({ counted }, one.id), when: whens.get(one.id) }))),
    [lists, whens, pile.id, asking.examples, counted],
  )
  const number = useRef<HTMLParagraphElement & HTMLButtonElement>(null)
  // The last answer's button has gone, and the number takes the keyboard's place.
  useEffect(() => {
    if (arrives) number.current?.focus({ preventScroll: true })
  }, [arrives])

  const all = each.flat()
  const { page, narrow } = useNarrow()
  const stacked = phone || (narrow && all.length > 1)
  const column = ({ one, examples }: Each, headed = false) => (
    <Column count={count} pile={one} examples={examples} number={one.id === pile.id && !headed ? number : undefined} headed={headed} onGo={(at) => onGo(one.id, at)} onLists={onLists} />
  )
  const marks = ({ one, examples, when }: Each) => {
    if (!one.day) return null
    const name = one.name || words.pile
    // Side by side, a pile's marks have room for a word or two over them: when it was, or the first of its name.
    const short = stacked || all.length === 1 ? null : (when ?? name.split(/\s/)[0]!)
    return (
      <div className="count-end__pile">
        {short ? (
          <span className="count-side__name" aria-hidden="true" {...autoDir(when ?? name)}>
            {short}
          </span>
        ) : null}
        <PileMarks name={[name, when].filter(Boolean).join(' ')} examples={examples} at={null} words={words} onGo={(id) => onGo(one.id, id)} />
      </div>
    )
  }

  return (
    <>
      <div ref={page} className="count-ends">
        <div className={cn('count-sheet', !stacked && all.length > 3 && 'count-sheet--many')} data-piles={stacked ? undefined : all.length}>
          {phone ? null : (
            <div className="count-end__ask">
              <QuestionField count={count} />
              {add}
            </div>
          )}
          {stacked ? (
            each.map((list) =>
              list.length > 1 ? (
                <Again key={list.at(-1)!.one.id} list={list} first={pile.id} words={words} closed={closed} number={number}>
                  {(shown) => (
                    <>
                      {column(shown, true)}
                      {marks(shown)}
                    </>
                  )}
                </Again>
              ) : (
                <div key={list[0]!.one.id} className="count-end">
                  {column(list[0]!)}
                  {marks(list[0]!)}
                </div>
              ),
            )
          ) : (
            <div className="count-columns" style={{ '--piles': all.length } as CSSProperties}>
              {all.map((one, at) => (
                <div key={one.one.id} className={cn('count-one', closed.has(one.one.id) && 'is-older')} style={{ '--at': at + 1 } as CSSProperties}>
                  {column(one)}
                  {marks(one)}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <SentenceFoot count={count} />
    </>
  )
}

/** Two piles with their marks beside them, in pixels (`.count-columns`): twice 12rem and 4.75, and what is between. */
const TWO = 608

/** Whether the page has less room than two piles want beside each other, as a tablet's has between its panels. */
function useNarrow() {
  const page = useRef<HTMLDivElement>(null)
  const [narrow, setNarrow] = useState(false)
  useLayoutEffect(() => {
    if (!page.current || typeof ResizeObserver === 'undefined') return
    const seen = new ResizeObserver(([entry]) => setNarrow(entry!.contentRect.width < TWO))
    seen.observe(page.current)
    return () => seen.disconnect()
  }, [])
  return { page, narrow }
}

/**
 * A LIST COUNTED MORE THAN ONCE, on a phone or a narrow page: its numbers stand beside each other, the newest first, and
 * under them is one of them whole. A press on a number shows that one.
 */
function Again({ list, first, words, closed, number, children }: { list: readonly Each[]; first: string; words: CountWords; closed: ReadonlySet<string>; number: Ref<HTMLButtonElement>; children: (shown: Each) => ReactNode }) {
  const [id, setId] = useState(first)
  const shown = list.find(({ one }) => one.id === id) ?? list[0]!
  const strip = useRef<HTMLDivElement>(null)
  useEffect(() => {
    strip.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [shown.one.id])
  const name = shown.one.name || words.pile
  return (
    <section>
      <Words as="p" className="count-end__name count-heads__name">
        {name}
      </Words>
      <div ref={strip} className="count-heads" role="group" aria-label={name}>
        {list.map(({ one, examples }) => (
          <button key={one.id} ref={one.id === first ? number : undefined} type="button" className={cn('count-head', closed.has(one.id) && 'is-older')} aria-pressed={one === shown.one} onClick={() => setId(one.id)}>
            {one.day ? (
              <>
                <span>
                  <Came examples={examples} words={words} />
                </span>
                <span className="count-quiet">{words.day(one.day)}</span>
              </>
            ) : (
              <span className="count-end__yes">{words.number(examples.filter(({ aside }) => !aside).length)}</span>
            )}
          </button>
        ))}
      </div>
      <div key={shown.one.id} className={cn('count-end', closed.has(shown.one.id) && 'is-older')}>{children(shown)}</div>
    </section>
  )
}
