/**
 * THE WAY BACK TO THE PROJECT THIS ONE WAS COPIED FROM (ADR 0259 point 13): where it is now, of the writer's own
 * in this browser or on the account, and the page or the fact that opens there.
 */
import { useEffect, useRef, useState } from 'react'
import type { CameFrom } from '@katib/core/cameFrom'
import { useAccountContext } from '@/features/account/react/AccountContext'
import { useStudio } from '@/features/session/StudioProvider'
import { useOpenSharedProject } from '@/features/sharing/react/useOpenSharedProject'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { want } from './wanted'

/** Its name today, or the one it had where it is gone; and the press that opens it, or none. */
export function useTheFirst(from: CameFrom, at: { page: string } | { fact: string }): { title: string; open: (() => void) | null } {
  const { projects, documents, openProject, activeProject } = useStudio()
  const { live } = useStudioStorage()
  const account = useAccountContext()
  const openShared = useOpenSharedProject(account)
  const me = account.status.kind === 'signed-in' ? account.status.person.id : null
  const own = projects.find(({ id, sharedId }) => id === from.id && sharedId === undefined)
  const [there, setThere] = useState<{ id: string; title: string; pages: readonly string[] } | null>(null)
  const isOwn = own !== undefined
  useEffect(() => {
    if (isOwn || me === null) return setThere(null)
    let gone = false
    void live.copiedDocuments(me).then(
      (all) => {
        const its = all.filter(({ sharedId, project }) => (from.sharedId === undefined ? project.id === from.id : sharedId === from.sharedId))
        if (!gone) setThere(its[0] ? { id: its[0].sharedId, title: its[0].project.title, pages: its.map(({ document }) => document.id) } : null)
      },
      () => {},
    )
    return () => {
      gone = true
    }
  }, [from, isOwn, me, live])
  const page = 'page' in at ? at.page : undefined
  const latest = useRef({ openProject, openShared })
  latest.current = { openProject, openShared }
  const going = (go: () => void) => () => {
    want('fact' in at && activeProject ? { fact: at.fact, notIn: activeProject.id } : null)
    go()
  }
  if (own) {
    const is = page !== undefined && documents.some(({ id }) => id === page)
    return { title: own.title, open: going(() => void latest.current.openProject(own.id, is ? page : undefined)) }
  }
  // On the account, and not on this device yet: the account opens it, or says why it cannot.
  const id = there?.id ?? (me === null ? undefined : from.sharedId)
  if (id === undefined) return { title: from.title, open: null }
  return { title: there?.title ?? from.title, open: going(() => latest.current.openShared(id, page !== undefined && there?.pages.includes(page) ? page : undefined)) }
}
