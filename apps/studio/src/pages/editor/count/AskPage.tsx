/**
 * ONE EXAMPLE AT A TIME (ADR 0261): large in the middle, with who it is from under it; No and Yes
 * across the foot, Back before them and Out after; the pile at the side, filling. A push of the thumb
 * does what the button on that side does, and so do the arrow keys.
 *
 * In a pile that has been counted again there is nothing to press: the answer an example was given
 * stands in the buttons' place, and Back goes to the one before.
 *
 * Precedent: `reference/patterns/one-example-at-a-time.md` (Covidence's row of answers under one
 * abstract, Rayyan's swipe on a phone).
 */
import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react'
import { tallyOf, type Answer, type Counted, type Pile } from '@katib/core/count'
import { autoDir, cn, Words } from '@katib/ui'
import { toastFoot } from '@/shared/phone/toastFoot'
import { useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'
import { UndoIcon } from '@/shared/phone/icons'
import { PileMarks } from './PileMarks'
import { QuestionField } from './QuestionField'
import type { Asking } from './useAsking'
import type { OpenCount } from './useCount'

/** How far a push goes before it is an answer, and before it is a push at all. */
const PUSH = 70
const SLOP = 8

export function AskPage({ count, pile, asking, phone, onEnd }: { count: OpenCount; pile: Pile; asking: Asking; phone: boolean; onEnd?: () => void }) {
  const { words } = count
  const closed = count.closed.has(pile.id)
  const edits = useWrites()
  const { examples, at, answer, back, go } = asking
  const one = examples.find(({ id }) => id === at)!
  const tally = tallyOf(examples)
  const give = closed ? () => undefined : edits.act(answer)
  const keyed = useKeys(words.dir === 'rtl', give, back)
  const name = pile.name || words.pile
  const when = count.whens.get(pile.id)
  const figure = (
    <>
      <span className="count-figure__yes">{words.number(tally.yes)}</span> {words.of(words.number(tally.of))}
    </>
  )

  const buttons = (['no', 'yes'] as const).map((to) => (
    <button key={to} type="button" className={cn('ed-control count-answer', one.answer === to && 'is-given')} aria-pressed={one.answer === undefined ? undefined : one.answer === to} {...edits.press(() => answer(to))}>
      {words[to]}
    </button>
  ))

  return (
    <div ref={keyed} className="count-ask" tabIndex={-1}>
      <div className="count-ask__body">
        <div className="count-ask__main">
          {phone ? null : <QuestionField count={count} />}
          <Example key={one.id} one={one} rtl={words.dir === 'rtl'} onPush={closed ? undefined : give} />
        </div>
        <div className="count-side">
          <Words className="count-side__name">
            {name}
          </Words>
          {when ? <span className="count-side__name">{when}</span> : null}
          <div className="count-side__pile" style={{ '--count-marks': examples.length } as CSSProperties}>
            <PileMarks name={[name, when].filter(Boolean).join(' ')} examples={examples} at={at} words={words} onGo={go} />
          </div>
          {tally.left === 0 || edits.limit !== null || onEnd ? (
            <button type="button" className="count-figure" onClick={onEnd ?? (() => go(null))}>
              {figure}
            </button>
          ) : (
            <p className="count-figure">{figure}</p>
          )}
        </div>
      </div>
      <div ref={toastFoot} className="count-foot count-foot--answers">
        <Tooltip label={words.back}>
          <button type="button" className="ed-control count-back" aria-label={words.back} onClick={back}>
            <UndoIcon size={22} />
          </button>
        </Tooltip>
        {closed ? (
          <p className="count-given">{one.answer ? words[one.answer] : null}</p>
        ) : (
          <>
            {buttons}
            <button type="button" className={cn('ed-control count-out', one.answer === 'out' && 'is-given')} aria-pressed={one.answer === undefined ? undefined : one.answer === 'out'} {...edits.press(() => answer('out'))}>
              {words.out}
            </button>
          </>
        )}
      </div>
    </div>
  )
}

/** The example, which a thumb can push to a side. */
function Example({ one, rtl, onPush }: { one: Counted; rtl: boolean; onPush?: (answer: Answer) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const from = useRef<{ x: number; y: number; id: number; pushed: boolean } | null>(null)
  const place = (x: number) => {
    if (box.current) box.current.style.transform = x === 0 ? '' : `translateX(${x}px)`
  }
  const end = (event: PointerEvent, answers: boolean) => {
    const start = from.current
    if (!start || start.id !== event.pointerId) return
    from.current = null
    place(0)
    const x = event.clientX - start.x
    if (answers && start.pushed && Math.abs(x) >= PUSH) onPush?.(x < 0 === rtl ? 'yes' : 'no')
  }
  const long = one.text.length
  const source = one.from ?? one.address?.split('/')[2]
  return (
    <div
      className="count-example"
      onPointerDown={(event) => {
        if (!onPush || event.pointerType === 'mouse' || !event.isPrimary) return
        from.current = { x: event.clientX, y: event.clientY, id: event.pointerId, pushed: false }
      }}
      onPointerMove={(event) => {
        const start = from.current
        if (!start || start.id !== event.pointerId) return
        const x = event.clientX - start.x
        if (!start.pushed && Math.abs(x) > SLOP && Math.abs(x) > Math.abs(event.clientY - start.y)) start.pushed = true
        if (start.pushed) place(x)
      }}
      onPointerUp={(event) => end(event, true)}
      onPointerCancel={(event) => end(event, false)}
    >
      <div ref={box} className="count-example__card" aria-live="polite">
        <Words as="p" className={cn('count-example__words', long > 420 ? 'is-longest' : long > 140 && 'is-long')}>
          {one.text}
        </Words>
        {source ? (
          <p className="count-example__from" {...autoDir(source)}>
            {one.address ? (
              <a href={one.address} target="_blank" rel="noreferrer noopener">
                {source}
              </a>
            ) : (
              source
            )}
          </p>
        ) : null}
      </div>
    </div>
  )
}

/** The keys: an arrow is the button on its side, Down is Out and Up is Back; and the letters. */
function useKeys(rtl: boolean, answer: (gave: Answer) => void, back: () => void) {
  const root = useRef<HTMLDivElement>(null)
  const acts = useRef({ answer, back })
  useEffect(() => {
    acts.current = { answer, back }
  })
  useEffect(() => root.current?.focus({ preventScroll: true }), [])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement
      // A key held down answers once, and a field, a menu or another panel keeps its own keys.
      if (event.repeat || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return
      if (target !== document.body && !root.current?.contains(target)) return
      if (target.closest('input, textarea, select')) return
      const key = event.key.toLowerCase()
      const gave: Answer | null =
        key === (rtl ? 'arrowleft' : 'arrowright') || key === 'y' || key === 'ن'
          ? 'yes'
          : key === (rtl ? 'arrowright' : 'arrowleft') || key === 'n' || key === 'ل'
            ? 'no'
            : key === 'arrowdown' || key === 'delete'
              ? 'out'
              : null
      if (gave) acts.current.answer(gave)
      else if (key === 'arrowup' || key === 'backspace') acts.current.back()
      else return
      event.preventDefault()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [rtl])
  return root
}
