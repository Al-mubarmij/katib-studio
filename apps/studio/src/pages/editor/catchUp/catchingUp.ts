/**
 * WHAT IS IN CATCH UP, WORKED OUT (ADR 0259 point 7) while a project is open, from its pages, its
 * suggestions and what the server says, and told to the tree and to the list (`caught.ts`).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { catchUp, changedSince, type PageChanged, type PageRead } from '@katib/core/catchUp'
import type { DocumentSummary } from '@katib/core'
import { isOver, minuteIn, untilsOf } from '@katib/core/lastDay'
import { withMoved } from '@katib/core/movedDay'
import { timeZoneOf } from '@katib/core/posts'
import { factsOf, pageOfFact } from '@katib/core/projectFacts'
import { may } from '@katib/core/sharedProject/roles'
import { useStudio } from '@/features/session/StudioProvider'
import { useSuggestionBoard } from '@/features/sharing/suggestionBoard'
import { stageIn } from '@/shared/outWords'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { useCompactShell } from '@/shared/useCompactShell'
import { useType } from '../typeParts'
import { useHeldPages } from '../typeViews/heldPages'
import { CATCH_UP, ROW } from './catchUpRow'
import { look, open, openedAt, refresh, useServerAnswer } from './catchUpServer'
import { dueLines, NOTHING, overIn, set, suggestionsOn, type Caught, type HeldUntil } from './caught'
/** When the list's own words begin: the last time this person was here, or, where a page changed
 *  before that and has not been gone to, the time that page was opened. */
function sinceOf(changed: readonly PageChanged[], opened: Record<string, number>, at: (pageId: string) => number | null): number | null {
  if (changed.length === 0) return null
  const last = Math.max(...Object.values(opened))
  return changed.every((page) => page.at > last) ? last : Math.min(...changed.map(({ pageId }) => at(pageId) ?? last))
}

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

  // A day that changes on a page is told by the server alone: it is asked again, a moment after.
  const whens = sharedId === null ? '' : pages.map(({ id, day, hour }) => `${id} ${day ?? ''} ${hour ?? ''}`).join()
  const asked = useRef<string | null>(null)
  useEffect(() => {
    if (sharedId === null || !ready) return
    if (asked.current === null) return void (asked.current = whens)
    if (asked.current === whens) return
    const timer = setTimeout(() => {
      asked.current = whens
      void refresh(sharedId)
    }, 1000)
    return () => clearTimeout(timer)
  }, [sharedId, ready, whens])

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
    const waits = catchUp(reads, { id: sharedId === null ? null : me, edits }, members)
    // What has gone out is made and answered, wherever its day stands.
    const waiting = { forYou: waits.forYou, changed: me === null || !answer ? [] : changedSince(pages, me, at, wrote) }
    const { forYou, changed } =
      me === null || !answer
        ? waiting
        : withMoved(waiting, pages.filter((one) => !stageIn(one)?.out), { id: me, name: answer.people.find(({ userId }) => userId === me)?.name ?? '' }, answer.people.map(({ name }) => name), at, answer.moved)
    return {
      projectId,
      sharedId,
      pages: new Map([...pages, ...said].map((one) => [one.id, one])),
      forYou,
      fromOthers: waits.fromOthers,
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
  const told = useRef<string | null>(null)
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
      told.current = null
      set(NOTHING)
      tellTree(undefined)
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
