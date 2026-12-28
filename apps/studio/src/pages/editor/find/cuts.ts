/**
 * WHAT WAS CUT FROM ANY PAGE OF THE PROJECT, for Find in project (ADR 0259 point 2): read from each page's
 * own tray, once until a tray changes, and put into the page that is open. The tray it came from keeps it,
 * as a piece of film put into another edit stays in the first one's bin; a cut of the open page goes back
 * where it was, as from the tray itself.
 *
 * Precedent: `reference/patterns/words-found-across-the-project.md`.
 */
import { useMemo } from 'react'
import { withParts } from '@katib/core/copyParts'
import type { Place } from '@katib/core/projectPlaces'
import { formatFor } from '@katib/packs'
import { errorNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import type { Cut } from '@/shared/persistence/cutsStore'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import type { TypeActs } from '../typeParts'

/** The trays of the project's pages, each read the first time it is asked for. */
export function useCuts(): (pageId: string) => readonly Cut[] {
  const { cuts } = useStudio()
  return useMemo(() => {
    const read = new Map<string, readonly Cut[]>()
    return (pageId) => read.get(pageId) ?? read.set(pageId, cuts(pageId)).get(pageId)!
  }, [cuts])
}

export const cutOf = (cutsOn: (pageId: string) => readonly Cut[], { pageId, text }: Place): Cut | undefined =>
  text.kind === 'cut' ? cutsOn(pageId).find(({ id }) => id === (text.path[1] as { id: string }).id) : undefined

/** What is done with a cut, and the word for it: back where it was, or into the page that is open. */
export function usePutCut(acts: TypeActs | undefined): (cut: Cut) => { label: string; put: () => void } {
  const { activeDocument, restoreCut, changeDocument, showNotice } = useStudio()
  const { cuts } = useStudioStorage()
  return (cut) => {
    if (cut.docId === activeDocument?.id)
      return {
        label: 'Restore',
        put: () => {
          const stopped = restoreCut(cut.id)
          if (stopped === null) acts?.goToSection(cut.docId, cut.section.id)
          else showNotice(errorNotice(stopped))
        },
      }
    return {
      label: 'Insert into the writing',
      put: () => {
        if (!activeDocument) return
        // Every part one removal took, in the order they stood.
        const parts = cuts.listCuts(cut.docId).filter(({ cutAt }) => cutAt === cut.cutAt).reverse()
        const about = {
          passageLinks: parts.flatMap(({ passageLinks = [] }) => passageLinks),
          links: parts.flatMap(({ links = [] }) => links),
          heldBeats: parts.flatMap(({ heldBeats = [] }) => heldBeats),
          breathMarks: parts.flatMap(({ breathMarks = [] }) => breathMarks),
        }
        const after = acts?.caret()?.sectionId
        let put = ''
        void changeDocument(activeDocument.id, (page) => {
          const made = withParts(page, about, parts.map(({ section }) => section), formatFor(page.formatId), after, () => crypto.randomUUID())
          put = made.id
          return made.page
        }).then(() => acts?.goToSection(activeDocument.id, put))
      },
    }
  }
}
