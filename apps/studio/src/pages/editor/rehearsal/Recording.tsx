/**
 * RECORD THE READ (VD-9, ADR 0257): the rehearsal, on the desk or a phone, with a recorder in
 * hand. The microphone is asked for as it opens, three, two, one is counted over the script, and
 * the sound and the clock begin together. The recording itself is `readRecorder.ts`; the sound is
 * kept on this device (`recordingsStore.ts`) and heard back from each section's facts
 * (`KeptRecording.tsx`).
 *
 * Fetched the first time a read is recorded (ADR 0129's budget).
 *
 * Precedent: `reference/patterns/recording-a-read.md` (PowerPoint's Record Slide Show, on the
 * rehearsal of `reference/patterns/timing-a-rehearsal.md`).
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react'
import { createPortal } from 'react-dom'
import type { Rehearsal } from '@katib/core'
import { errorNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { ReadRecorder, VOICE_CHANNEL } from './readRecorder'
import type { MicrophoneTrouble, RecorderInHand, RehearsalProps } from './useRehearsal'

const COUNT_FROM = 3

/** Which of the browser's errors is which trouble. Any other is a microphone that gives no sound. */
function troubleOf(error: unknown): Pick<MicrophoneTrouble, 'title' | 'line'> & { final?: boolean } {
  switch ((error as Partial<Error> | null)?.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return { title: 'The microphone is blocked', line: 'Allow it for this page in the browser’s settings, then try again.' }
    case 'NotFoundError':
      return { title: 'No microphone was found', line: 'Check that one is plugged in.' }
    case 'NotSupportedError':
      return { title: 'This browser does not record sound', line: '', final: true }
    default:
      return { title: 'The microphone is not working', line: 'Check that it is not being used by another application.' }
  }
}

export default function Recording({ Controls, ...props }: RehearsalProps & { Controls: ComponentType<RehearsalProps> }) {
  const { prompter, acts, onMove } = props
  const { activeDocument, showNotice } = useStudio()
  const storage = useStudioStorage()
  const documentId = activeDocument?.id ?? ''
  /** Asked for the microphone, or a number of the count; null when neither. */
  const [starting, setStarting] = useState<'asked' | number | null>('asked')
  const [lost, setLost] = useState(false)
  const [error, setError] = useState<unknown>(null)
  /** The writer goes on with no microphone. */
  const [without, setWithout] = useState(false)
  const [replaces] = useState(() => storage.recordings.has(documentId))
  const run = useCallback((on: boolean) => acts.current?.run(on), [acts])
  const [recorder] = useState(
    () =>
      new ReadRecorder(() => {
        setLost(true)
        setStarting(null)
        run(false)
      }),
  )
  useEffect(() => () => recorder.close(), [recorder])

  /** Takes the microphone, then counts, or goes straight on. `asked` tells a later answer that it
   *  is no longer waited for. */
  const asked = useRef<object | null>(null)
  const ask = useCallback(
    (count: boolean) => {
      const mine = (asked.current = {})
      setStarting('asked')
      setError(null)
      recorder.open().then(
        () => {
          if (asked.current !== mine) return
          setLost(false)
          setStarting(count ? COUNT_FROM : null)
          if (!count) run(true)
        },
        (failed: unknown) => {
          if (asked.current !== mine) return
          setStarting(null)
          setError(failed)
        },
      )
    },
    [recorder, run],
  )
  useEffect(() => {
    ask(true)
    return () => {
      asked.current = null
    }
  }, [ask])
  useEffect(() => {
    if (typeof starting !== 'number') return
    const timer = setTimeout(() => {
      setStarting(starting > 1 ? starting - 1 : null)
      if (starting === 1) run(true)
    }, 1000)
    return () => clearTimeout(timer)
  }, [starting, run])

  // One voice at a time, in this tab and in the others: a recording that starts pauses Read Aloud
  // and a recording being played, and either of those starting pauses this one.
  const channel = useRef<BroadcastChannel | null>(null)
  useEffect(() => {
    if (typeof BroadcastChannel !== 'function') return
    const voices = (channel.current = new BroadcastChannel(VOICE_CHANNEL))
    voices.onmessage = () => {
      setStarting(null)
      run(false)
    }
    return () => voices.close()
  }, [run])

  const running = useRef(false)
  const inHand = useMemo<Pick<RecorderInHand, 'ready' | 'hold' | 'follow' | 'keep'>>(
    () => ({
      ready() {
        if (without) return true
        if (!recorder.held) {
          ask(false)
          return false
        }
        asked.current = null
        setStarting(null)
        return true
      },
      hold() {
        asked.current = null
        setStarting(null)
      },
      follow(rehearsal: Rehearsal, over: boolean) {
        recorder.follow(rehearsal, over)
        if (over) {
          asked.current = null
          setStarting(null)
        }
        const now = rehearsal.since !== null
        if (now && !running.current) channel.current?.postMessage('recording')
        running.current = now
      },
      async keep(ended, timed) {
        try {
          const sections = await recorder.recorded(ended)
          if (Object.keys(sections).length === 0) throw new Error('nothing was recorded')
          const store = await storage.recordings.open(storage.live.withoutAccount(documentId))
          await store.keep({ documentId, sharedId: storage.live.sharedIdOf(documentId), sections })
        } catch (failed) {
          const why =
            (failed as Partial<Error> | null)?.name === 'QuotaExceededError'
              ? 'There is no room on this device for the recording.'
              : 'Sorry, the recording could not be kept.'
          showNotice(errorNotice(timed ? `${why} Your timings are kept.` : why))
        }
      },
    }),
    [ask, documentId, recorder, showNotice, storage, without],
  )

  const trouble = error === null ? null : troubleOf(error)
  // With nothing recorded there is only the rehearsal left; with something, it goes on and is kept.
  const inHands: RecorderInHand = {
    ...inHand,
    starting: starting !== null,
    lost,
    off: without,
    replaces,
    trouble: trouble && {
      ...trouble,
      again: trouble.final ? null : () => ask(true),
      without: () => {
        if (!recorder.recordedAny) return onMove('rehearse')
        setError(null)
        setWithout(true)
        run(true)
      },
      dismiss: () => setError(null),
    },
  }
  const stage = prompter.scrollRef.current?.closest('.tp-stage')
  return (
    <>
      <Controls {...props} recorder={inHands} />
      {typeof starting === 'number' && stage
        ? createPortal(
            <div className="tp-countdown" role="status" aria-live="polite">
              {starting}
            </div>,
            stage,
          )
        : null}
    </>
  )
}
