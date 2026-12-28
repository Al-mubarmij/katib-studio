import { lazy, Suspense, useEffect } from 'react'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { useType, type TypeParts } from '../typeParts'
import { NotebookBar } from './NotebookBar'
import { NotebookSidebar } from './NotebookSidebar'
import { nextOf, outOf } from './noteActs'
import { MOVE, noteCommands } from './noteRows'
import { hadOpen } from './openOld'

const MoveWindow = lazy(() => import('./MoveWindow'))

function Over() {
  const acts = useType()?.acts
  const storage = useStudioStorage()
  const openId = useStudio().activeDocument?.id
  useEffect(() => {
    if (openId !== undefined) hadOpen(openId)
  }, [openId])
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
  commands: noteCommands((studio) => nextOf(studio.activeDocument?.id, outOf(studio))),
}
