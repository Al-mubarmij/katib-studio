/**
 * THE NOTEBOOK BESIDE THE PAGE (ADR 0262, drawing 02): its name and New note, one field that searches
 * everything the writer has written, and the notes by day. It stands where a project's name and tree
 * stand (`NavigatorDock`), on the desk and in a tablet's sidebar.
 *
 * What went out is a list of its own, from the row at the foot, and the arrow over it goes back.
 *
 * One tab stop: the arrows move through the rows and Return opens one, as in any list.
 *
 * Precedent: `reference/patterns/a-notebook-and-its-notes.md`.
 */
import { Fragment, memo, useCallback, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { Bidi, autoDir, cn } from '@katib/ui'
import { chromeCount, isHomeProject, projectIdOf } from '@katib/core'
import { useAccountContext } from '@/features/account/react/AccountContext'
import { useStudio } from '@/features/session/StudioProvider'
import { useOpenSharedProject } from '@/features/sharing/react/useOpenSharedProject'
import { useWritingSearch } from '@/pages/library/useWritingSearch'
import { FactsDot } from '@/shared/FactsDot'
import { ChevronLeftIcon, CloseIcon, PlusIcon, SearchIcon } from '@/shared/icons'
import { FailedLine } from '@/shared/NoticeToast'
import { dropKeyboard, holdKeyboard } from '@/shared/phone/heldKeyboard'
import { Tooltip } from '@/shared/Tooltip'
import { ContextMenu } from '../ContextMenu'
import { byDay, byMonth, factsOf, midnight, type NoteDay } from './noteDays'
import { NEW_NOTE, PUBLISHED, useNotes, type NoteRow } from './useNotes'
import './notes.css'

export function NotebookSidebar() {
  const studio = useStudio()
  const { startNote, openDocument, documents, projects } = studio
  const account = useAccountContext()
  const openShared = useOpenSharedProject(account)
  const search = useWritingSearch()
  const { notes, published, openId } = useNotes()
  const [out, setOut] = useState(false)
  const showsOut = out && published.length > 0

  const newNote = () => {
    // An iPad's keyboard comes up in the press.
    holdKeyboard()
    setOut(false)
    void startNote().catch(dropKeyboard)
  }
  const open = useCallback((id: string) => void openDocument(id), [openDocument])
  const openHit = (id: string) => {
    const sharedId = documents.some((document) => document.id === id) ? undefined : search.sharedIdOf(id)
    if (sharedId === undefined) open(id)
    else openShared(sharedId, id)
  }
  /** Where a match is, when it is not in the Notebook. */
  const placeOf = (id: string) => {
    const summary = documents.find((document) => document.id === id)
    const project = summary && projects.find((one) => one.id === projectIdOf(summary))
    return project && !isHomeProject(project) ? project.title : null
  }

  return (
    <section className="nb-side" aria-label="Notebook">
      <header className="ed-dock-head">
        {showsOut ? (
          <Tooltip label="Back to the notes">
            <button type="button" className="ed-dock-collapse nb-side__back" aria-label="Back to the notes" onClick={() => setOut(false)}>
              <ChevronLeftIcon size={16} />
            </button>
          </Tooltip>
        ) : null}
        <span className="w-card-title ed-dock-title">{showsOut ? PUBLISHED : 'Notebook'}</span>
        <Tooltip label="New note">
          <button type="button" className="ed-dock-collapse nb-side__new" aria-label="New note" onClick={newNote}>
            <PlusIcon size={16} />
          </button>
        </Tooltip>
      </header>
      <div className="nb-side__search" role="search">
        <span aria-hidden="true" className="nb-side__glyph">
          <SearchIcon size={16} />
        </span>
        <input
          className="nb-side__field"
          type="search"
          {...autoDir(search.input)}
          aria-label="Search all your writing"
          placeholder="Search all your writing…"
          autoComplete="off"
          value={search.input}
          onChange={(event) => search.setInput(event.target.value)}
          onKeyDown={(event) => event.key === 'Escape' && search.input && (event.stopPropagation(), search.setInput(''))}
        />
        {search.input ? (
          <button type="button" className="nb-side__clear" aria-label="Clear search" onClick={() => search.setInput('')}>
            <CloseIcon size={14} />
          </button>
        ) : null}
      </div>
      <div className="nb-side__list">
        {search.active ? (
          <div aria-live="polite">
            <FailedLine why={search.failure} className="nb-side__said" />
            {search.searching ? <p className="nb-side__said">Searching…</p> : search.failure === null && search.hits.length === 0 ? (
              <p className="nb-side__said">
                No matches for <Bidi>{search.query}</Bidi>
              </p>
            ) : (
              <ul className="nb-rows" aria-label={`Search results for ${search.query}`}>
                {search.hits.map((hit, index) => {
                  const place = placeOf(hit.docId)
                  return (
                    <li key={`${hit.docId}-${hit.sectionId}-${index}`} className="nb-row">
                      <button type="button" className="nb-row__open" onClick={() => openHit(hit.docId)}>
                        <Bidi className="nb-row__name">{hit.docTitle || NEW_NOTE}</Bidi>
                        <span className="nb-row__fact" {...(place ? {} : autoDir(hit.snippet))}>
                          {place ? <><Bidi>{place}</Bidi><FactsDot /></> : null}
                          <Bidi>{hit.snippet}</Bidi>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        ) : (
          <NoteDays key={String(showsOut)} notes={showsOut ? published : notes} by={showsOut ? byMonth : byDay} openId={openId} onOpen={open} onTrash={studio.deleteDocument} />
        )}
      </div>
      {published.length > 0 && !showsOut && !search.active ? (
        <button type="button" className="nb-side__out" onClick={() => setOut(true)}>
          <span>{PUBLISHED}</span>
          <span className="w-meta">{chromeCount(published.length)}</span>
        </button>
      ) : null}
    </section>
  )
}

interface NoteDaysProps {
  notes: readonly NoteRow[]
  by: (notes: readonly NoteRow[], now: Date) => NoteDay<NoteRow>[]
  openId: string | null
  onOpen: (id: string) => void
  onTrash: (id: string) => Promise<void>
}

/** The notes under their days. Drawn again only when a row of them changes. */
const NoteDays = memo(function NoteDays({ notes, by, openId, onOpen, onTrash }: NoteDaysProps) {
  const list = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState<string | null>(null)
  const [menu, setMenu] = useState<{ id: string; x: number; y: number } | null>(null)
  const today = midnight(new Date())
  const days = useMemo(() => by(notes, new Date()), [notes, by])
  const stop = [at, openId, notes[0]?.id].find((id) => id !== null && notes.some((note) => note.id === id))

  const step = useCallback((event: KeyboardEvent) => {
    const rows = [...(list.current?.querySelectorAll<HTMLElement>('.nb-row__open') ?? [])]
    const from = rows.indexOf(document.activeElement as HTMLElement)
    const to = { ArrowDown: from + 1, ArrowUp: from - 1, Home: 0, End: rows.length - 1 }[event.key]
    if (from < 0 || to === undefined) return
    event.preventDefault()
    rows[Math.max(0, Math.min(rows.length - 1, to))]?.focus()
  }, [])
  const showMenu = useCallback((event: MouseEvent, id: string) => {
    event.preventDefault()
    event.stopPropagation()
    const box = event.currentTarget.getBoundingClientRect()
    // The menu key has no pointer to open at: the row itself.
    setMenu({ id, x: event.clientX || box.left + 24, y: event.clientY || box.bottom })
  }, [])
  return (
    <div ref={list}>
      {days.map((day) => (
        <section key={day.label} className="nb-day" aria-label={day.label}>
          <h3 className="nb-day__name">{day.label}</h3>
          <ul className="nb-rows">
            {day.notes.map((note) => (
              <Row key={note.id} {...note} open={note.id === openId} stop={note.id === stop} today={today} onStep={step} onAt={setAt} onOpen={onOpen} onMenu={showMenu} />
            ))}
          </ul>
        </section>
      ))}
      {menu ? (
        <ContextMenu
          label="Note"
          items={[{ kind: 'action', id: 'note-trash', label: 'Move to trash', run: () => void onTrash(menu.id) }]}
          destructive={['note-trash']}
          x={menu.x}
          y={menu.y}
          opensAtPointer
          onClose={() => setMenu(null)}
        />
      ) : null}
    </div>
  )
})

interface RowProps extends NoteRow {
  open: boolean
  stop: boolean
  /** When today began: what a row says of its time changes with it. */
  today: number
  onStep: (event: KeyboardEvent) => void
  onAt: (id: string) => void
  onOpen: (id: string) => void
  onMenu: (event: MouseEvent, id: string) => void
}

/** One note's row, drawn again when something of it changes and not when another's does. */
const Row = memo(function Row({ id, title, updatedAt, kind, publishedAt, open, stop, today, onStep, onAt, onOpen, onMenu }: RowProps) {
  return (
    <li className={cn('nb-row', open && 'is-open')}>
      <button
        type="button"
        className="nb-row__open"
        aria-current={open ? 'page' : undefined}
        tabIndex={stop ? 0 : -1}
        onKeyDown={onStep}
        onFocus={() => onAt(id)}
        onClick={() => onOpen(id)}
        onContextMenu={(event) => onMenu(event, id)}
      >
        <Bidi className="nb-row__name">{title || NEW_NOTE}</Bidi>
        <span className="nb-row__fact">
          {factsOf({ updatedAt, kind, publishedAt }, new Date(today)).map((fact, index) => (
            <Fragment key={fact}>
              {index > 0 ? <FactsDot /> : null}
              {fact}
            </Fragment>
          ))}
        </span>
      </button>
    </li>
  )
})
