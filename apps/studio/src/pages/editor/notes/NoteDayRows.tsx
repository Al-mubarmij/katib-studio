/** The day of the open note, and its hour once it has one, among the document's facts in the Inspector and
 *  in a phone's Properties (ADR 0262 point 7). What went out has neither: it stands on the day it did. */
import { useId, useMemo } from 'react'
import { isHomeProject } from '@katib/core'
import { dayOf, dayWordsIn, hourOf, setDay, setHour } from '@katib/core/posts'
import { useStudio } from '@/features/session/StudioProvider'
import { DayField, HourField, PickerRow } from '../calendar/DayField'
import type { TypeRowProps } from '../typeParts'
import { Row } from '../typeViews/facts'

export default function NoteDayRows({ document, push }: TypeRowProps) {
  const { activeProject, projectLanguage, changeDocument } = useStudio()
  const id = useId()
  const words = useMemo(() => dayWordsIn(projectLanguage.language, activeProject), [projectLanguage.language, activeProject])
  if (!activeProject || !isHomeProject(activeProject) || document.publishedAt !== undefined) return null
  const day = dayOf(document)
  const Line = push ? PickerRow : Row
  return (
    <>
      <Line label="Day" htmlFor={`${id}-day`}>
        <DayField id={`${id}-day`} value={day} words={words} onChange={(to) => void changeDocument(document.id, (doc) => setDay(doc, to))} />
      </Line>
      {day === null ? null : (
        <Line label="Hour" htmlFor={`${id}-hour`}>
          <HourField id={`${id}-hour`} value={hourOf(document)} words={words} onChange={(to) => void changeDocument(document.id, (doc) => setHour(doc, to), `hour:${document.id}`)} />
        </Line>
      )}
    </>
  )
}
