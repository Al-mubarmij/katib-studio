/**
 * THE LIBRARY ON A PHONE (ADR 0247 point 4; the phone design's §4.1 and §4.2, mocks 01 to 07):
 * under 600px the Library is the stack's first screen, drawn from the phone's parts
 * (`shared/phone/*`, Part 3).
 *
 *  · THE TOP BAR: "Library"; trailing, the account button when signed in, then More (§1.6:
 *    "Sign in…" while signed out, "Preferences…" | the two tutorial projects, "Command
 *    palette" | "About Katib Studio", "Studio help"). Signed out there is no account button:
 *    Sign in is in the More (HIG, "Delay sign-in").
 *  · THE SEARCH BAND (§3.7), once the Library holds writing. While it is on, the create button
 *    goes, and the results take the list's place: a row per match, 64px, the document's title,
 *    then its project and the matching words, the words matched in the ink's semibold.
 *  · THE NOTEBOOK (ADR 0262), first, pushing its own screen (`PhoneNotebook.tsx`).
 *  · THE LIST HEADER: "PROJECTS 3", "Shared with me" as a toggle for a signed-in writer once the
 *    shared list is here, and New project.
 *  · THE PROJECTS, one plain list of 64px rows (`PhoneProjectRow.tsx`), and the Trash as its
 *    last row (48px, a glyph, its count, a chevron), which pushes the Trash as a screen whose
 *    one history entry the browser's Back pops. No Trash row on the true first run.
 *  · THE CREATE BUTTON (§3.6) starts a note, with the keyboard up (ADR 0262). New project stands on
 *    the Projects heading, and in the More with "Add a Project Copy (.ktb)…" and "Import older
 *    writing (.txt, .md, .docx)…", a window (§4.4, `PhoneImportWindow.tsx`).
 *  · THE FIRST RUN (mock 02): no search, no Trash row; the Notebook, then "No projects yet." and the
 *    tutorial projects as plain buttons.
 *
 * THE TRASH (§4.2, mock 07): its top bar ‹ "Trash" and More ("Empty trash", red, which asks in
 * an alert; "Studio help"); plain rows of 64, the name and "Project · trashed 2 days ago"; a
 * row's menu, from its ⋯ or a held finger, "Restore" | "Delete forever" (red), which asks in an
 * alert in the desk's words; a swipe restores, and nothing deletes on a swipe. While it holds a
 * shared project, its footer says how long that stays. Empty, "Nothing in Trash." centred.
 *
 * `LibraryPage.tsx` keeps the library's state and hands it in; this module draws the phone's
 * screens from it. Its own chunk, fetched only on a phone, so the desk never downloads the
 * phone's parts (the entry's budget, `.size-limit.json`).
 *
 * Precedent: `reference/patterns/journeys/the-library-on-a-phone.md`,
 * `reference/patterns/the-navigation-stack.md`, `reference/patterns/a-phones-first-run.md`,
 * `reference/patterns/a-create-button-and-its-menu.md`, `reference/patterns/the-overflow-menu.md`,
 * `reference/patterns/search-on-a-phone.md`, `reference/patterns/rows-and-lists-on-a-phone.md`,
 * `reference/patterns/a-shared-item-in-the-file-list.md` (Shared with me), and for the Trash
 * `reference/patterns/deleting-a-shared-item.md` (Drive's Trash, Notes' Recently Deleted); for
 * the projects the account would not take, `reference/patterns/moving-work-to-the-account.md`; for
 * the Notebook, `reference/patterns/a-notebook-and-its-notes.md`.
 */
