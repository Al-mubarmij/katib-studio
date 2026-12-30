/**
 * WHAT IS KEPT OF A PAGE THAT HAS GONE OUT, in the Inspector and a phone's Properties (ADR 0259 point 8): the day
 * it went, for a page with no such row of its own, and the words as they went, which open whole.
 *
 * Precedent: `reference/patterns/an-email-that-was-sent.md` (Mailchimp's report of a sent campaign, which opens
 * the email as it was sent).
 */
import { useId } from 'react'
import { writtenSections } from '@katib/core'
import { goneOut } from '@katib/core/goneOut'
import { dayOf, setDay } from '@katib/core/posts'
import { Lines } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { DayField, PickerRow } from '../calendar/DayField'
import { useDays } from '../catchUp/useDays'
import type { TypeRowProps } from '../typeParts'
import { Row } from '../typeViews/facts'
import { wentOf } from './wentAs'
import { showWent } from './wentParts'
import './went.css'

export function WentDay({ document: page, push }: TypeRowProps) {
  const { changeDocument } = useStudio()
  const { days } = useDays()
  const id = useId()
  const field = <DayField id={id} value={dayOf(page)} words={days} onChange={(day) => void changeDocument(page.id, (doc) => setDay(doc, day), 'went:day')} />
  return push ? (
    <PickerRow label="Day" htmlFor={id}>
      {field}
    </PickerRow>
  ) : (
    <Row label="Day" htmlFor={id}>
      {field}
    </Row>
  )
}

export function AsItWent({ document: page, format, push }: TypeRowProps) {
  const studio = useStudio()
  const went = wentOf(studio, page)
  if (!went) return null
  const title = `As it was ${goneOut(page, format)!.label.toLowerCase()}`
  const words = writtenSections(went.snapshot).map(({ body }) => body.trim()).filter(Boolean).join('\n')
  const open = () => showWent(studio, page, went, false)
  if (push)
    return (
      <ListGroup heading={title}>
        <ListRow title={<Lines as="span" text={words} />} titleWraps className="wt-phone-words" chevron onPress={open} />
      </ListGroup>
    )
  return (
    <section className="ed-insp-card" aria-label={title}>
      <h3 className="w-card-title ed-insp-card-title">{title}</h3>
      <Lines className="w-body-sm w-cut wt-words" text={words} />
      <button type="button" className="ed-control" onClick={open}>
        Open
      </button>
    </section>
  )
}
