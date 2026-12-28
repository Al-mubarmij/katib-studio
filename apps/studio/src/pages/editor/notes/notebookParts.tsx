import { lazy, Suspense, useEffect } from 'react'
import { NOTE_PARTS } from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { useType, type TypeParts } from '../typeParts'
import { NotebookBar } from './NotebookBar'
import { NotebookSidebar } from './NotebookSidebar'
import { DAY_ROW } from './dayRow'
import { nextOf, outOf } from './noteActs'
import { CALENDAR, CALENDAR_VIEW, POINTS, READ_VIEW } from './noteWords'
import { DAY, MOVE, noteCommands, PART, putIn } from './noteRows'
import { OpenDay, preloadPicker } from './noteDay'
import { hadOpen } from './openOld'

const MoveWindow = lazy(() => import('./MoveWindow'))
const NoteCalendar = lazy(() => import('./NoteCalendar'))
const ReadSeveral = lazy(() => import('./ReadSeveral'))
const Points = lazy(() => import('./Points'))

function Over() {
  const acts = useType()?.acts
  const storage = useStudioStorage()
  const openId = useStudio().activeDocument?.id
  useEffect(() => {
    if (openId !== undefined) hadOpen(openId)
  }, [openId])
  useEffect(preloadPicker, [])
  if (acts?.over === DAY && openId !== undefined) return <OpenDay id={openId} onDone={() => acts.showOver(null)} />
  if (acts?.over === POINTS)
    return (
      <Suspense fallback={null}>
        <Points acts={acts} />
      </Suspense>
    )
  const part = NOTE_PARTS.find(({ typeId }) => acts?.over === `${PART}${typeId}`)
  if (acts && part)
    return (
      <Suspense fallback={null}>
        <MoveWindow to={{ title: part.label, typeId: part.typeId }} onClose={() => acts.showOver(null)} onMove={(to) => putIn(acts, part, 'projectId' in to ? to.projectId : null)} />
      </Suspense>
    )
  return acts?.over === MOVE && openId !== undefined ? (
    <Suspense fallback={null}>
      <MoveWindow onClose={() => acts.showOver(null)} onMove={(to) => void import('./moveNote').then(({ moveNotes }) => moveNotes(acts.studio, storage, [openId], to))} />
    </Suspense>
  ) : null
}

/** The Notebook's own parts of the page (ADR 0262). */
export const PARTS: TypeParts = {
  Sidebar: NotebookSidebar,
  Bar: NotebookBar,
  Over,
  views: { [CALENDAR_VIEW]: { title: CALENDAR, View: NoteCalendar }, [READ_VIEW]: { title: 'Teleprompter', View: ReadSeveral } },
  rows: [DAY_ROW],
  commands: noteCommands((studio) => nextOf(studio.activeDocument?.id, outOf(studio))),
}
