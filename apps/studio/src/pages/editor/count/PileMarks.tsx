/**
 * THE PILE (ADR 0261): one mark for each example, in the order the list had them, the Yes ones in the
 * accent and pulled out to the side of the words. Where they all come from one place in the list, it
 * shows. A press on a mark goes to its example.
 *
 * The marks are too thin for a finger one by one, so the pile is one control, and a press goes to the
 * example at that height. By keyboard it is a slider: up and down, Home and End. In a version of the
 * count there is nothing to go to, and it is a picture.
 *
 * Precedent: `reference/patterns/a-number-and-its-pile.md`.
 */
import { memo, type KeyboardEvent } from 'react'
import type { Counted } from '@katib/core/count'
import type { CountWords } from './countWords'

interface PileMarksProps {
  name: string
  examples: readonly Counted[]
  /** The example on the page, or null at the end. */
  at: string | null
  words: CountWords
  onGo?: (id: string) => void
}

export const PileMarks = memo(function PileMarks({ name, examples, at, words, onGo }: PileMarksProps) {
  const place = examples.findIndex(({ id }) => id === at)
  const marks = examples.map(({ id, answer }) => <i key={id} data-is={answer} data-now={id === at || undefined} />)
  const style = { '--count-marks': examples.length } as React.CSSProperties
  if (!onGo) return <div className="count-pile" role="img" aria-label={name} style={style}>{marks}</div>
  const go = (to: number) => {
    const one = examples[Math.min(Math.max(to, 0), examples.length - 1)]
    if (one) onGo(one.id)
  }
  const onKeyDown = (event: KeyboardEvent) => {
    const to = { ArrowUp: place - 1, ArrowDown: place + 1, Home: 0, End: examples.length - 1 }[event.key]
    if (to === undefined || event.metaKey || event.ctrlKey || event.altKey) return
    event.preventDefault()
    event.stopPropagation()
    go(to)
  }
  return (
    <div
      className="count-pile"
      role="slider"
      tabIndex={0}
      aria-label={name}
      aria-orientation="vertical"
      aria-valuemin={1}
      aria-valuemax={examples.length}
      aria-valuenow={place < 0 ? examples.length : place + 1}
      aria-valuetext={place < 0 ? undefined : `${words.number(place + 1)} ${words.of(words.number(examples.length))}`}
      style={style}
      onKeyDown={onKeyDown}
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect()
        go(Math.floor(((event.clientY - box.top) / box.height) * examples.length))
      }}
    >
      {marks}
    </div>
  )
})
