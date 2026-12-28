/** The Calendar of the Notebook (ADR 0262 point 7): the Campaign's month at the desk and on a tablet, and
 *  the list of days where the window is a phone's. */
import { lazy, Suspense } from 'react'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { useCompactShell } from '@/shared/useCompactShell'
import { DeskCalendar } from '../calendar/DeskCalendar'
import { useNoteMonth } from './useNoteMonth'

const PhoneNoteDays = lazy(() => import('@/pages/library/PhoneNoteDays'))

export default function NoteCalendar({ phone }: { phone: { back: TopBarBack } }) {
  return useCompactShell() ? (
    <Suspense fallback={null}>
      <PhoneNoteDays back={phone.back} />
    </Suspense>
  ) : (
    <Month />
  )
}

function Month() {
  return <DeskCalendar month={useNoteMonth()} />
}
