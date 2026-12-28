/**
 * THE NOTEBOOK ON A PHONE (ADR 0262, drawing 01): a screen pushed from the Library's first row. The
 * Library's own search over it, then the notes by day as the phone's plain rows, and the round button,
 * which starts a note. A row's acts are a project row's: a held finger opens its menu, a swipe moves the
 * note to the Trash, and the notice offers Undo. What went out is a screen of its own under it (drawing 05).
 *
 * Precedent: `reference/patterns/a-notebook-and-its-notes.md`, with
 * `reference/patterns/rows-and-lists-on-a-phone.md` for the rows.
 */
import { Fragment, memo, useMemo, useState, type ReactNode } from 'react'
import { Bidi } from '@katib/ui'
import { chromeCount } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { ContextMenu } from '@/pages/editor/ContextMenu'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import { byDay, byMonth, factsOf } from '@/pages/editor/notes/noteDays'
import { NEW_NOTE, PUBLISHED, useNotes, type NoteRow } from '@/pages/editor/notes/useNotes'
import { CreateButton } from '@/pages/phone/CreateButton'
import { FactsDot, ListRow, PlainList } from '@/shared/phone/rows'
import { SwipeRow } from '@/shared/phone/SwipeRow'
import { TopBar } from '@/shared/phone/TopBar'
import { useHistoryLayer } from '@/shared/phone/historyStack'
import { useLongPress } from '@/shared/phone/useLongPress'
import './phoneLibrary.css'

/** Which of the two was up, for a page opened from it to go back to. */
let wasOut = false

export function PhoneNotebook({ search, results, searching, onBack, onNew }: { search: ReactNode; results: ReactNode; searching: boolean; onBack: () => void; onNew: () => void }) {
  const { openDocument, deleteDocument } = useStudio()
  const { notes, published } = useNotes()
  const [asked, setAsked] = useState(wasOut)
  const out = asked && published.length > 0
  const show = (next: boolean) => {
    wasOut = next
    setAsked(next)
  }
  useHistoryLayer(out, () => show(false))
  const days = useMemo(() => (out ? byMonth(published, new Date()) : byDay(notes, new Date())), [notes, published, out])
  return (
    <main className="library library--phone">
      <TopBar title={out ? PUBLISHED : 'Notebook'} back={out ? { accessibleName: 'Back to the Notebook', onBack: () => show(false) } : { accessibleName: 'Back to the Library', onBack }} />
      {search}
      {results === null && !out && published.length > 0 ? (
        <PlainList className="phone-library__list">
          <ListRow title={PUBLISHED} count={chromeCount(published.length)} chevron onPress={() => show(true)} />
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
                <PhoneNoteRow key={note.id} note={note} onOpen={openDocument} onTrash={deleteDocument} />
              ))}
            </PlainList>
          </section>
        ))}
      {searching || out ? null : <CreateButton label="New note" onPress={onNew} />}
    </main>
  )
}

const TRASH = 'Move to trash'

const PhoneNoteRow = memo(function PhoneNoteRow({ note, onOpen, onTrash }: { note: NoteRow; onOpen: (id: string) => Promise<void>; onTrash: (id: string) => Promise<void> }) {
  const [row, setRow] = useState<HTMLLIElement | null>(null)
  const [held, setHeld] = useState(false)
  const holdRef = useLongPress(() => setHeld(true))
  const trash = () => void onTrash(note.id)
  const items: MenuBarItem[] = [{ kind: 'action', id: 'note-trash', label: TRASH, run: trash }]
  return (
    <SwipeRow className="phone-item phone-item--2 phone-project phone-note" fullSwipe acts={[{ id: 'trash', label: TRASH, onAct: trash, destructive: true }]} rowRef={setRow}>
      <button type="button" className="phone-item__main" ref={holdRef} onClick={() => void onOpen(note.id)}>
        <span className="phone-item__text">
          <Bidi className="phone-item__line1 phone-note__name">{note.title || NEW_NOTE}</Bidi>
          <span className="phone-item__line2">
            {factsOf(note, new Date()).map((fact, index) => (
              <Fragment key={fact}>
                {index > 0 ? <FactsDot /> : null}
                {fact}
              </Fragment>
            ))}
          </span>
        </span>
      </button>
      {held ? <ContextMenu label="Note" items={items} x={0} y={0} lift={row} destructive={['note-trash']} onClose={() => setHeld(false)} /> : null}
    </SwipeRow>
  )
})
