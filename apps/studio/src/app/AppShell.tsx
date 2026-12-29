import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  exportMenuEntries,
  isHomeProject,
  namedByFirstLine,
  openPromises,
  projectIdOf,
  projectTypeIdOf,
  promotedShortSectionIds,
  sourceRoleLabelFor,
  type Project,
} from '@katib/core'
import {
  TUTORIAL_PROJECT_TYPE,
  defaultSourceRoleLabel,
  deliverablesProfileFor,
  formatsAtDocumentLimit,
  fetchOfferedTypeData,
  listFormats,
  findFormat,
  listStandaloneFormats,
  standaloneFormatsFor,
  PROJECT_LANGUAGE_CHOICES,
  projectTypeFor,
} from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { watchScrollActivity } from '@/shared/scrollActivity'
import { watchFocusHistory } from '@/shared/focusHistory'
import { selectedText, useHasSelectedText, watchSelection } from '@/shared/selection'
import { type EditorCommandBridge } from '@/pages/editor/EditorPage'
import { type ContextMenuSeam } from '@/pages/editor/ContextMenu'
import { MenuBar } from '@/pages/editor/MenuBar'
import { useArrangement } from '@/shared/useCompactShell'
import { markWorkOnTheAccount } from './StudioErrorBoundary'
import { LibraryPage } from '@/pages/library/LibraryPage'
import { HelpLinkProvider } from '@/shared/helpLink'
import { NoticeBanner } from '@/shared/NoticeToast'
import { AccountProvider, useAccountContext } from '@/features/account/react/AccountContext'
import { AccountCorner } from '@/features/account/react/AccountCorner'
import { ShareButton } from '@/features/sharing/react/ShareButton'
import { useSuggestionBoard } from '@/features/sharing/suggestionBoard'
import { useProjectLink } from '@/features/sharing/react/useProjectLink'
import { useOpenSharedProject } from '@/features/sharing/react/useOpenSharedProject'
import { useAccountMover } from '@/features/sharing/react/useAccountMover'
import { roleLimit } from '@/features/sharing/roleLimits'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { useSharedProjectActions } from '@/pages/share/useSharedProjectActions'
import { holdsUnsentWork } from '@/shared/persistence/sharedCopiesStore'

/**
 * The two lazy screens (ADR 0130). `React.lazy` needs a default export, and both
 * modules export named components, so each import re-maps — the exact shape tldraw's
 * dotcom client ships for its own non-router lazy seam (`LoginRedirectPage`,
 * `research/code-splitting-and-bundle-budgets.md` §2).
 *
 *  - `EditorPage` is the app's ONE heavy seam: the sole importer of everything
 *    ProseMirror plus the editor-only half of @katib/core. The library — the screen
 *    every session starts on — no longer downloads any of it.
 *  - `HelpWindow` is lazy because its statically-imported `helpContent.ts` (~50 kB
 *    minified) would otherwise stay pinned in the entry chunk by this file's own
 *    eager import. It mounts on FIRST open and stays mounted after (see below), so
 *    close semantics and focus return (ADR 0124) are unchanged.
 *
 * `EditorCommandBridge` above stays a plain `import type` — types erase at build and
 * cost nothing; only the component itself needs the lazy wrapper (spec §1.1).
 */
const EditorPage = lazy(() =>
  import('@/pages/editor/EditorPage').then((m) => ({ default: m.EditorPage })),
)

const HelpWindow = lazy(() =>
  // Help lists every Format a writer may start in, so it opens once they are all here.
  Promise.all([import('@/pages/help/HelpWindow'), fetchOfferedTypeData()]).then(([m]) => ({ default: m.HelpWindow })),
)
/** About, on the same latch: names, a symbol and the window's own frame, for a window most writers
 *  open once or never (ADR 0129). */
const AboutWindow = lazy(() => import('@/pages/about/AboutWindow').then((m) => ({ default: m.AboutWindow })))
/**
 * Preferences, on the same latch (ADR 0197). ADR 0188 moved it back to eager because a
 * first open left the keyboard on `document.body` when Escape closed it — the window
 * mounting after the shell had gone inert, so it captured the body as the place to give
 * the keyboard back to. ADR 0189 fixed that at the cause: the shell now remembers where
 * the keyboard was, so a window arriving on the press asks and gets the real control.
 * With the reason gone, the chunk is worth having.
 */
const PreferencesWindow = lazy(() =>
  import('@/pages/preferences/PreferencesWindow').then((m) => ({ default: m.PreferencesWindow })),
)
/**
 * Sign in and Account (S-4) — lazy on the same latch as Help: reachable from the library
 * as well as the editor (`AccountCorner.tsx`, mounted in both corners), so both windows
 * live here with the other windows.
 */
const SignInWindow = lazy(() =>
  import('@/pages/account/SignInWindow').then((m) => ({ default: m.SignInWindow })),
)
const AccountWindow = lazy(() =>
  import('@/pages/account/AccountWindow').then((m) => ({ default: m.AccountWindow })),
)
/**
 * Share and "You need access" (S-5) — lazy on the same latch. Share opens from the editor
 * (its button and File ▸ Share…); "You need access" can open over the library, when the
 * address held a project's link (`useProjectLink`), so both live here with Sign in.
 */
const ShareWindow = lazy(() => import('@/pages/share/ShareWindow').then((m) => ({ default: m.ShareWindow })))
/** The faces of the others in a shared project (S-6b, S-16). "View only" and "Request edit
 *  access" stand with the mode button (`Suggesting`, below). */
const PeopleHere = lazy(() => import('@/pages/editor/PeopleHere').then((m) => ({ default: m.PeopleHere })))
const DeletedDocumentsWindow = lazy(() =>
  import('@/pages/share/DeletedDocumentsWindow').then((m) => ({ default: m.LiveDeletedDocumentsWindow })),
)
/** A shared project's mode button, its menus' rows and the review box (S-17), with its page. */
const Suggesting = lazy(() => import('./suggesting'))
const NoAccessWindow = lazy(() =>
  import('@/pages/share/NoAccessWindow').then((m) => ({ default: m.NoAccessWindow })),
)
/** Last edit's clock (S-14), fetched with the editor. */
const LastEditButton = lazy(() => import('@/pages/editor/LastEditButton').then((m) => ({ default: m.LastEditButton })))
/** File ▸ Move to trash's confirmation (S-12b), the owner's, from the open shared project. */
const MoveToTrashWindow = lazy(() =>
  import('@/pages/share/MoveToTrashWindow').then((m) => ({ default: m.MoveToTrashWindow })),
)
/** The New project window (ADR 0243): the library's New project button and File ▸ New project…. */
const NewProjectWindow = lazy(() =>
  import('@/pages/library/NewProjectWindow').then((m) => ({ default: m.NewProjectWindow })),
)
/** The command palette, on ⌘K (ADR 0129). */
const CommandPalette = lazy(() => import('./CommandPalette').then((m) => ({ default: m.CommandPalette })))
/** Offline changes (S-12b): the question on signing out with them, and the list of them. */
const SignOutWithChangesWindow = lazy(() =>
  import('@/pages/share/OfflineChangesWindow').then((m) => ({ default: m.SignOutWithChangesWindow })),
)
const OfflineChangesWindow = lazy(() =>
  import('@/pages/share/OfflineChangesWindow').then((m) => ({ default: m.LiveOfflineChangesWindow })),
)
import {
  buildMenus,
  buildShortcutRows,
  commandEnabled,
  commandForEvent,
  type CommandContext,
} from './commands'
import { ENTRY_ACT_IDS, buildAtMenu, buildContextMenu, buildSlashMenu, buildToolbarOverflowMenu } from './contextMenus'
import type * as PhoneMenus from './phoneMenus'
import { useWhereTheyLeft } from './useWhereTheyLeft'

