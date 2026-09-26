/**
 * THE LIBRARY ON A PHONE (ADR 0247 point 4; `journeys/the-library-on-a-phone.md`): under 600px
 * the Library is the stack's first screen. Its top bar holds its title, Sign in and More; search
 * sits at the top of the list; the projects are full-width rows with the Trash as the list's
 * last row, and the Trash a pushed screen whose one history entry the browser's Back pops; New
 * project is the button at the bottom trailing corner, its menu the kinds and the two ways to
 * bring work in. The brand block goes (the home screen's icon carries the name), and the empty
 * state has no "above" to point to.
 *
 * `LibraryPage.tsx` keeps the library's state and hands in the pieces both widths share (the
 * search field, the older-writing panel, the results, the Projects head, the list's rows and
 * status, the offline banner); this module draws the phone's screen around them. Its own chunk,
 * fetched only on a phone, so the desk never downloads the phone's parts (the entry's budget,
 * `.size-limit.json`).
 *
 * Precedent: `reference/patterns/journeys/the-library-on-a-phone.md`,
 * `reference/patterns/the-navigation-stack.md`, `reference/patterns/a-phones-first-run.md`,
 * `reference/patterns/a-create-button-and-its-menu.md` and `reference/patterns/the-overflow-menu.md`.
 */
import { type ComponentType, type ReactNode } from 'react'
import { TUTORIAL_PROJECT_TYPE } from '@katib/packs'
import { AccountCorner } from '@/features/account/react/AccountCorner'
import { useStudio } from '@/features/session/StudioProvider'
import { TrashIcon } from '@/shared/icons'
import { SwipeRow } from '@/shared/phone/SwipeRow'
import { TopBar } from '@/shared/phone/TopBar'
import { useHistoryLayer } from '@/shared/phone/historyStack'
import { CreateButton } from '@/pages/phone/CreateButton'
import { type MenuBarItem } from '@/pages/editor/MenuBar'
import { MoreButton, type MenuRows } from '@/pages/phone/MoreButton'
import { PhoneProjectRow, PhoneSharedRow } from './PhoneProjectRow'
import { type ProjectRowProps } from './ProjectRow'
import { type SharedProjectCardProps } from './SharedProjectCard'
import { type TrashRowProps } from './TrashCard'
import { TrashPage, type TrashPageProps } from './TrashPage'
import './phoneLibrary.css'

export interface PhoneLibraryProps {
  /** The library's More (the shell's rows from the registry); none until the shell hands them in. */
  more?: MenuRows
  searchField: ReactNode
  backCatalogue: ReactNode
  /** The search results while a search is on, which take the projects' place. */
  searchSection: ReactNode
  projectsHead: ReactNode
  offlineBanner: ReactNode
  /** What the list says in place of its rows (loading, nothing shared), or `null`. */
  listStatus: ReactNode
  /** The list's rows, each project drawn by the row it is handed: its own, or a shared one's. */
  listRows: (Row: ComponentType<ProjectRowProps>, Shared: ComponentType<SharedProjectCardProps>) => ReactNode[]
  /** The Trash row is left off the true first run, as the desk's Trash card is. */
  showsTrash: boolean
  /** "Empty", "1 item", "3 items": the desk card's own count. */
  trashCount: string
  showTrash: boolean
  setShowTrash: (show: boolean) => void
  trashProps: Omit<TrashPageProps, 'bar' | 'className' | 'row'>
  /** The kinds a writer may start, the create menu's first rows. */
  newProjectMenuItems: readonly MenuBarItem[]
}

/** A Trash item's row on a phone: Restore and Delete forever behind a swipe (`TrashCard.tsx`). */
function TrashSwipeRow({ className, rowRef, onRestore, onDeleteForever, children }: TrashRowProps) {
  return (
    <SwipeRow
      className={className}
      fullSwipe={false}
      rowRef={(el) => {
        rowRef.current = el
      }}
      acts={[
        ...(onRestore ? [{ id: 'restore', label: 'Restore', onAct: onRestore }] : []),
        ...(onDeleteForever ? [{ id: 'forever', label: 'Delete forever', onAct: onDeleteForever, destructive: true }] : []),
      ]}
    >
      {children}
    </SwipeRow>
  )
}

export default function PhoneLibrary({
  more,
  searchField,
  backCatalogue,
  searchSection,
  projectsHead,
  offlineBanner,
  listStatus,
  listRows,
  showsTrash,
  trashCount,
  showTrash,
  setShowTrash,
  trashProps,
  newProjectMenuItems,
}: PhoneLibraryProps) {
  const { loadingLibrary, importProject, openBackCatalogueImport, createProjectOfType } = useStudio()
  const back = () => setShowTrash(false)
  useHistoryLayer(showTrash, back)

  // The drill-down replaces the list, as on the desk, and keeps exactly one `main` live.
  if (showTrash) {
    return (
      <TrashPage
        {...trashProps}
        bar={<TopBar title="Trash" back={{ label: 'Library', accessibleName: 'Back to your projects', onBack: back }} />}
        className="library--phone"
        row={TrashSwipeRow}
      />
    )
  }

  const rows = listRows(PhoneProjectRow, PhoneSharedRow)
  // The create button's menu: the kinds, then the two ways to bring work in, in the desk's
  // File-menu words (`a-create-button-and-its-menu.md` row 3).
  const createItems: MenuBarItem[] = [
    ...newProjectMenuItems,
    { kind: 'separator', id: 'library-new-sep' },
    { kind: 'action', id: 'library-import-project', label: 'Add a Project Copy (.ktb)…', run: () => void importProject() },
    {
      kind: 'action',
      id: 'library-import-writing',
      label: 'Import older writing (.txt, .md, .docx)…',
      run: openBackCatalogueImport,
    },
  ]

  return (
    <main className="library library--phone">
      <TopBar
        title="Library"
        actions={
          <>
            <AccountCorner size="library" />
            {more ? <MoreButton items={more} /> : null}
          </>
        }
      />
      {searchField}
      {backCatalogue}
      {searchSection || (
        <section className="library__section phone-library__projects">
          {projectsHead}
          {listStatus ??
            (rows.length === 0 ? (
              <div className="phone-library__empty">
                <p className="w-empty library-empty">No projects yet — make your first one.</p>
                <button
                  type="button"
                  className="library__import"
                  onClick={() => void createProjectOfType(TUTORIAL_PROJECT_TYPE.id)}
                >
                  Open the tutorial project
                </button>
              </div>
            ) : null)}
          {!loadingLibrary && (rows.length > 0 || showsTrash) && (
            <ul className="phone-list">
              {rows}
              {/* The Trash, the list's last row (Notes keeps Recently Deleted in its folder
                  list), pushing its own screen. */}
              {showsTrash && (
                <li className="phone-row phone-row--trash">
                  <div className="phone-row__main">
                    <span className="phone-row__glyph" aria-hidden="true">
                      <TrashIcon size={18} />
                    </span>
                    <div className="phone-row__text">
                      <button
                        type="button"
                        className="phone-row__open"
                        onClick={() => setShowTrash(true)}
                        aria-label={`Trash, ${trashCount}`}
                      >
                        <span className="w-subject phone-row__title">Trash</span>
                      </button>
                    </div>
                    <span className="w-meta phone-row__count">{trashCount}</span>
                  </div>
                </li>
              )}
            </ul>
          )}
        </section>
      )}
      <CreateButton label="New project" items={createItems} />
      {offlineBanner}
    </main>
  )
}
