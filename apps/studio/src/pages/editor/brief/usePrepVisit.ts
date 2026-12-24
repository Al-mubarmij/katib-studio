/**
 * WHERE THE WRITER IS WITH A PREP SHEET (ADR 0257 VD-20): the sheet shows in the Brief's place, an
 * entry of it takes them to its own page or to another project's document, and Back brings the sheet
 * again with what they ticked. Anywhere else they go lets it go, so the Brief next opens on its
 * fields. It lasts the visit and is never kept.
 */
import { useEffect, useMemo, useRef } from 'react'
import type { SaidPlace, WordsPlace } from '@katib/core'
import type { ProjectBarBack } from '../ProjectBar'
import type { PrepVisit } from './usePrepSheet'

export interface HeldPrep {
  visit: PrepVisit
  /** The document that was open under the sheet. */
  from: { documentId: string; sharedId?: string }
  /** What is to show now: the sheet, or the entry's place (`placeOf`). */
  at: string
  /** The words to go to once their document is open. */
  words?: WordsPlace
}

/** What fills the middle, as one string: the document, the view over it, and what the view is at. */
export const placeOf = (documentId: string, view: string | null, within: string | null = null) => `${documentId}/${view ?? ''}/${within ?? ''}`

export interface PrepVisitInput {
  held: HeldPrep | null
  setHeld: (change: HeldPrep | null | ((was: HeldPrep | null) => HeldPrep | null)) => void
  documentId: string | undefined
  sharedId: string | undefined
  /** `placeOf` what shows now. */
  now: string
  /** On a phone, the project's own screen shows, which is away from the sheet. */
  away: boolean
  showBrief: () => void
  openDocument: (id: string) => Promise<void>
  openShared: ((sharedId: string, documentId: string) => void) | undefined
  /** The shared project a document is in now, or undefined for one of this device's own. */
  homeOf: (documentId: string) => Promise<string | undefined>
  goTo: (place: WordsPlace) => void
}

export function usePrepVisit({ held, setHeld, documentId, sharedId, now, away, showBrief, openDocument, openShared, homeOf, goTo }: PrepVisitInput) {
  const sheet = held && placeOf(held.from.documentId, 'brief')
  const arrived = useRef<string | null>(null)
  /** A project of this device's own may have moved to the account since it was read here, as each
   *  does at sign-in, and its documents went with it: so where one is now is asked at the press. */
  const open = async (id: string, itsSharedId: string | undefined) => {
    const home = itsSharedId ?? (await homeOf(id))
    if (home !== undefined && openShared) openShared(home, id)
    else await openDocument(id)
  }

  useEffect(() => {
    if (!held) return
    if (away) {
      setHeld(null)
    } else if (now === held.at) {
      if (arrived.current !== held.at && held.words) goTo(held.words)
      arrived.current = held.at
    } else if (arrived.current === held.at) {
      setHeld(null)
    } else if (held.at === sheet && documentId === held.from.documentId) {
      // Back in the document the sheet was over, whose opening closed every view.
      showBrief()
    } else if (held.at !== sheet && now !== sheet && !held.at.startsWith(`${held.from.documentId}/`) && documentId === held.from.documentId) {
      // The place's document never opened, and the writer went on elsewhere in this one.
      setHeld(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- what shows is what moves it; the ways to go are read as they stand
  }, [held, now, away, documentId])

  const at = held && held.at !== sheet && now === held.at ? held : null
  const back = useMemo<ProjectBarBack | undefined>(
    () =>
      at
        ? {
            label: 'Prep sheet',
            accessibleName: 'Back to Prep sheet',
            onBack: () => {
              setHeld({ visit: at.visit, from: at.from, at: placeOf(at.from.documentId, 'brief') })
              if (documentId !== at.from.documentId) void open(at.from.documentId, at.from.sharedId)
              else showBrief()
            },
          }
        : undefined,
    // eslint-disable-next-line react-hooks/exhaustive-deps -- as the effect above
    [at, documentId],
  )

  return {
    visit: held && now === sheet ? held.visit : null,
    onVisit: (visit: PrepVisit | null) => {
      setHeld(visit && documentId !== undefined ? { visit, from: { documentId, sharedId }, at: placeOf(documentId, 'brief') } : null)
    },
    /** The sheet is left for an entry's place, which `go` opens. */
    leaveFor: (entry: string, at: string, go: () => void) => {
      setHeld((was) => was && { ...was, visit: { ...was.visit, entry }, at })
      go()
    },
    leaveForPlace: (place: SaidPlace, entry: string) => {
      setHeld((was) => was && { ...was, visit: { ...was.visit, entry }, at: placeOf(place.documentId, null), words: place })
      void open(place.documentId, place.sharedId)
    },
    /** Back to the sheet, while the writer is at a place gone to from it. */
    back,
  }
}
