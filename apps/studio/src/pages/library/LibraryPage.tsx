import { useEffect, useMemo, useRef, useState } from 'react'
import { type DocumentSummary, type SearchHit } from '@katib/core'
import { formatFor, listFormats } from '@katib/packs'
import { Bidi, cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { DocumentCard } from './DocumentCard'
import { newTileCaption } from './library-format'
import { SearchResults } from './SearchResults'
import {
  ALL_FORMATS,
  applyLibraryView,
  DEFAULT_VIEW,
  isSortKey,
  type LibraryView,
} from './sortFilter'
import './library.css'

/** How long a deleted document stays reversible before it is actually removed. */
const UNDO_WINDOW_MS = 6000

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

interface PendingDelete {
  title: string
}

/**
 * The Library — the studio's home screen. Every format starts blank here as an
 * equal peer (ADR 0007: "New" has no single "source" format). Deleting a document
 * is reversible for a few seconds (an undo toast) rather than a heavy confirm
 * modal — minimal ceremony on a destructive action, still safe.
 */
export function LibraryPage() {
  const {
    documents,
    loadingLibrary,
    createDocument,
    openDocument,
    deleteDocument,
    renameDocument,
    duplicateDocument,
    searchLibrary,
  } = useStudio()
  const [pending, setPending] = useState<Record<string, PendingDelete>>({})
  const deleteTimers = useRef<Map<string, number>>(new Map())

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

  function requestDelete(doc: DocumentSummary) {
    setPending((cur) => ({ ...cur, [doc.id]: { title: doc.title } }))
    const timerId = window.setTimeout(() => {
      deleteTimers.current.delete(doc.id)
      setPending((cur) => {
        const next = { ...cur }
        delete next[doc.id]
        return next
      })
      void deleteDocument(doc.id)
    }, UNDO_WINDOW_MS)
    deleteTimers.current.set(doc.id, timerId)
  }

  function undoDelete(id: string) {
    const timerId = deleteTimers.current.get(id)
    if (timerId !== undefined) {
      window.clearTimeout(timerId)
      deleteTimers.current.delete(id)
    }
    setPending((cur) => {
      const next = { ...cur }
      delete next[id]
      return next
    })
  }

  // On unmount (e.g. the user opens a document within the undo window), any
  // still-pending deletes must not be left to fire a `setPending` on a gone
  // component. Honor the user's delete intent immediately instead of waiting
  // for the timer, and clear every timer so none of them fire later.
  useEffect(() => {
    const timers = deleteTimers.current
    return () => {
      for (const [id, timerId] of timers) {
        window.clearTimeout(timerId)
        void deleteDocument(id)
      }
      timers.clear()
    }
  }, [deleteDocument])

  // Everything not mid-undo-delete, then the sort + format filter on top (search
  // results are handled separately and are never sorted/filtered here).
  const activeDocuments = documents.filter((doc) => !(doc.id in pending))
  const visibleDocuments = applyLibraryView(activeDocuments, view, (id) => formatFor(id).label)
  const pendingEntries = Object.entries(pending)

  return (
    <main className="library">
      <header className="library__header">
        <p className="library__kicker">Katib Studio</p>
        <h1 className="library__title">Your documents</h1>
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
          className="library-search__input"
          aria-label="Search all your writing"
          placeholder="Search all your writing…"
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

      {isSearchActive ? (
        <section className="library__section">
          <div className="library__section-head">
            <span className="library__section-label">Search results</span>
          </div>
          <SearchResults
            query={trimmedQuery}
            hits={searchResults ?? []}
            isSearching={isSearching}
            onOpen={(id) => void openDocument(id)}
          />
        </section>
      ) : (
        <>
          <section className="library__section">
            <div className="library__section-head">
              <span className="library__section-label">New</span>
            </div>
            <div className="new-grid">
              {formats.map((format) => (
                <button
                  key={format.id}
                  type="button"
                  className="new-tile"
                  onClick={() => void createDocument(format.id)}
                >
                  <span className="new-tile__icon" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                  <span className="new-tile__label">{format.label}</span>
                  <span className="new-tile__caption">{newTileCaption(format)}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="library__section">
            <div className="library__section-head">
              <span className="library__section-label">Documents</span>
              {!loadingLibrary && visibleDocuments.length > 0 && (
                <span className="library__section-count">{visibleDocuments.length}</span>
              )}
            </div>

            {!loadingLibrary && activeDocuments.length > 0 && (
              <div className="library-toolbar">
                <div className="library-sort">
                  <label htmlFor="library-sort-select" className="library-toolbar__label">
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
                      'library-filter__chip',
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
                        'library-filter__chip',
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
            ) : activeDocuments.length === 0 ? (
              <p className="library-empty">No documents yet — start one above.</p>
            ) : visibleDocuments.length === 0 ? (
              <p className="library-empty">No documents match this filter.</p>
            ) : (
              <ul className="doc-list">
                {visibleDocuments.map((doc) => (
                  <DocumentCard
                    key={doc.id}
                    doc={doc}
                    formatLabel={formatFor(doc.formatId).label}
                    onOpen={(id) => void openDocument(id)}
                    onRename={(id, title) => void renameDocument(id, title)}
                    onDuplicate={(id) => void duplicateDocument(id)}
                    onDelete={() => requestDelete(doc)}
                  />
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      {pendingEntries.length > 0 && (
        <div className="toast-stack" role="status" aria-live="polite">
          {pendingEntries.map(([id, info]) => (
            <div key={id} className="toast">
              <span className="toast__text">
                Deleted <Bidi>{info.title}</Bidi>
              </span>
              <button type="button" className="toast__undo" onClick={() => undoDelete(id)}>
                Undo
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
