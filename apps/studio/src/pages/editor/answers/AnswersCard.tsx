/**
 * WHO ANSWERED THE PAGE, in the Inspector and on a phone's Properties: each person's yes, how much of
 * the page it stands on now, and when; and the acts. Precedent: Google Docs' approvals pane, whose
 * list has a person to a line with what they said (`reference/patterns/an-approval.md`).
 */
import { answerers, goneSince, partAsKept, writtenUnits, alreadyApproved } from '@katib/core/answers'
import { formatFor } from '@katib/packs'
import { Bidi } from '@katib/ui'
import { infoNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { roleLimit } from '@/features/sharing/roleLimits'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { ProjectLimit, writesUnder } from '@/shared/projectLimit'
import { useType, type TypeRowProps } from '../typeParts'
import { AnswerActs } from './AnswerActs'
import { AnsweredBy } from './AnsweredBy'
import { answerLimit, giveAnswer } from './answering'
import { movedSaid } from './stageOfAnswer'
import './answers.css'

export function AnswersCard({ document: page, push }: TypeRowProps) {
  const studio = useStudio()
  const acts = useType()?.acts
  const { liveRole, liveMe, liveWithoutAccount } = studio
  const shared = liveRole !== null
  const format = formatFor(page.formatId)
  const gone = goneSince(page, format).map((part) => ({ id: part.id, name: partAsKept(part, format) }))
  if (!acts || (!shared && answerers(page, format).length === 0)) return null
  const limit = answerLimit(studio)
  const written = writtenUnits(page, format).length
  const editLimit = roleLimit(liveRole, 'edit')
  const sendLimit = editLimit ?? studio.pagesLimit?.() ?? null
  const may = writesUnder(sendLimit)
  const mine = liveMe !== null && alreadyApproved(page, { page: true }, liveMe.id)
  const approve = () => {
    const moved = giveAnswer(studio, { said: 'approved', on: { page: true } })
    // The stage beside it says the rest.
    if (moved?.stays) studio.showNotice(infoNotice(movedSaid([moved]).join(' ')))
  }
  const ask = () => acts.showOver('change')
  const send = () => acts.showOver('send')

  if (push)
    return (
      <ListGroup heading="Answers">
        <AnsweredBy document={page} phone />
        {gone.map(({ id, name }) => (
          <ListRow key={id} title={name || 'Untitled section'} detail="Removed since approved" />
        ))}
        {shared && !liveWithoutAccount ? (
          // A commenter may answer, so these two take the comments' limit and not the page's.
          <ProjectLimit.Provider value={limit}>
            <ListRow title="Approve page" tone="act" writes disabled={mine || written === 0} onPress={approve} />
            <ListRow title="Request a change…" tone="act" writes disabled={written === 0} haspopup="dialog" onPress={ask} />
          </ProjectLimit.Provider>
        ) : null}
        <ProjectLimit.Provider value={sendLimit}>
          <ListRow title="Send a page…" tone="act" writes haspopup="dialog" onPress={send} />
        </ProjectLimit.Provider>
      </ListGroup>
    )
  return (
    <section className="ed-insp-card" aria-label="Answers">
      <h3 className="w-card-title ed-insp-card-title">Answers</h3>
      <ul className="an-people">
        <AnsweredBy document={page} phone={false} />
        {gone.map(({ id, name }) => (
          <li key={id} className="ed-insp-row an-person">
            <span className="w-value an-name">
              <Bidi>{name || 'Untitled section'}</Bidi>
            </span>
            <span className="w-meta">Removed since approved</span>
          </li>
        ))}
      </ul>
      <div className="an-acts">
        {shared ? (
          <AnswerActs
            acts={[
              { label: mine ? 'Approved' : 'Approve', run: approve, off: mine || written === 0, primary: editLimit !== null },
              { label: 'Request a change…', run: ask, off: written === 0 },
            ]}
          />
        ) : null}
        <button type="button" className="ed-control" {...may.press(send)}>
          Send a page…
        </button>
      </div>
    </section>
  )
}
