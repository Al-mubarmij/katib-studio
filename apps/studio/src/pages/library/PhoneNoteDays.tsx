/**
 * THE DAYS ON A PHONE (ADR 0262 point 7, drawing 05): the notes that have a day, from today on, each under
 * it, with what went out since on the day it did. A day with nothing on it is not drawn. The notes with no
 * day are one row at the foot, which opens them.
 *
 * Precedent: `reference/patterns/a-day-on-a-note.md`, with
 * `reference/patterns/rows-and-lists-on-a-phone.md` for the rows.
 */
import { useMemo, useState } from 'react'
import { addDays, monthOf, type Day } from '@katib/core/posts'
import { useStudio } from '@/features/session/StudioProvider'
import { byDay } from '@/pages/editor/notes/noteDays'
import { CALENDAR, howMany, NO_DAY, PUBLISHED } from '@/pages/editor/notes/noteWords'
import { useNoteMonth } from '@/pages/editor/notes/useNoteMonth'
import { useNotes, type NoteRow } from '@/pages/editor/notes/useNotes'
import { useHistoryLayer } from '@/shared/phone/historyStack'
import { ListRow, PlainList } from '@/shared/phone/rows'
import { TopBar, type TopBarBack } from '@/shared/phone/TopBar'
import { PhoneNoteRow } from './PhoneNoteRow'
import './phoneNoteDays.css'

export default function PhoneNoteDays({ back }: { back: TopBarBack }) {
  const { deleteDocument } = useStudio()
  const { notes, published } = useNotes()
  const { posts, words, today, open } = useNoteMonth()
  const [rest, setRest] = useState(false)
  useHistoryLayer(rest, () => setRest(false))
  const byId = useMemo(() => new Map([...notes, ...published].map((note) => [note.id, note])), [notes, published])
  const undated = useMemo(() => posts.flatMap(({ id, day }) => (day === null ? byId.get(id)! : [])).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [posts, byId])
  const row = (note: NoteRow, facts?: readonly string[]) => <PhoneNoteRow key={note.id} note={note} facts={facts} onOpen={open} onTrash={deleteDocument} />

  if (rest)
    return (
      <main className="library library--phone">
        <TopBar title={NO_DAY} back={{ accessibleName: 'Back to the Calendar', onBack: () => setRest(false) }} />
        {byDay(undated, new Date()).map((day) => (
          <section key={day.label} aria-label={day.label}>
            <div className="phone-library__head">
              <h2 className="phone-library__label">{day.label}</h2>
            </div>
            <PlainList className="phone-library__list">{day.notes.map((note) => row(note))}</PlainList>
          </section>
        ))}
      </main>
    )

  // From the first that is still to go out, or from today.
  const from = [today, ...posts.flatMap(({ day, fixed }) => (day === null || fixed ? [] : day))].sort()[0]!
  const days = [...new Set(posts.flatMap(({ day }) => (day !== null && day >= from ? day : [])))]
  const near: Record<Day, string> = { [addDays(today, -1)]: 'yesterday', [today]: 'today', [addDays(today, 1)]: 'tomorrow' }
  /** What a day is beside its number: near today, or in another month than the one before it. */
  const beside = (day: Day, at: number) => near[day] ?? (monthOf(day) === monthOf(days[at - 1] ?? today) ? null : words.inMonth(day))
  return (
    <main className="library library--phone">
      <TopBar title={CALENDAR} back={back} />
      {days.map((day, at) => (
        <section key={day} aria-label={words.day(day)}>
          <h2 className="phone-note-day" dir={words.rtl ? 'rtl' : 'ltr'}>
            {words.weekday(day)} {words.number(day)} <span className="phone-note-day__near">{beside(day, at)}</span>
          </h2>
          <PlainList className="phone-library__list">
            {posts.filter((post) => post.day === day).map(({ id, place, fixed }) => row(byId.get(id)!, [...place.split(' · '), ...(fixed ? [PUBLISHED] : [])]))}
          </PlainList>
        </section>
      ))}
      {undated.length > 0 ? (
        <PlainList className="phone-library__list phone-note-days__rest">
          <ListRow title={NO_DAY} count={howMany(undated.length)} chevron onPress={() => setRest(true)} />
        </PlainList>
      ) : null}
    </main>
  )
}
