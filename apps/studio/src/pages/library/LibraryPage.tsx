import { useEffect, useMemo, useRef, useState } from 'react'
import {
  groupDocumentsByProject,
  isDefaultProject,
  projectIsWorthShowing,
  projectIdOf,
  type DocumentSummary,
  type SearchHit,
} from '@katib/core'
import { formatFor, listFormats } from '@katib/packs'
import { cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { DocumentCard } from './DocumentCard'
import { newTileCaption } from './library-format'
import { ProjectHeader } from './ProjectHeader'
import { showsProjectChrome } from './projectsView'
import { SearchResults } from './SearchResults'
import { BackCatalogueImport } from './BackCatalogueImport'
import { TrashCard } from './TrashCard'
import {
  ALL_FORMATS,
  applyLibraryView,
  DEFAULT_VIEW,
  isSortKey,
  type LibraryView,
} from './sortFilter'
import './library.css'

/** How long a passing (non-sticky) status line stays on screen before it clears. */
const NOTICE_WINDOW_MS = 6000

/** Wait for a pause in typing before hitting the search index. */
const SEARCH_DEBOUNCE_MS = 250
/** Below this, there isn't enough of a query to search on — show the normal library. */
const SEARCH_MIN_CHARS = 2

// The chosen sort + format filter, persisted so the library reopens the way the
// writer left it (mirrors how the editor persists its dock widths).
const SORT_STORAGE_KEY = 'katib.library.sort'
const FILTER_STORAGE_KEY = 'katib.library.formatId'

/** Restore the saved view; fall back to defaults for anything missing/unknown/blocked. */
function readView(validFormatIds: Set<string>): LibraryView {
  let sort = DEFAULT_VIEW.sort
  let formatId = DEFAULT_VIEW.formatId
  try {
    const savedSort = localStorage.getItem(SORT_STORAGE_KEY)
    if (isSortKey(savedSort)) sort = savedSort
    const savedFormat = localStorage.getItem(FILTER_STORAGE_KEY)
    // A saved filter for a format that no longer exists would strand the list on an
    // empty view, so fall back to "All" unless the id is still a real format.
    if (savedFormat && (savedFormat === ALL_FORMATS || validFormatIds.has(savedFormat))) {
      formatId = savedFormat
    }
  } catch {
    // A blocked/unavailable localStorage must never break the library — use defaults.
  }
  return { sort, formatId }
}

function writeView(view: LibraryView): void {
  try {
    localStorage.setItem(SORT_STORAGE_KEY, view.sort)
    localStorage.setItem(FILTER_STORAGE_KEY, view.formatId)
  } catch {
    // Best-effort: a full/blocked store just means the choice won't survive a reload.
  }
}

/**
 * The Library — the studio's home screen. Every format starts blank here as an
 * equal peer (ADR 0007: "New" has no single "source" format). Deleting a document
 * is reversible for a few seconds rather than a heavy confirm modal — the ONE
 * app-wide deferred delete (the provider's requestDeleteDocument, same path the
 * File menu uses), surfaced through the provider's notice with its Undo action.
 */
export function LibraryPage() {
  const {
    documents,
    trashedDocuments,
    loadingLibrary,
    createDocument,
    openDocument,
    requestDeleteDocument,
    renameDocument,
    duplicateDocument,
    searchLibrary,
    projects,
    createProject,
    openProject,
    renameProject,
    deleteProject,
    moveDocumentToProject,
    restoreDocument,
    eraseDocumentPermanently,
    exportProject,
    justCreatedProjectId,
    clearJustCreatedProject,
    notice,
    dismissNotice,
    backCatalogueImportOpen,
    closeBackCatalogueImport,
    importBackCatalogue,
  } = useStudio()

  // The formats offered as filter chips, and how the grid is currently sorted/filtered.
  const formats = useMemo(() => listFormats(), [])
  const [view, setView] = useState<LibraryView>(() =>
    readView(new Set(formats.map((f) => f.id))),
  )
  useEffect(() => writeView(view), [view])

  const [searchInput, setSearchInput] = useState('')
  const [searchResults, setSearchResults] = useState<SearchHit[] | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  // Tags each search dispatch so a slow, stale response can never clobber a
  // faster, newer one that already landed.
  const latestSearchId = useRef(0)

  const trimmedQuery = searchInput.trim()
  const isSearchActive = trimmedQuery.length >= SEARCH_MIN_CHARS

  useEffect(() => {
    if (trimmedQuery.length < SEARCH_MIN_CHARS) {
      setIsSearching(false)
      setSearchResults(null)
      return
    }

    setIsSearching(true)
    const timerId = window.setTimeout(() => {
      const searchId = ++latestSearchId.current
      void searchLibrary(trimmedQuery).then((hits) => {
        if (searchId !== latestSearchId.current) return // a newer query already superseded this one
        setSearchResults(hits)
        setIsSearching(false)
      })
    }, SEARCH_DEBOUNCE_MS)

    return () => window.clearTimeout(timerId)
  }, [trimmedQuery, searchLibrary])

  // The studio's one status line, shown here too — the menu bar now works from the
  // library (File ▸ Import project, Export project, Delete…), so its results must be
  // visible on this screen and not only in the editor. A plain status line is a
  // passing remark and clears itself; anything that went WRONG, or that offers a way
  // back (an Undo), stays until it is dismissed.
  const noticeIsSticky = notice ? notice.kind === 'error' || notice.sticky === true : false
  useEffect(() => {
    if (!notice || noticeIsSticky) return
    const t = window.setTimeout(() => dismissNotice(), NOTICE_WINDOW_MS)
    return () => window.clearTimeout(t)
  }, [notice, noticeIsSticky, dismissNotice])

  // The provider already excludes documents inside an undo window; here it's just
  // the sort + format filter (search results are handled separately, unfiltered).
  const activeDocuments = documents
  const visibleDocuments = applyLibraryView(activeDocuments, view, (id) => formatFor(id).label)

  /**
   * THE ZERO-STATE RULE (surface brief 003), and the one switch every piece of
   * project chrome on this screen hangs off. With only the default project there is
   * nothing to group BY, so the library renders exactly as it did before projects
   * existed: one flat list, no headers, no "Move to", no + affordance.
   */
  const grouped = showsProjectChrome(projects)

  // One group per project, each sorted/filtered by the same view the flat list uses.
  // Grouping happens BEFORE the format filter is applied, so a project whose documents
  // are all filtered out still shows its header (and stays a place to move things to).
  const groups = useMemo(() => {
    if (!grouped) return []
    return groupDocumentsByProject(activeDocuments, projects).map((group) => ({
      project: group.project,
      /** Everything on this shelf — what "empty enough to delete" is judged on. */
      held: group.documents.length,
      documents: applyLibraryView(group.documents, view, (id) => formatFor(id).label),
    }))
    // A project the writer MADE always keeps its shelf, empty or not. The fallback the
    // writer never made does not get one until it holds something (`projectIsWorthShowing`).
    .filter((group) => projectIsWorthShowing(group.project, group.held))
  }, [grouped, activeDocuments, projects, view])

  // A project the writer just made opens with its name selected, ready to be typed
  // over — the Finder "New Folder" move. Cleared only once the project has actually
  // ARRIVED in the list: the id is set before the re-read of the store finishes, and
  // clearing it any earlier would wipe the flag before the header ever mounted.
  const newProjectHasArrived =
    justCreatedProjectId !== null && projects.some((p) => p.id === justCreatedProjectId)
  useEffect(() => {
    if (newProjectHasArrived) clearJustCreatedProject()
  }, [newProjectHasArrived, clearJustCreatedProject])

  // Search stays GLOBAL across every project (that is the whole point of "have I
  // written this before?"). A result only says which project it is in once there is
  // more than one — otherwise the answer would be the same word on every line.
  const projectNameOf = useMemo(() => {
    if (!grouped) return undefined
    const titles = new Map(projects.map((p) => [p.id, p.title]))
    const byDoc = new Map(activeDocuments.map((d) => [d.id, projectIdOf(d)]))
    return (docId: string): string | null => {
      const projectId = byDoc.get(docId)
      return projectId ? (titles.get(projectId) ?? null) : null
    }
  }, [grouped, projects, activeDocuments])

  /** One document row. Identical in both layouts — grouping only changes where it sits. */
  const renderRow = (doc: DocumentSummary) => (
    <DocumentCard
      key={doc.id}
      doc={doc}
      formatLabel={formatFor(doc.formatId).label}
      projects={grouped ? projects : undefined}
      onOpen={(id) => void openDocument(id)}
      onRename={(id, title) => void renameDocument(id, title)}
      onDuplicate={(id) => void duplicateDocument(id)}
      onDelete={() => requestDeleteDocument(doc.id)}
      onMove={(id, projectId) => void moveDocumentToProject(id, projectId)}
    />
  )

  return (
    <main className="library">
      <header className="library__header">
        <p className="w-stamp w-stamp--accent library__kicker">Katib Studio</p>
        <h1 className="w-page-title library__title">Your documents</h1>
      </header>

      <div className="library-search" role="search">
        <span className="library-search__icon" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4-4" />
          </svg>
        </span>
        <input
          id="library-search-input"
          type="search"
          className="ed-input library-search__input"
          aria-label="Search all your writing"
          placeholder="Search all your writing…"
          dir="auto"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />
        {searchInput.length > 0 && (
          <button
            type="button"
            className="library-search__clear"
            aria-label="Clear search"
            onClick={() => setSearchInput('')}
          >
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        )}
      </div>

      {backCatalogueImportOpen && (
        <BackCatalogueImport
          projects={projects}
          formats={formats}
          onImport={importBackCatalogue}
          onClose={closeBackCatalogueImport}
        />
      )}

      {isSearchActive ? (
        <section className="library__section">
          <div className="library__section-head">
            <span className="w-card-title library__section-label">Search results</span>
          </div>
          <SearchResults
            query={trimmedQuery}
            hits={searchResults ?? []}
            isSearching={isSearching}
            onOpen={(id) => void openDocument(id)}
            projectNameOf={projectNameOf}
          />
        </section>
      ) : (
        <>
          {/* THE FRONT DOOR (N2). The three format tiles used to be the whole of it, and
              the most prominent thing on the studio's home screen made the least
              intentional result: a document with no project of its own, landing in the
              default "Writing" project a writer never chose (QA 19). Nothing about that
              model is wrong — an unfiled document has always resolved to a real project,
              which is why there is no such thing as writing "outside" one (GAP 23) — so
              this changes PRESENTATION and nothing else. Making a project is the primary
              action; starting one document on its own is still one click, on a quieter
              row that says where it goes. Both buttons call exactly what they called
              before. */}
          <section className="library__section">
            <div className="library__section-head">
              <span className="w-card-title library__section-label">New</span>
            </div>
            <div className="new-start">
              <button type="button" className="new-start__primary" onClick={() => void createProject()}>
                <span className="new-start__icon" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
                <span className="new-start__text">
                  <span className="w-subject new-start__label">New project</span>
                  <span className="w-note new-start__caption">
                    A workspace for one job — its writing, its research, and what goes out with it.
                  </span>
                </span>
              </button>

              <div className="new-quick" role="group" aria-labelledby="library-quick-label">
                <p className="w-note new-quick__lead" id="library-quick-label">
                  Or start one document on its own. It is kept in “Writing”.
                </p>
                <div className="new-quick__row">
                  {formats.map((format) => (
                    <button
                      key={format.id}
                      type="button"
                      className="new-quick__tile"
                      onClick={() => void createDocument(format.id)}
                    >
                      <span aria-hidden="true">+</span>
                      <span className="w-value new-quick__label">{format.label}</span>
                      <span className="w-note new-quick__caption">{newTileCaption(format)}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="library__section">
            <div className="library__section-head">
              <span className="w-card-title library__section-label">Documents</span>
              {!loadingLibrary && visibleDocuments.length > 0 && (
                <span className="w-meta library__section-count">{visibleDocuments.length}</span>
              )}
              {/* The + affordance the brief pairs with File ▸ New project — and, like
                  every other piece of project chrome, only once grouping is showing.
                  Before that the File menu is the way in, and the screen stays as it
                  was (the zero-state rule). */}
              {grouped && (
                <button
                  type="button"
                  className="ed-link library-newproject"
                  onClick={() => void createProject()}
                >
                  <span aria-hidden="true">+</span> New project
                </button>
              )}
            </div>

            {!loadingLibrary && activeDocuments.length > 0 && (
              <div className="library-toolbar">
                <div className="library-sort">
                  <label htmlFor="library-sort-select" className="w-card-title library-toolbar__label">
                    Sort
                  </label>
                  <select
                    id="library-sort-select"
                    className="library-sort__select"
                    value={view.sort}
                    onChange={(event) => {
                      const next = event.target.value
                      if (isSortKey(next)) setView((cur) => ({ ...cur, sort: next }))
                    }}
                  >
                    <option value="updated">Last updated</option>
                    <option value="name">Name (A–Z)</option>
                    <option value="words">Word count</option>
                    <option value="format">Format</option>
                  </select>
                </div>

                <div className="library-filter" role="group" aria-label="Filter by format">
                  <button
                    type="button"
                    className={cn(
                      'ed-chip', 'ed-chip--outline', 'library-filter__chip',
                      view.formatId === ALL_FORMATS && 'is-active',
                    )}
                    aria-pressed={view.formatId === ALL_FORMATS}
                    onClick={() => setView((cur) => ({ ...cur, formatId: ALL_FORMATS }))}
                  >
                    All
                  </button>
                  {formats.map((format) => (
                    <button
                      key={format.id}
                      type="button"
                      className={cn(
                        'ed-chip', 'ed-chip--outline', 'library-filter__chip',
                        view.formatId === format.id && 'is-active',
                      )}
                      aria-pressed={view.formatId === format.id}
                      onClick={() => setView((cur) => ({ ...cur, formatId: format.id }))}
                    >
                      {format.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {loadingLibrary ? (
              <p className="library-status">Loading your documents…</p>
            ) : activeDocuments.length === 0 && !grouped ? (
              <p className="w-empty library-empty">No documents yet — start one above.</p>
            ) : grouped ? (
              /* Grouped: a plain header row per project, then that project's documents.
                 An empty project the writer MADE still shows — it is a place to move
                 things to, and the only place its own delete lives. The unnamed fallback
                 project is the one that does not, until it holds something (N10). */
              groups.map((group) => (
                <section className="project-group" key={group.project.id}>
                  <ProjectHeader
                    project={group.project}
                    count={group.documents.length}
                    total={group.held}
                    canDelete={!isDefaultProject(group.project.id) && group.held === 0}
                    autoRename={group.project.id === justCreatedProjectId}
                    onOpen={() => void openProject(group.project.id)}
                    onRename={(title) => void renameProject(group.project.id, title)}
                    onDelete={() => void deleteProject(group.project.id)}
                    onExport={() => void exportProject(group.project.id)}
                  />
                  {group.documents.length === 0 ? (
                    <p className="w-empty project-empty">
                      {group.held === 0 ? 'Nothing in here yet.' : 'Nothing matches this filter.'}
                    </p>
                  ) : (
                    <ul className="doc-list">{group.documents.map(renderRow)}</ul>
                  )}
                </section>
              ))
            ) : visibleDocuments.length === 0 ? (
              <p className="w-empty library-empty">No documents match this filter.</p>
            ) : (
              <ul className="doc-list">{visibleDocuments.map(renderRow)}</ul>
            )}
          </section>
          {trashedDocuments.length > 0 && (
            <section className="library__section" aria-labelledby="trash-heading">
              <div className="library__section-head">
                <span id="trash-heading" className="w-card-title library__section-label">Trash</span>
                <span className="w-meta library__section-count">{trashedDocuments.length}</span>
              </div>
              <ul className="doc-list">
                {trashedDocuments.map((document) => (
                  <TrashCard
                    key={document.id}
                    doc={document}
                    onRestore={() => void restoreDocument(document.id)}
                    onErase={() => void eraseDocumentPermanently(document.id)}
                  />
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {notice && (
        <div className="toast-stack" role="status" aria-live="polite">
          <div className={cn('toast', notice.kind === 'error' && 'is-error')}>
            <span className="toast__text">{notice.text}</span>
            {/* The way back out, when the message carries one (Undo, Retry). The
                notice's owner decides what it does — and when it goes away. */}
            {notice.action && (
              <button type="button" className="toast__undo" onClick={notice.action.run}>
                {notice.action.label}
              </button>
            )}
            <button
              type="button"
              className="toast__dismiss"
              aria-label="Dismiss"
              title="Dismiss"
              onClick={dismissNotice}
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
