/**
 * REHEARSE TIMINGS on the Teleprompter (VD-8, ADR 0257): what the desk's controls
 * (`RehearsalBar.tsx`) and a phone's (`pages/phone/phoneRehearsal.tsx`) both draw over. The clock
 * and what each act does to it are core's (`rehearsal.ts`, where the seam for recording the read
 * is); this hands it the time of day and the script, moves the script, hears the keys, and keeps
 * the times or not.
 *
 * RECORD THE READ (VD-9) is this rehearsal with a recorder handed to it (`Recording.tsx`). Every
 * act that would start the clock asks the recorder first (`started`), and while there is no
 * microphone yet the clock stands; the recorder starts it (`run`) when there is.
 *
 * Precedent: `reference/patterns/timing-a-rehearsal.md` (PowerPoint's Rehearse Timings), and
 * `reference/patterns/recording-a-read.md` (its Record Slide Show).
 */
import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState, type RefObject } from 'react'
import {
  beginRehearsal,
  dayOf,
  elapsedMs,
  endSection,
  formatSeconds,
  goToRehearsed,
  pauseRehearsal,
  repeatSection,
  resumeRehearsal,
  totalSeconds,
  withRead,
  type Rehearsal,
} from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { infoNotice } from '@/features/session/notice'
import { roleLimit } from '@/features/sharing/roleLimits'
import { answerKey, keyAnswered } from '@/shared/answeredKeys'
import type { Prompter } from '../TeleprompterLens'
import type { RehearsalMove } from '../teleprompterView'

/** What the script and a phone's full screen reach: a heading goes to its section, a tap on a
 *  phone's text pauses, and its Escape and Back close. */
export interface RehearsalActs {
  goTo: (sectionId: string) => void
  pauseOrResume: () => void
  close: () => void
  /** The recorder starts the clock, or stops it. */
  run: (on: boolean) => void
}

/** Why there is nothing to record with, and the ways on. */
export interface MicrophoneTrouble {
  title: string
  line: string
  /** Null where asking again cannot help. */
  again: (() => void) | null
  without: () => void
  dismiss: () => void
}

/** The recorder, as the rehearsal and its controls see it (`Recording.tsx`). */
export interface RecorderInHand {
  /** The microphone is being asked for, or three, two, one is counted. */
  starting: boolean
  /** The microphone went away by itself, and has not been taken again. */
  lost: boolean
  trouble: MicrophoneTrouble | null
  /** The writer went on without a microphone: the times go on, and nothing is recorded. */
  off: boolean
  /** The document has a recording, which a new one takes the place of. */
  replaces: boolean
  /** Whether there is a microphone to start the clock with now. Where there is not, it is asked
   *  for, and the clock started when it comes. */
  ready: () => boolean
  /** Not yet: the count ends, and nothing starts. */
  hold: () => void
  follow: (rehearsal: Rehearsal, over: boolean) => void
  /** Keeps the sound of the sections ended; `timed` when their times were kept too. */
  keep: (ended: Rehearsal['ended'], timed: boolean) => Promise<void>
}

export interface RehearsalProps {
  prompter: Prompter
  onMove: (to: RehearsalMove) => void
  /** Filled while the rehearsal is up. */
  acts: RefObject<RehearsalActs | null>
  /** A phone's full screen, which hears Escape itself. */
  phone?: boolean
  /** The read is recorded too. */
  recorder?: RecorderInHand
}

/** How often the times are drawn again. What they say is the time of day, not a count of these. */
const DRAW_MS = 250
/** The room between the head of the script's text and the section brought to it. */
const HEADROOM = 8

const whole = (ms: number) => Math.floor(ms / 1000)
/** A clock that would run, held at where it starts while there is nothing to record with. */
const ifReady = (rehearsal: Rehearsal, ready: boolean): Rehearsal => (ready ? rehearsal : { ...rehearsal, since: null })

