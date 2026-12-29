/** Which set was told: its jokes come with it, and what is said of a joke already stays (`toldAs`). */
import { projectIdOf } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { useWrites } from '@/shared/projectLimit'
import { isSet } from './gigActs'
import type { OpenGig } from './useGig'

export function SetSelect({ id, gig }: { id: string; gig: OpenGig }) {
  const { documents, activeProject, readDocument } = useStudio()
  const edits = useWrites()
  const sets = documents.filter((doc) => isSet(doc.formatId) && projectIdOf(doc) === activeProject?.id)
  const { set } = gig
  const choose = async (chosen: string) => {
    const doc = chosen === '' || chosen === set?.id ? undefined : await readDocument(chosen)
    if (doc) gig.tellSet(doc)
  }
  return (
    <select id={id} className="w-value ed-insp-select gg-select" value={set?.id ?? ''} {...edits.choose((event) => void choose(event.target.value))}>
      {set ? null : <option value="">None</option>}
      {/* The name it had, where it has gone since. */}
      {set && !sets.some((one) => one.id === set.id) ? <option value={set.id}>{set.title.trim() || 'Untitled set'}</option> : null}
      {sets.map((one) => (
        <option key={one.id} value={one.id}>
          {one.title.trim() || 'Untitled set'}
        </option>
      ))}
    </select>
  )
}