import { apart } from '@/shared/words'
import { useState, type ComponentType, type ReactNode } from 'react'
import { findSearchSpans, type SearchHit } from '@katib/core'
import { Bidi, Words } from '@katib/ui'
import { TUTORIALS } from '@katib/packs'
import { AccountCorner } from '@/features/account/react/AccountCorner'
import { useAccountContext } from '@/features/account/react/AccountContext'
import { useStudio } from '@/features/session/StudioProvider'
import { NotebookIcon, PlusIcon, TrashIcon } from '@/shared/icons'
import { Tooltip } from '@/shared/Tooltip'
import { dropKeyboard, holdKeyboard } from '@/shared/phone/heldKeyboard'
import { Alert } from '@/shared/phone/Alert'
import { FailedLine } from '@/shared/NoticeToast'
import { FactsDot, ListRow, PlainList } from '@/shared/phone/rows'
import { SearchBand } from '@/shared/phone/SearchBand'
import { SwipeRow } from '@/shared/phone/SwipeRow'
import { TopBar } from '@/shared/phone/TopBar'
import { landOnDocument, useHistoryLayer } from '@/shared/phone/historyStack'
import { useLongPress } from '@/shared/phone/useLongPress'
import { ContextMenu } from '@/pages/editor/ContextMenu'
import type { MenuBarAction, MenuBarItem } from '@/pages/editor/MenuBar'
import { CreateButton } from '@/pages/phone/CreateButton'
import { MoreButton } from '@/pages/phone/MoreButton'
import { LOCAL_ACTS, type LibraryMenus } from '@/pages/phone/localActs'
import { relativeTime } from '@/shared/when'
import { PhoneImportWindow, type PhoneImportProps } from './PhoneImportWindow'
import { PhoneNotebook } from './PhoneNotebook'
import { PhoneProjectRow, PhoneSharedRow } from './PhoneProjectRow'
import { type ProjectRowProps } from './ProjectRow'
import { type SharedProjectCardProps } from './SharedProjectCard'
import { type TrashEntry } from './TrashCard'
import { TrashPage, type TrashContents, type TrashPageProps } from './TrashPage'
import './phoneLibrary.css'

/** A search that is on: its words, its results, and what opens one. */
export interface PhoneSearch {
  query: string
  hits: readonly SearchHit[]
  /** Why the documents could not be searched, said in the line the results stand under, or null. */
  failure: string | null
  searching: boolean
  onOpen: (documentId: string) => void
  /** The project a result's document is in, once there is more than one project. */
  projectOf?: (documentId: string) => string | null
}

export interface PhoneLibraryProps {
  /** The Library's menus from the registry (the shell's); none until the shell hands them in. */
  menus?: LibraryMenus
  /** "14 notes · 212 published", or null while the Notebook holds none. */
  home: string | null
  /** The search, once the Library holds writing: its words and what changes them. */
  search: { value: string; onChange: (value: string) => void } | null
  /** While a search is on, its results, which take the projects' place. */
  results: PhoneSearch | null
  /** "Shared with me", once the server's list is here (a signed-in writer). */
  sharedFilter: { on: boolean; toggle: () => void } | null
  projectCount: number
  offlineBanner: ReactNode
  /** What the list says in place of its rows (loading, nothing shared), or `null`. */
  listStatus: ReactNode
  /** The list's rows, each project drawn by the row it is handed: its own, or a shared one's. */
  listRows: (Row: ComponentType<ProjectRowProps>, Shared: ComponentType<SharedProjectCardProps>) => ReactNode[]
  /** Signed in, the rows of this browser's own projects the account would not take, listed under
   *  "On this device" (ACCT-3); `null` while there are none. */
  onThisDevice: ((Row: ComponentType<ProjectRowProps>, Shared: ComponentType<SharedProjectCardProps>) => ReactNode[]) | null
  /** The Trash row is left off the true first run, as the desk's Trash card is. */
  showsTrash: boolean
  /** "Empty", "1 item", "3 items": the desk card's own count. */
  trashCount: string
  showTrash: boolean
  setShowTrash: (show: boolean) => void
  trashProps: Omit<TrashPageProps, 'bar' | 'className' | 'row' | 'screen'>
  /** Import older writing (§4.4), a window. */
  importWriting: PhoneImportProps
}

