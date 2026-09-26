/**
 * A PHONE SAVES AS IT CHANGES (ADR 0247 point 7; the owner, 2026-09-26: "Save automatically"),
 * AND KEEPS VERSIONS BY THE SHARED PROJECT'S RULE (ADR 0236 §4). `StudioProvider` draws this
 * only under 600px and fetches it then, so the desk's start never carries it (ADR 0129). It
 * draws nothing.
 *
 * A save runs two seconds after the writing stops, through the same save as ⌘S, and at once
 * when the page goes out of sight (the phone locked, another app in front). Those saves keep a
 * version only once their first change has stood `HISTORY_EVERY_MS`, the figure the shared
 * project's server writes its history on, so an hour of typing does not push the writer's
 * history out of the store's fifty. Leaving the document, or the page going out of sight,
 * keeps one for whatever was saved since the last, and so does the window growing past a
 * phone's width, where this part goes.
 */
import { useEffect, useRef, useState } from 'react'
import { HISTORY_EVERY_MS, type StudioDocument } from '@katib/core'

/**
 * How long the writing rests before a phone saves it: long enough that a typing run is one
 * save, not one per word. A shared project's own change time is at most every three seconds
 * (ADR 0236, S-6a); this stays inside it.
 */
const SAVE_AFTER_A_PAUSE_MS = 2000

/** What the provider asks of a phone's versions (`StudioProvider`'s save and its ways out). */
export interface PhoneVersions {
  /** A save after a pause wrote `doc`: it waits for its version, or takes it now when due. */
  hold: (doc: StudioDocument) => void
  /** Keep what waits as a version now, if anything does. */
  keepWaiting: () => void
  /** A version now holds `docId`'s saved changes (or every document's): nothing waits. */
  forget: (docId?: string) => void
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
}

export default function PhoneSaving({ pausedEdit, save, onHidden, keep, register }: PhoneSavingProps) {
  useEffect(() => {
    if (!pausedEdit) return
    const timer = setTimeout(save, SAVE_AFTER_A_PAUSE_MS)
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

  return null
}
