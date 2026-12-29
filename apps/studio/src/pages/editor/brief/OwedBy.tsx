/**
 * THE PAGES THAT OWE A LINE OF MUST SAY, in the Inspector while the Brief is up and on the line's own screen on
 * a phone (ADR 0259 point 6): each with whether it says the line, and a press goes to it.
 *
 * Precedent: `reference/patterns/a-line-and-the-pieces-that-owe-it.md`.
 */
import { projectTypeIdOf } from '@katib/core'
import { briefProfileFor, projectTypeFor, type BriefProfile } from '@katib/packs'
import { Bidi } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { titleOf } from '../find/placeRows'
import { useType } from '../typeParts'
import { usePiecesOwing } from './mustSay'
import './mustSay.css'

/** For the Inspector, of the project that is open. */
export function OwedByLine({ line }: { line: string }) {
  const { activeProject } = useStudio()
  const profile = briefProfileFor(projectTypeFor(activeProject ? projectTypeIdOf(activeProject) : null).briefProfileId)
  return profile ? <OwedBy profile={profile} line={line} /> : null
}

export function OwedBy({ profile, line, phone = false }: { profile: BriefProfile; line: string; phone?: boolean }) {
  const { pieces, ready } = usePiecesOwing(profile, line)
  const goTo = useType()?.acts.goToSection
  if (!ready) return null
  const rows = pieces.map(({ doc, says }) => ({ doc, says, name: titleOf(doc), open: () => doc.sections[0] && goTo?.(doc.id, doc.sections[0].id) }))
  if (phone)
    return rows.length === 0 ? null : (
      <ListGroup heading="Asked of">
        {rows.map(({ doc, says, name, open }) => (
          <ListRow key={doc.id} title={name} detail={says ? 'Said' : <span className="br-not-said">Not said</span>} chevron onPress={open} />
        ))}
      </ListGroup>
    )
  return (
    <section className="ed-insp-card" aria-label="Must say">
      <h3 className="w-card-title ed-insp-card-title">Must say</h3>
      <p className="br-owed__line">
        <Bidi className="w-body-sm">{line.trim()}</Bidi>
      </p>
      {rows.length === 0 ? <p className="w-empty">No page is asked for it.</p> : null}
      {rows.map(({ doc, says, name, open }) => (
        <button key={doc.id} type="button" className="ed-insp-row br-owed" onClick={open}>
          <Bidi className="w-value">{name}</Bidi>
          <span className={says ? 'w-meta' : 'w-meta br-not-said'}>{says ? 'Said' : 'Not said'}</span>
        </button>
      ))}
    </section>
  )
}
