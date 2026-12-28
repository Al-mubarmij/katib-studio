import { lazy, Suspense } from 'react'
import { useType, type TypeParts } from '../typeParts'
import { NotebookBar } from './NotebookBar'
import { NotebookSidebar } from './NotebookSidebar'
import { nextOf, outOf } from './noteActs'
import { MOVE, noteCommands } from './noteRows'

const MoveWindow = lazy(() => import('./MoveWindow'))

function Over() {
  const acts = useType()?.acts
  return acts?.over === MOVE ? (
    <Suspense fallback={null}>
      <MoveWindow acts={acts} />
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
