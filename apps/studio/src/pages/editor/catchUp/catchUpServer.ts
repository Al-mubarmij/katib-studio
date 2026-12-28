/**
 * WHAT CATCH UP ASKS OF THE SERVER (ADR 0259 point 7): when this person last opened each page of a
 * shared project, and who wrote in each since.
 *
 * WHEN A PAGE WAS OPENED is read once for as long as the studio stands open, before the server is
 * told of any page opened now, so a list read in the morning does not empty as it is read. A page
 * leaves "Changed" when the person goes to it; the page that stood open as the project opened stays
 * on the list until then.
 *
 * Offline, or signed out, the server is told nothing and the list has no "Changed": the questions, the
 * mentions and the suggestions are read from the pages.
 */
import { useEffect, useSyncExternalStore } from 'react'
import type { CatchUpAnswer } from '@/features/sharing/sharingClient'

interface Held {
  answer: CatchUpAnswer | null
  /** Its clock against this device's. */
  ahead: number
  /** The pages gone to since, each with when it was left, or null while it is on the screen. */
  goneTo: Map<string, number | null>
  /** The page that stood open as the project opened, until it is left. */
  standing: string | null | undefined
}

const projects = new Map<string, Held>()
const listeners = new Set<() => void>()
let turn = 0
const tell = () => {
  turn += 1
  for (const listener of listeners) listener()
}
const listen = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}
const client = () => import('@/features/sharing/sharingClient')

const heldOf = (sharedId: string): Held => {
  let held = projects.get(sharedId)
  if (!held) projects.set(sharedId, (held = { answer: null, ahead: 0, goneTo: new Map(), standing: undefined }))
  return held
}

const asking = new Map<string, Promise<void>>()
/** Ask the server again. */
export function refresh(sharedId: string): Promise<void> {
  const now = asking.get(sharedId)
  if (now) return now
  const asked = client()
    .then(({ fetchCatchUp }) => fetchCatchUp(sharedId))
    .then((answer) => {
      if (!answer) return
      const held = heldOf(sharedId)
      const before = held.answer
      // The times as they stood at first, and what was written since the earliest of them: the server
      // counts from the times it has now.
      const wrote = new Map([...(before?.wrote ?? []), ...answer.wrote].map((one) => [`${one.documentId} ${one.userId}`, one]))
      held.answer = { ...answer, opened: before?.opened ?? answer.opened, wrote: [...wrote.values()] }
      held.ahead = answer.now - Date.now()
      tell()
    })
    .catch(() => undefined)
    .finally(() => asking.delete(sharedId))
  asking.set(sharedId, asked)
  return asked
}

/** What the server said of a project, asked for the first time it is wanted, null until then; and a
 *  number that changes with it. */
export function useServerAnswer(sharedId: string | null): readonly [Held | null, number] {
  const now = useSyncExternalStore(listen, () => turn)
  useEffect(() => {
    if (sharedId !== null && !projects.get(sharedId)?.answer) void refresh(sharedId)
  }, [sharedId])
  return [sharedId === null ? null : (projects.get(sharedId) ?? null), now]
}

/** When this person last opened a page, by the server's clock, as the list reads it: null for one to
 *  leave out. One never opened is read from the earliest time of the project, and with none of those,
 *  the first time anybody opens it, nothing is new. */
export function openedAt({ answer, goneTo }: Held, pageId: string): number | null {
  if (goneTo.has(pageId)) return goneTo.get(pageId)!
  const times = Object.values(answer?.opened ?? {})
  return answer?.opened[pageId] ?? (times.length > 0 ? Math.min(...times) : null)
}

/* ---- telling it ------------------------------------------------------------------------- */

const toTell = new Map<string, Set<string>>()
/** This person has a page open now. The page left and the page come to go in one request. */
export function open(sharedId: string, pageId: string): void {
  const waiting = toTell.get(sharedId)
  if (waiting) return void waiting.add(pageId)
  const pages = new Set([pageId])
  toTell.set(sharedId, pages)
  // Never before the times were read, which this changes.
  void Promise.all([client(), projects.get(sharedId)?.answer ? null : refresh(sharedId)])
    .then(([{ tellOpened }]) => {
      if (projects.get(sharedId)?.answer) tellOpened(sharedId, [...pages])
    })
    .catch(() => undefined)
    .finally(() => toTell.delete(sharedId))
}

/** This person looks at a page, `null` for none, until what this answers is called. */
export function look(sharedId: string, pageId: string | null): () => void {
  const held = heldOf(sharedId)
  if (held.standing === undefined) held.standing = pageId
  else if (pageId !== null && held.standing !== pageId) {
    held.goneTo.set(pageId, null)
    tell()
  }
  if (pageId === null) return () => undefined
  open(sharedId, pageId)
  return () => {
    if (held.goneTo.has(pageId)) {
      held.goneTo.set(pageId, Date.now() + held.ahead)
      tell()
    }
    held.standing = null
    open(sharedId, pageId)
  }
}

/** A question whose person was reminded a moment ago. */
export function wasReminded(sharedId: string, commentId: string, personId: string, at: number): void {
  const held = heldOf(sharedId)
  if (!held.answer) return
  held.answer = { ...held.answer, reminded: { ...held.answer.reminded, [`${commentId} ${personId}`]: at } }
  tell()
}
