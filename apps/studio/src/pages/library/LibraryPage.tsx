/**
 * The front door — the project cards a writer lands on (ADR 0049 §3, re-formed by
 * ADR 0138 on the owner's 2026-08-27 rulings).
 *
 * Precedent: the project-first launch surface of tools whose projects are database
 * records, DaVinci Resolve's Project Manager the structural match, from the
 * eleven-tool survey in research/startup-and-project-models.md (chooser in front,
 * workspace hidden until chosen; first-run empty state doing NN/g's three jobs) —
 * extended by that entry's 2026-08-27 (G10) section for the card form: text-only
 * cards (Craft, the closest text-tool peer — no invented image slot), opened by
 * pressing anywhere per Heydon Pickering's Inclusive Components "Cards" pattern
 * (the real control on the heading, hit area stretched, the nested ⋯ menu kept
 * independently operable), each card's acts behind the studio's own kebab + menu
 * pair (ADR 0136), and no menu bar on the launcher (Figma's file-browser precedent:
 * a launch surface carries its own controls, not the editor's bar) — and by that
 * entry's 2026-08-27 (G16) section for the "new" control: every surveyed card-grid
 * launcher (Figma, Canva, Notion, Craft) offers "new" from a FIXED CORNER/header
 * control, never a tile or row inside the grid, deferring the type choice to a
 * second step rather than baking a type name into the button's own label.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  groupDocumentsByProject,
  isDefaultProject,
  projectIdOf,
  projectTypeIdOf,
  type SearchHit,
} from '@katib/core'
import { listFormats, listOfferedProjectTypes, projectTypeFor } from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import { CloseIcon, PlusIcon, SearchIcon } from '@/shared/icons'
// The studio's ONE popover-menu implementation (ADR 0046) — reused, never re-rolled.
// Same cross-page import ProjectRow already makes, within ADR 0002's enforced law
// (layers import only downward); promoting the menu machinery into shared/ stays the
// named follow-up in ADR 0138 if a third page ever needs it.
import { ContextMenu } from '@/pages/editor/ContextMenu'
import { type MenuBarItem } from '@/pages/editor/MenuBar'
import { NoticeToast } from '@/shared/NoticeToast'
import { ProjectRow } from './ProjectRow'
import { frontDoorProjects, offerableProjects } from './projectsView'
import { SearchResults } from './SearchResults'
import { BackCatalogueImport } from './BackCatalogueImport'
import { TrashCard } from './TrashCard'
import './library.css'

/** Wait for a pause in typing before hitting the search index. */
const SEARCH_DEBOUNCE_MS = 250
/** Below this, there isn't enough of a query to search on — show the normal library. */
const SEARCH_MIN_CHARS = 2

/**
 * THE FRONT DOOR — the studio with no project open (ADR 0049 §3).
 *
 * It used to be "Your documents": a search box, five format tiles that started a loose
 * document, a sort-and-filter toolbar, and every document in the studio listed under a
 * project header. That was the shape of a document library, and this is not one — a
 * document here is the centre of a JOB, carrying packaging, deliverables, versions,
 * shorts, materials and a clock, and the job is what a writer opens.
 *
 * So the screen is a project chooser, and its shape is not invented: every project-first
 * tool surveyed puts a chooser in FRONT and keeps the workspace off screen until a
 * project is chosen, and the chooser holds the same things everywhere — create a new one
 * (typed), open one you already have, and import a portable copy
 * (`docs/studio/research/startup-and-project-models.md`). The structural match is
 * DaVinci Resolve's **Project Manager**, because this studio's projects are records in
 * IndexedDB rather than files you double-click: there is nothing to "open from the file
 * system", so the front door lists what the studio HOLDS, and the import half is the
 * `.ktb` copy the File menu already ships.
 *
 * Nothing is greyed out here and nothing needs to be. The workspace is not on screen at
 * all (that is the surveyed convention) — and neither is the editor's MENU BAR
 * (ADR 0138, revising ADR 0049 §3's reading): a launch surface carries its own
 * controls, the Figma file-browser shape. Everything genuinely usable from here keeps
 * a route: the ⌘K palette works everywhere (Preferences, Help), New project plus the
 * two import acts sit in the header's own corner cluster (§G16), and every project
 * act lives on its own card. Apple's dim-don't-remove rule (ADR 0047) still governs
 * menus INSIDE the workspace; it was never a claim about the chooser screen.
 */