export function useRehearsal({ prompter, onMove, acts, phone = false, recorder }: RehearsalProps) {
  const { activeDocument, applyDocumentOperation, openDocument, liveRole, liveMe, showNotice } = useStudio()
  const { blocks, scrollRef, setTimed } = prompter
  // The sections with something to read; the others are passed over.
  const parts = blocks.filter((block) => block.lines.length > 0).map((block) => block.sectionId)
  const [rehearsal, setRehearsal] = useState<Rehearsal>(() => ifReady(beginRehearsal(parts[0] ?? '', Date.now()), !recorder))
  const [asking, setAsking] = useState(false)
  const [, draw] = useReducer((n: number) => n + 1, 0)
  const settled = useRef(false)
  const limit = roleLimit(liveRole, 'edit')
  const documentId = activeDocument?.id ?? ''

  const { at } = rehearsal
  const place = parts.indexOf(at)
  const last = place === parts.length - 1
  const running = rehearsal.since !== null
  const times = parts.flatMap((id) => rehearsal.ended[id] ?? [])

  useLayoutEffect(() => {
    setTimed(at)
    return () => setTimed(null)
  }, [at, setTimed])

  // The section comes to the head of the text, under whatever bar stands over it. An effect and not
  // a layout effect: the script is drawn after these controls, so its box is not there before.
  useEffect(() => {
    const scroller = scrollRef.current
    const block = scroller?.querySelectorAll<HTMLElement>('.tp-block')[blocks.findIndex(({ sectionId }) => sectionId === at)]
    if (!scroller || !block) return
    const bar = scroller.closest('.phone-prompter')?.querySelector('.phone-prompter__top')?.getBoundingClientRect().bottom
    scroller.scrollTop += block.getBoundingClientRect().top - Math.max(scroller.getBoundingClientRect().top, bar ?? 0) - HEADROOM
    // Only a new part moves the script (`take`); a word changed in it does not.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rehearsal.take, scrollRef])

  // A section cut by someone else while it is read: the one now in its place.
  const placed = useRef(0)
  useEffect(() => {
    if (place >= 0) placed.current = place
    else if (parts.length > 0) setRehearsal((now) => goToRehearsed(now, parts[Math.min(placed.current, parts.length - 1)]!, Date.now()))
  }, [place, parts])

  // Another document opened in this one's place: this rehearsal is over.
  const [startedOn] = useState(documentId)
  useEffect(() => {
    if (documentId !== startedOn) onMove('prompter')
  }, [documentId, startedOn, onMove])

  useEffect(() => {
    if (!running) return
    const timer = setInterval(draw, DRAW_MS)
    document.addEventListener('visibilitychange', draw)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', draw)
    }
  }, [running])

  const recorderRef = useRef(recorder)
  recorderRef.current = recorder
  /** Asked before the clock starts, by whatever starts it. */
  const started = useCallback(() => recorderRef.current?.ready() ?? true, [])
  useEffect(() => recorderRef.current?.follow(rehearsal, asking), [rehearsal, asking])

  const goTo = useCallback(
    (id: string) => {
      const ready = started()
      setRehearsal((now) => ifReady(goToRehearsed(now, id, Date.now()), ready))
    },
    [started],
  )
  const end = () => endSection(rehearsal, activeDocument?.sections.find((section) => section.id === at)?.body ?? '', Date.now())
  /** The question, or back to the Teleprompter where no section has a time. */
  const ask = (ended: Rehearsal) => {
    setRehearsal(ended)
    if (Object.keys(ended.ended).length > 0) setAsking(true)
    else onMove('prompter')
  }
  const next = () => (last ? ask(end()) : setRehearsal(ifReady(goToRehearsed(end(), parts[place + 1]!, Date.now()), started())))
  const previous = () => {
    if (place > 0) goTo(parts[place - 1]!)
  }
  const pauseOrResume = useCallback(() => {
    if (recorderRef.current?.starting) return recorderRef.current.hold()
    const ready = started()
    setRehearsal((now) => (now.since === null ? ifReady(resumeRehearsal(now, Date.now()), ready) : pauseRehearsal(now, Date.now())))
  }, [started])
  const run = useCallback((on: boolean) => setRehearsal((now) => (on ? resumeRehearsal : pauseRehearsal)(now, Date.now())), [])
  const repeat = () => {
    const ready = started()
    setRehearsal((now) => ifReady(repeatSection(now, Date.now()), ready))
  }
  const close = () => ask(last ? end() : pauseRehearsal(rehearsal, Date.now()))

  const keep = () => {
    if (settled.current) return
    settled.current = true
    const timed = limit === null
    if (timed) applyDocumentOperation((doc) => withRead(doc, rehearsal.ended, dayOf(Date.now()), liveMe ?? undefined))
    const kept = () => {
      // Answered: the question goes now, and not when the Outline has been fetched.
      setAsking(false)
      onMove(timed ? 'outline' : 'prompter')
    }
    if (recorder) void recorder.keep(rehearsal.ended, timed).then(kept)
    else kept()
  }
  const leave = () => {
    if (settled.current) return
    settled.current = true
    onMove('prompter')
  }

  // The newest of everything, for a key and for the way out.
  const now = { next, previous, pauseOrResume, close, asking, rehearsal, limit, goTo, first: parts[0], recorder }
  const latest = useRef(now)
  latest.current = now

  useEffect(() => {
    acts.current = { goTo, pauseOrResume, run, close: () => latest.current.close() }
    return () => {
      acts.current = null
    }
  }, [acts, goTo, pauseOrResume, run])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const on = latest.current
      // The question has the keyboard: the app's own shortcuts stand aside, as for every window.
      const over = on.asking || !!on.recorder?.trouble
      if (over) event.stopPropagation()
      if (over || keyAnswered(event) || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (event.key === 'Escape') {
        if (phone) return
        answerKey(event)
        on.close()
        return
      }
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return
      const scroller = scrollRef.current
      // A line of the section being read, whose language has its own size.
      const line = scroller ? parseFloat(getComputedStyle(scroller.querySelector('.tp-line--current') ?? scroller).lineHeight) : 0
      switch (event.key) {
        case ' ':
          // A control with the keyboard on it answers for itself.
          if (target?.closest('button, a')) return
          on.pauseOrResume()
          break
        case 'ArrowRight':
        case 'PageDown':
        case ']':
          if (!event.repeat) on.next()
          break
        case 'ArrowLeft':
        case 'PageUp':
        case '[':
          if (!event.repeat) on.previous()
          break
        case 'Home':
          if (on.first) on.goTo(on.first)
          break
        case 'ArrowUp':
          scroller?.scrollBy(0, -line)
          break
        case 'ArrowDown':
          scroller?.scrollBy(0, line)
          break
        default:
          return
      }
      answerKey(event)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [phone, scrollRef])

  // Gone to another view, or another document, with times not yet answered for: offered once.
  useEffect(
    () => () => {
      const { rehearsal: left, limit: why, recorder: recorded } = latest.current
      const timed = why === null
      if (settled.current || !(timed || recorded) || Object.keys(left.ended).length === 0) return
      const on = dayOf(Date.now())
      showNotice({
        ...infoNotice(recorded ? 'Recording stopped.' : 'Rehearsal stopped.'),
        action: {
          label: recorded ? 'Keep it' : 'Keep timings',
          run: () => {
            void recorded?.keep(left.ended, timed)
            if (!timed) return
            let here = false
            const give = () =>
              applyDocumentOperation((doc) => {
                here = doc.id === documentId
                return here ? withRead(doc, left.ended, on, liveMe ?? undefined) : doc
              })
            give()
            void (here ? Promise.resolve() : openDocument(documentId).then(give)).then(() => {
              if (here) onMove('outline')
            })
          },
        },
      })
    },
    // Heard once, as this goes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const time = Date.now()
  const total = formatSeconds(times.reduce((sum, { seconds }) => sum + seconds, 0))
  return {
    ready: place >= 0,
    place: `Section ${place + 1} of ${parts.length}`,
    title: blocks.find((block) => block.sectionId === at)?.header || 'Untitled section',
    section: formatSeconds(whole(elapsedMs(rehearsal, time))),
    total: formatSeconds(totalSeconds(rehearsal, time)),
    paused: !running && !recorder?.starting,
    recorder,
    /** Said beside the clock while it stands, and while it records. */
    status: asking || recorder?.starting ? '' : running ? (recorder && !recorder.off ? 'Recording' : '') : recorder?.lost ? 'The microphone stopped.' : 'Paused',
    /** The dot: red, grey, or none without a recorder. */
    dot: recorder && !recorder.off ? running : null,
    atFirst: place <= 0,
    asking,
    name: recorder ? 'Record the read' : 'Rehearse timings',
    question: recorder ? 'Keep this recording?' : 'Keep these timings?',
    result: [
      times.length === parts.length
        ? `The total time was ${total}.`
        : `The total time for ${times.length} of ${parts.length} sections was ${total}.`,
      ...(limit && recorder ? [limit, 'Only the recording can be kept.'] : []),
      ...(recorder?.replaces ? ['It takes the place of the last one.'] : []),
    ].join(' '),
    /** Nothing here can be kept, and why, in the role's shipped words. */
    refused: recorder ? null : limit,
    next,
    previous,
    pauseOrResume,
    repeat,
    close,
    keep,
    leave,
    back: () => setAsking(false),
  }
}

export type RehearsalInHand = ReturnType<typeof useRehearsal>
