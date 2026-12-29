/**
 * TWO NAMES THAT ARE ONE ROOM (ADR 0262 SU-3): "Cellar Door" and "The Cellar Door", or its name in the other
 * script. Nothing is guessed: she says so, and every gig and every set to be told there takes the name chosen.
 * One Undo takes it back.
 *
 * Precedent: `reference/patterns/two-names-into-one.md`.
 */
import { projectIdOf, type StudioDocument } from '@katib/core'
import { isSamePlace, sameName } from '@katib/core/nights'
import { errorNotice, infoNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { useWrites } from '@/shared/projectLimit'
import { MenuButton } from '../typeViews/MenuButton'
import { isSet } from './gigActs'
import type { OpenGig } from './useGig'

const SAME = 'Same place as…'

export function SamePlace({ gig }: { gig: OpenGig }) {
  const { documents, activeProject, readDocument, actOnPages, showNotice } = useStudio()
  const edits = useWrites()
  const { title } = gig.gig
  const others = gig.nights.places.filter((place) => !isSamePlace(place, title))
  if (!title.trim() || others.length === 0) return null
  const join = async (to: string) => {
    const sets = await Promise.all(documents.filter((doc) => isSet(doc.formatId) && projectIdOf(doc) === activeProject?.id).map(({ id }) => readDocument(id)))
    const acted = await actOnPages(sameName(gig.nights.gigs, sets.filter((set): set is StudioDocument => set !== undefined), title, to))
    if (acted.failed.length > 0) {
      acted.travel(true)
      return showNotice(errorNotice('Sorry, that could not be changed.'))
    }
    showNotice({ ...infoNotice(`“${title.trim()}” is now “${to}”.`), action: { label: 'Undo', run: () => void acted.travel(true) } })
  }
  return (
    <MenuButton name={SAME} items={() => others.map((place) => edits.row({ kind: 'action', id: place, label: place, run: () => void join(place) }))}>
      {SAME}
    </MenuButton>
  )
}
