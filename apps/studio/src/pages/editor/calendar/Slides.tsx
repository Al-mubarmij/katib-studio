/**
 * A CAROUSEL'S SLIDES IN ITS FEED (ADR 0258; drawing 03): the open one where the picture will be, its
 * lines broken and its bold word big as the writer made them, its place among them, and under the post
 * the strip of them all. The strip opens a slide, puts the caret in it and moves it, as the filmstrip of
 * a slide program does.
 *
 * Both run from the side the slides are read from, so in Arabic slide 1 is on the right.
 *
 * Precedent: `reference/patterns/a-carousel-slide-by-slide.md`.
 */
import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { blockDirection, bodyParagraphRuns, marksOf, paragraphDirectionsOf, paragraphSpanAt, toNumerals, type NumeralSystem, type Section } from '@katib/core'
import { passageLang } from '@katib/ui'
import { useWrites } from '@/shared/projectLimit'
import { startRowDrag } from './rowDrag'
import './slides.css'

const isBold = (marks: readonly { kind: string }[]) => marks.some(({ kind }) => kind === 'bold')

/** A slide's words, a line for each the writer broke. */
function SlideWords({ slide, side }: { slide: Section; side: 'rtl' | 'ltr' }) {
  const set = paragraphDirectionsOf(slide)
  return bodyParagraphRuns(slide.body, marksOf(slide)).map(({ text, runs, start }) => (
    <p key={start} dir={blockDirection(side === 'rtl', text, paragraphSpanAt(set, start)?.dir)}>
      {runs.map(({ marks, text }, at) => {
        const As = isBold(marks) ? 'strong' : 'span'
        return (
          <As key={at} lang={passageLang(text)}>
            {text}
          </As>
        )
      })}
    </p>
  ))
}

interface SlidesProps {
  slides: readonly Section[]
  open: number
  side: 'rtl' | 'ltr'
}

export function SlidePlate({ slides, open, side, digits, picture }: SlidesProps & { digits: NumeralSystem; picture?: ReactNode }) {
  return (
    <>
      <div className="feed-plate feed-slide" dir={side}>
        <div className="w-prose feed-slide__words">
          <SlideWords slide={slides[open]!} side={side} />
        </div>
        {picture}
        <span className="w-meta feed-slide__place" dir="ltr">
          {toNumerals(`${open + 1}/${slides.length}`, digits)}
        </span>
      </div>
      <div className="feed-dots" dir={side} aria-hidden="true">
        {slides.map(({ id }, at) => (
          <span key={id} className={at === open ? 'feed-dot is-open' : 'feed-dot'} />
        ))}
      </div>
    </>
  )
}

interface StripProps extends SlidesProps {
  /** What one of them is called. */
  word: string
  many: string
  /** A slide's own picture, small. */
  pictureAt?: (id: string) => ReactNode
  onOpen: (at: number, how: 'press' | 'key') => void
  onMove?: (from: number, to: number) => void
}

export function SlideStrip({ slides, open, side, word, many, pictureAt, onOpen, onMove }: StripProps) {
  const strip = useRef<HTMLDivElement>(null)
  const { limit } = useWrites()
  const move = limit === null ? onMove : undefined
  // The open one is in sight, and nothing but the strip scrolls for it.
  useEffect(() => {
    const port = strip.current
    const shown = port?.children[open] as HTMLElement | undefined
    if (!port || !shown) return
    const [box, at] = [port.getBoundingClientRect(), shown.getBoundingClientRect()]
    if (at.left < box.left) port.scrollLeft += at.left - box.left
    else if (at.right > box.right) port.scrollLeft += at.right - box.right
  }, [open, slides.length])
  // From the one pressed on: a key held down comes faster than the open one is drawn.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const by = { ArrowRight: side === 'rtl' ? -1 : 1, ArrowLeft: side === 'rtl' ? 1 : -1 }[event.key]
    const to = event.key === 'Home' ? 0 : event.key === 'End' ? slides.length - 1 : by && [...strip.current!.children].indexOf(event.currentTarget) + by
    if (to === undefined) return
    // Past the last there is nowhere to go, and Safari would move the caret on the page instead.
    event.preventDefault()
    if (!slides[to]) return
    onOpen(to, 'key')
    ;(strip.current?.children[to] as HTMLElement | undefined)?.focus({ preventScroll: true })
  }
  return (
    <div ref={strip} className="feed-strip" dir={side} role="group" aria-label={many}>
      {slides.map((slide, at) => (
        <button
          key={slide.id}
          type="button"
          className="feed-thumb"
          tabIndex={at === open ? 0 : -1}
          aria-current={at === open || undefined}
          aria-label={`${word} ${at + 1}`}
          onClick={() => onOpen(at, 'press')}
          onKeyDown={onKeyDown}
          onPointerDown={(event) => {
            if (!move) return
            startRowDrag(event.nativeEvent, event.currentTarget, {
              rows: () => [...(strip.current?.children ?? [])] as HTMLElement[],
              axis: 'x',
              held: true,
              scroller: () => strip.current,
              onDrop: move,
            })
          }}
        >
          <span className="feed-thumb__words" aria-hidden="true">
            <SlideWords slide={slide} side={side} />
          </span>
          {pictureAt?.(slide.id)}
        </button>
      ))}
    </div>
  )
}
