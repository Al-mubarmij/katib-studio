/**
 * What a rename leaves as it is, under the act on a name's page, its row in the list and its record on a phone
 * (ADR 0259 point 8): before the press, while the rename waits, and after it, for what is still there.
 *
 * Precedent: `reference/patterns/what-a-change-passed-over.md`.
 */
import { useMemo } from 'react'
import { projectBriefOf, type LexiconEntry } from '@katib/core'
import { searchedBrief } from '@katib/core/projectPlaces'
import { useStudio } from '@/features/session/StudioProvider'
import { goToPlace } from '../find/goToPlace'
import { NotChanged } from '../find/NotChanged'
import type { PlaceRow } from '../find/placeRows'
import { useKnown } from '../find/useKnown'
import { useHeldPages } from '../typeViews/heldPages'
import { notRenamed, putThere } from './passedByRename'
import type { TermActs } from './termActs'
import type { TermJob } from './termPlaces'

const everyPage = () => true

export function NotRenamed({ entry, acts, goTo, phone = false, onLeave }: { entry: LexiconEntry; acts: TermActs; goTo: NonNullable<TermJob['acts']>; phone?: boolean; onLeave?: () => void }) {
  const { activeProject, projectBrief } = useStudio()
  const { pages, ready } = useHeldPages(everyPage)
  const { known, profile } = useKnown(pages)
  const { from, to } = acts.renames(entry)!
  const fields = profile && ((activeProject && projectBriefOf(activeProject)) ?? projectBrief).fields
  const rows = useMemo(() => (ready ? notRenamed(pages, searchedBrief(fields ?? {}), from, to, known) : []), [ready, pages, fields, from, to, known])
  const ticked = acts.ticked(entry)
  return (
    <NotChanged
      rows={rows}
      phone={phone}
      isTicked={({ place }) => ticked.some(({ id }) => id === place.id)}
      put={({ place }: PlaceRow) => putThere(place, from, to)}
      onTick={({ place }, on) => acts.tick(entry, on ? [...ticked, place] : ticked.filter(({ id }) => id !== place.id))}
      onOpen={({ place }) => {
        onLeave?.()
        goToPlace(goTo, place, known.pages.get(place.pageId))
      }}
    />
  )
}