export function LibraryPage() {
  const {
    documents,
    trashedDocuments,
    loadingLibrary,
    openDocument,
    searchLibrary,
    projects,
    activeProject,
    createProjectOfType,
    openProject,
    renameProject,
    deleteProject,
    restoreDocument,
    eraseDocumentPermanently,
    exportProject,
    importProject,
    justCreatedProjectId,
    clearJustCreatedProject,
    notice,
    dismissNotice,
    backCatalogueImportOpen,
    openBackCatalogueImport,
    closeBackCatalogueImport,
    importBackCatalogue,
  } = useStudio()

  // The production kinds a writer may start, and the Formats older writing can be
  // imported as — both DATA (ADR 0002), read once. `listOfferedProjectTypes` is THE
  // filter every creatable surface reads, so the tutorial and the resolver's blank
  // fallback stay out of the offer while remaining fully resolvable. Today it holds
  // exactly one kind; the surface is a LIST so a second one needs no redesign here.
  const projectTypes = useMemo(() => listOfferedProjectTypes(), [])
  const formats = useMemo(() => listFormats(), [])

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

  // The studio's one status line, shown here too — this screen runs real acts (create,
  // import, download, delete, and whatever the ⌘K palette reaches), so their results
  // must be visible here and not only in the editor. `NoticeToast` (shared with
  // EditorPage) owns the sticky rule and the auto-dismiss timer (C-027).

  // Every project the studio holds, most recently worked on first, each with its
  // production kind, what it holds and when it was last written in. The empty fallback
  // project is left out until it holds something — `projectIsWorthShowing`, unchanged.
  const rows = useMemo(
    () =>
      frontDoorProjects(projects, documents, (project) =>
        projectTypeFor(projectTypeIdOf(project)).label,
      ),
    [projects, documents],
  )

  /**
   * WHERE OLDER WRITING LANDS (ADR 0049 §2).
   *
   * The import panel used to be handed `projects` whole — every project the studio
   * holds, the invisible fallback FIRST (that is `withDefaultProject`'s order) and
   * therefore pre-selected. So the studio's own answer to "where should this go?" was
   * the one container the writer never made, which is exactly the fiction this phase
   * retires. Two rules replace it, and both come from the same `offerableProjects` the
   * rows above already read, so the list and the front door cannot disagree:
   *
   *  · the LIST is the projects worth showing — the fallback appears only while it
   *    really holds documents, and disappears for good once its last document is moved
   *    out, which is the honest half: nothing hidden while the writer's work is in it;
   *  · the DEFAULT is the project you are inside if you are inside one, otherwise the
   *    real project you worked in most recently, and NEVER the fallback. With no real
   *    project at all it is null, and the panel says a project is needed rather than
   *    quietly filing a back catalogue into "Writing".
   *
   * (`activeProject` is null on this screen today, because `File ▸ Import older
   * writing` is a library-view row. It is read anyway rather than assumed: the day that
   * row is offered from inside a project, the default is already right.)
   */
  const importDestinations = useMemo(
    () => offerableProjects(projects, documents),
    [projects, documents],
  )
  const importDefaultProjectId = useMemo(() => {
    const here = activeProject?.id
    if (here && importDestinations.some((project) => project.id === here)) return here
    return importDestinations.find((project) => !isDefaultProject(project.id))?.id ?? null
  }, [importDestinations, activeProject])

  /**
   * WHAT IS STILL IN TRASH, AND WHERE IT CAME FROM (the acceptance walkthrough's
   * critical finding).
   *
   * Deleting a project only ever refused while it held LIVE documents. Its trashed ones
   * were invisible to that check, so a project could be deleted out from under work that
   * was still restorable — and Restore then put the document back pointing at a project
   * that no longer existed. Counting Trash here is half the fix; the provider refuses the
   * same way, because a guard that lives only in the view is not a guard.
   *
   * `groupDocumentsByProject` is used rather than a `projectId` loop for the reason
   * `projectsView`'s own `heldBy` now spells out: it resolves a stale id to the fallback
   * project, which is what makes an already-orphaned document visible in Trash under a
   * real name instead of nowhere.
   */
  const trashed = useMemo(() => {
    const perProject = new Map<string, number>()
    const projectTitleOf = new Map<string, string>()
    for (const group of groupDocumentsByProject(trashedDocuments, projects)) {
      if (group.documents.length > 0) perProject.set(group.project.id, group.documents.length)
      for (const doc of group.documents) projectTitleOf.set(doc.id, group.project.title)
    }
    return { perProject, projectTitleOf }
  }, [trashedDocuments, projects])

  /**
   * Why a project cannot be deleted, or null when it can be (ADR 0047 — the button is
   * always rendered and says why it is greyed, rather than vanishing).
   */
  const deleteBlockedReason = (projectId: string, liveCount: number): string | null => {
    if (isDefaultProject(projectId)) {
      return 'This is where writing with no project of its own lives — it cannot be deleted.'
    }
    if (liveCount > 0) return 'This project still holds its documents — move them out first.'
    const inTrash = trashed.perProject.get(projectId) ?? 0
    if (inTrash > 0) {
      return `Something from this project is still in Trash — restore or erase it first.`
    }
    return null
  }

  // A project the writer just made opens with its name selected, ready to be typed
  // over — the Finder "New Folder" move. Cleared only once the project has actually
  // ARRIVED in the list: the id is set before the re-read of the store finishes, and
  // clearing it any earlier would wipe the flag before the row ever mounted.
  const newProjectHasArrived =
    justCreatedProjectId !== null && projects.some((p) => p.id === justCreatedProjectId)
  useEffect(() => {
    if (newProjectHasArrived) clearJustCreatedProject()
  }, [newProjectHasArrived, clearJustCreatedProject])

  // Search stays GLOBAL across every project (that is the whole point of "have I
  // written this before?"). A result only says which project it is in once there is
  // more than one — otherwise the answer would be the same word on every line.
  const projectNameOf = useMemo(() => {
    if (projects.length <= 1) return undefined
    const titles = new Map(projects.map((p) => [p.id, p.title]))
    const byDoc = new Map(documents.map((d) => [d.id, projectIdOf(d)]))
    return (docId: string): string | null => {
      const projectId = byDoc.get(docId)
      return projectId ? (titles.get(projectId) ?? null) : null
    }
  }, [projects, documents])

  // Nothing written yet means nothing to search, so the field is not offered — the
  // first-run screen is the one place this studio has exactly one thing to say.
  const hasWriting = !loadingLibrary && documents.length > 0
  const isFirstRun = !loadingLibrary && rows.length === 0

  // THE LAUNCHER'S "NEW" CONTROL (§G16; owner register row 35). Every surveyed
  // card-grid launcher — Figma, Canva, Notion, Craft — puts "new" in a FIXED
  // corner/header control, never a tile or row inside the grid, and defers the TYPE
  // choice to a second step rather than baking a type name into the button's own
  // label. With one offered kind the button creates it directly — the same
  // collapse-to-a-direct-action rule `File ▸ Add document ▸` follows with a single
  // Format (G5); a second kind in the pack DATA makes the SAME button open a type
  // menu (Canva/Notion's own second step) through the studio's one popover
  // implementation (ADR 0046). The data makes the transition, not a hand edit
  // (ADR 0002) — the registry's `file.newProject.<type>` rows are untouched.
  const hasTypeChoice = projectTypes.length > 1
  const [newProjectMenuAt, setNewProjectMenuAt] = useState<{ x: number; y: number } | null>(null)
  const newProjectButtonRef = useRef<HTMLButtonElement | null>(null)
  const suppressReopenRef = useRef(false)
  const newProjectMenuItems: MenuBarItem[] = projectTypes.map((type) => ({
    kind: 'action',
    id: `library-new-${type.id}`,
    label: type.label,
    run: () => void createProjectOfType(type.id),
  }))
  const onNewProject = () => {
    if (!hasTypeChoice) {
      const only = projectTypes[0]
      if (only) void createProjectOfType(only.id)
      return
    }
    // The toolbar's own close-then-reopen latch (ADR 0136): clicking the trigger
    // while its menu is open must CLOSE it (the document mousedown already did), not
    // reopen it on the click that follows.
    if (suppressReopenRef.current) {
      suppressReopenRef.current = false
      return
    }
    const rect = newProjectButtonRef.current?.getBoundingClientRect()
    if (!rect) return
    const rtl = getComputedStyle(document.documentElement).direction === 'rtl'
    setNewProjectMenuAt({ x: rtl ? rect.right : rect.left, y: rect.bottom + 4 })
  }

  return (
    <main className="library">
      <header className="library__header">
        <div className="library__heading">
          <p className="w-stamp w-stamp--accent library__kicker">Katib Studio</p>
          <h1 className="w-page-title library__title">Your projects</h1>
          {isFirstRun && (
            // NN/g's first-run rule: an empty screen must ORIENT before it asks for
            // anything. The sentence is the product's own — it was the caption on the
            // old home's New project card, and it is the truest one line about what
            // this is.
            <p className="w-note library__lead">
              A workspace for one job — its writing, its research, and what goes out with it.
            </p>
          )}
        </div>

        {/* THE LAUNCHER'S OWN CORNER CONTROLS (§G16 + ADR 0138 §5: a launch surface
            carries its own controls). The primary sits at the inline-end corner —
            Figma's "New design file", Canva's "Create a design", Notion's "+ New
            page", all corner/header controls — and the two import acts are the quiet
            half of the same cluster, the way Resolve's Project Manager (this front
            door's own structural precedent) keeps New Project and Import Project in
            one fixed control row. Both import buttons run the same commands the File
            menu registry ships (ADR 0138 gave them their on-page home when the menu
            bar left this screen). */}
        <div className="library__controls">
          <button type="button" className="library__import" onClick={() => void importProject()}>
            Add a Project Copy (.ktb)…
          </button>
          <button
            type="button"
            className="library__import"
            onClick={openBackCatalogueImport}
          >
            Import older writing (.txt, .md)…
          </button>
          <button
            type="button"
            className="library__new"
            ref={newProjectButtonRef}
            aria-haspopup={hasTypeChoice ? 'menu' : undefined}
            aria-expanded={hasTypeChoice ? newProjectMenuAt !== null : undefined}
            onMouseDown={() => {
              if (hasTypeChoice && newProjectMenuAt !== null) suppressReopenRef.current = true
            }}
            onClick={onNewProject}
          >
            <PlusIcon size={14} />
            New project
          </button>
        </div>
      </header>

      {/* The type-choice second step — rendered only when the packs offer more than
          one kind (today they offer one, so the button above creates it directly).
          ContextMenu ITSELF, never a second menu implementation (ADR 0046). */}
      {newProjectMenuAt && (
        <ContextMenu
          key={`library-new-menu-${newProjectMenuAt.x}-${newProjectMenuAt.y}`}
          label="New project"
          items={newProjectMenuItems}
          x={newProjectMenuAt.x}
          y={newProjectMenuAt.y}
          onClose={() => setNewProjectMenuAt(null)}
        />
      )}

      {hasWriting && (
        <div className="library-search" role="search">
          <span className="library-search__icon" aria-hidden="true">
            <SearchIcon />
          </span>
          <input
            id="library-search-input"
            type="search"
            className="ed-input library-search__input"
            aria-label="Search all your writing"
            placeholder="Search all your writing…"
            dir="auto"
            // Virtual-keyboard hints (ADR 0110 Phase 6a, AC-4.5): request the search
            // keyboard variant and label its Enter key "search". Both affect on-screen
            // keyboards only, so desktop physical typing is unchanged.
            inputMode="search"
            enterKeyHint="search"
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
              <CloseIcon size={14} />
            </button>
          )}
        </div>
      )}

      {backCatalogueImportOpen && (
        <BackCatalogueImport
          projects={importDestinations}
          formats={formats}
          defaultProjectId={importDefaultProjectId}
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
          <section className="library__section">
            <div className="library__section-head">
              <span className="w-card-title library__section-label">Projects</span>
              {rows.length > 0 && (
                <span className="w-meta library__section-count">{rows.length}</span>
              )}
            </div>

            {loadingLibrary ? (
              <p className="library-status">Loading your projects…</p>
            ) : rows.length === 0 ? (
              <p className="w-empty library-empty">
                No projects yet — make your first one above.
              </p>
            ) : (
              <ul className="project-list">
                {rows.map((row) => (
                  <ProjectRow
                    key={row.project.id}
                    row={row}
                    deleteBlockedReason={deleteBlockedReason(row.project.id, row.documentCount)}
                    autoRename={row.project.id === justCreatedProjectId}
                    onOpen={() => void openProject(row.project.id)}
                    onRename={(title) => void renameProject(row.project.id, title)}
                    onDelete={() => void deleteProject(row.project.id)}
                    onExport={() => void exportProject(row.project.id)}
                  />
                ))}
              </ul>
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
                    projectTitle={trashed.projectTitleOf.get(document.id) ?? ''}
                    onRestore={() => void restoreDocument(document.id)}
                    onErase={() => void eraseDocumentPermanently(document.id)}
                  />
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      <NoticeToast notice={notice} onDismiss={dismissNotice} />
    </main>
  )
}
