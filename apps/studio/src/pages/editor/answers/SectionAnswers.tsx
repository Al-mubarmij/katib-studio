/** What was said of the section the writer is in, under its facts: whose, when, and whether its words
 *  have changed since, with the way to both wordings (`page.ts`).
 *
 *  Precedent: `reference/patterns/an-approval.md`, Figma's Changed and Compare changes. */
import { answersBySection, type Standing } from '@katib/core/answers'
import { Bidi } from '@katib/ui'
import { ListRow } from '@/shared/phone/rows'
import { useType, type TypeRowProps } from '../typeParts'
import { answeredWhen } from './answering'
import { compareId } from './page'
import './answers.css'

export const STANDS = { approved: 'Approved', change: 'Asked for a change', lapsed: 'Changed since approved' } as const

export function SectionAnswers({ document: page, format, section, push }: TypeRowProps) {
  const acts = useType()?.acts
  const found = answersBySection(page, format).find((one) => one.section.id === section?.id)
  if (!acts || !section || !found) return null
  const compare = () => {
    acts.goToSection(page.id, section.id)
    acts.showOver(compareId(section.id))
  }
  const rows: { key: string; is: string; who?: Standing }[] = found.answers.map((who) => ({ key: who.comment.id, is: STANDS[who.is], who }))
  if (found.addedSince) rows.push({ key: 'added', is: 'Added since approved' })
  return rows.map(({ key, is, who }) => {
    const lapsed = who?.is === 'lapsed'
    const name = who?.comment.author?.name ?? ''
    const at = who && answeredWhen(who.comment)
    if (push) return <ListRow key={key} title={is} detail={who ? `${name} · ${at}` : undefined} {...(lapsed ? { chevron: true, onPress: compare } : {})} />
    return (
      <div key={key} className="ed-insp-row an-row">
        <span className="w-label ed-insp-key">{is}</span>
        {who ? (
          <span className="w-value ed-insp-val">
            <Bidi>{name}</Bidi>, {at}
          </span>
        ) : null}
        {lapsed ? (
          <button type="button" className="ed-control" onClick={compare}>
            Compare
          </button>
        ) : null}
      </div>
    )
  })
}
