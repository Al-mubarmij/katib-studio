/**
 * REHEARSE TIMINGS, ON THE DESK (VD-8, ADR 0257): PowerPoint's toolbar in the place of the
 * Teleprompter's own Play, sections and clock, over the same script. Previous, Next, Pause and
 * Repeat, the section being read with its time, and the total; then the question.
 *
 * Fetched the first time a rehearsal opens (ADR 0129's budget). Record the read (VD-9) is the
 * same controls with a recorder in hand: its red dot, its question, and what to do where there
 * is no microphone.
 *
 * Precedent: `reference/patterns/timing-a-rehearsal.md` (PowerPoint's Rehearse Timings), and
 * `reference/patterns/recording-a-read.md` (its Record Slide Show), with the Teleprompter's own
 * glyphs.
 */
import { Suspense, lazy, useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDownIcon, ChevronUpIcon } from '@/shared/icons'
import { PauseIcon, PlayTriangleIcon, RestartIcon } from '@/shared/onDemand/playerIcons'
import { StudioWindow } from '@/shared/StudioWindow'
import { Tooltip } from '@/shared/Tooltip'
import { useWakeLock } from '@/shared/useWakeLock'
import { RecordingDot } from './icons'
import { useRehearsal, type MicrophoneTrouble, type RehearsalInHand, type RehearsalProps } from './useRehearsal'

const PhoneRehearsal = lazy(() => import('@/pages/phone/phoneRehearsal').then((m) => ({ default: m.PhoneRehearsal })))
const Recording = lazy(() => import('./Recording'))

/** The rehearsal for this screen, a phone's bars or the desk's controls in the prompter's head,
 *  and over it the recorder when the read is recorded. */
export default function RehearsalBar({ record, ...props }: RehearsalProps & { record: boolean }) {
  const Controls = props.phone ? PhoneRehearsal : DeskRehearsal
  return <Suspense>{record ? <Recording Controls={Controls} {...props} /> : <Controls {...props} />}</Suspense>
}

function DeskRehearsal(props: RehearsalProps) {
  const rehearsal = useRehearsal(props)
  const { paused, atFirst, asking, status, recorder } = rehearsal
  const trouble = recorder?.trouble
  const over = asking || !!trouble
  const opener = recorder ? '.tp-record' : '.tp-rehearse'
  const openerRef = useRef(opener)
  // The keyboard starts on Pause, so Space pauses, as it does the prompter.
  const pauseRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    pauseRef.current?.focus({ preventScroll: true })
    // Back at the Teleprompter, it is where the rehearsal was opened from.
    const from = openerRef.current
    return () => document.querySelector<HTMLElement>(from)?.focus({ preventScroll: true })
  }, [])
  // Everything behind the question is inert while it is up, as behind the shell's own windows and
  // the phone's alert: the keyboard can neither walk out to the script nor be given back to it by
  // a question closed a moment before. Closed, it is on Pause where the window knew no better.
  useLayoutEffect(() => {
    const app = document.getElementById('root')
    const button = pauseRef.current
    if (!over || !app) return
    app.inert = true
    return () => {
      app.inert = false
      requestAnimationFrame(() => {
        if (document.activeElement === document.body) button?.focus({ preventScroll: true })
      })
    }
  }, [over])
  useWakeLock()
  const pause = paused ? 'Resume' : 'Pause'
  return (
    <>
      <Tooltip label="Previous">
        <button type="button" className="ed-control" aria-label="Previous" disabled={atFirst} onClick={rehearsal.previous}>
          <ChevronUpIcon />
        </button>
      </Tooltip>
      <Tooltip label="Next">
        <button type="button" className="ed-control" aria-label="Next" onClick={rehearsal.next}>
          <ChevronDownIcon />
        </button>
      </Tooltip>
      <Tooltip label={pause}>
        <button ref={pauseRef} type="button" className="ed-control" aria-label={pause} onClick={rehearsal.pauseOrResume}>
          {paused ? <PlayTriangleIcon /> : <PauseIcon />}
        </button>
      </Tooltip>
      <Tooltip label="Repeat">
        <button type="button" className="ed-control" aria-label="Repeat" onClick={rehearsal.repeat}>
          <RestartIcon />
        </button>
      </Tooltip>
      <span className="tp-section-count" aria-live="polite">
        {rehearsal.place}
      </span>
      <strong className="tp-clock" role="timer" aria-live="off" aria-label="This section">
        {rehearsal.section}
      </strong>
      <span className="tp-clock">
        Total{' '}
        <span role="timer" aria-live="off" aria-label="Total">
          {rehearsal.total}
        </span>
      </span>
      {rehearsal.dot === null ? null : <RecordingDot on={rehearsal.dot} />}
      <span role="status">{status}</span>
      {asking ? createPortal(<Question rehearsal={rehearsal} />, document.body) : null}
      {trouble && !asking ? createPortal(<NoMicrophone trouble={trouble} />, document.body) : null}
    </>
  )
}

function NoMicrophone({ trouble: { title, line, again, without, dismiss } }: { trouble: MicrophoneTrouble }) {
  return (
    <StudioWindow open title={title} onClose={dismiss} variant="rehearsal" returnsFocus={false}>
      <div className="acct-form">
        {line ? <p className="acct-value">{line}</p> : null}
        <div className="acct-actions">
          {again ? (
            <button type="button" className="ed-control ed-control--primary" onClick={again}>
              Try again
            </button>
          ) : null}
          <button type="button" className="ed-control" onClick={without}>
            Continue without microphone
          </button>
        </div>
      </div>
    </StudioWindow>
  )
}

function Question({ rehearsal: { refused, question, result, keep, leave, back } }: { rehearsal: RehearsalInHand }) {
  return refused ? (
    <StudioWindow open title="Rehearse timings" onClose={back} headerEnd={null} variant="rehearsal" returnsFocus={false}>
      <div className="acct-form">
        <p className="acct-value">{result}</p>
        <p className="w-note acct-value">{refused}</p>
        <div className="acct-actions">
          <button type="button" className="ed-control ed-control--primary" onClick={leave}>
            Close
          </button>
        </div>
      </div>
    </StudioWindow>
  ) : (
    <StudioWindow open title={question} onClose={back} variant="rehearsal">
      <div className="acct-form">
        <p className="acct-value">{result}</p>
        <div className="acct-actions">
          <button type="button" className="ed-control ed-control--primary" onClick={keep}>
            Yes
          </button>
          <button type="button" className="ed-control" onClick={leave}>
            No
          </button>
        </div>
      </div>
    </StudioWindow>
  )
}