export default function PhoneLibrary({
  menus,
  home,
  search,
  results,
  sharedFilter,
  projectCount,
  offlineBanner,
  listStatus,
  listRows,
  onThisDevice,
  showsTrash,
  trashCount,
  showTrash,
  setShowTrash,
  trashProps,
  importWriting,
}: PhoneLibraryProps) {
  const { loadingLibrary, openNewProjectWindow, createProjectOfType, startNote, openHome, homeShown, closeHome } = useStudio()
  const account = useAccountContext()
  // While the search is on, the create button goes (§4.1).
  const [searching, setSearching] = useState(false)
  const back = () => setShowTrash(false)
  useHistoryLayer(showTrash, back)
  useHistoryLayer(homeShown, closeHome)

  // The drill-down replaces the list, as on the desk, and keeps exactly one `main` live.
  if (showTrash) {
    return <TrashPage {...trashProps} screen={(trash) => <PhoneTrash {...trash} menus={menus} onBack={back} />} />
  }

  const newNote = (folder?: string) => {
    holdKeyboard()
    void startNote(folder).catch(dropKeyboard)
  }
  const searchBand = search ? (
    <SearchBand
      label="Search all your writing"
      placeholder="Search all your writing…"
      value={search.value}
      onChange={search.onChange}
      onActiveChange={setSearching}
    />
  ) : null
  if (homeShown) {
    return <PhoneNotebook search={searchBand} results={results ? <PhoneSearchResults {...results} /> : null} searching={searching} onBack={closeHome} onNew={newNote} />
  }

  // The Library's own act in its More: "Sign in…", while signed out.
  const signIn: MenuBarAction[] =
    account.status.kind === 'signed-out'
      ? [{ kind: 'action', id: LOCAL_ACTS.signIn, label: 'Sign in…', run: account.openSignIn }]
      : []
  const rows = listRows(PhoneProjectRow, PhoneSharedRow)
  const hereOnly = onThisDevice ? onThisDevice(PhoneProjectRow, PhoneSharedRow) : []
  return (
    <main className="library library--phone">
      <TopBar
        title="Library"
        actions={
          <>
            {account.status.kind === 'signed-in' ? <AccountCorner size="library" /> : null}
            {menus ? <MoreButton items={() => menus('library', signIn)} /> : null}
          </>
        }
      />
      {searchBand}
      {results ? null : (
        <PlainList className="phone-library__list phone-library__home">
          <ListRow
            glyph={<NotebookIcon size={24} />}
            title="Notebook"
            detail={home ?? undefined}
            chevron
            label={home ? `Notebook, ${home}` : 'Notebook'}
            onPress={() => void openHome()}
          />
        </PlainList>
      )}
      {results ? (
        <PhoneSearchResults {...results} />
      ) : (
        <section className="phone-library__projects" aria-label="Projects">
          <div className="phone-library__head">
            <h2 className="phone-library__label">
              Projects {projectCount > 0 ? <span className="phone-library__count">{projectCount}</span> : null}
            </h2>
            <span className="phone-library__acts">
              {sharedFilter ? (
                <button type="button" className="phone-library__filter" aria-pressed={sharedFilter.on} onClick={sharedFilter.toggle}>
                  Shared with me
                </button>
              ) : null}
              <Tooltip label="New project">
                <button type="button" className="phone-library__new" aria-haspopup="dialog" aria-label="New project" onClick={openNewProjectWindow}>
                  <PlusIcon size={20} />
                </button>
              </Tooltip>
            </span>
          </div>
          {listStatus ??
            (!loadingLibrary && rows.length === 0 ? (
              <div className="phone-library__empty">
                <p className="phone-library__nothing">No projects yet.</p>
                {TUTORIALS.map(({ id, label }) => (
                  <button key={id} type="button" className="phone-library__tutorial" onClick={() => void createProjectOfType(id)}>
                    {label}
                  </button>
                ))}
              </div>
            ) : null)}
          {!loadingLibrary && (rows.length > 0 || showsTrash) ? (
            <PlainList className="phone-library__list">
              {rows}
              {/* The Trash, the list's last row (Notes keeps Recently Deleted in its folder
                  list), pushing its own screen. */}
              {showsTrash ? (
                <ListRow
                  className="phone-library__trash"
                  glyph={<TrashIcon size={22} />}
                  title="Trash"
                  count={trashCount}
                  chevron
                  label={`Trash, ${trashCount}`}
                  onPress={() => setShowTrash(true)}
                />
              ) : null}
            </PlainList>
          ) : null}
        </section>
      )}
      {!results && hereOnly.length > 0 ? (
        // ACCT-3: the projects the account would not take, apart under where they are (Apple
        // Notes' "On My iPhone").
        <section className="phone-library__projects" aria-label="On this device">
          <div className="phone-library__head">
            <h2 className="phone-library__label">
              On this device <span className="phone-library__count">{hereOnly.length}</span>
            </h2>
          </div>
          <PlainList className="phone-library__list">{hereOnly}</PlainList>
        </section>
      ) : null}
      {searching ? null : <CreateButton label="New note" onPress={() => newNote()} />}
      <PhoneImportWindow {...importWriting} />
      {offlineBanner}
    </main>
  )
}

