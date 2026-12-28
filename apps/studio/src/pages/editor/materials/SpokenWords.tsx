/**
 * A TRANSCRIPT WITH ITS RECORDING (ADR 0259 point 4): a time standing in the words is a place to press, which
 * plays from it, and the line being spoken is marked, where the lines have times. The line comes into view as
 * it is spoken, unless the reader has scrolled away from the one before it (MAXQDA "automatically scrolls the
 * transcript as the recording plays").
 *
 * The words stay the material's own text to the letter, so what is selected, linked and found falls where it
 * does in any other material (`pageText.ts`).
 *
 * Precedent: `reference/patterns/a-recording-played-from-its-transcript.md`. Fetched with the first recording.
 */
import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import type { MaterialItem } from '@katib/core'
import { spokenAt, spokenWords, timesIn } from '@katib/core/timesInWords'
import { playThis, useHeard, useRecorded } from './clientSound'
import './spokenWords.css'

export default function SpokenWords({ material, words }: { material: MaterialItem; words: (start: number, end: number) => ReactNode }) {
  const { body, file } = material
  const recorded = useRecorded(material)
  const length = useHeard(recorded.key, (heard) => heard.length) ?? file!.seconds
  const times = useMemo(() => timesIn(body, length), [body, length])
  const spoken = useMemo(() => spokenWords(body, times), [body, times])
  // The line being spoken: none before it has been played at all.
  const at = useHeard(recorded.key, (heard) => (heard.playing || heard.now > 0 ? (spokenAt(spoken, heard.now)?.start ?? null) : null))
  const now = spoken.find(({ start }) => start === at)

  const ref = useRef<HTMLElement>(null)
  const seen = useRef(true)
  useLayoutEffect(() => {
    const line = ref.current
    if (!line) return
    if (seen.current) line.scrollIntoView({ block: 'nearest' })
    const watch = new IntersectionObserver((entries) => (seen.current = entries.at(-1)!.isIntersecting))
    watch.observe(line)
    return () => watch.disconnect()
  }, [at])

  const piece = (from: number, to: number): ReactNode[] => {
    const drawn: ReactNode[] = []
    let next = from
    for (const time of times) {
      if (time.end <= from || time.start >= to) continue
      if (time.start > next) drawn.push(<span key={next}>{words(next, time.start)}</span>)
      const press = () => playThis(recorded, time.seconds)
      drawn.push(
        <span
          key={time.start}
          role="button"
          tabIndex={0}
          // The page takes a caret at the desk; a time in it is pressed.
          contentEditable={false}
          className="mr-time"
          onClick={() => {
            // Words dragged out across a time select it, and do not play it.
            if (document.getSelection()?.isCollapsed !== false) press()
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' && event.key !== ' ') return
            event.preventDefault()
            event.stopPropagation()
            press()
          }}
        >
          {words(time.start, time.end)}
        </span>,
      )
      next = time.end
    }
    if (next < to) drawn.push(<span key={next}>{words(next, to)}</span>)
    return drawn
  }
  if (!now) return piece(0, body.length)
  // A line's own break is not of its words.
  const end = now.start + body.slice(now.start, now.end).trimEnd().length
  return [
    ...piece(0, now.start),
    <span key="spoken" ref={ref} className="mr-spoken" aria-current="true">
      {piece(now.start, end)}
    </span>,
    ...piece(end, body.length),
  ]
}
