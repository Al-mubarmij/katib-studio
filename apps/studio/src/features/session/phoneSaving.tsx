/**
 * A PHONE SAVES AS IT CHANGES (ADR 0247 point 7; the owner, 2026-09-26: "Save automatically"),
 * AND KEEPS VERSIONS BY THE SHARED PROJECT'S RULE (ADR 0236 §4). `StudioProvider` draws this
 * only under 600px and fetches it then, so the desk's start never carries it (ADR 0129). It
 * draws one thing, the alert for a save that failed or a guard that refused (the phone design's
 * Part 9, mock 85): said once, with its ways on, where the desk raises a banner.
 *
 * A save runs two seconds after the writing stops, through the same save as ⌘S, ten seconds
 * after the first unsaved change at the latest, and at once when the page goes out of sight (the
 * phone locked, another app in front). Those saves keep a
 * version only once their first change has stood `HISTORY_EVERY_MS`, the figure the shared
 * project's server writes its history on, so an hour of typing does not push the writer's
 * history out of the store's fifty. Leaving the document, or the page going out of sight,
 * keeps one for whatever was saved since the last, and so does the window growing past a
 * phone's width, where this part goes.
 */
import { useEffect, useRef, useState } from 'react'
import { HISTORY_EVERY_MS, type StudioDocument } from '@katib/core'
import { Alert } from '@/shared/phone/Alert'

/**
 * How long the writing rests before a phone saves it: long enough that a typing run is one
 * save, not one per word. A shared project's own change time is at most every three seconds
 * (ADR 0236, S-6a); this stays inside it.
 */
const SAVE_AFTER_A_PAUSE_MS = 2000

/**
 * The longest a change waits while the writing never rests (ACCT-5; the grounding's Part 5,
 * 5.1 A): Hocuspocus' `maxDebounce`, 10 seconds, beside its `debounce` of 2.
 */
const SAVE_AT_THE_LATEST_MS = 10_000

/** What the provider asks of a phone's versions (`StudioProvider`'s save and its ways out). */
export interface PhoneVersions {
  /** A save after a pause wrote `doc`: it waits for its version, or takes it now when due. */
  hold: (doc: StudioDocument) => void
  /** Keep what waits as a version now, if anything does. */
  keepWaiting: () => void
  /** A version now holds `docId`'s saved changes (or every document's): nothing waits. */
  forget: (docId?: string) => void
}

/** What the alert says, in the provider's words: its buttons in reading order, the last the
 *  way out that loses nothing. A button with no `run` only closes it. */
export interface PhoneAlertWords {
  title: string
  message: string
  buttons: readonly { label: string; run?: () => void }[]
}

export interface PhoneSavingProps {
  /** The open document while it has changes a phone may save, else null: each edit restarts the pause. */
  pausedEdit: StudioDocument | null
  /** Save after a pause. */
  save: () => void
  /** The page went out of sight. */
  onHidden: () => void
  /** Keep `doc` as a version, on top of the version its document sits on. */
  keep: (doc: StudioDocument) => void
  /** Hand the provider what it asks of the versions, and take it back on the way out. */
  register: (versions: PhoneVersions | null) => void
  /** The alert to show, while there is one. */
  alert: PhoneAlertWords | null
  /** A button of the alert was pressed: it comes down. */
  onAnswered: () => void
}

export default function PhoneSaving({ pausedEdit, save, onHidden, keep, register, alert, onAnswered }: PhoneSavingProps) {
  // When the first change not yet saved was made: the ceiling counts from it.
  const unsavedSince = useRef<number | null>(null)
  useEffect(() => {
    if (!pausedEdit) {
      unsavedSince.current = null
      return
    }
    const now = Date.now()
    unsavedSince.current ??= now
    const atTheLatest = unsavedSince.current + SAVE_AT_THE_LATEST_MS - now
    const timer = setTimeout(save, Math.max(0, Math.min(SAVE_AFTER_A_PAUSE_MS, atTheLatest)))
    return () => clearTimeout(timer)
  }, [pausedEdit, save])

  useEffect(() => {
    const onChange = () => {
      if (document.visibilityState === 'hidden') onHidden()
    }
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [onHidden])

  // What was saved since the last version: the document as last saved, and when the first of
  // those changes was saved; `dueAt` is when its version is kept if nothing keeps it sooner.
  const waitingRef = useRef<{ doc: StudioDocument; since: number } | null>(null)
  const [dueAt, setDueAt] = useState<number | null>(null)
  const keepRef = useRef(keep)
  useEffect(() => {
    keepRef.current = keep
  })
  const keepWaitingRef = useRef(() => {})
  useEffect(() => {
    const forget = (docId?: string) => {
      if (docId !== undefined && waitingRef.current?.doc.id !== docId) return
      waitingRef.current = null
      setDueAt(null)
    }
    const keepWaiting = () => {
      const waiting = waitingRef.current
      if (!waiting) return
      forget()
      keepRef.current(waiting.doc)
    }
    keepWaitingRef.current = keepWaiting
    register({
      hold: (doc) => {
        const now = Date.now()
        const since = waitingRef.current?.doc.id === doc.id ? waitingRef.current.since : now
        waitingRef.current = { doc, since }
        if (now - since >= HISTORY_EVERY_MS) keepWaiting()
        else setDueAt(since + HISTORY_EVERY_MS)
      },
      keepWaiting,
      forget,
    })
    return () => {
      keepWaiting()
      register(null)
    }
  }, [register])

  useEffect(() => {
    if (dueAt === null) return
    const timer = setTimeout(() => keepWaitingRef.current(), Math.max(0, dueAt - Date.now()))
    return () => clearTimeout(timer)
  }, [dueAt])

  return (
    <Alert
      open={alert !== null}
      title={alert?.title ?? ''}
      message={alert?.message}
      buttons={(alert?.buttons ?? []).map((button, index, all) => ({
        label: button.label,
        cancel: index === all.length - 1,
        onPress: () => {
          onAnswered()
          button.run?.()
        },
      }))}
    />
  )
}
