/**
 * WHAT CATCH UP HOLDS NOW (ADR 0259 point 7), worked out in one place while the project is open
 * (`CatchUp`, drawn nowhere) and read by the view, the Inspector, a phone's project screen and Hand
 * off's lines. Kept nowhere: every line is read again from the pages, their suggestions and what the
 * server says of who opened and wrote what (`catchUpServer.ts`).
 */
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { catchUp, changedSince, type PageChanged, type PageRead, type Question, type Waiting } from '@katib/core/catchUp'
import type { DocumentSummary, StudioDocument } from '@katib/core'
import { isOver, minuteIn, untilsOf, type Until } from '@katib/core/lastDay'
import { timeZoneOf } from '@katib/core/posts'
import { factsOf, pageOfFact } from '@katib/core/projectFacts'
import { may } from '@katib/core/sharedProject/roles'
import { pageSuggestions, type PageSuggestion } from '@katib/core/sharedProject/suggestions'
import type { Node as PMNode } from 'prosemirror-model'
import { useStudio } from '@/features/session/StudioProvider'
import { useSuggestionBoard } from '@/features/sharing/suggestionBoard'
import { useCompactShell } from '@/shared/useCompactShell'
import { useStudioStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
import { useType } from '../typeParts'
import { useHeldPages } from '../typeViews/heldPages'
import { stageIn } from '@/shared/outWords'
import { CATCH_UP, ROW } from './catchUpRow'
import { look, open, openedAt, refresh, useServerAnswer } from './catchUpServer'

export interface Caught {
  projectId: string | null
  /** Its id on the server, or null in a project of the writer's own. */
  sharedId: string | null
  /** By their ids, and the facts somebody said something of, each read as a page is (`pageOfFact`). */
  pages: ReadonlyMap<string, StudioDocument>
  forYou: readonly Waiting[]
  fromOthers: readonly Question[]
  changed: readonly PageChanged[]
  /** What the pages changed since: when this person was last here. */
  since: number | null
  /** The accounts in the project, once the server has said. */
  members: ReadonlySet<string> | null
  /** The places whose words have a last day, on the pages that have not gone out, for whoever may put them back. */
  untils: readonly HeldUntil[]
  /** The last days that are over, by the project's clock. */
  over: ReadonlySet<string>
  /** Every page has been read. */
  ready: boolean
}
export interface HeldUntil {
  page: StudioDocument
  until: Until
}

const NOTHING: Caught = { projectId: null, sharedId: null, pages: new Map(), forYou: [], fromOthers: [], changed: [], since: null, members: null, untils: [], over: new Set(), ready: false }
let caught = NOTHING
/** The line the Inspector shows, by its key. */
let selected: string | null = null
const listeners = new Set<() => void>()
const listen = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}
const set = (next: Caught) => {
  caught = next
  for (const listener of listeners) listener()
}

export const useCaught = () => useSyncExternalStore(listen, () => caught)
export const useSelected = () => useSyncExternalStore(listen, () => selected)
export const select = (key: string | null) => {
  if (key === selected) return
  selected = key
  for (const listener of listeners) listener()
}

const read = new WeakMap<PMNode, readonly PageSuggestion[]>()
/** The suggestions on a page of a shared project, open or not. */
export function suggestionsOn(live: StudioStorage['live'], pageId: string): readonly PageSuggestion[] {
  const doc = live.manuscript(pageId)?.now().doc
  if (!doc) return []
  let found = read.get(doc)
  if (!found) read.set(doc, (found = pageSuggestions(doc)))
  return found
}

/** When the list's own words begin: the last time this person was here, or, where a page changed
 *  before that and has not been gone to, the time that page was opened. */
function sinceOf(changed: readonly PageChanged[], opened: Record<string, number>, at: (pageId: string) => number | null): number | null {
  if (changed.length === 0) return null
  const last = Math.max(...Object.values(opened))
  return changed.every((page) => page.at > last) ? last : Math.min(...changed.map(({ pageId }) => at(pageId) ?? last))
}

/** What waits once their day is over, a line to each: the places that go back in one press, by their last day, and
 *  each one that was written again since, which is the writer's to choose. */
export function dueLines(due: readonly HeldUntil[]): (readonly HeldUntil[])[] {
  const byDay = new Map<string, HeldUntil[]>()
  for (const one of due) if (!isAgain(one)) byDay.set(one.until.ends, [...(byDay.get(one.until.ends) ?? []), one])
  return [...[...byDay].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, held]) => held), ...due.filter(isAgain).map((one) => [one])]
}
/** The places whose day is over. */
export const overIn = ({ untils, over }: Pick<Caught, 'untils' | 'over'>): HeldUntil[] => untils.filter(({ until }) => over.has(until.ends))
/** The words there now are the writer's own since. */
export const isAgain = ({ until }: HeldUntil): boolean => until.changed || until.gone

