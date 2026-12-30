/**
 * THE NOTEBOOK BESIDE THE PAGE (ADR 0262, drawing 02): its name and New note, one field that searches
 * everything the writer has written, and the notes by day. It stands where a project's name and tree
 * stand (`NavigatorDock`), on the desk and in a tablet's sidebar.
 *
 * What went out is a list of its own, from the row at the foot, and the arrow over it goes back.
 *
 * One tab stop: the arrows move through the rows and Return opens one, as in any list.
 *
 * Precedent: `reference/patterns/a-notebook-and-its-notes.md`, with
 * `reference/patterns/several-rows-chosen.md` for the choosing and
 * `reference/patterns/folders-in-the-project-tree.md` for its folders.
 */
import { Fragment, memo, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { Bidi, cn, fieldDir, Words } from '@katib/ui'
import { chromeCount, isHomeProject, projectIdOf } from '@katib/core'
import { useAccountContext } from '@/features/account/react/AccountContext'
import { useStudio } from '@/features/session/StudioProvider'
import { useOpenSharedProject } from '@/features/sharing/react/useOpenSharedProject'
import { useWritingSearch } from '@/pages/library/useWritingSearch'
import { FactsDot, Found } from '@/shared/FactsDot'
import { ChevronLeftIcon, CloseIcon, FolderIcon, MoreIcon, PlusIcon, SearchIcon } from '@/shared/icons'
import { FailedLine } from '@/shared/NoticeToast'
import { useKebabMenu } from '@/shared/overflowCollapse'
import { dropKeyboard, holdKeyboard } from '@/shared/phone/heldKeyboard'
import { Tooltip } from '@/shared/Tooltip'
import { ContextMenu } from '../ContextMenu'
import type { MenuBarItem } from '../MenuBar'
import { useType } from '../typeParts'
import { byDay, byMonth, factsOf, midnight, type NoteDay } from './noteDays'
import { listMenu } from './listMenu'
import { useDayRows } from './noteDay'
import { CALENDAR, CALENDAR_VIEW, howMany, NEW_NOTE, PUBLISHED } from './noteWords'
import { Mark, SeveralBar, severalRows, useSeveral, type SeveralAct } from './SeveralBar'
import { useChoosing, type Choosing } from './useChoosing'
import { useNoteFolders } from './useNoteFolders'
import { useNotes, type NoteRow } from './useNotes'
import './notes.css'
import './choosing.css'
import './searchField.css'

export function NotebookSidebar() {
  const studio = useStudio()
  const { startNote, openDocument, documents, projects } = studio
  const account = useAccountContext()
  const openShared = useOpenSharedProject(account)
  const search = useWritingSearch()
  const { notes: written, published, openId } = useNotes()
  const folders = useNoteFolders(written)
  const { notes, shown, show: showFolder } = folders
  const page = useType()?.acts
  const planned = useMemo(() => written.filter(({ day }) => day !== undefined).length, [written])
  const inMonth = page?.view === CALENDAR_VIEW
  const [out, setOut] = useState(false)
  const showsOut = out && published.length > 0
  const listed = showsOut ? published : notes
  const choosing = useChoosing(listed, openId)
  const { acts, asking } = useSeveral(choosing, showsOut, page?.showView, shown !== null)
  const more = useKebabMenu(true)
  const { changeDocument, showNotice, deleteDocument } = studio
  const changes = useMemo(() => ({ changeDocument, showNotice }), [changeDocument, showNotice])
  const show = (next: boolean, folder: string | null = null) => {
    choosing.end()
    setOut(next)
    showFolder(folder)
  }
  const [folderMenu, setFolderMenu] = useState<{ id: string; x: number; y: number } | null>(null)

  const latestRow = useRef(folders.moveRow)
  latestRow.current = folders.moveRow
  const moveRow = useCallback((id: string) => latestRow.current(id), [])
  const newNote = () => {
    // An iPad's keyboard comes up in the press.
    holdKeyboard()
    if (showsOut) show(false)
    choosing.end()
    void startNote(shown?.id).catch(dropKeyboard)
  }
  const showView = page?.showView
  const open = useCallback((id: string) => (id === openId ? showView?.(null) : void openDocument(id)), [openDocument, openId, showView])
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
      {choosing.way && !search.active ? (
        <header className="ed-dock-head">
          <span className="w-card-title ed-dock-title" role="status">
            {howMany(choosing.ids.length)}
          </span>
          <button type="button" className="nb-side__word" onClick={choosing.all}>
            All
          </button>
          <button type="button" className="nb-side__word" onClick={choosing.end}>
            Cancel
          </button>
        </header>
      ) : (
      <header className="ed-dock-head">
        {showsOut || shown ? (
          <Tooltip label="Back to the notes">
            <button type="button" className="ed-dock-collapse nb-side__back" aria-label="Back to the notes" onClick={() => show(false)}>
              <ChevronLeftIcon size={16} />
            </button>
          </Tooltip>
        ) : null}
        <span className="w-card-title ed-dock-title">{showsOut ? PUBLISHED : shown ? <Bidi>{shown.name}</Bidi> : 'Notebook'}</span>
        {listed.length > 0 || shown ? (
          <Tooltip label="More actions">
            <button
              type="button"
              ref={more.buttonRef}
              className="ed-dock-collapse nb-side__new"
              aria-label="More actions for the Notebook"
              aria-haspopup="menu"
              aria-expanded={more.at !== null}
              onMouseDown={more.onKebabMouseDown}
              onClick={more.onKebabClick}
            >
              <MoreIcon size={16} />
            </button>
          </Tooltip>
        ) : null}
        <Tooltip label="New note">
          <button type="button" className="ed-dock-collapse nb-side__new" aria-label="New note" onClick={newNote}>
            <PlusIcon size={16} />
          </button>
        </Tooltip>
      </header>
      )}
      {more.at ? <ContextMenu label="Notebook" items={listMenu(studio, choosing, open, shown ? folders.menuOf(shown.id) : [folders.newRow])} x={more.at.x} y={more.at.y} onClose={more.close} /> : null}
      <div className="nb-side__search" role="search">
        <span aria-hidden="true" className="nb-side__glyph">
          <SearchIcon size={16} />
        </span>
        <input
          className="nb-side__field"
          type="search"
          {...fieldDir(search.input)}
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
                        <Words className="nb-row__name">{hit.docTitle || NEW_NOTE}</Words>
                        <span className="nb-row__fact" {...(place ? {} : { dir: hit.way ?? undefined })}>
                          {place ? <><Bidi>{place}</Bidi><FactsDot /></> : null}
                          <bdi dir={hit.way ?? undefined}><Found text={hit.snippet} query={search.query} way={hit.way} /></bdi>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        ) : (
          <>
          {!showsOut && folders.rows.length > 0 ? (
            <ul className="nb-rows" aria-label="Folders">
              {folders.rows.map(({ id, name, count }) => (
                <li key={id} className="nb-row">
                  <button
                    type="button"
                    className="nb-side__out"
                    onClick={() => show(false, id)}
                    onContextMenu={(event) => {
                      event.preventDefault()
                      event.stopPropagation()
                      const box = event.currentTarget.getBoundingClientRect()
                      setFolderMenu({ id, x: event.clientX || box.left + 24, y: event.clientY || box.bottom })
                    }}
                  >
                    <FolderIcon />
                    <Words className="nb-side__folder">{name}</Words>
                    {count > 0 ? <span className="w-meta">{chromeCount(count)}</span> : null}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <NoteDays key={showsOut ? 'out' : (shown?.id ?? 'notes')} notes={listed} by={showsOut ? byMonth : byDay} openId={inMonth ? null : openId} choosing={choosing} acts={acts} onOpen={open} onTrash={deleteDocument} studio={changes} moveRow={showsOut ? undefined : moveRow} />
          </>
        )}
      </div>
      {asking}
      {folders.asking}
      {folderMenu ? <ContextMenu label="Folder" items={folders.menuOf(folderMenu.id)} x={folderMenu.x} y={folderMenu.y} opensAtPointer onClose={() => setFolderMenu(null)} /> : null}
      {choosing.way && !search.active ? (
        <SeveralBar acts={acts} />
      ) : showsOut || shown || search.active ? null : (
        <div className="nb-side__foot">
          {planned > 0 || inMonth ? (
            <button type="button" className="nb-side__out" aria-current={inMonth ? 'page' : undefined} onClick={() => page?.showView(CALENDAR_VIEW)}>
              <span>{CALENDAR}</span>
              {planned > 0 ? <span className="w-meta">{chromeCount(planned)}</span> : null}
            </button>
          ) : null}
          {published.length > 0 ? (
            <button type="button" className="nb-side__out" onClick={() => show(true)}>
              <span>{PUBLISHED}</span>
              <span className="w-meta">{chromeCount(published.length)}</span>
            </button>
          ) : null}
        </div>
      )}
    </section>
  )
}

interface NoteDaysProps {
  notes: readonly NoteRow[]
  by: (notes: readonly NoteRow[], now: Date) => NoteDay<NoteRow>[]
  openId: string | null
  choosing: Choosing
  acts: readonly SeveralAct[]
  onOpen: (id: string) => void
  onTrash: (id: string) => Promise<void>
  moveRow?: (id: string) => MenuBarItem
  studio: Parameters<typeof useDayRows>[0]
}

/** The notes under their days. Drawn again only when a row of them changes. */
const NoteDays = memo(function NoteDays({ notes, by, openId, choosing, acts, onOpen, onTrash, studio, moveRow }: NoteDaysProps) {
  const list = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState<string | null>(null)
  const [menu, setMenu] = useState<{ id: string; x: number; y: number } | null>(null)
  const day = useDayRows(studio)
  const held = menu && notes.find(({ id }) => id === menu.id)
  const today = midnight(new Date())
  const days = useMemo(() => by(notes, new Date()), [notes, by])
  const stop = [at, openId, notes[0]?.id].find((id) => id !== null && notes.some((note) => note.id === id))

  // What the rows ask is asked of the choosing as it is then, so a row is drawn again only when it changes.
  const now = useRef({ choosing, onOpen })
  now.current = { choosing, onOpen }
  const order = useMemo(() => new Map(choosing.ids.map((id, at) => [id, at + 1])), [choosing.ids])
  // One opened from elsewhere, by Open an old note or by a merge, is seen in its place.
  useEffect(() => {
    void list.current?.querySelector('.is-open')?.scrollIntoView({ block: 'nearest' })
  }, [openId])

  const press = useCallback((event: MouseEvent, id: string) => {
    if (!now.current.choosing.press(id, event)) now.current.onOpen(id)
  }, [])
  const step = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape' && now.current.choosing.way) {
      event.stopPropagation()
      return now.current.choosing.end()
    }
    const rows = [...(list.current?.querySelectorAll<HTMLElement>('.nb-row__open') ?? [])]
    const from = rows.indexOf(document.activeElement as HTMLElement)
    const to = { ArrowDown: from + 1, ArrowUp: from - 1, Home: 0, End: rows.length - 1 }[event.key]
    if (from < 0 || to === undefined) return
    event.preventDefault()
    const row = rows[Math.max(0, Math.min(rows.length - 1, to))]
    row?.focus()
    if (event.shiftKey && row) now.current.choosing.reach(row.dataset.note!)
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
              <Row key={note.id} {...note} open={note.id === openId} stop={note.id === stop} marks={choosing.way === 'marks'} order={order.get(note.id)} today={today} onStep={step} onAt={setAt} onPress={press} onMenu={showMenu} />
            ))}
          </ul>
        </section>
      ))}
      {menu ? (
        <ContextMenu
          label={order.has(menu.id) ? howMany(choosing.ids.length) : 'Note'}
          items={order.has(menu.id) ? severalRows(acts) : [...(held ? day.rows(held, menu) : []), ...(moveRow ? [moveRow(menu.id)] : []), { kind: 'action', id: 'note-trash', label: 'Move to trash', run: () => void onTrash(menu.id) }]}
          destructive={['note-trash', 'notes-trash']}
          x={menu.x}
          y={menu.y}
          opensAtPointer
          onClose={() => setMenu(null)}
        />
      ) : null}
      {day.asking}
    </div>
  )
})