/** Mac-style keyboard? Same test `commands.ts` uses — decides which key is "mod". */
function onMac(): boolean {
  if (typeof navigator === 'undefined') return false
  return /Mac|iPhone|iPad|iPod/.test(navigator.userAgent)
}

/**
 * ⌘K / Ctrl+K, the ONE way the command palette opens — kept out of the `commands.ts`
 * registry itself (it doesn't run a command, it opens a way to find one), though a
 * `view.commandPalette` registry ROW exists too, purely so it shows up on the View
 * menu and inside the palette's own list — see the AppShell doc comment below.
 *
 * Matched on `event.key`, not `event.code`: a physical-key match (`code === 'KeyK'`)
 * only fires when the dispatcher also sets `code`, which most synthetic dispatches
 * (`new KeyboardEvent('keydown', { key: 'k', metaKey: true })`) don't — `code` then
 * defaults to `''` and silently never equals `'KeyK'`. `commands.ts` matches letters
 * by `code` on purpose, to keep ⌥-chorded shortcuts reading as the un-shifted letter;
 * this shortcut never combines with Alt, so there's no such case to protect against.
 */
export function isPaletteShortcut(event: KeyboardEvent): boolean {
  const mac = onMac()
  const mod = mac ? event.metaKey : event.ctrlKey
  const otherMod = mac ? event.ctrlKey : event.metaKey
  return mod && !otherMod && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'k'
}

/**
 * The application shell — the chrome that is always there, wrapped around whichever
 * screen is showing.
 *
 * It does three jobs, and they are all the same job: keep every way of running an
 * action pointing at ONE list of actions (`commands.ts`).
 *
 *  1. It assembles the command context each render — the studio's state, plus whatever
 *     the open screen contributes (the editor hands up its panels, lenses and
 *     selection; the library contributes nothing, so editor-only rows simply grey out).
 *  2. It renders the menu bar on BOTH screens. The library has a real File menu for the
 *     first time: New ▸, Import project, Export project all work from there.
 *  3. It owns the ONE keyboard listener for the whole app. Every shortcut in the menus
 *     works, and it can never say something different from the menu row it belongs to.
 *
 * `AppShell` itself is a thin wrapper: the one account state (S-4) is provided HERE,
 * around `AppShellInner`, rather than one hop up in `App.tsx` — so every existing test
 * that already renders `<AppShell />` on its own (wrapped only in its own `StudioProvider`,
 * the way each one already builds its own provider tree) keeps working with no changes,
 * and `LibraryPage`'s own corner (reached inside `AppShellInner`) reads the SAME instance
 * `MenuBar`'s corner does — one `useAccountState()`, not two independently-wrapped ones.
 * A test that renders `<LibraryPage />` on its own, bypassing this shell entirely, wraps
 * its own `<AccountProvider>` for the same reason it wraps its own `<StudioProvider>`.
 */
export function AppShell() {
  return (
    <AccountProvider>
      <AppShellInner />
    </AccountProvider>
  )
}

