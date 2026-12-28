/**
 * THE NOTEBOOK ON A PHONE (ADR 0262, drawing 01): a screen pushed from the Library's first row. The
 * Library's own search over it, then the notes by day as the phone's plain rows, and the round button,
 * which starts a note. A row's acts are a project row's: a held finger opens its menu, a swipe moves the
 * note to the Trash, and the notice offers Undo (`PhoneNoteRow.tsx`). What went out is a screen of its own
 * under it, and so are the days, once a note has one (`PhoneNoteDays.tsx`; drawing 05).
 *
 * Precedent: `reference/patterns/a-notebook-and-its-notes.md`, with
 * `reference/patterns/rows-and-lists-on-a-phone.md` for the rows and
 * `reference/patterns/several-rows-chosen.md` for the choosing.
 */
import { lazy, Suspense, useMemo, useState, type ReactNode } from 'react'
import { chromeCount } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { byDay, byMonth } from '@/pages/editor/notes/noteDays'
import { listMenu } from '@/pages/editor/notes/listMenu'
import { CALENDAR, howMany, PUBLISHED } from '@/pages/editor/notes/noteWords'
import { SeveralBar, useSeveral } from '@/pages/editor/notes/SeveralBar'
import { useChoosing } from '@/pages/editor/notes/useChoosing'
import { useNotes } from '@/pages/editor/notes/useNotes'
import { CreateButton } from '@/pages/phone/CreateButton'
import { MoreButton } from '@/pages/phone/MoreButton'
import { PrompterIcon, TrashIcon } from '@/shared/icons'
import { FolderIcon, MergeIcon } from '@/shared/phone/icons'
import { ListRow, PlainList } from '@/shared/phone/rows'
import { TopBar } from '@/shared/phone/TopBar'
import { useHistoryLayer } from '@/shared/phone/historyStack'
import { PhoneNoteRow } from './PhoneNoteRow'
import './phoneLibrary.css'

const PhoneNoteDays = lazy(() => import('./PhoneNoteDays'))

/** Which of its screens was up, for a page opened from it to go back to. */
type Screen = 'notes' | 'published' | 'calendar'
let was: Screen = 'notes'

export function PhoneNotebook({ search, results, searching, onBack, onNew }: { search: ReactNode; results: ReactNode; searching: boolean; onBack: () => void; onNew: () => void }) {
  const studio = useStudio()
  const { openDocument, deleteDocument } = studio
  const { notes, published } = useNotes()
  const [asked, setAsked] = useState(was)
  const planned = useMemo(() => notes.filter(({ day }) => day !== undefined).length, [notes])
  const out = asked === 'published' && published.length > 0
  const inMonth = asked === 'calendar' && planned > 0
  const listed = out ? published : notes
  const choosing = useChoosing(listed, null)
  const { acts, asking } = useSeveral(choosing, out)
  const several = choosing.way !== null && !searching
  const show = (next: Screen) => {
    choosing.end()
    was = next
    setAsked(next)
  }
  useHistoryLayer(out || inMonth, () => show('notes'))
  useHistoryLayer(several, choosing.end)
  const order = useMemo(() => new Map(choosing.ids.map((id, at) => [id, at + 1])), [choosing.ids])
  const days = useMemo(() => (out ? byMonth(published, new Date()) : byDay(notes, new Date())), [notes, published, out])
  if (inMonth)
    return (
      <Suspense fallback={null}>
        <PhoneNoteDays back={{ accessibleName: 'Back to the Notebook', onBack: () => show('notes') }} />
      </Suspense>
    )
  return (
    <main className="library library--phone">
      {several ? (
        <TopBar
          title={howMany(choosing.ids.length)}
          lead={
            <button type="button" className="phone-bar__primary" onClick={choosing.end}>
              Cancel
            </button>
          }
          primary={{ label: 'All', onPress: choosing.all }}
        />
      ) : (
        <TopBar
          title={out ? PUBLISHED : 'Notebook'}
          back={out ? { accessibleName: 'Back to the Notebook', onBack: () => show('notes') } : { accessibleName: 'Back to the Library', onBack }}
          actions={listed.length > 0 ? <MoreButton items={() => listMenu(studio, choosing, (id) => void openDocument(id))} menuLabel="Notebook" /> : null}
        />
      )}
      {several ? null : search}
      {results === null && !out && !several && planned + published.length > 0 ? (
        <PlainList className="phone-library__list">
          {planned > 0 ? <ListRow title={CALENDAR} count={chromeCount(planned)} chevron onPress={() => show('calendar')} /> : null}
          {published.length > 0 ? <ListRow title={PUBLISHED} count={chromeCount(published.length)} chevron onPress={() => show('published')} /> : null}
        </PlainList>
      ) : null}
      {results ??
        days.map((day) => (
          <section key={day.label} aria-label={day.label}>
            <div className="phone-library__head">
              <h2 className="phone-library__label">{day.label}</h2>
            </div>
            <PlainList className="phone-library__list">
              {day.notes.map((note) => (
                <PhoneNoteRow key={note.id} note={note} marks={several} order={order.get(note.id)} onToggle={choosing.toggle} onOpen={openDocument} onTrash={deleteDocument} />
              ))}
            </PlainList>
          </section>
        ))}
      {several ? <SeveralBar acts={acts} icons={ICONS} /> : searching || out ? null : <CreateButton label="New note" onPress={onNew} />}
      {asking}
    </main>
  )
}

const ICONS = { teleprompter: <PrompterIcon size={24} />, merge: <MergeIcon size={24} />, move: <FolderIcon size={24} />, trash: <TrashIcon size={24} /> }
