/**
 * THE STUDIO OPENS WHERE ITS WRITER LEFT IT (ADR 0262): the document they were in, in a project or in
 * the Notebook, and otherwise the Library. An address that names something else, as a project's link does,
 * is followed instead. `/?new=note` is the home-screen icon's New note (`webManifest.ts`).
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { isHomeProject } from '@katib/core'
import type { AccountState } from '@/features/account/react/useAccountState'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'

export const LEFT_AT = 'katib.leftAt'

interface Place {
  documentId?: string
  /** The project's id on the account, where it is there. */
  sharedId?: string
  home?: boolean
}

/** Long enough to read a project from this device's copy or the account; then the Library. */
const AT_MOST = 6000

/** Is the writer still on the way back to it? */
export function useWhereTheyLeft({ status, known }: Pick<AccountState, 'status' | 'known'>, openShared: (sharedId: string, documentId?: string) => void): boolean {
  const { viewState } = useStudioStorage()
  const studio = useStudio()
  const { view, activeDocument, activeProject, homeShown, documents, loadingLibrary } = studio
  const [place] = useState((): Place | null => {
    const { pathname, search, hash } = window.location
    if (pathname !== '/' || (search !== '' && search !== '?new=note') || hash !== '') return null
    if (search !== '') return {}
    try {
      return JSON.parse(viewState.get(LEFT_AT) ?? '') as Place
    } catch {
      return null
    }
  })
  const [onTheWay, setOnTheWay] = useState(place !== null)
  const started = useRef(false)
  const signedIn = status.kind === 'signed-in'

  useEffect(() => {
    if (!onTheWay || started.current || place === null || loadingLibrary) return
    // The Notebook may be the account's: who is signed in is known first.
    if ((place.sharedId !== undefined || place.home) && (!known || signedIn !== studio.signedIn)) return
    started.current = true
    const arrived = () => setOnTheWay(false)
    if (place.documentId === undefined && !place.home) {
      window.history.replaceState(window.history.state, '', '/')
      void studio.startNote().finally(arrived)
    } else if (place.home && place.documentId === undefined) void studio.openHome().finally(arrived)
    else if (place.sharedId !== undefined && signedIn) {
      if (place.home) studio.showHomeUnder()
      openShared(place.sharedId, place.documentId)
      setTimeout(arrived, AT_MOST)
    } else if (documents.some(({ id }) => id === place.documentId)) {
      if (place.home) studio.showHomeUnder()
      void studio.openDocument(place.documentId!).finally(arrived)
    } else arrived()
  }, [onTheWay, place, loadingLibrary, known, signedIn, documents, studio, openShared])
  useEffect(() => {
    if (view === 'editor' || studio.accessEndedFor) setOnTheWay(false)
  }, [view, studio.accessEndedFor])

  // A note nothing was typed in is no place to come back to: the Notebook is.
  const documentId = activeDocument?.id
  const kept = useMemo(() => documentId !== undefined && documents.some(({ id }) => id === documentId), [documents, documentId])
  const atHome = view === 'editor' ? activeProject !== null && isHomeProject(activeProject) : homeShown
  const now = JSON.stringify(
    view === 'editor' && kept ? { documentId, sharedId: activeProject?.sharedId, ...(atHome ? { home: true } : {}) } : atHome ? { home: true } : null,
  )
  useEffect(() => {
    if (!onTheWay) viewState.set(LEFT_AT, now)
  }, [onTheWay, now, viewState])
  return onTheWay && view !== 'editor'
}
