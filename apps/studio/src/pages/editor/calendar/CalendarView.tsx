/**
 * THE CALENDAR OF A CAMPAIGN (ADR 0258): the desk's month over its posts, and a phone's own screen.
 *
 * Precedent: `reference/patterns/a-month-of-posts.md`.
 */
import { Suspense, lazy } from 'react'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { useCompactShell } from '@/shared/useCompactShell'
import { DeskCalendar } from './DeskCalendar'
import { useMonth } from './month'

const PhoneCalendar = lazy(() => import('./PhoneCalendar').then((m) => ({ default: m.PhoneCalendar })))

export function CalendarView({ phone }: { phone: { back: TopBarBack } }) {
  return useCompactShell() ? (
    <Suspense fallback={null}>
      <PhoneCalendar back={phone.back} />
    </Suspense>
  ) : (
    <PostsCalendar />
  )
}

function PostsCalendar() {
  return <DeskCalendar month={useMonth()} />
}