/** A match's words, the searched words in the ink's semibold where they are found. */
function Matched({ text, query }: { text: string; query: string }) {
  const [found] = findSearchSpans(text, query, { limit: 1 })
  if (!found) return <>{text}</>
  return (
    <>
      {text.slice(0, found.start)}
      <strong className="phone-library__match">{text.slice(found.start, found.end)}</strong>
      {text.slice(found.end)}
    </>
  )
}

/** The search's results in the list's place (mock 03). */
function PhoneSearchResults({ query, hits, failure, searching, onOpen, projectOf }: PhoneSearch) {
  if (searching) {
    return (
      <p className="phone-library__nothing" aria-live="polite">
        Searching…
      </p>
    )
  }
  // The desk's status line (ADR 0237 C-4): the search could not run, said where its results go.
  const failed = <FailedLine why={failure} className="phone-failed" />
  if (hits.length === 0) {
    if (failure !== null) return failed
    return (
      <p className="phone-library__nothing" aria-live="polite">
        No matches for <Bidi>{query}</Bidi>
      </p>
    )
  }
  return (
    <section aria-live="polite" aria-label="Search results">
      {failed}
      {/* The desk's count, said to a screen reader; the rows show it on screen. */}
      <p className="w-visually-hidden">
        {hits.length} {hits.length === 1 ? 'match' : 'matches'} for <Bidi>{query}</Bidi>
      </p>
      <PlainList label={`Search results for ${query}`} className="phone-library__results">
        {hits.map((hit, index) => {
          const project = projectOf?.(hit.docId) ?? null
          return (
            <ListRow
              key={`${hit.docId}-${hit.sectionId}-${index}`}
              className="phone-library__result"
              title={hit.docTitle}
              // The project, then the words: the chrome's order, each part in its own direction.
              detailText={hit.snippet}
              detail={
                <>
                  {project !== null ? (
                    <>
                      <Bidi>{project}</Bidi>
                      <FactsDot />
                    </>
                  ) : null}
                  <Bidi>
                    <Matched text={hit.snippet} query={query} />
                  </Bidi>
                </>
              }
              onPress={() => {
                // A result names a place in a document: it lands there, the project's screen
                // under it (§1.4).
                landOnDocument(hit.docId)
                onOpen(hit.docId)
              }}
            />
          )
        })}
      </PlainList>
    </section>
  )
}

/** What a Trash alert asks about: emptying it, or one item deleted forever. */
type TrashQuestion = { kind: 'empty' } | { kind: 'forever'; entry: TrashEntry }

