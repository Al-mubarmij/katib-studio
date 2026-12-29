/**
 * WHO ANSWERED A PAGE, a person to a line: what they said, how much of it their yes stands on now, and
 * when. In the Answers card and a phone's Properties (`AnswersCard.tsx`), and for the post pressed in a
 * campaign's Calendar, where what a person asked for is said under it, since its page is not open.
 *
 * Precedent: Google Docs' approvals pane (`reference/patterns/an-approval.md`).
 */
import type { StudioDocument } from '@katib/core'
import { answerers, answersTo, writtenUnits, type Answerer } from '@katib/core/answers'
import { samePictures } from '@katib/core/pictures'
import { formatFor } from '@katib/packs'
import { autoDir, Bidi } from '@katib/ui'
import { ListRow } from '@/shared/phone/rows'
import { answeredWhen } from './answering'
import './answers.css'

/** `of` is null for a page of a picture and no words that is another now. */
const said = ({ approved, asked, last }: Answerer, of: number | null, whole: boolean): string =>
  asked ? 'Asked for a change' : last.verdict?.said === 'change' ? 'Changed since they asked' : approved === of ? 'Approved' : approved === 0 || whole ? 'Changed since approved' : `${approved} of ${of} approved`

/** `words` says what they wrote with it. `whole`: an answer is to all of it or to none, as one to a fact is. */
export function AnsweredBy({ document: page, phone, words = false, whole = false }: { document: StudioDocument; phone: boolean; words?: boolean; whole?: boolean }) {
  const format = formatFor(page.formatId)
  const written = writtenUnits(page, format).length
  const partsOf = ({ last }: Answerer) => (written > 0 || samePictures(page, last.verdict!) ? written : null)
  const stands = (one: Answerer) => (whole && one.asked ? { ...one, asked: page.sections.every((part) => answersTo(page, part).get(one.who)?.is === 'change') } : one)
  return answerers(page, format).map(stands).map((one) => {
    const asked = !words ? '' : one.last.verdict?.said === 'change' ? one.last.body : (one.last.replies?.find(({ id }) => id === `${one.last.id}-note`)?.body ?? '')
    if (phone) return <ListRow key={one.who} title={one.name} detail={[said(one, partsOf(one), whole), answeredWhen(one.last)].join(' · ')} extra={asked ? <span className="an-asked" {...autoDir(asked)}>{asked}</span> : undefined} />
    return (
      <li key={one.who} className="ed-insp-row an-person">
        <span className="w-value an-name">
          <Bidi>{one.name}</Bidi>
        </span>
        <span className="w-value">{said(one, partsOf(one), whole)}</span>
        <span className="w-meta an-when">{answeredWhen(one.last)}</span>
        {asked ? (
          <span className="w-body-sm an-when" {...autoDir(asked)}>
            {asked}
          </span>
        ) : null}
      </li>
    )
  })
}

/** The same, as a part of the Calendar's own facts. */
export default function PostAnswers({ document: page }: { document: StudioDocument }) {
  return (
    <section className="ed-insp-card" aria-label="Answers">
      <h3 className="w-card-title ed-insp-card-title">Answers</h3>
      <ul className="an-people">
        <AnsweredBy document={page} phone={false} words />
      </ul>
    </section>
  )
}