interface RowProps extends NoteRow {
  open: boolean
  stop: boolean
  /** Every row has a mark to be chosen by. */
  marks: boolean
  /** Which of the chosen it is, from 1. */
  order: number | undefined
  /** When today began: what a row says of its time changes with it. */
  today: number
  onStep: (event: KeyboardEvent) => void
  onAt: (id: string) => void
  onPress: (event: MouseEvent, id: string) => void
  onMenu: (event: MouseEvent, id: string) => void
}

/** One note's row, drawn again when something of it changes and not when another's does. */
const Row = memo(function Row({ id, title, updatedAt, kind, publishedAt, open, stop, marks, order, today, onStep, onAt, onPress, onMenu }: RowProps) {
  return (
    <li className={cn('nb-row', open && 'is-open', order !== undefined && 'is-chosen', marks && 'nb-row--marks')}>
      <button
        type="button"
        className="nb-row__open"
        data-note={id}
        aria-current={open ? 'page' : undefined}
        aria-pressed={marks || order !== undefined ? order !== undefined : undefined}
        tabIndex={stop ? 0 : -1}
        onKeyDown={onStep}
        onFocus={() => onAt(id)}
        onClick={(event) => onPress(event, id)}
        onContextMenu={(event) => onMenu(event, id)}
      >
        {marks || order !== undefined ? <Mark at={order} /> : null}
        <Words className="nb-row__name">{title || NEW_NOTE}</Words>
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
