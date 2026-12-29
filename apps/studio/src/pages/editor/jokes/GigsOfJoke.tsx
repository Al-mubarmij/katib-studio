/** On the Jokes page: the day a clip of the joke went out, and the gigs it was on (ADR 0262 SU-3). */
import { useId } from 'react'
import { publishedOn, setPublishedOn } from '@katib/core/nights'
import type { Day } from '@katib/core/posts'
import { useStudio } from '@/features/session/StudioProvider'
import { DayField, PickerRow } from '../calendar/DayField'
import { DAY_WORDS } from '../gigs/dayWords'
import { NightsCard } from '../gigs/NightsCard'
import { useNights } from '../gigs/useNights'
import type { TypeRowProps } from '../typeParts'
import { Row } from '../typeViews/facts'
import { isWritten } from './jokeName'

export function GigsOfJoke({ section, push }: TypeRowProps) {
  const { of } = useNights()
  return section ? <NightsCard key={section.id} nights={of.get(section.id) ?? []} phone={push !== undefined} /> : null
}

const PUBLISHED = 'Published'

/** A clip that is out is a joke a room may have seen: a set says so on its row. */
export function PublishedRow({ document, section, push }: TypeRowProps) {
  const { changeDocument } = useStudio()
  const id = useId()
  if (!section || !isWritten(section)) return null
  const field = <DayField id={id} value={publishedOn(section)} words={DAY_WORDS} onChange={(day: Day | null) => void changeDocument(document.id, (doc) => setPublishedOn(doc, section.id, day))} />
  return push ? (
    <PickerRow label={PUBLISHED} htmlFor={id}>
      {field}
    </PickerRow>
  ) : (
    <Row label={PUBLISHED} htmlFor={id}>
      {field}
    </Row>
  )
}
