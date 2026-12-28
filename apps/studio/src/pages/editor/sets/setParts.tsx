/** What a set brings to the page (ADR 0262 SU-2), in the project of its jokes. */
import { useEffect } from 'react'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { useType, type TypeParts } from '../typeParts'
import { OnStage, ON_STAGE } from './OnStage'
import { printList } from './printList'
import { SetFacts, PRINT } from './SetFacts'
import { SetSidebar } from './SetSidebar'
import { SetVersion } from './SetVersion'
import { SetView } from './SetView'
import { placeOf } from './stagePlace'
import { useSet } from './useSet'

const VIEW = 'type.set'

/** On stage, and up again by itself where the page was lost while she was on. */
function Over() {
  const acts = useType()?.acts
  const { viewState } = useStudioStorage()
  const id = useStudio().activeDocument?.id
  useEffect(() => {
    if (id === undefined || !placeOf(viewState, id)?.up) return
    // A phone opens on the project's screen, and closing the stage is to the set.
    acts?.goToView(id, VIEW)
    acts?.showOver(ON_STAGE)
    // Once, as the set opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])
  return acts?.over === ON_STAGE ? <OnStage /> : acts?.over === PRINT ? <Print onDone={() => acts.showOver(null)} /> : null
}

/** Print list from the menus, once the jokes have been read. */
function Print({ onDone }: { onDone: () => void }) {
  const set = useSet()
  const ready = set?.ready
  useEffect(() => {
    if (!set || !ready) return
    onDone()
    printList(set.name, set.rows)
    // One press, one sheet.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])
  return null
}

export const PARTS: TypeParts = {
  views: { [VIEW]: { title: 'Set', View: SetView, Facts: SetFacts, Version: SetVersion } },
  Sidebar: SetSidebar,
  Over,
  commands: (acts, studio) => {
    const on = {
      visible: () => acts.view === VIEW,
      enabled: () => studio().activeDocument?.sections.some(({ standsFor }) => standsFor) === true,
      whyDisabled: () => 'This set has no jokes.',
    }
    return [
      { ...on, id: 'type.document.onstage', label: ON_STAGE, menu: ['View'], group: 'lenses', run: () => acts.showOver(ON_STAGE) },
      { ...on, id: 'type.document.print', label: PRINT, menu: ['File'], group: 'export', run: () => acts.showOver(PRINT) },
    ]
  },
}
