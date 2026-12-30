/**
 * A NOTE'S ROW ON A PHONE (ADR 0262): its first line and what is said of it. A tap opens it, a held finger
 * opens its menu, and a swipe moves it to the Trash. While several are chosen a tap chooses it instead.
 *
 * Precedent: `reference/patterns/a-notebook-and-its-notes.md`, with
 * `reference/patterns/rows-and-lists-on-a-phone.md` for the row.
 */
import { Fragment, memo, useState } from 'react'
import { Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { ContextMenu } from '@/pages/editor/ContextMenu'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import { preloadPicker, useDayRows } from '@/pages/editor/notes/noteDay'
import { factsOf } from '@/pages/editor/notes/noteDays'
import { NEW_NOTE } from '@/pages/editor/notes/noteWords'
import { Mark } from '@/pages/editor/notes/SeveralBar'
import type { NoteRow } from '@/pages/editor/notes/useNotes'
import { FactsDot } from '@/shared/phone/rows'
import { SwipeRow } from '@/shared/phone/SwipeRow'
import { useLongPress } from '@/shared/phone/useLongPress'
import '@/pages/editor/notes/choosing.css'
import './phoneLibrary.css'

const TRASH = 'Move to trash'

interface PhoneNoteRowProps {
  note: NoteRow
  /** What stands under its first line, where that is not when it was written in. */
  facts?: readonly string[]
  /** A tap chooses it, and this is which of the chosen it is, from 1. */
  marks?: boolean
  order?: number
  onToggle?: (id: string) => void
  onOpen: (id: string) => unknown
  onTrash: (id: string) => Promise<void>
  /** What else its menu has. */
  moveRow?: (id: string) => MenuBarItem
}

export const PhoneNoteRow = memo(function PhoneNoteRow({ note, facts, marks = false, order, onToggle, onOpen, onTrash, moveRow }: PhoneNoteRowProps) {
  const [row, setRow] = useState<HTMLLIElement | null>(null)
  // Null until it is first held: what the menu reads is read by no other row.
  const [held, setHeld] = useState<boolean | null>(null)
  const holdRef = useLongPress(() => {
    if (marks) return
    preloadPicker()
    setHeld(true)
  })
  const trash = () => void onTrash(note.id)
  return (
    <SwipeRow className="phone-item phone-item--2 phone-project phone-note" fullSwipe acts={marks ? [] : [{ id: 'trash', label: TRASH, onAct: trash, destructive: true }]} rowRef={setRow}>
      <button type="button" className="phone-item__main" ref={holdRef} aria-pressed={marks ? order !== undefined : undefined} onClick={() => void (marks ? onToggle?.(note.id) : onOpen(note.id))}>
        {marks ? <Mark at={order} /> : null}
        <span className="phone-item__text">
          <Words className="phone-item__line1 phone-note__name">{note.title || NEW_NOTE}</Words>
          <span className="phone-item__line2">
            {(facts ?? factsOf(note, new Date())).map((fact, index) => (
              <Fragment key={fact}>
                {index > 0 ? <FactsDot /> : null}
                {fact}
              </Fragment>
            ))}
          </span>
        </span>
      </button>
      {held === null ? null : <HeldMenu note={note} row={row} open={held} onClose={() => setHeld(false)} onTrash={trash} moveRow={moveRow} />}
    </SwipeRow>
  )
})

function HeldMenu({ note, row, open, onClose, onTrash, moveRow }: { note: NoteRow; row: HTMLElement | null; open: boolean; onClose: () => void; onTrash: () => void; moveRow?: (id: string) => MenuBarItem }) {
  const day = useDayRows(useStudio())
  const box = open ? row?.getBoundingClientRect() : undefined
  return (
    <>
      {open ? (
        <ContextMenu label="Note" items={[...day.rows(note, { x: 16, y: Math.round(box?.bottom ?? 0) }), ...(moveRow ? [moveRow(note.id)] : []), { kind: 'action', id: 'note-trash', label: TRASH, run: onTrash }]} x={0} y={0} lift={row} destructive={['note-trash']} onClose={onClose} />
      ) : null}
      {day.asking}
    </>
  )
}
