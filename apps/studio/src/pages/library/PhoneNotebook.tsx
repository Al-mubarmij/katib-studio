/**
 * THE NOTEBOOK ON A PHONE (ADR 0262, drawing 01): a screen pushed from the Library's first row. The
 * Library's own search over it, then the notes by day as the phone's plain rows, and the round button,
 * which starts a note. A row's acts are a project row's: a held finger opens its menu, a swipe moves the
 * note to the Trash, and the notice offers Undo. What went out is a screen of its own under it (drawing 05).
 *
 * Precedent: `reference/patterns/a-notebook-and-its-notes.md`, with
 * `reference/patterns/rows-and-lists-on-a-phone.md` for the rows and
 * `reference/patterns/several-rows-chosen.md` for the choosing.
 */
import { Fragment, memo, useMemo, useState, type ReactNode } from 'react'
import { Bidi } from '@katib/ui'
import { chromeCount } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { ContextMenu } from '@/pages/editor/ContextMenu'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import { byDay, byMonth, factsOf } from '@/pages/editor/notes/noteDays'
import { listMenu } from '@/pages/editor/notes/listMenu'
import { howMany, NEW_NOTE, PUBLISHED } from '@/pages/editor/notes/noteWords'
import { Mark, SeveralBar, useSeveral } from '@/pages/editor/notes/SeveralBar'
import { useChoosing } from '@/pages/editor/notes/useChoosing'
import { useNotes, type NoteRow } from '@/pages/editor/notes/useNotes'
import { CreateButton } from '@/pages/phone/CreateButton'
import { MoreButton } from '@/pages/phone/MoreButton'
import { TrashIcon } from '@/shared/icons'
import { FolderIcon, MergeIcon } from '@/shared/phone/icons'
import { FactsDot, ListRow, PlainList } from '@/shared/phone/rows'
import { SwipeRow } from '@/shared/phone/SwipeRow'
import { TopBar } from '@/shared/phone/TopBar'
import { useHistoryLayer } from '@/shared/phone/historyStack'
import { useLongPress } from '@/shared/phone/useLongPress'
import '@/pages/editor/notes/choosing.css'
import './phoneLibrary.css'

/** Which of the two was up, for a page opened from it to go back to. */
let wasOut = false

export function PhoneNotebook({ search, results, searching, onBack, onNew }: { search: ReactNode; results: ReactNode; searching: boolean; onBack: () => void; onNew: () => void }) {
  const studio = useStudio()
  const { openDocument, deleteDocument } = studio
  const { notes, published } = useNotes()
  const [asked, setAsked] = useState(wasOut)
  const out = asked && published.length > 0
  const listed = out ? published : notes
  const choosing = useChoosing(listed, null)
  const { acts, asking } = useSeveral(choosing, out)
  const several = choosing.way !== null && !searching
  const show = (next: boolean) => {
    choosing.end()
    wasOut = next
    setAsked(next)
  }
  useHistoryLayer(out, () => show(false))
  useHistoryLayer(several, choosing.end)
  const order = useMemo(() => new Map(choosing.ids.map((id, at) => [id, at + 1])), [choosing.ids])
  const days = useMemo(() => (out ? byMonth(published, new Date()) : byDay(notes, new Date())), [notes, published, out])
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
          back={out ? { accessibleName: 'Back to the Notebook', onBack: () => show(false) } : { accessibleName: 'Back to the Library', onBack }}
          actions={listed.length > 0 ? <MoreButton items={() => listMenu(studio, choosing, (id) => void openDocument(id))} menuLabel="Notebook" /> : null}
        />
      )}
      {several ? null : search}
      {results === null && !out && !several && published.length > 0 ? (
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

const TRASH = 'Move to trash'
const ICONS = { merge: <MergeIcon size={24} />, move: <FolderIcon size={24} />, trash: <TrashIcon size={24} /> }

interface PhoneNoteRowProps {
  note: NoteRow
  /** A tap chooses it, and this is which of the chosen it is, from 1. */
  marks: boolean
  order: number | undefined
  onToggle: (id: string) => void
  onOpen: (id: string) => Promise<void>
  onTrash: (id: string) => Promise<void>
}

const PhoneNoteRow = memo(function PhoneNoteRow({ note, marks, order, onToggle, onOpen, onTrash }: PhoneNoteRowProps) {
  const [row, setRow] = useState<HTMLLIElement | null>(null)
  const [held, setHeld] = useState(false)
  const holdRef = useLongPress(() => !marks && setHeld(true))
  const trash = () => void onTrash(note.id)
  const items: MenuBarItem[] = [{ kind: 'action', id: 'note-trash', label: TRASH, run: trash }]
  return (
    <SwipeRow className="phone-item phone-item--2 phone-project phone-note" fullSwipe acts={marks ? [] : [{ id: 'trash', label: TRASH, onAct: trash, destructive: true }]} rowRef={setRow}>
      <button type="button" className="phone-item__main" ref={holdRef} aria-pressed={marks ? order !== undefined : undefined} onClick={() => (marks ? onToggle(note.id) : void onOpen(note.id))}>
        {marks ? <Mark at={order} /> : null}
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
