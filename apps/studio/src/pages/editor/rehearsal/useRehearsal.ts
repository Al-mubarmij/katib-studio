/**
 * REHEARSE TIMINGS on the Teleprompter (VD-8, ADR 0257): what the desk's controls
 * (`RehearsalBar.tsx`) and a phone's (`pages/phone/phoneRehearsal.tsx`) both draw over. The clock
 * and what each act does to it are core's (`rehearsal.ts`, where the seam for recording the read
 * is); this hands it the time of day and the script, moves the script, hears the keys, and keeps
 * the times or not.
 *
 * Precedent: `reference/patterns/timing-a-rehearsal.md` (PowerPoint's Rehearse Timings).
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
}

export interface RehearsalProps {
  prompter: Prompter
  onMove: (to: RehearsalMove) => void
  /** Filled while the rehearsal is up. */
  acts: RefObject<RehearsalActs | null>
  /** A phone's full screen, which hears Escape itself. */
  phone?: boolean
}

/** How often the times are drawn again. What they say is the time of day, not a count of these. */
const DRAW_MS = 250
/** The room between the head of the script's text and the section brought to it. */
const HEADROOM = 8

const whole = (ms: number) => Math.floor(ms / 1000)

export function useRehearsal({ prompter, onMove, acts, phone = false }: RehearsalProps) {
  const { activeDocument, applyDocumentOperation, openDocument, liveRole, liveMe, showNotice } = useStudio()
  const { blocks, scrollRef, setTimed, settingsOpen, setSettingsOpen } = prompter
  // The sections with something to read; the others are passed over.
  const parts = blocks.filter((block) => block.lines.length > 0).map((block) => block.sectionId)
  const [rehearsal, setRehearsal] = useState<Rehearsal>(() => beginRehearsal(parts[0] ?? '', Date.now()))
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

  const goTo = useCallback((id: string) => setRehearsal((now) => goToRehearsed(now, id, Date.now())), [])
  const end = () => endSection(rehearsal, activeDocument?.sections.find((section) => section.id === at)?.body ?? '', Date.now())
  /** The question, or back to the Teleprompter where no section has a time. */
  const ask = (ended: Rehearsal) => {
    setRehearsal(ended)
    if (Object.keys(ended.ended).length > 0) setAsking(true)
    else onMove('prompter')
  }
  const next = () => (last ? ask(end()) : setRehearsal(goToRehearsed(end(), parts[place + 1]!, Date.now())))
  const previous = () => {
    if (place > 0) goTo(parts[place - 1]!)
  }
  const pauseOrResume = useCallback(
    () => setRehearsal((now) => (now.since === null ? resumeRehearsal : pauseRehearsal)(now, Date.now())),
    [],
  )
  const repeat = () => setRehearsal((now) => repeatSection(now, Date.now()))
  const close = () => ask(last ? end() : pauseRehearsal(rehearsal, Date.now()))

  const keep = () => {
    settled.current = true
    applyDocumentOperation((doc) => withRead(doc, rehearsal.ended, dayOf(Date.now()), liveMe ?? undefined))
    onMove('outline')
  }
  const leave = () => {
    settled.current = true
    onMove('prompter')
  }

  // The newest of everything, for a key and for the way out.
  const now = { next, previous, pauseOrResume, close, asking, settingsOpen, rehearsal, limit, goTo, first: parts[0] }
  const latest = useRef(now)
  latest.current = now

  useEffect(() => {
    acts.current = { goTo, pauseOrResume, close: () => latest.current.close() }
    return () => {
      acts.current = null
    }
  }, [acts, goTo, pauseOrResume])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const on = latest.current
      // The question has the keyboard: the app's own shortcuts stand aside, as for every window.
      if (on.asking) event.stopPropagation()
      if (on.asking || keyAnswered(event) || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (event.key === 'Escape') {
        if (phone) return
        answerKey(event)
        if (on.settingsOpen) setSettingsOpen(false)
        else on.close()
        return
      }
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return
      const scroller = scrollRef.current
      const line = scroller ? parseFloat(getComputedStyle(scroller).lineHeight) : 0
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
  }, [phone, scrollRef, setSettingsOpen])

  // Gone to another view, or another document, with times not yet answered for: offered once.
  useEffect(
    () => () => {
      const { rehearsal: left, limit: why } = latest.current
      if (settled.current || why !== null || Object.keys(left.ended).length === 0) return
      const on = dayOf(Date.now())
      showNotice({
        ...infoNotice('Rehearsal stopped.'),
        action: {
          label: 'Keep timings',
          run: () => {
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
    paused: !running,
    atFirst: place <= 0,
    asking,
    /** Why the times cannot be kept here, in the role's shipped words. */
    limit,
    result:
      times.length === parts.length
        ? `The total time was ${total}.`
        : `The total time for ${times.length} of ${parts.length} sections was ${total}.`,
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
