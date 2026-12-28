/**
 * CATCH UP, for every type of project (ADR 0259 point 7): a view, the first row of the project tree,
 * and the first rows of a phone's project screen. It joins the open type's own parts at their one seam
 * (`typeParts.ts`) with the answers to a page (`answers/answerParts.ts`), once a project has somebody
 * else in it or a page of it has a question (`EditorPage`). What draws the list is a chunk of its own,
 * fetched when it is first shown; where it cannot be had, the page it stands on goes on without it.
 */
import { useEffect, useSyncExternalStore, type ComponentProps } from 'react'
import { partNotLoaded } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import type { TypeParts } from '../typeParts'
import type { CatchUpTop, CatchUpView } from './catchUpList'
import { CATCH_UP } from './catchUpRow'
import { StillOpen } from './StillOpen'

const fetchList = () => import('./catchUpList')
let list: Awaited<ReturnType<typeof fetchList>> | null = null
const listeners = new Set<() => void>()
const listen = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/** The list's parts, or null until they are here. */
function useList(onLost?: () => void) {
  const here = useSyncExternalStore(listen, () => list)
  useEffect(() => {
    if (list) return
    void fetchList().then((parts) => {
      list = parts
      for (const listener of listeners) listener()
    }, onLost)
    // Asked for once each time it is shown.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return here
}

function View(props: ComponentProps<typeof CatchUpView>) {
  const { showNotice } = useStudio()
  const here = useList(() => showNotice(partNotLoaded()))
  return here ? <here.CatchUpView {...props} /> : <p className="app-shell__view-loading">Opening…</p>
}
function Facts() {
  const here = useList()
  return here && <here.CatchUpFacts />
}
function Top(props: ComponentProps<typeof CatchUpTop>) {
  const here = useList()
  return here && <here.CatchUpTop {...props} />
}

export const withCatchUp = (parts: TypeParts): TypeParts => ({
  ...parts,
  Top,
  StillOpen,
  views: { ...parts.views, [CATCH_UP]: { title: 'Catch up', View, Facts } },
})
