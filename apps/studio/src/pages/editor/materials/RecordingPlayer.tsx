/**
 * A RECORDING'S CONTROLS (ADR 0259 point 4): play and pause, back and on ten seconds, where it is and how long
 * it is, and its speed. At the desk they are a line that stays under the material's name; on a phone they
 * stand at the screen's foot, or at the foot of the sheet beside the writing, above the home bar.
 *
 * THE KEYS ARE A PLAYER'S (YouTube's): K or the space bar plays and pauses, J and L go ten seconds, and the
 * arrows on the line go five. They answer while the keyboard is in the material and nothing is being typed.
 *
 * A browser that plays none of its kind says so in a line; Download is on the material's ⋮.
 *
 * Precedent: `reference/patterns/a-recording-played-from-its-transcript.md` (Apple Podcasts, YouTube, MAXQDA),
 * at a phone's foot as `reference/patterns/hearing-the-writing-read-aloud.md` stands there. Fetched with the
 * first recording opened (ADR 0129).
 */
import { useCallback, useEffect, useRef, type ReactNode } from 'react'
import type { MaterialItem } from '@katib/core'
import { playerTime } from '@katib/core/timesInWords'
import { cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { BackTenIcon, OnTenIcon, PauseIcon, PlayTriangleIcon } from '@/shared/onDemand/playerIcons'
import { toastFoot } from '@/shared/phone/toastFoot'
import { useProjectWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'
import { playOrPause, seek, setSpeed, show, SPEEDS, STEP, useHeard, useRecorded } from './clientSound'
import './recordingPlayer.css'

/** What the arrows move by on the line. */
const ARROW = 5
const PROBLEM = { kind: 'This browser cannot play this kind of recording.', missing: 'That file could not be opened. Try again.' }

export default function RecordingPlayer({ material, place }: { material: MaterialItem; place: 'line' | 'foot' | 'sheet' }) {
  const { materialSeam } = useStudio()
  const recorded = useRecorded(material)
  const { key } = recorded
  const ref = useRef<HTMLDivElement | null>(null)
  const phone = place !== 'line'
  const bar = useCallback(
    (element: HTMLDivElement | null) => {
      ref.current = element
      return place === 'foot' ? toastFoot(element) : undefined
    },
    [place],
  )
  const playing = useHeard(key, (heard) => heard.playing)
  const now = useHeard(key, (heard) => Math.floor(heard.now))
  const heardLength = useHeard(key, (heard) => heard.length)
  const problem = useHeard(key, (heard) => heard.problem)
  const speed = useHeard(key, (heard) => heard.speed)
  const length = heardLength ?? material.file!.seconds ?? null
  useEffect(() => show(recorded), [recorded])

  // One added before recordings were measured keeps its length from the first time it is opened.
  const mayKeep = useProjectWrites().limit === null && material.file!.seconds === undefined
  useEffect(() => {
    if (mayKeep && heardLength !== null) materialSeam.keepOfFile(material.id, key, (one) => (one.file!.seconds === undefined ? { ...one, file: { ...one.file!, seconds: Math.round(heardLength * 10) / 10 } } : one))
  }, [mayKeep, heardLength, material.id, key, materialSeam])

  const step = useCallback((by: number) => {
    const at = latest.current
    seek(at.now + by)
  }, [])
  const latest = useRef({ now, playable: problem === null })
  latest.current = { now, playable: problem === null }
  useEffect(() => {
    const surface = ref.current?.closest('.mr-view, .mr-pane, .phone-material, .phone-sheet')
    if (!surface) return
    const onKey = (event: Event) => {
      if (!(event instanceof KeyboardEvent) || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.isComposing) return
      const { target, code } = event
      if (!(target instanceof HTMLElement) || !latest.current.playable) return
      const typing = target.matches('input:not([type="range"]), textarea, select') || (target.isContentEditable && target.closest('[aria-readonly="true"]') === null)
      if (typing || (code === 'Space' && target.closest('button, a, [role="button"]'))) return
      if (code === 'Space' || code === 'KeyK') playOrPause()
      else if (code === 'KeyJ') step(-STEP)
      else if (code === 'KeyL') step(STEP)
      else return
      event.preventDefault()
    }
    surface.addEventListener('keydown', onKey)
    return () => surface.removeEventListener('keydown', onKey)
  }, [step])

  if (problem)
    return (
      <div ref={bar} className={cn('mr-player mr-player--problem', phone && `mr-player--phone mr-player--${place}`)}>
        <p className="w-note" role="status">
          {PROBLEM[problem]}
        </p>
      </div>
    )
  const size = phone ? 24 : undefined
  const act = (label: string, icon: ReactNode, onPress: () => void, className?: string) => (
    <Tooltip label={label}>
      <button type="button" className={cn(phone ? 'mr-player__act' : 'ed-control mr-player__act', className)} aria-label={label} onClick={onPress}>
        {icon}
      </button>
    </Tooltip>
  )
  return (
    // A player runs left to right in a right-to-left page too (Apple's HIG, Right to left: "media playback").
    <div ref={bar} className={cn('mr-player', phone && `mr-player--phone mr-player--${place}`)} role="group" aria-label="Recording" dir="ltr">
      <div className="mr-player__acts">
        {act('Back 10 seconds', <BackTenIcon size={size} />, () => step(-STEP))}
        {act(playing ? 'Pause' : 'Play', playing ? <PauseIcon size={size} /> : <PlayTriangleIcon size={size} />, playOrPause, 'mr-player__play')}
        {act('Forward 10 seconds', <OnTenIcon size={size} />, () => step(STEP))}
      </div>
      <div className="mr-player__line">
        <span className="mr-player__time">{playerTime(now)}</span>
        <input
          type="range"
          className="mr-player__seek"
          min={0}
          max={Math.max(1, Math.floor(length ?? 1))}
          step={1}
          value={length === null ? 0 : Math.min(now, Math.floor(length))}
          aria-label="Position"
          aria-valuetext={length === null ? playerTime(now) : `${playerTime(now)} of ${playerTime(length)}`}
          onChange={(event) => seek(Number(event.target.value))}
          onKeyDown={(event) => {
            const by = { ArrowRight: ARROW, ArrowUp: ARROW, ArrowLeft: -ARROW, ArrowDown: -ARROW }[event.key]
            if (!by) return
            event.preventDefault()
            step(by)
          }}
        />
        <span className="mr-player__time">{length === null ? '' : playerTime(length)}</span>
      </div>
      <select className={cn('ed-control mr-player__speed', phone && 'phone-select')} aria-label="Speed" value={speed} onChange={(event) => setSpeed(Number(event.target.value))}>
        {SPEEDS.map((one) => (
          <option key={one} value={one}>
            {one}×
          </option>
        ))}
      </select>
    </div>
  )
}
