/**
 * THE PLACE CHOSEN IN FIND IN PROJECT, in the Inspector (ADR 0258 point 13): the facts of its page, as
 * its type draws them beside the page itself, then the words of the part and the way in.
 *
 * Precedent: `reference/patterns/words-found-across-the-project.md`, in the Inspector's own rows.
 */
import { capCount, capSentence, type LengthCap, type Section, type StudioDocument } from '@katib/core'
import { documentWordFor, formatFor, projectTypeFor } from '@katib/packs'
import { autoDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { useWrites } from '@/shared/projectLimit'
import { Row } from '../typeViews/facts'
import { useType, type TypePage } from '../typeParts'
import { useFetched } from '../useFetched'
import { usePutCut } from './cuts'
import { goToPlace } from './goToPlace'
import { titleOf } from './placeRows'
import { useFind } from './useFind'

const said = (word: string) => word.charAt(0).toLocaleUpperCase('en') + word.slice(1)
const loadPasted = () => import('../calendar/asPasted')

/** How long the part is against its limit, X's counted as X counts. */
function useLength(page: StudioDocument | undefined, section: Section | undefined, cap: LengthCap | undefined): string | undefined {
  const { activeProject } = useStudio()
  const pasted = useFetched(cap?.countedIn === 'x', loadPasted)
  if (!page || !section || !cap) return undefined
  if (cap.countedIn !== 'x') return capSentence(capCount(section.body, cap), cap.unit)
  return pasted ? capSentence(pasted.countPasted(page, activeProject, section, cap), cap.unit) : undefined
}

export function FindFacts({ push }: { push?: (page: TypePage) => void }) {
  const find = useFind()
  const type = useType()
  const edits = useWrites()
  const putCut = usePutCut(type?.acts)
  const row = find.selected
  const page = row ? find.pageOf(row.place.pageId) : undefined
  const section = page?.sections.find(({ id }) => id === row?.place.text.sectionId)
  const format = page && formatFor(page.formatId)
  const length = useLength(page, section, format?.structureTemplate.find(({ role }) => role === section?.role)?.cap)
  if (!row)
    return push ? (
      <ListGroup>
        <ListRow title="No place selected." className="phone-item--none" />
      </ListGroup>
    ) : (
      <p className="w-empty">No place selected.</p>
    )
  const rows = (type?.parts.rows ?? []).filter(({ at }) => at === 'document')
  const facts = page && format ? rows.map(({ Row: Fact }, at) => <Fact key={at} document={page} format={format} section={null} tempo={0} push={push} />) : null
  if (push) return page ? <ListGroup heading={titleOf(page)} typedHeading>{facts}</ListGroup> : null
  const { place, where, name } = row
  const cut = find.cutOf(place)
  const act = cut && putCut(cut)
  const words = cut?.section.body.trim() || (place.text.kind === 'material' ? place.line : place.text.text)
  const heading = [where || name, row.row].filter(Boolean).join(', ')
  return (
    <>
      {page && format ? (
        <section className="ed-insp-card" aria-label={titleOf(page)} key={page.id}>
          <h3 className="w-card-title ed-insp-card-title">{said(documentWordFor(projectTypeFor(null), format))}</h3>
          <p className="w-subject fp-title" {...autoDir(titleOf(page))}>
            {titleOf(page)}
          </p>
          <Row label="Where">
            <span className="w-value ed-insp-val">{format.label}</span>
          </Row>
          {facts}
        </section>
      ) : null}
      <section className="ed-insp-card" aria-label={heading}>
        <h3 className="w-card-title ed-insp-card-title">{heading}</h3>
        <p className="w-body-sm fp-words" {...autoDir(words)}>
          {words}
        </p>
        {length ? (
          <Row label="Length">
            <span className="w-value ed-insp-val">{length}</span>
          </Row>
        ) : null}
        <div className="fp-acts">
          <button type="button" className="ed-control" onClick={() => type && goToPlace(type.acts, place, page)}>
            Open
          </button>
          {act ? (
            <button type="button" className="ed-control" {...edits.press(act.put)}>
              {act.label}
            </button>
          ) : null}
        </div>
      </section>
    </>
  )
}