/** The Trash as a pushed screen (§4.2; the head comment). */
function PhoneTrash({
  entries,
  restore,
  deleteForever,
  empty,
  holdsShared,
  menus,
  onBack,
}: TrashContents & { menus?: LibraryMenus; onBack: () => void }) {
  const [asking, setAsking] = useState<TrashQuestion | null>(null)
  const close = () => setAsking(null)
  // "Empty trash" is there while the Trash holds something, as the desk's button is.
  const emptyTrash: MenuBarAction[] =
    empty !== null
      ? [{ kind: 'action', id: LOCAL_ACTS.emptyTrash, label: 'Empty trash', run: () => setAsking({ kind: 'empty' }) }]
      : []
  const one = asking?.kind === 'forever' ? asking.entry : null
  const noun = one?.kind === 'document' ? 'document' : 'project'
  return (
    <main className="library library--phone">
      <TopBar
        title="Trash"
        back={{ accessibleName: 'Back to your projects', onBack }}
        actions={menus ? <MoreButton items={() => menus('trash', emptyTrash)} /> : null}
      />
      {entries.length === 0 ? (
        <p className="phone-library__nothing">Nothing in Trash.</p>
      ) : (
        <>
          <PlainList className="phone-library__list">
            {entries.map((entry) => (
              <PhoneTrashRow
                key={`${entry.kind}-${entry.id}`}
                entry={entry}
                onRestore={() => restore(entry)}
                onDeleteForever={entry.onAccount ? undefined : () => setAsking({ kind: 'forever', entry })}
              />
            ))}
          </PlainList>
          {holdsShared ? (
            <p className="phone-group__footer">Projects on your account remain in Trash for 30 days, then they’re deleted forever.</p>
          ) : null}
        </>
      )}
      <Alert
        open={asking?.kind === 'empty'}
        title="Empty trash"
        buttons={[
          { label: 'Cancel', cancel: true, onPress: close },
          {
            label: 'Delete forever',
            destructive: true,
            onPress: () => {
              close()
              empty?.()
            },
          },
        ]}
      />
      <Alert
        open={one !== null}
        title={noun === 'document' ? 'Permanently delete document' : 'Permanently delete project'}
        // The title in its own direction inside the sentence (U+2068 … U+2069, an isolate).
        message={`You're about to delete the ${noun} ⁨${one?.title ?? ''}⁩ forever. You won't be able to restore it.`}
        buttons={[
          { label: 'Cancel', cancel: true, onPress: close },
          {
            label: 'Permanently delete',
            destructive: true,
            onPress: () => {
              close()
              if (one) deleteForever(one)
            },
          },
        ]}
      />
    </main>
  )
}

/** One thing in the Trash (§4.2): its name, what it is and when it went; Restore on a swipe. */
function PhoneTrashRow({ entry, onRestore, onDeleteForever }: { entry: TrashEntry; onRestore: () => void; onDeleteForever?: () => void }) {
  const [row, setRow] = useState<HTMLLIElement | null>(null)
  const [held, setHeld] = useState(false)
  const holdRef = useLongPress(() => setHeld(true))
  const noun = entry.kind === 'document' ? 'Document' : 'Project'
  const items: MenuBarItem[] = [
    { kind: 'action', id: 'trash-restore', label: 'Restore', run: onRestore },
    ...(onDeleteForever
      ? ([
          { kind: 'separator', id: 'trash-sep' },
          { kind: 'action', id: 'trash-forever', label: 'Delete forever', run: onDeleteForever },
        ] as const)
      : []),
  ]
  const destructive = ['trash-forever']
  return (
    <SwipeRow
      className="phone-item phone-item--2 phone-trash-row"
      fullSwipe
      acts={[{ id: 'restore', label: 'Restore', onAct: onRestore }]}
      rowRef={setRow}
    >
      <div className="phone-item__main" ref={holdRef}>
        <span className="phone-item__text">
          <Words className="phone-item__line1 phone-trash-row__title">{entry.title}</Words>
          <span className="phone-item__line2">
            {noun}
            {/* No date at all rather than a wrong one, for a record written before the field
                was carried through (ADR 0004). */}
            {entry.deletedAt !== '' ? ` · trashed ${relativeTime(entry.deletedAt)}` : null}
            {entry.givenTo?.length ? <> · given to {apart(entry.givenTo)}</> : null}
          </span>
        </span>
      </div>
      <span className="phone-item__trailing">
        <MoreButton
          place="row"
          items={items}
          label={`More actions for ${entry.title}`}
          hint="More actions"
          menuLabel={noun}
          destructive={destructive}
        />
      </span>
      {held ? (
        <ContextMenu label={noun} items={items} x={0} y={0} lift={row} destructive={destructive} onClose={() => setHeld(false)} />
      ) : null}
    </SwipeRow>
  )
}