/** How often the clock is looked at while some words have a last day. */
const LOOK_AGAIN = 20_000
/** The last days that are over, in one string: the same one until another ends. */
function useOver(untils: readonly HeldUntil[], zone: string | undefined): string {
  const ends = [...new Set(untils.map(({ until }) => until.ends))].sort().join(' ')
  const read = () => (ends === '' ? '' : ends.split(' ').filter((one) => isOver(one, minuteIn(zone, new Date()))).join(' '))
  const [, look] = useState('')
  useEffect(() => {
    if (ends === '') return
    const again = () => look(read())
    const timer = setInterval(again, LOOK_AGAIN)
    document.addEventListener('visibilitychange', again)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', again)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `read` is these two
  }, [ends, zone])
  return read()
}

/** `onPhone`: a page is what a phone shows. */
export function CatchUp({ onPhone }: { onPhone: boolean }) {
  const { activeProject, activeDocument, liveRole, liveMe, liveWithoutAccount } = useStudio()
  const { view, tellTree } = useType()!.acts
  const compact = useCompactShell()
  // The page looked at, or none while a view or a phone's project screen is.
  const page = view === null && (!compact || onPhone) ? (activeDocument?.id ?? null) : null
  const current = view === CATCH_UP
  const { live } = useStudioStorage()
  const sharedId = liveRole === null ? null : (activeProject?.sharedId ?? null)
  const openId = activeDocument?.id
  const wanted = useCallback((_: string, row: DocumentSummary) => sharedId !== null || row.asks === true || row.until !== undefined || row.id === openId, [sharedId, openId])
  const { projectId, pages, ready } = useHeldPages(wanted)
  const facts = factsOf(activeProject)
  const [server, turn] = useServerAnswer(sharedId)
  const board = useSuggestionBoard()
  // A visitor with no account is nobody a question can wait for.
  const me = liveWithoutAccount ? null : (liveMe?.id ?? null)
  const edits = liveRole === null || may(liveRole, 'edit')

  const untils = useMemo(() => (edits && (sharedId === null || me !== null) ? pages.flatMap((one) => (stageIn(one)?.out ? [] : untilsOf(one).map((until): HeldUntil => ({ page: one, until })))) : []), [pages, edits, me, sharedId])
  const overNow = useOver(untils, timeZoneOf(activeProject) ?? undefined)

  const now = useMemo((): Caught => {
    if (sharedId !== null && me === null) return { ...NOTHING, projectId, sharedId }
    const over = new Set(overNow.split(' ').filter(Boolean))
    const said = facts.filter(({ comments }) => comments?.length).map(pageOfFact)
    const reads = [...pages, ...said].map((one): PageRead => ({ page: one, suggestions: sharedId === null || one.formatId === '' ? [] : suggestionsOn(live, one.id) }))
    const answer = server?.answer ?? null
    const members = answer && new Set(answer.people.map(({ userId }) => userId))
    const at = (pageId: string) => (server ? openedAt(server, pageId) : null)
    // What somebody who comments writes is a suggestion, which has a line of its own.
    const comments = new Set(answer?.people.flatMap(({ role, userId }) => (role === 'commenter' ? [userId] : [])))
    const wrote = answer?.wrote.flatMap(({ documentId, ...one }) => (comments.has(one.userId) ? [] : [{ ...one, pageId: documentId }])) ?? []
    const changed = me === null || !answer ? [] : changedSince(pages, me, at, wrote)
    return {
      projectId,
      sharedId,
      pages: new Map([...pages, ...said].map((one) => [one.id, one])),
      ...catchUp(reads, { id: sharedId === null ? null : me, edits }, members),
      changed,
      since: answer && sinceOf(changed, answer.opened, at),
      members,
      untils,
      over,
      ready,
    }
    // `board` and `turn` say that a suggestion or the server's answer changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, sharedId, me, edits, pages, facts, ready, live, server, turn, board, untils, overNow])

  // The tree is drawn again only when what it shows changes, not with each letter typed.
  const told = useRef('')
  useEffect(() => {
    set(now)
    if (!now.ready) return
    const due = overIn(now)
    const pages = new Set([...[...now.forYou, ...now.fromOthers, ...now.changed].map(({ pageId }) => pageId), ...due.map(({ page }) => page.id)])
    const count = now.forYou.length + dueLines(due).length || undefined
    // Somebody who writes alone and has asked nothing has no row.
    const key = sharedId === null && pages.size === 0 && now.untils.length === 0 && !current ? '' : [current, count, ...[...pages].sort()].join()
    if (key === told.current) return
    told.current = key
    tellTree(key === '' ? null : { row: { ...ROW, current, ...(count && { count }) }, pages })
  }, [now, sharedId, current, tellTree])
  useEffect(
    () => () => {
      told.current = ''
      set(NOTHING)
      tellTree(null)
    },
    [projectId, tellTree],
  )

  useEffect(() => (sharedId === null ? undefined : look(sharedId, page)), [sharedId, page])
  const shown = useRef(page)
  shown.current = page
  // Told as the window is hidden, and read again as it is come back to.
  useEffect(() => {
    if (sharedId === null) return
    const onChange = () => {
      if (document.visibilityState === 'visible') void refresh(sharedId)
      else if (shown.current !== null) open(sharedId, shown.current)
    }
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [sharedId])
  return null
}
