/**
 * ONE LINE AT A TIME (ADR 0262 point 8, drawing 10): what somebody says next, large, on black, with the
 * line after it faint under it. A tap on it, the space bar and the arrows go on. The clock says how long it
 * has been up, and the screen stays awake.
 *
 * It takes a list of lines and knows nothing of what they are: a note's points, or the names on a list for
 * the stage. The name over them, where they have one, is shown first and is not one of them.
 * `OneByOne` is the screen itself, with its clock, its keys, its tap and its two acts; what stands on it
 * is the caller's (`sets/OnStage.tsx`).
 *
 * Precedent: `reference/patterns/points-one-at-a-time.md`.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { formatSeconds } from '@katib/core'
import { autoDir, cn } from '@katib/ui'
import { FullScreen } from '@/pages/phone/FullScreen'
import { BarIconButton } from '@/shared/phone/TopBar'
import { CloseSmallIcon } from '@/shared/icons'
import { useWakeLock } from '@/shared/useWakeLock'
import './lineByLine.css'

export interface LineByLineProps {
  /** What it is, read out. */
  label: string
  name?: string
  lines: readonly string[]
  /** The line it opens at, from 0; `-1` is the name. */
  from: number
  /** Closed, at the line it was on. */
  onLeave: (at: number) => void
}

/** The keys that go on and back: a keyboard's, and the ones a presenter's clicker sends. */
const ON = [' ', 'Enter', 'ArrowDown', 'ArrowRight', 'PageDown']
const BACK = ['ArrowUp', 'ArrowLeft', 'PageUp', 'Backspace']
/** How much smaller a long line is drawn until it is all on the screen. */
const SIZES = [1, 0.8, 0.64, 0.5]

interface OneByOneProps {
  label: string
  className?: string
  /** The one shown, from `first` to `last`. */
  at: number
  first: number
  last: number
  onGo: (to: number) => void
  onLeave: () => void
  clock: number
  /** At the end of the clock's line. */
  aside: ReactNode
  /** The two at the foot, where they say something else than Previous and Next. */
  back?: { label: string; run: () => void }
  next?: string
  /** After the last there is something to do: it stands in Next's place, and only a press on it does it. */
  end?: { label: string; run: () => void }
  children: ReactNode
}

export function OneByOne({ label, className, at, first, last, onGo, onLeave, clock, aside, back, next = 'Next', end, children }: OneByOneProps) {
  const stage = useRef<HTMLDivElement>(null)
  useWakeLock()
  const go = useRef((_by: number) => {})
  useEffect(() => {
    go.current = (by) => {
      const to = Math.min(last, Math.max(first, at + by))
      if (to !== at) onGo(to)
    }
  })

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      // A button with the focus answers the two keys that press it.
      if ((event.key === ' ' || event.key === 'Enter') && event.target instanceof HTMLButtonElement) return
      const by = ON.includes(event.key) ? 1 : BACK.includes(event.key) ? -1 : event.key === 'Home' ? -Infinity : event.key === 'End' ? Infinity : 0
      if (by === 0) return
      event.preventDefault()
      go.current(by)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  // The browser sends no click after a finger has scrolled a long line.
  useEffect(() => {
    const on = stage.current
    const tap = () => go.current(1)
    on?.addEventListener('click', tap)
    return () => on?.removeEventListener('click', tap)
  }, [])

  // As large as leaves the whole of it on the screen, and no smaller than half: then it scrolls.
  useLayoutEffect(() => {
    const on = stage.current
    if (!on) return
    const fit = () => {
      on.scrollTop = 0
      for (const size of SIZES) {
        on.style.setProperty('--line-by', String(size))
        if (on.scrollHeight <= on.clientHeight + 1) break
      }
      // Only what scrolls takes the keyboard's place.
      if (on.scrollHeight > on.clientHeight + 1) on.tabIndex = 0
      else on.removeAttribute('tabindex')
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [at])

  return (
    <FullScreen label={label} onLeave={onLeave} className={cn('line-by-line', className)}>
      <header className="line-by-line__top">
        <BarIconButton label="Close" icon={<CloseSmallIcon size={24} />} onPress={onLeave} />
        <span className="line-by-line__clock">{formatSeconds(clock)}</span>
        <span className="line-by-line__at">{aside}</span>
      </header>
      <div ref={stage} className="line-by-line__stage">
        {children}
      </div>
      <footer className="line-by-line__foot">
        <button type="button" className="line-by-line__act" disabled={!back && at === first} onClick={back?.run ?? (() => go.current(-1))}>
          {back?.label ?? 'Previous'}
        </button>
        <button type="button" className="line-by-line__act line-by-line__act--next" disabled={at === last && !end} onClick={at === last && end ? end.run : () => go.current(1)}>
          {at === last && end ? end.label : next}
        </button>
      </footer>
    </FullScreen>
  )
}

/** Whole seconds since a moment, for as long as it is shown; none before there is one. */
export function useSeconds(since: number | null): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (since === null) return
    const tick = () => setNow(Date.now())
    tick()
    const timer = setInterval(tick, 250)
    return () => clearInterval(timer)
  }, [since])
  return since === null ? 0 : Math.max(0, Math.floor((now - since) / 1000))
}

export function LineByLine({ label, name, lines, from, onLeave }: LineByLineProps) {
  const first = name === undefined ? 0 : -1
  const last = lines.length - 1
  const [at, setAt] = useState(Math.min(last, Math.max(first, from)))
  const [began] = useState(() => Date.now())
  const clock = useSeconds(began)
  const leave = useCallback(() => onLeave(at), [onLeave, at])
  const line = at < 0 ? name! : lines[at]!
  const next = lines[at + 1]
  return (
    <OneByOne label={label} at={at} first={first} last={last} onGo={setAt} onLeave={leave} clock={clock} aside={at < 0 ? null : `${at + 1} of ${lines.length}`}>
      <p className="line-by-line__now" {...autoDir(line)}>
        {line}
      </p>
      {next === undefined ? null : (
        <p className="line-by-line__next" {...autoDir(next)}>
          {next}
        </p>
      )}
    </OneByOne>
  )
}
