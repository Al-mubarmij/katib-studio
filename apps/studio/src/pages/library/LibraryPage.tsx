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
 *
 * Precedent: Google Drive's own list and Figma's file browser, which hold a person's own
 * files beside the ones shared with them, and Drive's "Shared with me" keeping only those
 * someone else owns — for the shared projects this page lists once a writer is signed in (S-5;
 * reference/shared-projects-grounding-2026-09-23.md part A §3; ADR 0236 §1 point 3). Since
 * S-12 each shared project is one card on every device, read from the server, with the menu of
 * the person's role: `SharedProjectCard.tsx`, which copies its pattern records.
 *
 * Precedent: research/trash-and-version-history-patterns.md, Part C (2026-08-27) for
 * the Trash entry point below the grid — Notion, Figma and Google Drive all reach
 * Trash through ONE fixed, named control that opens a page of its own, never through
 * deleted things listed on the front door (ADR 0141). See `TrashPage.tsx`.
 */
import { Suspense, lazy, startTransition, useEffect, useMemo, useRef, useState, type ComponentType } from 'react'
import { createPortal } from 'react-dom'
import {
  isDefaultProject,
  projectIdOf,
  projectTypeIdOf,
  searchDocuments,
  type Project,
  type SearchHit,
} from '@katib/core'
import { projectTypeFor } from '@katib/packs'
import { autoDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { DEFAULT_PROJECT_KEPT_WHY } from '@/shared/commandFacts'
import { CloseIcon, KatibSymbolIcon, PlusIcon, SearchIcon, TrashIcon } from '@/shared/icons'
import type { LibraryMenus } from '@/pages/phone/localActs'
import { AccountCorner } from '@/features/account/react/AccountCorner'
import { useAccountContext } from '@/features/account/react/AccountContext'
import { BackControl } from '@/shared/BackControl'
import { shownName } from '@/shared/shownName'
import { useCompactShell } from '@/shared/useCompactShell'
import { useSharedProjects } from '@/features/sharing/react/useSharedProjects'
import { FREE_UP_SPACE, STORAGE_ALERT_WORDS, storageAlertDue } from '@/features/sharing/storageAlerts'
import { useOpenSharedProject } from '@/features/sharing/react/useOpenSharedProject'
import { roleLimit } from '@/features/sharing/roleLimits'
import { useSharedProjectActions } from '@/pages/share/useSharedProjectActions'
import { ProjectRow, type ProjectRowProps } from './ProjectRow'
import { SharedProjectCard, type SharedProjectCardProps } from './SharedProjectCard'
import { useStudioStorage, type SharedCopy } from '@/shared/persistence/studioStorage'
import type { UnsyncedProject } from '@/pages/share/OfflineChangesWindow'
import { OfflineChangesBanner } from './OfflineChangesBanner'
import { cardFacts, frontDoorProjects, libraryEntries, offerableProjects } from './projectsView'
import { useCopiesHere } from './useCopiesHere'
import { useOfferedFormats } from './useOfferedFormats'
import './library.css'

// The phone's library (ADR 0247 point 4), its own chunk: fetched only under 600px, so the
// desk never downloads the phone's parts (the entry's budget, `.size-limit.json`).
const PhoneLibrary = lazy(() => import('./PhoneLibrary'))
// A tablet's More in the library's head (the tablet design's Part 6): the phone's part, fetched
// with the phone's menus, so the desk never downloads it.
const LibraryMore = lazy(() => import('@/pages/phone/MoreButton').then((m) => ({ default: m.MoreButton })))

/** The work area for importing older writing, fetched the first time a writer opens it
 *  (ADR 0129's budget, the shape AppShell's windows use). */
const BackCatalogueImport = lazy(() =>
  import('./BackCatalogueImport').then((m) => ({ default: m.BackCatalogueImport })),
)

/** The search's results, fetched with the first search (ADR 0129's budget, the room the phone's
 *  library takes, ADR 0247). The results wait on a pause in typing anyway (`SEARCH_DEBOUNCE_MS`),
 *  so the fetch is never seen. */
const SearchResults = lazy(() => import('./SearchResults').then((m) => ({ default: m.SearchResults })))

/** The Trash page, fetched the first time a writer opens it (the same budget). The library stays
 *  on screen until it has arrived (the Trash card's press is a transition), so the fetch is never
 *  seen. */
const TrashPage = lazy(() => import('./TrashPage').then((m) => ({ default: m.TrashPage })))

/** Wait for a pause in typing before hitting the search index. */
const SEARCH_DEBOUNCE_MS = 250
/** Below this, there isn't enough of a query to search on — show the normal library. */
const SEARCH_MIN_CHARS = 2

/**
 * What the Trash card says it holds. "Empty" rather than "0 items" for the same reason
 * the project cards say "No documents": a plain reading of the true state, never a
 * badge, a score or a coloured dot (ADR 0004). No retention sentence rides here — the
 * writer's own Trash purges nothing, and stating a policy it does not enforce would be a
 * false claim on screen (ADR 0141 §4); a shared project's 30 days are said on the Trash
 * page itself, while it holds one (S-12b).
 */
function trashCountLabel(count: number): string {
  if (count === 0) return 'Empty'
  return `${count} item${count === 1 ? '' : 's'}`
}

/** A shared project's type, by the id the server's list names (S-12b), as the pack names it. */
function typeLabelOf(typeId: string | null): string | null {
  return typeId === null ? null : projectTypeFor(typeId).label
}


export interface LibraryPageProps {
  /** A shared project's Share, from its card (S-12): the shell opens the Share dialog on it. */
  onShare?: (target: { sharedId: string; title: string }) => void
  /** The offline changes banner's "Tap to review" (S-12b): the shell opens the list of the
   *  projects whose changes have not synced. */
  onReviewOfflineChanges?: () => void
  /**
   * The Library's menus on a phone (ADR 0247 point 2): its More, the Trash's More and its create
   * button's New menu, built from the one command registry by the shell (`app/phoneMenus.ts`),
   * since a page may not read the registry. The phone shows them once the shell hands them in.
   */
  menus?: LibraryMenus
}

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
export function LibraryPage({ onShare, onReviewOfflineChanges, menus }: LibraryPageProps = {}) {
  const {
    documents,
    trashedDocuments,
    loadingLibrary,
    openDocument,
    searchLibrary,
    projects,
    activeProject,
    openNewProjectWindow,
    openProject,
    renameProject,
    deleteProject,
    duplicateProject,
    trashedProjects,
    exportProject,
    importProject,
    justCreatedProjectId,
    clearJustCreatedProject,
    backCatalogueImportOpen,
    openBackCatalogueImport,
    closeBackCatalogueImport,
    importBackCatalogue,
    refreshProjects,
    refreshLibrary,
    noticeFoot,
    accountListRead,
    projectsOnThisDevice,
    showNotice,
  } = useStudio()

  // The Formats older writing can be imported as; the production kinds a writer may start are
  // the New project window's (ADR 0243).
  const storage = useStudioStorage()
  const formats = useOfferedFormats(backCatalogueImportOpen, showNotice)

  /**
   * Is the Trash page showing? A drill-down INSIDE the launcher, not a third
   * `StudioView`: the studio's views are "have a project open or not" (ADR 0049 §3),
   * and Trash is somewhere you step into from the chooser and step straight back out
   * of. Local state keeps it that way, and keeps exactly one `<main>` on the page —
   * the launcher's own, swapped for the Trash page's, never both at once
   * (`research/sub-surfaces-and-the-way-back.md` on the landmark rule).
   */
  const [showTrash, setShowTrash] = useState(false)

  // ON A PHONE (ADR 0247 point 4) the Library is the stack's first screen, drawn by
  // `PhoneLibrary.tsx` from the same state and the same shared pieces; wider, the library
  // below is unchanged. Compact is the studio's one width source (ADR 0247 point 8).
  const phone = useCompactShell()

  const [searchInput, setSearchInput] = useState('')
  const [searchResults, setSearchResults] = useState<SearchHit[] | null>(null)
  /** Why the search found nothing, said in the results' status line (ADR 0237 C-4), or null. */
  const [searchFailure, setSearchFailure] = useState<string | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  // Tags each search dispatch so a slow, stale response can never clobber a
  // faster, newer one that already landed.
  const latestSearchId = useRef(0)

  const trimmedQuery = searchInput.trim()
  const isSearchActive = trimmedQuery.length >= SEARCH_MIN_CHARS

  // The shared projects' documents, as this device's copies hold them (S-12): a hit in one of them
  // opens through the server, at that document (S-6b). Read with each search, for the person
  // signed in; `searchedShared` maps each such document to its project on the server.
  const searchPerson = useRef<string | null>(null)
  const searchedShared = useRef(new Map<string, string>())
  // The results are a live query too (`storeChanges.ts`): while they show, a document written
  // here or in another tab, or a copy of a project on the account, searches again, quietly.
  const [writingChanged, setWritingChanged] = useState(0)
  useEffect(() => {
    if (!isSearchActive) return
    return storage.changes.watch((change) => {
      if (change.store === 'documents' || change.store === 'sharedCopies') setWritingChanged((count) => count + 1)
    })
  }, [isSearchActive, storage])
  const searchedFor = useRef('')
  useEffect(() => {
    if (trimmedQuery.length < SEARCH_MIN_CHARS) {
      searchedFor.current = ''
      setIsSearching(false)
      setSearchResults(null)
      setSearchFailure(null)
      return
    }

    // A new query says it is searching; the same one searched again keeps its results meanwhile.
    if (searchedFor.current !== trimmedQuery) setIsSearching(true)
    searchedFor.current = trimmedQuery
    const timerId = window.setTimeout(() => {
      const searchId = ++latestSearchId.current
      const personId = searchPerson.current
      void Promise.all([
        searchLibrary(trimmedQuery),
        personId === null ? Promise.resolve([]) : storage.live.copiedDocuments(personId).catch(() => []),
      ]).then(([{ hits, failure }, copied]) => {
        if (searchId !== latestSearchId.current) return // a newer query already superseded this one
        setSearchFailure(failure)
        const found = new Set(hits.map((hit) => hit.docId))
        const shared = copied.filter(({ document }) => !found.has(document.id))
        searchedShared.current = new Map(shared.map(({ sharedId, document }) => [document.id, sharedId]))
        setSearchResults([...hits, ...searchDocuments(shared.map(({ document }) => document), trimmedQuery)])
        setIsSearching(false)
      })
    }, SEARCH_DEBOUNCE_MS)

    return () => window.clearTimeout(timerId)
  }, [trimmedQuery, searchLibrary, storage, writingChanged])

  // The results of this screen's acts (create, import, download, delete, and whatever the
  // ⌘K palette reaches) show in the studio's one toast, which the provider mounts above
  // every page (C-027; ADR 0237 C-4).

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

  // SHARED PROJECTS (S-5, S-12) — only once accounts are shown at all, and the server's list
  // only for a signed-in writer (`useSharedProjects`). Otherwise `sharing` is null and the list
  // is the front door's own rows: nothing of sharing for a writer who never signs in. Each
  // shared project is one card, from the server's list, whatever this device holds of it.
  const account = useAccountContext()
  const accountsShown = account.status.kind === 'signed-in' || account.status.kind === 'signed-out'
  // Read again after this person leaves, renames or moves a shared project to the Trash here,
  // and each time a project reaches the account from here (ACCT-2, the one mover).
  const [listingsRead, setListingsRead] = useState(0)
  const reread = () => setListingsRead((read) => read + 1)
  const { projects: serverListings, askedAt: listedAt, storage: room } = useSharedProjects(account.status, listingsRead + accountListRead)
  // ROOM ON THE ACCOUNT (ACCT-7; ADR 0248 point 9): "Storage low" and "Storage full", once
  // each as the line is crossed, with the way to the Trash, whose projects still count
  // (`storageAlerts.ts`, `a-limit-on-use.md` step 4). Full stays until it is dismissed.
  useEffect(() => {
    if (!room) return
    const due = storageAlertDue(storage.viewState, room)
    if (!due) return
    showNotice({ kind: due === 'full' ? 'error' : 'info', text: STORAGE_ALERT_WORDS[due], action: { label: FREE_UP_SPACE, run: () => setShowTrash(true) } })
  }, [room, storage.viewState, showNotice])
  const person = account.status.kind === 'signed-in' ? account.status.person : null
  const myId = person?.id ?? null
  searchPerson.current = myId
  // THIS DEVICE'S COPIES (S-12, ACCT-6), read live (`useCopiesHere`): each card's type when the
  // list names none, what each project holds for its card's facts (ACCT-3), the work waiting in
  // each, and, with no connection, the cards themselves, as the list last named them: each opens
  // and edits from its copy (`working-offline-on-a-shared-item.md`).
  const copiesHere = useCopiesHere(storage.sharedCopies, myId)
  const copyListings = useMemo(() => [...copiesHere.values()].flatMap((copy) => (copy.listing ? [copy.listing] : [])), [copiesHere])
  const listings = serverListings ?? (account.offline ? copyListings : null)
  const [sharedWithMeOnly, setSharedWithMeOnly] = useState(false)
  const allEntries = useMemo(
    () => libraryEntries(rows, accountsShown ? { listings, myId } : null, sharedWithMeOnly && listings !== null),
    [rows, accountsShown, listings, myId, sharedWithMeOnly],
  )
  // ON THIS DEVICE (ACCT-3, ADR 0248 point 4; `moving-work-to-the-account.md` row 10): signed in,
  // a project of this browser's own that the account would not take is listed apart, under a
  // heading that names where it is, as Apple Notes heads the notes kept only on the device. A
  // project still on its way is not among them: its card stays where it was until it arrives.
  const { entries, onThisDevice } = useMemo(() => {
    const here = new Set(myId === null ? [] : projectsOnThisDevice)
    const apart = (entry: (typeof allEntries)[number]) => entry.kind === 'local' && here.has(entry.row.project.id)
    return { entries: allEntries.filter((entry) => !apart(entry)), onThisDevice: allEntries.filter(apart) }
  }, [allEntries, projectsOnThisDevice, myId])
  // The name a kept project's copy carries, the one the others see (S-18, `shownName.ts`).
  const keeperName = useRef<string | null>(null)
  keeperName.current = person ? shownName(person) : null
  // OFFLINE CHANGES NOT YET SYNCED (S-12b, `working-offline-on-a-shared-item.md` rows 29 to 31):
  // back online, each project in the person's list whose copy here holds work the server does
  // not have yet, for the banner at the foot of the library. Its Later closes it for these
  // projects; a change in which ones are waiting shows it again.
  const unsynced = useMemo((): UnsyncedProject[] => {
    const named = new Map((serverListings ?? []).map((listing) => [listing.id, listing]))
    return [...copiesHere].flatMap(([id, copy]) => {
      const listing = named.get(id)
      return listing && copy.unsent ? [{ id, name: listing.name }] : []
    })
  }, [copiesHere, serverListings])
  const [laterFor, setLaterFor] = useState<string | null>(null)
  const unsyncedKey = unsynced.map((project) => project.id).join('\n')
  // Each time the person's list is read, the copies keep step with it: a copy's listing is the
  // list's, and the copy of a project no longer in the list goes (they left it, were removed, or
  // it was deleted forever), since removal only ends access and nothing is kept for them. Only
  // this person's copies are touched. Then every project in the list is kept on this device
  // (ACCT-6), fetched in the background when its change time moved since its copy, so any of them
  // opens without a connection. What the cards show of the copies follows from the store itself.
  useEffect(() => {
    if (myId === null || serverListings === null) return
    let cancelled = false
    void (async () => {
      const copies = await storage.sharedCopies.list(myId).catch((): SharedCopy[] => [])
      const listed = new Map(serverListings.map((listing) => [listing.id, listing]))
      for (const copy of copies) {
        const listing = listed.get(copy.sharedId)
        if (listing) await storage.sharedCopies.update(myId, copy.sharedId, { listing }, false).catch(() => {})
        else await storage.sharedCopies.remove(myId, copy.sharedId).catch(() => {})
      }
      if (!cancelled && keeperName.current !== null) storage.live.keepEvery(myId, keeperName.current, serverListings, listedAt)
    })()
    return () => {
      cancelled = true
    }
  }, [myId, serverListings, listedAt, storage])
  // ONE PROJECT, NOT TWO (S-12, the migration): a project of the writer's own still linked to
  // the server (S-5's frozen copy of a project this device shared) becomes the shared
  // project's copy on this device, once, when the person's list holds it (`live.adopt`). A
  // linked copy the list does not hold is left as it is in the browser's storage, unshown: it
  // may be another account's, and that account's next visit adopts it.
  const adopting = useRef(new Set<string>())
  useEffect(() => {
    if (person === null || serverListings === null) return
    const listed = new Set(serverListings.map((listing) => listing.id))
    const linked = projects.filter((project) => project.sharedId !== undefined && listed.has(project.sharedId) && !adopting.current.has(project.id))
    if (linked.length === 0) return
    for (const project of linked) adopting.current.add(project.id)
    void (async () => {
      // The name the others see, the address while the account has none (S-18, `shownName.ts`).
      for (const project of linked) await storage.live.adopt(project, person.id, shownName(person))
      await refreshProjects()
      await refreshLibrary()
    })()
  }, [person, serverListings, projects, storage, refreshProjects, refreshLibrary])
  // A shared project opens through the server (S-6a), from its card; the writer's own open as
  // they always have.
  const openSharedProject = useOpenSharedProject(account)
  const openEntry = (project: Project) => void openProject(project.id)
  // A search result opens the same way its project's card does (S-6b): a document of a
  // shared project through the server, at that document; any other as it always has.
  const openHit = (documentId: string) => {
    const summary = documents.find((document) => document.id === documentId)
    const project = summary ? projects.find((candidate) => candidate.id === projectIdOf(summary)) : undefined
    const sharedId = project?.sharedId ?? searchedShared.current.get(documentId)
    if (accountsShown && sharedId !== undefined) openSharedProject(sharedId, documentId)
    else void openDocument(documentId)
  }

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
   * WHAT IS IN TRASH — one number, and one way in (ADR 0141).
   *
   * The launcher used to LIST every trashed document as its own row, in its own inline
   * section directly under the projects. That is the form the owner rejected ("don't
   * invent things"), and no surveyed trash surface ships it: Notion, Figma and Google
   * Drive each reach Trash through one fixed control that opens a page of its own. So
   * the front door carries a COUNT and a way in; the things themselves live on
   * `TrashPage`.
   *
   * A document that went to Trash WITH its project is counted once, under the project —
   * the same fold the Trash page itself applies, for the same reason (restoring it alone
   * would orphan it).
   */
  // The owner's shared projects in the Trash (S-12), still shared, from their list on the server.
  const sharedTrash = useMemo(
    () =>
      (listings ?? [])
        .filter((listing) => listing.ownerId === myId && listing.trashedAt !== null)
        .map((listing) => ({ id: listing.id, name: listing.name, trashedAt: listing.trashedAt! })),
    [listings, myId],
  )
  const trashCount = useMemo(() => {
    const inTrashProjects = new Set(trashedProjects.map((record) => record.id))
    const loose = trashedDocuments.filter(
      (document) => !inTrashProjects.has(document.projectId ?? ''),
    ).length
    return trashedProjects.length + loose + sharedTrash.length
  }, [trashedDocuments, trashedProjects, sharedTrash])

  /**
   * Why a project cannot be deleted, or null when it can be (ADR 0047 — the row is
   * always rendered and says why it is greyed, rather than vanishing).
   *
   * There is exactly ONE reason left. Until ADR 0141 there were three, and the other two
   * — live documents, and documents sitting in Trash — were not really reasons at all:
   * they described a studio in which deleting a project was PERMANENT, so a project
   * holding anything had to be refused. Delete now moves the project to Trash with its
   * work, so there is nothing left to protect against, and the writer who wants a real
   * project gone can finally have it gone. The default project stays, because there is
   * nowhere for the writing inside it to go.
   */
  const deleteBlockedReason = (project: Project): string | null =>
    isDefaultProject(project.id) ? DEFAULT_PROJECT_KEPT_WHY : null
  // A shared project's acts, from its card (S-12): the same ones the Share dialog runs.
  const actions = useSharedProjectActions()
  const thenReread = (done: Promise<boolean>) =>
    void done.then((changed) => {
      if (changed) reread()
    })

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

  // Nothing written yet means nothing to search, so the field is not offered. A shared project's
  // writing counts (S-12): it is searched in this device's copy of it.
  const hasWriting = !loadingLibrary && (documents.length > 0 || (listings?.length ?? 0) > 0)

  // THE LAUNCHER'S "NEW" CONTROL (§G16; owner register row 35). Every surveyed card-grid
  // launcher puts "new" in a FIXED corner/header control, never a tile inside the grid,
  // and defers the TYPE choice to a second step. That step is the New project window
  // (ADR 0243; the owner's ruling of 2026-09-26), as Pages' New opens its template chooser:
  // the kinds, from the pack DATA (ADR 0002), and the Language, then Create. The same
  // window as File ▸ New project…; on a phone, the create button opens it as a sheet.

  // One search field, one older-writing panel, one results list, one "Projects" head and
  // one offline banner, for the desk's library and the phone's alike.
  const searchField = hasWriting && (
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
        {...autoDir(searchInput)}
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
  )

  const backCatalogue = backCatalogueImportOpen && formats && (
    <Suspense fallback={null}>
      <BackCatalogueImport
        projects={importDestinations}
        formats={formats}
        defaultProjectId={importDefaultProjectId}
        onImport={importBackCatalogue}
        onClose={closeBackCatalogueImport}
      />
    </Suspense>
  )

  const searchSection = (
    <section className="library__section">
      <div className="library__section-head">
        <span className="w-card-title library__section-label">Search results</span>
      </div>
      <Suspense fallback={null}>
        <SearchResults
          query={trimmedQuery}
          hits={searchResults ?? []}
          failure={searchFailure}
          isSearching={isSearching}
          onOpen={openHit}
          projectNameOf={projectNameOf}
        />
      </Suspense>
    </section>
  )

  const projectsHead = (
    <div className="library__section-head">
      <span className="w-card-title library__section-label">Projects</span>
      {entries.length > 0 && (
        <span className="w-meta library__section-count">{entries.length}</span>
      )}
      {/* "Shared with me" (S-5): Drive's own name, for the projects someone else
          owns. Offered once the server's list is here, so only to a signed-in writer. */}
      {listings !== null && (
        <button
          type="button"
          className="library__filter"
          aria-pressed={sharedWithMeOnly}
          onClick={() => setSharedWithMeOnly((on) => !on)}
        >
          Shared with me
        </button>
      )}
    </div>
  )

  // The list's rows, the writer's own projects and the shared ones in one order, each
  // project drawn by the row it is handed: the desk's cards, or the phone's rows.
  const listRows = (Row: ComponentType<ProjectRowProps>, Shared: ComponentType<SharedProjectCardProps>, list: typeof entries = entries) =>
    list.map((entry) => {
      if (entry.kind === 'local') {
        const { project } = entry.row
        return (
          <Row
            key={project.id}
            row={entry.row}
            deleteBlockedReason={deleteBlockedReason(project)}
            autoRename={project.id === justCreatedProjectId}
            onOpen={() => openEntry(project)}
            onRename={(title) => void renameProject(project.id, title)}
            onDelete={() => void deleteProject(project.id)}
            onDuplicate={() => void duplicateProject(project.id)}
            onExport={() => void exportProject(project.id)}
          />
        )
      }
      const { listing } = entry
      const held = copiesHere.get(listing.id)?.contents ?? null
      return (
        <Shared
          key={`server-${listing.id}`}
          listing={listing}
          mine={entry.mine}
          // Every card's facts (ACCT-3); in "Shared with me", when it was shared, the list's order.
          facts={cardFacts({
            typeLabel: typeLabelOf(listing.type ?? null) ?? copiesHere.get(listing.id)?.typeLabel ?? null,
            owner: entry.mine ? null : listing.ownerName,
            documentCount: held?.documentCount ?? null,
            at: !entry.mine && sharedWithMeOnly ? new Date(listing.sharedAt).toISOString() : (held?.lastWorkedAt ?? null),
          })}
          renameBlockedReason={roleLimit(listing.role, 'edit')}
          onOpen={() => openSharedProject(listing.id)}
          onCopyLink={() => void actions.copyLink(listing.id)}
          onShare={() => onShare?.({ sharedId: listing.id, title: listing.name })}
          onDuplicate={() => void actions.duplicate(listing.id)}
          onRename={(title) => thenReread(actions.rename(listing.id, title))}
          onMoveToTrash={() => thenReread(actions.moveToTrash(listing.id))}
          onLeave={() => thenReread(actions.leave(listing.id))}
        />
      )
    })

  // What the list says in place of its rows while it loads, or when nothing is shared with
  // the person; `null` when it shows its rows (or says it has none, in each width's words).
  const listStatus = loadingLibrary ? (
    <p className="library-status">Loading your projects…</p>
  ) : sharedWithMeOnly && listings !== null && entries.length === 0 ? (
    <p className="w-empty library-empty">Nothing is shared with you yet.</p>
  ) : null

  // The Trash is left off only on the true first run (see the desk's Trash card below).
  const showsTrash = rows.length > 0 || trashCount > 0
  const trashProps = {
    sharedTrash,
    onRestoreShared: (sharedId: string) => thenReread(actions.restore(sharedId)),
    onDeleteSharedForever: (sharedId: string) => thenReread(actions.deleteForever(sharedId)),
  }

  // The offline banner is a row in the one notice region's foot, under the toast
  // (S-12b; the region is the provider's, ADR 0237 C-4).
  const offlineBanner =
    noticeFoot && unsynced.length > 0 && laterFor !== unsyncedKey
      ? createPortal(
          <OfflineChangesBanner
            projects={unsynced}
            onOpen={(id) => openSharedProject(id)}
            onReview={onReviewOfflineChanges}
            onLater={() => setLaterFor(unsyncedKey)}
          />,
          noticeFoot,
        )
      : null

  // On a phone the screen draws its own parts from the same state (`PhoneLibrary.tsx`).
  if (phone) {
    return (
      <Suspense fallback={null}>
        <PhoneLibrary
          {...{ menus, offlineBanner, listStatus, listRows, showsTrash, showTrash, setShowTrash, trashProps }}
          onThisDevice={onThisDevice.length > 0 ? (Row, Shared) => listRows(Row, Shared, onThisDevice) : null}
          search={hasWriting ? { value: searchInput, onChange: setSearchInput } : null}
          results={
            isSearchActive
              ? { query: trimmedQuery, hits: searchResults ?? [], failure: searchFailure, searching: isSearching, onOpen: openHit, projectOf: projectNameOf }
              : null
          }
          sharedFilter={listings !== null ? { on: sharedWithMeOnly, toggle: () => setSharedWithMeOnly((on) => !on) } : null}
          projectCount={entries.length}
          trashCount={trashCountLabel(trashCount)}
          importWriting={{
            open: backCatalogueImportOpen && formats !== null,
            projects: importDestinations,
            formats: formats ?? [],
            defaultProjectId: importDefaultProjectId,
            onImport: importBackCatalogue,
            onClose: closeBackCatalogueImport,
          }}
        />
      </Suspense>
    )
  }

  const library = (
    <main className="library">
      <header className="library__header">
        <div className="library__heading">
          {/*
            The launch surface wears the lockup (owner direction 2026-08-31; ADR 0152
            part d addendum). Grounding: the HIG's launch-screen rule carves out
            branding that is "a fixed part of your app's first screen"
            (research/in-app-identity-placement.md), and the FORM here is the owner's own,
            ruled directly (2026-08-31): the name on top, the symbol below it at
            the name's width — the launch surface is the first screen, and the
            owner chose its composition; the cap-height horizontal lockup remains
            the treatment everywhere else. The old "Your projects" h1
            was cut by the owner's own no-redundant-explainers rule: the PROJECTS
            section label right below it already names the list, and the rest of
            the app has always called this surface Library.
          */}
          <div className="library__brand">
            <h1 className="w-stamp w-stamp--accent library__brand-name">Katib Studio</h1>
            <KatibSymbolIcon className="library__brand-symbol" />
          </div>
          {/* The first-run lead sentence that used to sit here was removed on the
              owner's ruling (2026-08-31): the launch surface is the name, the mark,
              and the work — it does not caption itself. */}
        </div>

        {/* THE LAUNCHER'S OWN CORNER CONTROLS (§G16 + ADR 0138 §5: a launch surface
            carries its own controls). The primary sits at the inline-end corner —
            Figma's "New design file", Canva's "Create a design", Notion's "+ New
            page", all corner/header controls — and the two import acts are the quiet
            half of the same cluster, the way Resolve's Project Manager (this front
            door's own structural precedent) keeps New Project and Import Project in
            one fixed control row. Both import buttons run the same commands the File
            menu registry ships (ADR 0138 gave them their on-page home when the menu
            bar left this screen). The account corner (below) is the far item of THIS
            row, not a fourth project action, so the three project buttons keep their
            own `library__actions` group and the row's own gap widens by one token
            before it — see `.library__controls`'s own comment in library.css. */}
        <div className="library__controls">
          <div className="library__actions">
            <button type="button" className="library__import" onClick={() => void importProject()}>
              Add a Project Copy (.ktb)…
            </button>
            <button
              type="button"
              className="library__import"
              onClick={openBackCatalogueImport}
            >
              Import older writing (.txt, .md, .docx)…
            </button>
            <button type="button" className="library__new" aria-haspopup="dialog" onClick={openNewProjectWindow}>
              <PlusIcon size={14} />
              New project
            </button>
          </div>
          {/* The account corner (S-4) — shows nothing at all unless the server's switch
              is open or the address carries `?preview=shared`; the same component as
              the editor's own menu-bar corner, reading the one shared account state
              (`AccountProvider`, `app/App.tsx`), but at the library's own header size
              (`size="library"`, `AccountCorner.tsx`'s own header comment) rather than
              the menu bar's small `.ed-control` shape. Precedent: GitHub's, Vercel's
              and Google Docs' top bars, the avatar at the far corner drawn at the
              bar's own size, past every other control. */}
          <AccountCorner size="library" />
          {/* A TABLET'S MORE. The desk reaches Preferences, the tutorial, About and help by the
              keyboard and the palette; a tablet has neither by default, so its library has the
              phone library's More (`phoneMenus.ts`, the same table). The shell hands the menus
              in only on a phone or a tablet, so the desk draws nothing here. */}
          {menus ? (
            <Suspense fallback={null}>
              <LibraryMore className="library__more" items={() => menus('library')} />
            </Suspense>
          ) : null}
        </div>
      </header>

      {searchField}

      {backCatalogue}

      {isSearchActive ? (
        searchSection
      ) : (
        <>
          <section className="library__section">
            {projectsHead}

            {listStatus ??
              (entries.length === 0 ? (
                <p className="w-empty library-empty">
                  No projects yet — make your first one above.
                </p>
              ) : (
                <ul className="project-list">{listRows(ProjectRow, SharedProjectCard)}</ul>
              ))}
          </section>

          {onThisDevice.length > 0 && (
            <section className="library__section" aria-label="On this device">
              <div className="library__section-head">
                <span className="w-card-title library__section-label">On this device</span>
                <span className="w-meta library__section-count">{onThisDevice.length}</span>
              </div>
              <ul className="project-list">{listRows(ProjectRow, SharedProjectCard, onThisDevice)}</ul>
            </section>
          )}

          {/* THE TRASH — ONE CARD, NOT A LIST OF DELETED THINGS (ADR 0141; owner
              register row 34, "don't invent things"). Every trash surface checked —
              Notion's sidebar Trash, Figma's Deleted files, Google Drive's Trash —
              is ONE fixed, named entry that opens a page of its own; none of them
              spills the deleted things onto the front door, which is what this
              screen used to do. A card is what a sidebar row is on a card-grid
              launcher (ADR 0138), so the entry takes the card's own clothes.

              It is FIXED, not generated: it does not appear once per deleted thing,
              and it holds its position under the grid whether it is empty or full.
              It is left off only on the true first run — a studio with no projects
              and nothing thrown away has nothing to say about a bin, and NN/g's
              first-run rule says orient before you offer anything else. */}
          {showsTrash && (
            <section className="library__section library__trash">
              <button
                type="button"
                className="trash-card"
                onClick={() => startTransition(() => setShowTrash(true))}
                aria-label={`Trash, ${trashCountLabel(trashCount)}`}
              >
                <span className="trash-card__glyph" aria-hidden="true">
                  <TrashIcon size={18} />
                </span>
                <span className="w-subject trash-card__name">Trash</span>
                {/* A plain counted fact, never a badge or a coloured dot (ADR 0004) —
                    and it says "Empty" rather than "0", which is the honest reading
                    of a bin with nothing in it. */}
                <span className="w-meta trash-card__count">{trashCountLabel(trashCount)}</span>
              </button>
            </section>
          )}
        </>
      )}

      {offlineBanner}
    </main>
  )

  // The drill-down REPLACES the launcher rather than sitting under it — the way every
  // surveyed trash surface opens, and what keeps exactly one `main` landmark live. One
  // boundary holds both, so the launcher stays until the Trash page has arrived.
  return (
    <Suspense fallback={null}>
      {showTrash ? (
        <TrashPage
          bar={
            <header className="library__header">
              <div className="library__heading">
                {/* The one shared back control (shared/BackControl.tsx, ADR 0147) — the same
                    implementation the project bar uses, actually shared now. This comment
                    used to CLAIM "never a second implementation" over a hand-written copy. */}
                <BackControl
                  className="library__back"
                  accessibleName="Back to your projects"
                  onBack={() => setShowTrash(false)}
                >
                  <span className="library__back-label">Library</span>
                </BackControl>
                <h1 className="w-page-title library__title">Trash</h1>
              </div>
            </header>
          }
          {...trashProps}
        />
      ) : (
        library
      )}
    </Suspense>
  )
}