function AppShellInner() {
  const studio = useStudio()
  // S-4: one account state, read from the `AccountProvider` just above — the corner's
  // own "Sign in"/avatar reads it directly (`AccountCorner`); the shell reads only the
  // two windows' open state, to mount them and to stand the keyboard aside while either
  // is open, the same as every other studio window.
  const account = useAccountContext()
  // Signed in, every project made here goes to the account (ACCT-2, the one mover).
  useAccountMover(account)

  // The desk's menu bar is the desk's: from 840 with a fine first pointer (ADR 0247 point 8).
  // A phone and a tablet give each screen its own top bar and More, built from the same
  // registry (`phoneMenus.ts`): the library's handed to it below, the editor's screens through
  // the context-menu seam.
  const arrangement = useArrangement()

  // What the editor screen contributes while it is mounted. Null in the library, which
  // is exactly what greys out the editor-only rows there.
  const [editorBridge, setEditorBridge] = useState<EditorCommandBridge | null>(null)

  // The formats are DATA (the packs) — File ▸ Add document is never hardcoded.
  // `standaloneCreation` rides along because it is the pack's own declaration of which
  // Formats can be created from scratch (ADR 0135) — the registry filters on it. Read again
  // for each project, since a type's own Formats arrive with it (`lateTypes.ts`); with none
  // open the rows are greyed, and the ones that can start blank are all there is to name. One whose
  // records have not come (a count, in a video's project) is named by the start's own record of it.
  const formats = useMemo(
    () =>
      studio.activeProject === null
        ? listStandaloneFormats()
        : [
            ...listFormats().map((f) => ({
              id: f.id,
              label: f.label,
              word: f.word,
              ...(f.standaloneCreation === true ? { standaloneCreation: true } : {}),
              ...(f.stages ? { stages: f.stages } : {}),
            })),
            ...listStandaloneFormats().filter(({ id }) => !findFormat(id)),
          ],
    [studio.activeProject],
  )
  const exportEntries = useMemo(() => exportMenuEntries(studio.activeFormat), [studio.activeFormat])

  // Which Formats the open project may not take another document of, because its TYPE
  // caps them at one and it already has one (ADR 0029 — one project is one video's job).
  // Read from the summaries, so it costs no document load; the type is pack DATA, so a
  // type with no cap contributes nothing and a plain project is unaffected.
  const formatsAtLimit = useMemo(() => {
    const project = studio.activeProject
    if (!project) return []
    const formatIds = studio.documents
      .filter((summary) => projectIdOf(summary) === project.id)
      .map((summary) => summary.formatId)
    return formatsAtDocumentLimit(projectTypeFor(projectTypeIdOf(project)), formatIds)
  }, [studio.activeProject, studio.documents])

  // Which Formats the open project's TYPE offers from scratch (ADR 0207). The pack holds
  // both halves — the Format's own `standaloneCreation` and the type's own list — and
  // `standaloneFormatsFor` is where they meet, so File ▸ Add document never offers a
  // campaign's document inside a video's job or the other way round.
  const standaloneFormatIds = useMemo(() => {
    const project = studio.activeProject
    // In the LIBRARY there is no project and so no type to ask, and the rows must still
    // exist: a command that does not apply is greyed with its reason, never hidden
    // (ADR 0013; the standing "Open a project first." of ADR 0047). So with nothing open
    // every Format that declares the capability is listed, and every row greys itself.
    if (!project) return listStandaloneFormats().map((format) => format.id)
    return standaloneFormatsFor(projectTypeFor(projectTypeIdOf(project)), [...listFormats(), ...listStandaloneFormats()])
  }, [studio.activeProject])

  /**
   * How a marked short can be promoted right now (ADR 0037 §4) — DATA, so the Edit
   * menu's row carries the pack's own word for the act and can say "already a Short
   * document" instead of quietly doing nothing a second time.
   *
   * Read from the library summaries, so it costs no document load — the same shape the
   * one-script cap above uses. Null for a production kind whose deliverables profile
   * declares no promotion, and then the row is simply greyed.
   */
  const shortPromotion = useMemo(() => {
    const doc = studio.activeDocument
    if (!doc) return null
    const type = projectTypeFor(
      studio.activeProject ? projectTypeIdOf(studio.activeProject) : null,
    )
    const spec = deliverablesProfileFor(type.deliverablesProfileId)?.shortDocument
    if (!spec) return null
    const promoted = promotedShortSectionIds(doc.id, studio.documents)
    return { action: spec.action, alreadyPromoted: (id: string) => promoted.has(id) }
  }, [studio.activeDocument, studio.activeProject, studio.documents])

  // The promises still open on the document, as plain rows — DATA the Edit menu reads
  // so its payoff row can NAME the promise it will close (ADR 0015).
  // The job's open promises come FIRST and the open document's own last, because the
  // menu row closes `.at(-1)` — the one a writer almost always means is the one they
  // just set up here, and a promise made next door is offered only when this document
  // has none of its own still open (ADR 0193).
  const promiseRows = useMemo(
    () =>
      studio.activeDocument
        ? [
            ...studio.jobPromises.map((row) => ({
              id: row.promiseId,
              text: row.setupText,
              from: row,
            })),
            ...openPromises(studio.activeDocument).map((p) => ({
              id: p.id,
              text: p.setupText,
            })),
          ]
        : [],
    [studio.activeDocument, studio.jobPromises],
  )

  // The open document's sources, as plain rows — DATA the Edit ▸ Link to source submenu
  // reads, so it is one row per material the writer actually has.
  const materialRows = useMemo(
    () =>
      studio.projectMaterials.map((m) => ({
        id: m.id,
        title: m.title,
      })),
    [studio.projectMaterials],
  )

  // Remember the writer's last selection in the writing surface, so "Save this line"
  // works the same whether it is run from the keyboard (selection still live) or from
  // a menu or the palette (which have taken focus by the time the command runs).
  useEffect(() => watchSelection(), [])
  // Whether Edit > Save this line has words to keep, so its row greys with its reason
  // until it does (ADR 0047; ADR 0237 C-4).
  const hasLineToSave = useHasSelectedText()

  // Show a pane's scrollbar while it is being scrolled, and take it away again a beat
  // later — the one part of `app/scrollbars.css` that CSS cannot express, since the
  // spec declines to define any fade or auto-hide behaviour. One listener for the whole
  // app; see the module for why it is not React state.
  useEffect(() => watchScrollActivity(), [])
  // Where the keyboard was last, so a window that arrives on the press can still give it
  // back to the control the writer pressed (ADR 0189). The shell is the right owner: it
  // is always mounted, and the windows are not.
  useEffect(() => watchFocusHistory(), [])

  // The command palette (⌘K) — the same floating surface everywhere, opened the same
  // way whether the library or the editor is showing. It reads `ctx` (below) itself;
  // this only owns whether it's on screen. Declared before `ctx` so `ctx.openPalette`
  // (below) can close over `setPaletteOpen` — the registry's `view.commandPalette`
  // row is the mouse/menu way in; ⌘K (the keyboard listener, further down) still
  // calls `setPaletteOpen` directly rather than going through the registry — see the
  // comment on that listener for why.
  const [paletteOpen, setPaletteOpen] = useState(false)
  const paletteOpenRef = useRef(false)
  useEffect(() => {
    paletteOpenRef.current = paletteOpen
  }, [paletteOpen])

  // The two studio windows (N6). Both are owned here rather than by a screen, because
  // both are reachable from the library AND the editor — a writer must be able to read
  // Help or set their pace before they have made a project, which is precisely the
  // person this phase exists for. `helpTopic` is which page Help opens at: null means
  // "wherever it was", and a view's own "How this works" link names its page.
  const [preferencesOpen, setPreferencesOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [helpTopic, setHelpTopic] = useState<string | null>(null)
  // The About window (ADR 0152 part d) — the third studio window, owned here for the
  // same reason as the other two: Help ▸ About must work from the library as well.
  const [aboutOpen, setAboutOpen] = useState(false)
  // File ▸ Show deleted documents (S-12): open while the project is.
  const [deletedOpen, setDeletedOpen] = useState(false)
  const [deletedEverOpened, setDeletedEverOpened] = useState(false)
  // File ▸ Move to trash's confirmation (S-12b): open while the shared project is.
  const [trashConfirmOpen, setTrashConfirmOpen] = useState(false)
  const [trashConfirmEverOpened, setTrashConfirmEverOpened] = useState(false)
  // The New project window (ADR 0243): its state is the provider's, since the library's
  // own button opens it too; the same latch as the windows below.
  const [newProjectEverOpened, setNewProjectEverOpened] = useState(false)
  useEffect(() => {
    if (studio.newProjectWindowOpen) setNewProjectEverOpened(true)
  }, [studio.newProjectWindowOpen])
  // Lazy-mount latch (ADR 0130): the Help window's chunk loads on the FIRST open and
  // the window then STAYS mounted, so closing keeps the exact open→false transition
  // it has always had — focus return and close semantics (ADR 0124) never see the
  // difference. Only the never-opened-this-session case renders nothing.
  const [helpEverOpened, setHelpEverOpened] = useState(false)
  useEffect(() => {
    if (helpOpen) setHelpEverOpened(true)
  }, [helpOpen])
  const [aboutEverOpened, setAboutEverOpened] = useState(false)
  useEffect(() => {
    if (aboutOpen) setAboutEverOpened(true)
  }, [aboutOpen])
  // The same latch for Preferences (ADR 0197), for the same reason: mounted from the
  // first open onward, never unmounted on close.
  const [preferencesEverOpened, setPreferencesEverOpened] = useState(false)
  useEffect(() => {
    if (preferencesOpen) setPreferencesEverOpened(true)
  }, [preferencesOpen])
  // Sign in and Account (S-4) — the same lazy-mount latch, one each: `account.signInOpen`/
  // `account.accountOpen` are owned by `AccountProvider` (so the corner can open them from
  // either screen), and this shell only remembers whether either has EVER been open this
  // session, to decide whether to mount its window at all.
  const [signInEverOpened, setSignInEverOpened] = useState(false)
  useEffect(() => {
    if (account.signInOpen) setSignInEverOpened(true)
  }, [account.signInOpen])
  const [accountEverOpened, setAccountEverOpened] = useState(false)
  useEffect(() => {
    if (account.accountOpen) setAccountEverOpened(true)
  }, [account.accountOpen])
  // Share (S-5) — the same latch. Signed out, Share asks for sign-in first (S-4's window) and
  // opens once the person is in: the press is remembered until then, never stored anywhere.
  // The Notebook is one person's: nothing in it is shared, and it has no Share (ADR 0262).
  const atHome = studio.view === 'editor' && studio.activeProject !== null && isHomeProject(studio.activeProject)
  const accountsShown = account.status.kind === 'signed-in' || account.status.kind === 'signed-out'
  const [shareOpen, setShareOpen] = useState(false)
  // A comment that names someone outside the project opens Share too, in its invite view with
  // their address (S-15, `features/sharing/askToShare.ts`).
  const shareShown = shareOpen || studio.shareAsk !== null
  const [shareEverOpened, setShareEverOpened] = useState(false)
  useEffect(() => {
    if (shareShown) setShareEverOpened(true)
  }, [shareShown])
  const accountRef = useRef(account)
  accountRef.current = account
  const shareAfterSignIn = useRef(false)
  // The document Share is pressed in, so a sign-in by Google, which leaves the page, can bring
  // the Share back with it (S-18, below).
  const shareDocumentId = studio.activeDocument?.id ?? null
  const shareDocumentRef = useRef(shareDocumentId)
  shareDocumentRef.current = shareDocumentId
  const requestShare = useCallback(() => {
    const current = accountRef.current
    if (current.status.kind === 'signed-in') {
      setShareOpen(true)
    } else if (current.status.kind === 'signed-out') {
      shareAfterSignIn.current = true
      const documentId = shareDocumentRef.current
      if (documentId !== null) current.openSignInFor({ kind: 'share', documentId })
      else current.openSignIn()
    }
  }, [])
  useEffect(() => {
    if (!shareAfterSignIn.current || account.signInOpen || account.status.kind !== 'signed-in') return
    shareAfterSignIn.current = false
    if (studio.view === 'editor') setShareOpen(true)
  }, [account.status.kind, account.signInOpen, studio.view])
  // The dialog is about the open project; leaving the editor closes it. From the library it is
  // about the card's project (S-12: a shared project's menu holds Share).
  const [shareFromLibrary, setShareFromLibrary] = useState<Project | null>(null)
  const clearShareAsk = studio.clearShareAsk
  useEffect(() => {
    if (studio.view === 'editor') return
    setShareOpen(false)
    clearShareAsk()
  }, [studio.view, clearShareAsk])
  const shareCard = useCallback((target: { sharedId: string; title: string }) => {
    setShareFromLibrary({ id: target.sharedId, title: target.title, sharedId: target.sharedId, createdAt: '', updatedAt: '', documentIds: [], sharedMaterials: [] })
    setShareOpen(true)
  }, [])
  const closeShare = useCallback(() => {
    setShareOpen(false)
    setShareFromLibrary(null)
    clearShareAsk()
  }, [clearShareAsk])
  // A project's link in the address (S-5): opened through the server when the person has
  // access (S-6a), and "You need access" when the server says they have none.
  const openSharedProject = useOpenSharedProject(account)
  // Where they left it (ADR 0262), unless the address names something.
  const onTheWayBack = useWhereTheyLeft(account, openSharedProject)
  // A comment email's link names a comment as well (S-9): the project opens on it.
  const projectLink = useProjectLink(account, undefined, (projectId, comment, withoutAccount) => openSharedProject(projectId, undefined, comment, withoutAccount))
  // Signing out leaves every shared project (S-6a): its connection was this person's, and
  // nothing of it stays open on the screen or on this machine once they are gone. This device's
  // copies of their shared projects go too (S-12). A copy still holding work not yet on the
  // server is asked about first (S-12b, "Sync your offline changes" below); one the question
  // did not see (a change written as the session ended elsewhere) stays for their next sign-in
  // to send.
  const { live, sharedCopies } = useStudioStorage()
  const studioRef = useRef(studio)
  studioRef.current = studio
  // Google's return (S-18): "Continue with Google" leaves the page, and the Share it was pressed
  // for comes back in the address, `?share=<document>` (`useAccountState.ts`, read once). Once
  // the person is signed in, that document opens again and Share opens on it, as tldraw keeps the
  // page it signs in from (`sign-in-with-google.md` step 3).
  const heldShare = account.heldShare
  const shareReturnAsked = useRef(false)
  const shareReturnFor = useRef<string | null>(null)
  useEffect(() => {
    if (heldShare === null || shareReturnAsked.current || account.status.kind !== 'signed-in') return
    shareReturnAsked.current = true
    shareReturnFor.current = heldShare
    void studioRef.current.openDocument(heldShare)
  }, [heldShare, account.status.kind])
  const openDocumentId = studio.view === 'editor' ? (studio.activeDocument?.id ?? null) : null
  useEffect(() => {
    if (shareReturnFor.current === null || openDocumentId !== shareReturnFor.current) return
    shareReturnFor.current = null
    setShareOpen(true)
  }, [openDocumentId])
  const signedInAs = account.status.kind === 'signed-in' ? account.status.person.id : null
  const wasSignedInAs = useRef(signedInAs)
  // The crash page reads no provider, so it is told where the work is kept (ACCT-5).
  useEffect(() => {
    markWorkOnTheAccount(signedInAs !== null)
  }, [signedInAs])
  const leftBy = account.leftBy
  useEffect(() => {
    const leaving = wasSignedInAs.current
    if (leaving !== null && signedInAs === null) {
      if (studioRef.current.liveSaveState !== null) studioRef.current.closeDocument()
      live.keepOnly(null)
      // ACCT-4 (ADR 0248 point 8, `signing-out-where-the-account-keeps-a-copy.md`): the person
      // signed out, so everything this browser kept of their projects goes, and the next person
      // here finds none of it. A session that ended another way keeps a copy that still holds
      // work not yet on the server, for the person's next sign-in to send.
      if (leftBy === leaving) void live.leaveDevice(leaving).catch(() => {})
      else void sharedCopies.removeSettled(leaving).catch(() => {})
    }
    wasSignedInAs.current = signedInAs
  }, [signedInAs, leftBy, live, sharedCopies])
  // An ownership transfer waiting for this person (S-8): opening the project opens the Share
  // dialog too, with the choice to accept or decline it at the top, as Google Docs asks a new
  // owner to answer. Asked once each time they come into a shared project.
  const activeSharedId = studio.view === 'editor' ? (studio.activeProject?.sharedId ?? null) : null
  const myId = account.status.kind === 'signed-in' ? account.status.person.id : null
  const askedAbout = useRef<string | null>(null)
  useEffect(() => {
    if (activeSharedId === null || myId === null) {
      askedAbout.current = null
      return
    }
    if (askedAbout.current === activeSharedId) return
    askedAbout.current = activeSharedId
    void (async () => {
      const { fetchPeople } = await import('@/features/sharing/sharingClient')
      const people = await fetchPeople(activeSharedId)
      if (people?.transfer?.userId === myId && askedAbout.current === activeSharedId) setShareOpen(true)
    })()
  }, [activeSharedId, myId])
  // "You need access" (`access-ended.md`): a link the person has no role on, or a project whose
  // access ended while it was open here (S-12).
  const noAccessProjectId = projectLink.noAccessProjectId ?? studio.accessEndedFor
  const noAccessOpen = noAccessProjectId !== null
  const { closeNoAccess } = projectLink
  const { clearAccessEnded } = studio
  const closeNoAccessWindow = useCallback(() => {
    closeNoAccess()
    clearAccessEnded()
  }, [closeNoAccess, clearAccessEnded])
  const [noAccessEverOpened, setNoAccessEverOpened] = useState(false)
  useEffect(() => {
    if (noAccessOpen) setNoAccessEverOpened(true)
  }, [noAccessOpen])
  // The owner's Move to trash from the File menu (S-12b, `deleting-a-shared-item.md`): asked in
  // its own window, then the same act as the card's; the project then leaves the owner's list,
  // so it closes here, still shared with everyone else.
  const trashingSharedId = studio.view === 'editor' ? (studio.activeProject?.sharedId ?? null) : null
  const trashConfirmShown = trashConfirmOpen && trashingSharedId !== null
  useEffect(() => {
    if (trashConfirmOpen) setTrashConfirmEverOpened(true)
  }, [trashConfirmOpen])
  useEffect(() => {
    if (trashConfirmOpen && trashingSharedId === null) setTrashConfirmOpen(false)
  }, [trashConfirmOpen, trashingSharedId])
  const sharedActions = useSharedProjectActions()
  const confirmMoveToTrash = useCallback(() => {
    const sharedId = trashingSharedId
    setTrashConfirmOpen(false)
    if (sharedId === null) return
    void sharedActions.moveToTrash(sharedId).then((moved) => {
      if (moved && studioRef.current.activeProject?.sharedId === sharedId) studioRef.current.closeDocument()
    })
  }, [trashingSharedId, sharedActions])
  // OFFLINE CHANGES (S-12b, `working-offline-on-a-shared-item.md` rows 24 to 36). Sign out with
  // work on this device not yet on the server asks first (`account.signOutAsked`): Discard &
  // Sign out lets that work go and signs out; Show changes opens the list of the projects that
  // hold it, as the library's banner's Tap to review does. Each opens here to sync.
  const [signOutAskEverOpened, setSignOutAskEverOpened] = useState(false)
  useEffect(() => {
    if (account.signOutAsked) setSignOutAskEverOpened(true)
  }, [account.signOutAsked])
  const [offlineListOpen, setOfflineListOpen] = useState(false)
  const [offlineListEverOpened, setOfflineListEverOpened] = useState(false)
  useEffect(() => {
    if (offlineListOpen) setOfflineListEverOpened(true)
  }, [offlineListOpen])
  useEffect(() => {
    if (signedInAs === null) setOfflineListOpen(false)
  }, [signedInAs])
  const discardAndSignOut = useCallback(async () => {
    account.closeSignOutAsk()
    const leaving = signedInAs
    if (studioRef.current.liveSaveState !== null) studioRef.current.closeDocument()
    if (leaving !== null) {
      const copies = await sharedCopies.list(leaving).catch(() => [])
      for (const copy of copies) if (holdsUnsentWork(copy) || live.content(copy.sharedId) !== null) await live.forget(copy.sharedId, leaving)
    }
    await account.signOut()
  }, [account, signedInAs, sharedCopies, live])
  const showOfflineChanges = useCallback(() => {
    account.closeSignOutAsk()
    setOfflineListOpen(true)
  }, [account])
  const openToSync = useCallback(
    (sharedId: string) => {
      setOfflineListOpen(false)
      openSharedProject(sharedId)
    },
    [openSharedProject],
  )
  const deletedProject = studio.view === 'editor' ? studio.activeProject : null
  const deletedShown = deletedOpen && deletedProject !== null
  useEffect(() => {
    if (deletedOpen) setDeletedEverOpened(true)
  }, [deletedOpen])
  useEffect(() => {
    if (deletedOpen && deletedProject === null) setDeletedOpen(false)
  }, [deletedOpen, deletedProject])
  const windowOpenRef = useRef(false)
  useEffect(() => {
    windowOpenRef.current =
      preferencesOpen ||
      helpOpen ||
      aboutOpen ||
      account.signInOpen ||
      account.accountOpen ||
      shareShown ||
      noAccessOpen ||
      deletedShown ||
      trashConfirmShown ||
      account.signOutAsked ||
      offlineListOpen ||
      studio.newProjectWindowOpen
  }, [
    preferencesOpen,
    helpOpen,
    aboutOpen,
    account.signInOpen,
    account.accountOpen,
    shareShown,
    noAccessOpen,
    deletedShown,
    trashConfirmShown,
    account.signOutAsked,
    offlineListOpen,
    studio.newProjectWindowOpen,
  ])

  // THE ARABIC CAUTION'S REAL ROUTE (ADR 0042 §2): a "set your own pace" control buried
  // under the Inspector, Packaging or the Teleprompter has no way to reach a window this
  // shell owns — it can only ask, through `PreferencesProvider`. This is the one place
  // that listens and opens the window; `PreferencesWindow` itself focuses the field and
  // clears the request once it is open (the same reveal-then-focus shape the canvas's
  // role marker already uses to reach the Inspector).
  const { paceFocusRequested } = usePreferences()
  useEffect(() => {
    if (paceFocusRequested) setPreferencesOpen(true)
  }, [paceFocusRequested])

  const suggestionRows = useSuggestionBoard()?.commands
  const ctx = useMemo<CommandContext>(
    () => ({
      view: studio.view,
      hasDocument: studio.activeDocument !== null,
      documentTitle: studio.activeDocument?.title ?? null,
      formatLabel: studio.activeFormat?.label ?? null,
      formatId: studio.activeDocument?.formatId ?? null,
      // What the open document is CALLED while another is cut from it, so the derive
      // submenu reads "Add document from Script" in a video job and "Add document from
      // Message" in a campaign (ADR 0167). Pack data both times; with nothing open it is
      // the source role of the production File ▸ New project offers first, because the
      // library still draws that submenu greyed.
      sourceRoleLabel: sourceRoleLabelFor(studio.activeFormat) ?? defaultSourceRoleLabel(),
      dirty: studio.unsaved.size > 0,
      saving: studio.saving,
      savesAsItChanges: studio.savesAsItChanges,
      signedIn: studio.signedIn,
      projectRole: studio.liveRole,
      pagesLimit: studio.pagesLimit,
      projectWithoutAccount: studio.liveWithoutAccount,
      atHome,
      namedByItsWords: studio.activeDocument !== null && namedByFirstLine(studio.activeFormat, studio.activeProject),
      contributed: editorBridge?.typeRows ? [...(suggestionRows ?? []), ...editorBridge.typeRows] : suggestionRows,
      canUndo: studio.canUndo,
      canRedo: studio.canRedo,
      formats,
      formatsAtLimit,
      standaloneFormatIds,
      projectTitle: studio.activeProject?.title ?? null,
      // File ▸ Language's rows and the one in force (ADR 0243 §1): pack DATA, like the
      // formats above.
      languageChoices: PROJECT_LANGUAGE_CHOICES,
      projectLanguageId: studio.projectLanguage.id,
      setProjectLanguage: studio.setProjectLanguage,
      exportEntries,
      editor: editorBridge,
      openNewProjectWindow: studio.openNewProjectWindow,
      // "Add document" acts on the project you are inside — and since ADR 0049 §2 that
      // is the ONLY way a blank document is made: `createDocument` requires a project id
      // and no longer falls back to the invisible one. The row is already greyed outside
      // the editor ("Open a project first."), so the guard below can only fire if the
      // open document's project record has gone missing, and then doing nothing is right.
      addDocument: (formatId) => {
        const projectId = studio.activeProject?.id
        if (projectId) void studio.createDocument(formatId, projectId)
      },
      // What this document turns into, and the act itself (ADR 0038). Both come straight
      // from the provider: the list is the open Format's own pack declaration, and the
      // action files the seeded copy in the same project and opens it.
      repurposeTargets: studio.repurposeTargets,
      neverDerives: studio.activeProject !== null && (studio.pagesLimit !== null || projectTypeFor(projectTypeIdOf(studio.activeProject)).handsOff === false),
      newFromScript: (formatId) => void studio.newFromScript(formatId, editorBridge?.selectedSection?.id),
      save: () => void studio.save(),
      deleteDocument: () => {
        const id = studio.activeDocument?.id
        if (id) studio.requestDeleteDocument(id)
      },
      close: studio.closeDocument,
      exportProject: () => void studio.exportProject(),
      backupNow: () => void studio.backupNow(),
      importProject: () => void studio.importProject(),
      openBackCatalogueImport: studio.openBackCatalogueImport,
      showDeletedDocuments: () => setDeletedOpen(true),
      moveProjectToTrash: () => setTrashConfirmOpen(true),
      // One document, one file — or, for the two destinations that are not files this
      // studio writes, one print dialog and one lazily-loaded encoder (ADR 0143). All
      // three routes live in the provider, beside the notice slot that has to report
      // when one of them fails.
      exportFile: (preset) => void studio.exportActiveDocument(preset),
      // The editor's own add REVEALS the new section (scroll · caret in its title ·
      // pulse), which only that screen can do — so when it is open the Edit-menu row and
      // the palette take the same route the canvas's own "+" does (N1). In the library
      // there is no page to reveal anything on, so the plain provider action stands.
      addSection: editorBridge?.addSection ?? studio.addSection,
      removeSection: studio.removeSection,
      addTake: studio.addTake,
      toggleReel: studio.toggleReel,
      promoteShort: (sectionId) => void studio.promoteShort(sectionId),
      shortPromotion,
      // The words come from the writing surface, not from the registry: the shell is
      // the only layer that can see both the selection and the open section.
      saveLine: () => studio.saveLine(selectedText(), editorBridge?.selectedSection?.id ?? null),
      hasLineToSave,
      openPromises: promiseRows,
      markPromiseSetup: studio.markPromiseSetup,
      markPromisePayoff: studio.markPromisePayoff,
      keepPromiseFromElsewhere: studio.keepPromiseFromElsewhere,
      materials: materialRows,
      linkMaterial: studio.linkMaterial,
      // `edit.removeMaterial` (ADR 0040 second addendum) acts on `editor.selectedMaterial`
      // — the tree row a right-click just picked — but the removal itself is a plain
      // provider action, exactly the shape `removeSection` above already has.
      removeMaterial: (id) => void studio.removeMaterial(id),
      undo: studio.undo,
      redo: studio.redo,
      openPalette: () => setPaletteOpen(true),
      openPreferences: () => setPreferencesOpen(true),
      accountsShown,
      openShare: requestShare,
      openHelp: (topic) => {
        setHelpTopic(topic)
        setHelpOpen(true)
      },
      openTutorial: () => void studio.createProjectOfType(TUTORIAL_PROJECT_TYPE.id),
      openAbout: () => setAboutOpen(true),
    }),
    [
      studio,
      hasLineToSave,
      formats,
      formatsAtLimit,
      standaloneFormatIds,
      exportEntries,
      editorBridge,
      promiseRows,
      materialRows,
      shortPromotion,
      accountsShown,
      atHome,
      requestShare,
      suggestionRows,
    ],
  )

  // The menu model, rebuilt from the registry on every render so a row can never show
  // stale text or a stale greyed-out state. Only the desk draws the bar.
  const deskMenus = arrangement === 'desk'
  // The committed context, for whatever runs at the time of an event: the keyboard
  // listener below, and each menu row's `run`, which is made once and kept on this ref
  // (`buildMenus`). The rows are rebuilt on every keystroke; their hundred `run`s no
  // longer are (ADR 0153's first leftover).
  const ctxRef = useRef(ctx)
  useEffect(() => {
    ctxRef.current = ctx
  }, [ctx])
  const menus = useMemo(() => (deskMenus ? buildMenus(ctx, ctxRef) : []), [ctx, deskMenus])

  // The phone's and the tablet's menus (`phoneMenus.ts`), fetched the first time the window
  // is under 840, so the desk's start never carries them (ADR 0129). Until they land a More
  // is empty and the top bar has no acts; the seam changes once as they do, so the bar draws.
  const [phoneMenus, setPhoneMenus] = useState<typeof PhoneMenus | null>(null)
  useEffect(() => {
    if (deskMenus || phoneMenus) return
    let live = true
    void import('./phoneMenus').then((module) => {
      if (live) setPhoneMenus(module)
    })
    return () => {
      live = false
    }
  }, [deskMenus, phoneMenus])

  // The same registry again, for Preferences ▸ Shortcuts (N6). Built here because the
  // window is a page and a page may not import `commands.ts` (ADR 0002) — so it is
  // handed plain rows, exactly as the menu bar is handed plain menus.
  const shortcuts = useMemo(() => buildShortcutRows(ctx), [ctx])

  // The same registry, for the right-click menus (N5). The editor page reports WHERE
  // the pointer was and what kind of thing was under it; turning that into rows happens
  // here, because `ctx` is the shell's. That is what makes a context-menu row and its
  // menu-bar row the same row rather than two that have to be kept in step by hand.
  //
  // `selectedSectionId`/`selectedMaterialId` ride along so the page can hold a tree-row
  // menu back for the one commit it takes this context to catch up with a section (or
  // material, ADR 0040 second addendum) the click just picked — see the seam's own
  // comment.
  // The keyboard listener — and, since ADR 0153, the context-menu seam's builders —
  // read the context through refs, so each closure is created ONCE for the life of
  // the app instead of being torn down and rebuilt on every keystroke. Closing over
  // ctx was one edge of the measured per-keystroke retention chain (ADR 0153,
  // grounding spec §2.3 Edge B): ctx is a fresh object every keystroke, and four
  // fresh closures capturing it round-tripped each render's whole scope into
  // long-lived state.
  //
  // TWO refs, split by WHEN the reader runs — this is load-bearing, not style:
  //  · `renderCtxRef` is written DURING RENDER (an idempotent latest-value
  //    assignment) and read by ALL FOUR seam builders, because every one of them is
  //    invoked DURING A RENDER somewhere downstream: `build` by EditorPage's
  //    tree-row hold-back gate, `buildToolbarOverflow` by `FormattingToolbar` (which
  //    derives the bar buttons' enabled/reason state from it on every render), and
  //    `buildAtMenu`/`buildSlashMenu` by `AtMenu`'s own render. An effect-written
  //    ref is exactly one commit stale at each of those sites — the first e2e run of
  //    this unit caught it as a toolbar button that never armed on a real selection.
  //    If a concurrent render is discarded, whatever read the ref is discarded with
  //    it, so the two can never disagree.
  //  · `ctxRef` (declared above, by the menus) is written in an EFFECT (committed
  //    values only) and read by the event-time readers: the keydown listener below
  //    and a menu row's `run`.
  const renderCtxRef = useRef(ctx)
  renderCtxRef.current = ctx

  // Under 840, the screens' menus (a More, the bar's buttons, the project screen's, the
  // Library's): made by the phone's menus once fetched, each reading the context as it opens.
  const phoneSeams = useMemo(() => phoneMenus?.phoneSeams(renderCtxRef), [phoneMenus])
  const stableSeamActions = useMemo<
    Pick<
      ContextMenuSeam,
      | 'build'
      | 'buildToolbarOverflow'
      | 'buildAtMenu'
      | 'buildSlashMenu'
      | 'buildMore'
      | 'buildBarActs'
      | 'buildSectionMenu'
      | 'buildInsertMenu'
      | 'buildArabicMenu'
      | 'buildProjectMenu'
    >
  >(
    () => ({
      build: (kind) => buildContextMenu(kind, renderCtxRef.current),
      buildToolbarOverflow: () => buildToolbarOverflowMenu(renderCtxRef.current),
      buildAtMenu: () => buildAtMenu(renderCtxRef.current),
      buildSlashMenu: () => buildSlashMenu(renderCtxRef.current),
      ...phoneSeams?.editor,
    }),
    [phoneSeams],
  )

  // Reactive per render, but keyed on PRIMITIVE ids — not on `ctx` itself — so this
  // object is only reallocated when the SELECTED section/material actually changes,
  // not on every keystroke ctx's own identity churns for unrelated reasons. The two
  // ids MUST stay live (never folded into the stable closures above): EditorPage
  // holds a tree-row menu back for exactly one commit until they catch up with the
  // section a right-click just picked — the gate its own comment describes.
  const seamSelectedSectionId = ctx.editor?.selectedSection?.id ?? null
  const seamSelectedMaterialId = ctx.editor?.selectedMaterial?.id ?? null
  const contextMenuSeam = useMemo<ContextMenuSeam>(
    () => ({
      ...stableSeamActions,
      entryActIds: ENTRY_ACT_IDS,
      selectedSectionId: seamSelectedSectionId,
      selectedMaterialId: seamSelectedMaterialId,
    }),
    [stableSeamActions, seamSelectedSectionId, seamSelectedMaterialId],
  )

  // While a menu is open it owns the keyboard (arrows, Enter, Escape), so the app-wide
  // shortcuts stand aside.
  const menuOpenRef = useRef(false)
  const onMenuOpenChange = useCallback((open: boolean) => {
    menuOpenRef.current = open
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // DESIGN CHOICE: ⌘K keeps its own direct intercept here rather than moving into
      // the registry dispatch below. Claimed first, and unconditionally, so it opens
      // the palette from anywhere — menu open or not, mid-type or not — "same
      // everywhere" per the palette's own rule. Routing it through the registry
      // instead would mean going through the `menuOpenRef.current || paletteOpenRef
      // .current` guard a few lines down, which stands aside for every OTHER shortcut
      // while a menu is open — exactly the case ⌘K must not stand aside for. The
      // `view.commandPalette` registry row still exists (commands.ts) so the palette
      // has a mouse/menu entry point and lists itself, but its `run` is only reached
      // by a click; this listener is what ⌘K itself actually runs.
      if (isPaletteShortcut(event)) {
        // ...except while a studio window is open. It is `aria-modal`, and raising the
        // palette over it would leave two surfaces both claiming the keyboard.
        if (windowOpenRef.current) return
        event.preventDefault()
        setPaletteOpen(true)
        return
      }
      // While a menu, the palette or a studio window owns the keyboard, the app-wide
      // shortcuts stand aside — each surface runs its own Escape/arrows/Enter handling.
      // A window is in this list for a specific reason: it is `aria-modal`, so ⌘W or
      // ⌘Z reaching past it and acting on the document behind would contradict what
      // the window tells a screen reader about itself.
      if (menuOpenRef.current || paletteOpenRef.current || windowOpenRef.current) return
      const context = ctxRef.current
      const command = commandForEvent(event, context)
      if (!command) return
      // A shortcut the app claims is the app's, even when the action is unavailable:
      // ⌘S on a saved document must not fall through to the browser's "Save page".
      // (⌘Z/⇧⌘Z are claimed inside text fields too — the studio's own undo supersedes
      // the browser's unreliable per-field undo on controlled React inputs.)
      event.preventDefault()
      if (commandEnabled(command, context)) command.run(context)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // Every view can offer "How this works" without one of them being handed a callback
  // about Help (N6) — see `shared/helpLink`.
  const openHelpTopic = useCallback((topic: string) => {
    setHelpTopic(topic)
    setHelpOpen(true)
  }, [])

  // While any of the three aria-modal dialogs is open, the shell content behind the
  // scrim goes `inert` — unfocusable, unclickable, hidden from assistive tech. This is
  // what the native <dialog>.showModal() does to everything outside the dialog, and it
  // is load-bearing beyond politeness: ADR 0126's WebKit run proved a keydown Tab-trap
  // alone cannot hold there (Safari's native Tab policy visits only text fields and
  // tabindexed elements, stepping around the trap's wrap boundary and out into the
  // content behind the scrim). The dialogs are the shell's own later siblings, so they
  // stay live. A phone's sheets handle their own containment (a modal one's trap and
  // scrim, `Sheet.tsx`), so they are deliberately not in this list.
  const modalOpen =
    paletteOpen ||
    preferencesOpen ||
    helpOpen ||
    aboutOpen ||
    account.signInOpen ||
    account.accountOpen ||
    shareShown ||
    noAccessOpen ||
    deletedShown ||
    trashConfirmShown ||
    account.signOutAsked ||
    offlineListOpen ||
    studio.newProjectWindowOpen

  return (
    <HelpLinkProvider openHelp={openHelpTopic}>
      <div className="app-shell">
        {/* NO MENU BAR ON THE LAUNCHER (ADR 0138, revising ADR 0049 §3's reading;
            owner ruling 2026-08-27). The library is a chooser, and every surveyed
            launch surface carries its OWN controls rather than the editor's bar
            (Figma's file browser is the checked precedent). Nothing reachable is
            lost: the ⌘K palette works everywhere (this file's own listener above —
            it reaches Preferences and Help), and the two import acts have on-page
            buttons on the library itself. Apple's dim-don't-remove rule (ADR 0047)
            still governs the bar INSIDE the workspace — it was never a claim about
            the chooser. Under 840 no screen carries the bar (ADR 0247 points 2 and 8):
            each screen's own top bar holds its More, from the same registry — the
            library's handed to it below (Preferences and Help, which a phone with no
            ⌘K reaches there), the editor's screens' through the context-menu seam. */}
        {deskMenus && studio.view === 'editor' ? (
          <MenuBar
            menus={menus}
            onOpenChange={onMenuOpenChange}
            inert={modalOpen}
            corner={
              <>
                {studio.liveRole && (
                  <Suspense fallback={null}>
                    <Suggesting />
                  </Suspense>
                )}
                <Suspense fallback={null}>
                  <LastEditButton onOpen={() => ctx.editor?.versionHistory()} />
                </Suspense>
                <Suspense fallback={null}>{studio.liveRole !== null ? <PeopleHere /> : null}</Suspense>
                {atHome ? null : <ShareButton onShare={requestShare} />}
                <AccountCorner />
              </>
            }
          />
        ) : null}
        {/* The banner for a failure that stays until it is solved (ADR 0237 C-4), under the
            bar and above the page, in the shell's column so it pushes the page down. */}
        <NoticeBanner banner={studio.banner} inert={modalOpen} />
        <div className="app-shell__view" inert={modalOpen}>
          {studio.view === 'editor' ? (
            // Opening a project puts you INSIDE it (ADR 0023): the editor page is the
            // project workspace, navigated by its left project tree. It is the shell's
            // direct child, so the height contract in styles.css stays one hop.
            //
            // The page is a lazy chunk (ADR 0130), so its first open in a session may
            // genuinely wait on the network. The fallback is shown IMMEDIATELY, not
            // after a delay: this is a full-screen navigation the writer deliberately
            // triggered, not a sub-300ms dialog flash (the case Excalidraw's delayed
            // spinner exists for — spec §1.5). One honest status line, the same shape
            // as the library's own "Loading your projects…".
            <Suspense fallback={<p className="app-shell__view-loading">Opening…</p>}>
              <EditorPage onCommandBridge={setEditorBridge} contextMenu={contextMenuSeam} onOpenShared={openSharedProject} personId={signedInAs} />
            </Suspense>
          ) : onTheWayBack ? (
            <p className="app-shell__view-loading">Opening…</p>
          ) : (
            <LibraryPage
              onShare={shareCard}
              onReviewOfflineChanges={() => setOfflineListOpen(true)}
              // The Library's menus on a phone (§4.1, §4.2): its More and the Trash's,
              // built as they open (`phoneMenus.ts`).
              menus={phoneSeams?.library}
            />
          )}
        </div>
        {paletteOpen && (
          <Suspense fallback={null}>
            <CommandPalette open ctx={ctx} onClose={() => setPaletteOpen(false)} />
          </Suspense>
        )}
        {preferencesEverOpened && (
          // Fallback null, like Help's: the window's own open transition is the visible
          // response and the chunk is small.
          <Suspense fallback={null}>
            <PreferencesWindow
              open={preferencesOpen}
              shortcuts={shortcuts}
              onClose={() => setPreferencesOpen(false)}
            />
          </Suspense>
        )}
        {aboutEverOpened && (
          <Suspense fallback={null}>
            <AboutWindow open={aboutOpen} onClose={() => setAboutOpen(false)} />
          </Suspense>
        )}
        {/* Mounted from the first open onward (the latch above) — never unmounted on
            close, so ADR 0124's focus-return path is untouched. Fallback null: the
            window's own open transition is the visible response, and the chunk is
            small; a flash of extra chrome here would be noise (tldraw's own bare
            `<Suspense>` shape for a near-instant resolve, spec §1.5). */}
        {helpEverOpened && (
          <Suspense fallback={null}>
            <HelpWindow
              open={helpOpen}
              topic={helpTopic}
              onClose={() => setHelpOpen(false)}
              onOpenTutorial={() => {
                // Close first, then make it: the tutorial opens a project and lands the
                // caret in its first line, and a window still over the page would take
                // that caret straight back.
                setHelpOpen(false)
                ctx.openTutorial()
              }}
            />
          </Suspense>
        )}
        {/* Sign in and Account (S-4) — the same lazy-mount-once, stay-mounted latch as
            Preferences and Help; `AccountCorner` (in either corner) opens each through
            `account.openSignIn()`/`account.openAccount()`. */}
        {signInEverOpened && (
          <Suspense fallback={null}>
            <SignInWindow open={account.signInOpen} onClose={account.closeSignIn} />
          </Suspense>
        )}
        {accountEverOpened && (
          <Suspense fallback={null}>
            <AccountWindow open={account.accountOpen} onClose={account.closeAccount} section={account.accountSection} />
          </Suspense>
        )}
        {/* Share and "You need access" (S-5) — the same latch. */}
        {shareEverOpened && (
          <Suspense fallback={null}>
            <ShareWindow open={shareShown} onClose={closeShare} project={shareFromLibrary ?? studio.activeProject} invite={studio.shareAsk} />
          </Suspense>
        )}
        {noAccessEverOpened && (
          <Suspense fallback={null}>
            <NoAccessWindow open={noAccessOpen} onClose={closeNoAccessWindow} projectId={noAccessProjectId} />
          </Suspense>
        )}
        {/* File ▸ Move to trash's confirmation (S-12b) — the same latch. */}
        {trashConfirmEverOpened && (
          <Suspense fallback={null}>
            <MoveToTrashWindow open={trashConfirmShown} onClose={() => setTrashConfirmOpen(false)} onConfirm={confirmMoveToTrash} />
          </Suspense>
        )}
        {/* New project (ADR 0243) — the same latch. */}
        {newProjectEverOpened && (
          <Suspense fallback={null}>
            <NewProjectWindow />
          </Suspense>
        )}
        {/* Offline changes (S-12b) — the same latch, one chunk for both windows. */}
        {signOutAskEverOpened && (
          <Suspense fallback={null}>
            <SignOutWithChangesWindow
              open={account.signOutAsked}
              onClose={account.closeSignOutAsk}
              onDiscard={() => void discardAndSignOut()}
              onShowChanges={showOfflineChanges}
            />
          </Suspense>
        )}
        {offlineListEverOpened && (
          <Suspense fallback={null}>
            <OfflineChangesWindow open={offlineListOpen} onClose={() => setOfflineListOpen(false)} userId={signedInAs} onOpen={openToSync} />
          </Suspense>
        )}
        {/* A project's deleted documents (S-12) — the same latch. Delete forever for the writer's
            own project only: a shared project keeps its deleted documents (S-12b). */}
        {deletedEverOpened && (
          <Suspense fallback={null}>
            <DeletedDocumentsWindow
              open={deletedShown}
              onClose={() => setDeletedOpen(false)}
              projectId={deletedShown ? deletedProject.id : null}
              read={studio.deletedDocumentsOf}
              limit={roleLimit(studio.liveRole, 'edit')}
              onRestore={studio.restoreDeletedDocument}
              onDeleteForever={deletedProject?.sharedId === undefined ? studio.eraseDocumentPermanently : undefined}
            />
          </Suspense>
        )}
      </div>
    </HelpLinkProvider>
  )
}
