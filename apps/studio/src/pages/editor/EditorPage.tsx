/**
 * The editor workspace — the studio's five-container shell (ADR 0013) and, at phone width, its
 * single-surface mobile presentation (ADR 0110): one area at a time, switched by a bottom nav,
 * the desktop layout untouched behind a width/pointer gate.
 *
 * Precedent: ADR 0013 (workspace law) — see reference/p11-grounding-2026-08-23.md; the mobile
 * shell's form is transcribed in reference/mobile-ux-acceptance-criteria-2026-08-25.md. The
 * status bar's storage-status item (ADR 0114) reuses the runtime-target item's own BasisCard
 * idiom beside it, per research/local-first-data-safety.md §4 (Google Docs' beside-the-title
 * always-on chrome fact). The status bar's trailing cluster is the VIEW RAIL (ADR 0137):
 * its buttons never grey by the current view and pressing one always goes there, per
 * research/view-switchers-and-window-chrome.md (third addendum, 2026-08-27 — Resolve's
 * page bar, Premiere's header tabs; panel-toggle placement per its "Where dock and panel
 * toggles live" section). At narrow widths that cluster overflows into a "More actions"
 * kebab instead of clipping, per the SAME entry's fourth addendum (2026-08-27 — VS Code's
 * status bar and macOS's menu bar both just clip, with no first-party overflow to
 * transcribe, so the evidenced mechanism is the formatting toolbar's own shipped dynamic
 * overflow, shared via shared/overflowCollapse.ts; ADR 0137 addendum).
 */
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
  type DragEvent as ReactDragEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type SetStateAction,
  type RefObject,
} from 'react'
import { flushSync } from 'react-dom'
import type * as FindPageModule from './folders/findPage'
import type * as TouchScreensModule from '@/pages/phone/editorScreens'
import type { EditorView } from 'prosemirror-view'
import {
  ContextMenu,
  type BuiltContextMenu,
  type ContextMenuKind,
  type ContextMenuSeam,
} from './ContextMenu'
import {
  DEFAULT_PROJECT_TITLE,
  DOC_STATUSES,
  documentKeywords,
  firstEnds,
  documentThreads,
  findMatches,
  documentCharacterCount,
  formatLengthFigure,
  rowsCounted,
  rowSlotOf,
  partsListed,
  unitAt,
  unitTitle,
  formatPlanned,
  plansLengths,
  briefField,
  readBackConfirmedOn,
  materialUsage as usageOf,
  clockTempos,
  formatMinutes,
  paceBasis,
  paceValueBasis,
  spokenWpm,
  validHeldBeats,
  runtimeTargetOf,
  targetReadout,
  openPromises,
  translationCoverage,
  translationsOf,
  deliverablesOf,
  type ScreenNote,
  type ScreenNoteKind,
  packagingOf,
  folderOf,
  otherLanguageOf,
  pageOrder,
  projectIdOf,
  readSequence,
  sequenceStepOf,
  projectIsNamed,
  projectTypeIdOf,
  documentIsPredominantlyArabic,
  addLexiconEntry,
  lexiconHasWord,
  lexiconWords,
  type LexiconEntry,
  sourceRoleLabelFor,
  applyFindingFix,
  dismissFinding,
  dismissalsOf,
  partitionDismissedFindings,
  removeDismissal,
  documentHasArabic,
  shotListRows,
  twoClocksMethod,
  readingClockMethod,
  isSpokenSurface,
  statesAPace,
  videoPromise,
  type ArabicOperationId,
  type ArabicOperationScope,
  type CheckFinding,
  type FindingDismissalGrain,
  type JobObservationId,
  type JobWords,
  type MaterialPassageLink,
  type PartApproval,
  type RangeComment,
  type Section,
  type StudioDocument,
  type TextMarkKind,
  chromeCount,
  isHomeProject,
  namedByFirstLine,
  derivedStampOf,
  sourceNeedsOf,
  type ArabicStemLexicon,
  type RangeAnchor,
  type WordsPlace,
  approvedOf,
  partsApproved,
  statusOf,
  languageOfPage,
} from '@katib/core'
import {
  deliverableNodeFor,
  deliverableNodesFor,
  deliverablesProfileFor,
  deliveryMarkLabel,
  formatFor,
  formatsOfProjectType,
  briefChoiceFor,
  briefFieldFor,
  briefProfileFor,
  documentWordFor,
  sequenceProfileFor,
  packagingProfileFor,
  packagingProfileForDocument,
  previewFrameFor,
  findPublishRecipe,
  projectTypeFor,
  screenNoteSpecFor,
  scriptVarietyOf,
  type DeliverablesProfile,
} from '@katib/packs'
import { cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { useOpenSignIn } from '@/features/account/react/useOpenSignIn'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { projectLink } from '@/features/sharing/projectLink'
import { BasisCard } from '@/shared/BasisCard'
import { Tooltip } from '@/shared/Tooltip'
import { loadArabicStemLexicon } from '@/shared/arabicStems'
import { useStudioStorage, type KeyValueStore } from '@/shared/persistence/studioStorage'
import { SaveStatus } from './SaveStatus'
import {
  addedToTerms,
  alreadyInTerms,
  arabicOperationDone,
  arabicOperationFoundNothing,
  FINDING_MOVED_ON,
  HANDOFF_LABEL,
  HANDOFF_NO_RECIPE_WHY,
  NO_BRIEF_WHY,
  NO_DELIVERABLES_WHY,
  NO_OTHER_LANGUAGE_WHY,
  NO_PACKAGING_WHY,
  NO_PREVIEW_FRAME_WHY,
  NO_WRITING_PAGE_WHY,
} from '@/shared/commandFacts'
import {
  useKebabMenu,
  useOverflowCollapse,
  withoutOrphanSeparators,
} from '@/shared/overflowCollapse'
import {
  BookIcon,
  BriefIcon,
  ClipIcon,
  ColumnsIcon,
  DeliverablesIcon,
  FocusIcon,
  MoreIcon,
  OutlineIcon,
  PackagingIcon,
  PanelBottomIcon,
  PanelLeftIcon,
  PanelRightIcon,
  PlayIcon,
  PrompterIcon,
} from '@/shared/icons'
import {
  EDITOR_WIDTHS,
  isEditorWidth,
  type EditorWidthId,
  type TextSizeId,
} from '@/features/preferences/preferences'
import { placeOf, usePrepVisit, type HeldPrep } from './brief/usePrepVisit'
import { ProjectBar, type ProjectBarBack, type ProjectBarHandoff } from './ProjectBar'
import { DocumentNameField } from './DocumentNameField'
import { NAVIGATOR_ID, NavigatorDock } from './NavigatorDock'
import { roleLimit } from '@/features/sharing/roleLimits'
import { may } from '@katib/core/sharedProject/roles'
import type { AskedForGood } from './materials/ForGoodWindow'
import { PagesOnly, ProjectLimit, writesUnder } from '@/shared/projectLimit'
import {
  buildProjectTree,
  defaultExpanded,
  cutsNodeId,
  deliverablesNodeId,
  documentBranchIds,
  documentListId,
  folderNodeId,
  listsOpenedWith,
  documentsNodes,
  MATERIALS_ID,
  NAVIGATOR_PANELS,
  documentNodeId,
  FACTS_VIEW,
  isTypeView,
  projectViewTitle,
  type NavigatorPanelId,
  type NavigatorSectionId,
  type CatchUpInTree,
  type ProjectTreeInput,
  type ProjectViewId,
  type TypeViewId,
  type TreeRow,
} from './projectTreeModel'
import { ROW as CATCH_UP_ROW } from './catchUp/catchUpRow'
import { spyTopmost, spyUpdate } from './scrollSpy'
import {
  BESIDE_DEFAULT,
  BESIDE_MAX,
  BESIDE_MIN,
  NO_DOCK_GIVES_WAY,
  besideMaxOnStage,
  docksGivingWay,
  inspectorDocksOnTablet,
  readingFloorPx,
  tabletPanelsGivingWay,
  type DocksGivingWay,
  type TabletPanel,
} from './materials/besideWidth'
import { useNamedElsewhere, withUnnamed } from './materials/everywhere'
import { roleInLists } from './InspectorTab'

/**
 * The surfaces a writer OPENS, fetched when they open them (ADR 0188).
 *
 * Packaging, the deliverable pages and Hand off share one module boundary
 * (`handoffSurfaces.ts`) so the three neighbours and the hand-off engine under them
 * arrive in one fetch; the Shelf is its own, because it opens from a different press.
 * `React.lazy` needs a default export and every one of these is a named export, so each
 * import re-maps — the shape the app shell already ships for `EditorPage` and
 * `HelpWindow` (`research/code-splitting-and-bundle-budgets.md` §2).
 *
 * A Format that declares no packaging, no deliverables and no recipe never fetches any
 * of it, and neither does a writer who opens a script and writes.
 */
/** One of a module's components, fetched the first time it is drawn. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- `lazy`'s own bound; each keeps its own props
const part = <Name extends string, Held extends Record<Name, ComponentType<any>>>(load: () => Promise<Held>, name: Name) => lazy(() => load().then((module) => ({ default: module[name] })))
const ForGoodWindow = lazy(() => import('./materials/ForGoodWindow'))
const PackagingView = part(() => import('./handoffSurfaces'), 'PackagingView')
const DeliverablesView = part(() => import('./handoffSurfaces'), 'DeliverablesView')
// Which deliverable screens draw their own bar on a phone (ADR 0247 P3A): a few bytes, read
// here so the document's bar stands aside for exactly the screens the view draws.
const HandOff = part(() => import('./handoffSurfaces'), 'HandOff')
/** Names and terms with a name's own page, and then Keywords, the Brief and the Sequence: the
 *  project rows that replace the page, fetched on the first open (`projectViews.ts`, ADR 0129's
 *  budget). */
const TermsView = part(() => import('./terms/TermsView'), 'TermsView')
const ProjectNodeView = part(() => import('./projectViews'), 'ProjectNodeView')
const KeywordBoardView = part(() => import('./projectViews'), 'KeywordBoardView')
const BriefView = part(() => import('./projectViews'), 'BriefView')
const SequenceView = part(() => import('./projectViews'), 'SequenceView')
// A derived document's own line, and only its (ADR 0129).
const LineageLine = part(() => import('./LineageLine'), 'LineageLine')
const Shelf = part(() => import('./Shelf'), 'Shelf')
/** The page as it was (S-7): Version history's read lens, fetched when a version is picked,
 *  with `prosemirror-changeset` inside it. */
const VersionLens = part(() => import('./VersionLens'), 'VersionLens')
/** Version history's list (S-14), in the Properties dock's place while it is open, and File ▸
 *  Version history ▸ Name current version's window: each fetched when it is first opened. */
const VersionHistoryPanel = part(() => import('./VersionHistoryPanel'), 'VersionHistoryPanel')
const NameCurrentVersionWindow = part(() => import('./NameCurrentVersionWindow'), 'NameCurrentVersionWindow')
const LimitReasons = lazy(() => import('@/shared/limitReasons'))
const NoAccessWindow = part(() => import('@/pages/share/NoAccessWindow'), 'NoAccessWindow')
/** Find and replace, fetched the first time Find opens (ADR 0129's budget); the bar takes the
 *  caret itself as it appears, so the first ⌘F lands in its field as every later one does. */
const FindReplaceBar = part(() => import('./FindReplaceBar'), 'FindReplaceBar')
// Read Aloud (ADR 0257 VD-7), its reader with it, fetched the first time it opens.
const ReadAloudBar = lazy(() => import('./readAloud/ReadAloudBar'))
/** A material's page and the pane beside the writing: one module, fetched the first time a
 *  material is opened (ADR 0129's budget; ADR 0244). A writer who never opens one never
 *  loads it. */
const MaterialView = part(() => import('./materials/MaterialReader'), 'MaterialView')
const ReadBesidePane = part(() => import('./materials/ReadBesidePane'), 'ReadBesidePane')
/** Materials on a phone (ADR 0247 P2G): the list the project screen pushes (mock 61), a
 *  material's page (mock 63) and the sheet beside the writing (mock 29), drawn in the desk's
 *  page and pane's places. One chunk behind one door, fetched only on a phone. */
const phoneMaterials = () => import('./materials/PhoneMaterials')
const PhoneMaterials = part(phoneMaterials, 'PhoneMaterials')
const PhoneMaterialPage = part(phoneMaterials, 'PhoneMaterialPage')
const PhoneMaterialBeside = part(phoneMaterials, 'PhoneMaterialBeside')
/** Folders in the tree and a page's other language (ADR 0259 point 12): the one door to all of it. */
const folderParts = () => import('./folders/folderParts')
/** The acts on a material's kept file (ADR 0244 §1), fetched the first time one runs. */
const materialFileActsOnDemand = () => import('@/features/session/materialFileActs')
/** The editor's screens under 840 (ADR 0247): each screen's top bar, the panel sheets, and
 *  Word count with its counter, one module fetched only at a phone's or a tablet's width
 *  (ADR 0129's budget), with the stack's history entries (`historyStack.ts`). The desk loads
 *  none of it. */
const touchScreens = () => import('@/pages/phone/editorScreens')
const EditorTopBar = part(touchScreens, 'EditorTopBar')
const ProjectTopBar = part(touchScreens, 'ProjectTopBar')
const SidebarHead = part(touchScreens, 'SidebarHead')
const PanelSheet = part(touchScreens, 'PanelSheet')
const ProjectScreen = part(touchScreens, 'ProjectScreen')
const DocumentWordCount = part(touchScreens, 'DocumentWordCount')
const ScreenLayer = part(() => import('@/shared/phone/historyStack'), 'HistoryLayer')
/** The document's own top bar on a phone, in its three states (the phone design's §6.2),
 *  fetched only at a phone's size. */
const DocumentTopBar = part(() => import('@/pages/phone/documentScreen'), 'DocumentTopBar')
/** A phone's comments (§6.11): the Comments sheet and the box for a new one, fetched the first
 *  time a phone opens them. */
const PhoneComments = part(() => import('@/pages/phone/commentsSheet'), 'PhoneComments')
/** A phone's Properties (§6.12): the Inspector and Craft as rows in a panel sheet, fetched the
 *  first time a phone opens them. */
const PhoneProperties = part(() => import('@/pages/phone/propertiesSheet'), 'PhoneProperties')
/** A phone's Review writing (§6.13): Findings and Rhythm as rows in a panel sheet, and a
 *  finding's bar at the page's foot, fetched the first time a phone opens them. */
const PhoneReview = part(() => import('@/pages/phone/reviewSheet'), 'PhoneReview')

/** The room of a bar that is still being fetched, at the height it will have (`.phone-bar`,
 *  `.tablet-sidebar-head`): without it the page dropped as the bar came, and a tap on a row under
 *  it, in that moment, landed on nothing. A document's page on a phone keeps the room itself. */
const barRoom = (height: string) => <div data-bar-room="" style={{ flex: 'none', height }} />

/** A panel under 840 rises in its sheet; from 840 it is the desk's dock, as it stands. */
function PanelFrame({ sheet, children }: { sheet: { title: string; closeLabel: string; onClose: () => void } | null; children: ReactNode }) {
  if (!sheet) return children
  return (
    <Suspense fallback={null}>
      <PanelSheet title={sheet.title} closeLabel={sheet.closeLabel} onClose={sheet.onClose}>
        {children}
      </PanelSheet>
    </Suspense>
  )
}
import './projectTree.css'
import './brief/brief.css'
import './terms/terms.css'
import './keywords/keywords.css'
import './packaging/packaging.css'
import './deliverables/deliverables.css'
import './publish/publish.css'
import './sequence/sequence.css'
import { ProseCanvas } from './canvas/ProseCanvas'
import {
  OUTLINE_LAYOUT_KEY,
  parseOutlineLayout,
  withColumnShown,
  type OutlineColumnId,
  type OutlineLayout,
  type OutlineSort,
} from './outlineColumns'
import type { RehearsalKind, RehearsalMove } from './teleprompterView'
import { ALL_MARKS_SHOWN, type AnchoredRecordRef, type CanvasMarkVisibility } from './canvas/chrome'
import { CommentMargin, type CommentMarginProps, type CommentsView } from './comments/CommentMargin'
import { CommentDraftsContext, composeDraftKey, createCommentDrafts, holdsWords, replyDraftKey } from './comments/commentDrafts'
import { escapeFrom, inCommentHome } from './comments/commentRelease'
import { answerKey, keyAnswered } from '@/shared/answeredKeys'
import { anchoredChooserRows } from './anchoredRecords'
import { useClosedParts } from './closedParts'
import type { ReadBesidePaneProps } from './materials/ReadBesidePane'
import { ask as askFolders } from './folders/asked'
import { LANGUAGE_PANE, TypeContext, useTypeParts, type TypeActs, type TypePage, type TypeParts } from './typeParts'
import { type MenuBarAction, type MenuBarItem } from './MenuBar'
import { materialName } from './materials/materialName'
import { chooseFiles } from '@/shared/chooseFile'
import { sectionIdAt, useClipboardReadable, type CanvasBodySelection, type ParagraphChange, type ParagraphState } from './canvas/useProseCanvas'
import type { PhoneSectionLine } from './canvas/sectionTools'
import type { PhoneCommentsAt } from '@/pages/phone/commentsSheet'
import type { PhonePropertiesReveal } from '@/pages/phone/propertiesSheet'
import type { CanvasMatch } from './canvas/find'
import type { OpenTerm } from './terms/termPlaces'
import type { PhoneReviewRound } from './findingsModel'
import { prefersReducedMotion, startPulse } from './pulse'
import { PropertiesPanel, isPropertiesTab, type PropertiesTab } from './PropertiesPanel'
import { savedEntry, serverEntry } from './versionHistoryModel'
import type { VersionView } from './VersionLens'
import { isShelfTab, type ShelfTab } from './shelfTabs'
import { useArrangement, useMediaMatch } from '@/shared/useCompactShell'
import { holdKeyboard } from '@/shared/phone/heldKeyboard'
import { errorNotice, infoNotice, partNotLoaded } from '@/features/session/notice'
import type { OutlineFilter } from './outlineFilter'
import { loadSourceNeeds } from './useSourceNeeds'
import type { DraggedSource } from './sourceDrag'
import type { markWords as MarkWords } from './motifUses'
import './editor.css'
import { TIME, when } from '@/shared/when'

/** Motifs, fetched with the first of them (ADR 0129; ADR 0257 VD-16). */
const loadMotifUses = () => import('./motifUses')

/**
 * What one Properties-dock reveal names (ADR 0054, closing B7f): which record or
 * control to reach once the dock is open on the right tab. The first three are the
 * original hand-copied callers, converged; the last two are the marked-range clicks
 * that made a fourth copy due.
 *
 * Precedent: ADR 0013 (workspace law); composite risk, not a verdict risk — see
 * reference/p11-grounding-2026-08-23.md.
 */
type PropertiesRevealTarget =
  // `control`: another control of the part's, by its id; `page`: what a phone shows for it.
  | { kind: 'role'; sectionId: string; control?: string; page?: TypePage }
  | { kind: 'runtime-target' }
  // `reply` (S-9, a comment email's Reply): the card's Reply field takes the caret.
  // A source link's row, that of words that need a source, or a motif's (their ids are their own);
  // `focus` takes the caret to a mark's reason.
  | { kind: 'source-link'; id: string; sectionId: string; focus?: boolean }
  // The Setup/Payoff badge on a marked section's heading (ADR 0133 addendum) — the
  // sixth caller of the one reveal seam, landing on the Promises card.
  | { kind: 'promises'; sectionId: string }
  // The Held Beat badge on a marked section's heading (register row 49) — the
  // seventh caller, landing on the Held Beats card. It self-lights the same way
  // 'comment'/'source-link' do (the card is a `<details>` that may be collapsed, so
  // it has to open itself before anything can be scrolled into view or pulsed).
  | { kind: 'held-beats'; sectionId: string }
  // Edit ▸ Park a worry (ADR 0187) — the EIGHTH caller of the one reveal seam, and the
  // first that lands in Craft rather than Inspector. It self-lights like 'comment' and
  // 'held-beats': the Craft drawer has to switch to its Memory tab before the capture
  // field exists to focus.
  | { kind: 'worries' }

/** How long to let a smooth scroll settle before starting the pulse, when `scrollend`
 *  is unavailable or the target needed no scrolling at all. */
const SCROLL_SETTLE_MS = 320
/**
 * How far the caret keeps from the window's edges on a phone, where the page scrolls the
 * window: under the 48px top bar with 8 to spare, and 8 over the foot (the phone design's
 * §6.2 and §6.5).
 */
const PHONE_PAGE_MARGIN = { top: 56, bottom: 8 } as const

/** Where the page goes once the section an act made or moved is on it (`revealSection`). */
interface PendingReveal {
  id: string
  /** The least scroll, none when it is on screen (ADR 0242 §4, §5), not the section at the top. */
  least?: boolean
  /** A body offset for the caret instead of the heading: where a join's two parts met. */
  at?: number
  /** Where the words that start at `at` end: they are selected, not only reached. */
  to?: number
  /** `at` and `to` are in the section's title (a name's place, ADR 0257 VD-2). */
  title?: boolean
  /** Pulse it once (ADR 0054). A join does not: nothing new appeared. */
  pulse?: boolean
  /** The document the act replaced, for a section that was on the page before it. */
  from?: StudioDocument | null
  /**
   * Leave the caret and the focus where they are: a section moved from the tree or put
   * back from Cuts is shown, never entered (ADR 0242 §5). The element that held the
   * focus gets it back if the move took it away.
   */
  enter?: false
  keep?: Element | null
  /** Where a moved section stood; the reveal waits until it stands somewhere else. */
  fromIndex?: number
}

/**
 * The two words the tree puts after a document's title when a job holds more than one
 * alternative (ADR 0231). They are STATES, which is why they are not the menu rows'
 * labels re-used: a row says what pressing it does ("Set aside"), and this says where
 * the document already stands, so the two are free to be worded apart if either ever
 * needs to be. Neither names a Format — the word for the document itself comes from
 * pack data wherever a sentence needs it (`vocabulary.test.ts`).
 */
const IN_HANDOFF_WORD = 'In the hand-off'
/** A document's word in the tree, and how much of it is approved (ADR 0259 point 3). */
function standingWith(word: string | undefined, approved: readonly PartApproval[] | undefined, formatId: string): { standing?: string } {
  const [yes, of] = approved ? approvedOf(approved, formatFor(formatId)) : []
  const said = [word, of && (yes === of ? 'Approved' : `${yes} of ${of}`)].filter(Boolean)
  return said.length > 0 ? { standing: said.join(' · ') } : {}
}
const SET_ASIDE_WORD = 'Set aside'
/** One empty list, so a document with no comments never re-measures the margin. */
const NO_COMMENTS: readonly RangeComment[] = []

/** A phone heading's ⋯ before its menu has resolved (`builtContextMenu` below). */
const NO_SECTION_MENU: BuiltContextMenu = { label: '', items: [] }

// Docked panel sizes — sensible defaults, clamped, persisted in localStorage so the
// writer's chosen layout survives reloads. The dividers drag within these bounds.
/** From how many documents the tree has a field over it: more than a laptop's window shows at once. */
const LONG_TREE = 20
const LEFT_DEFAULT = 232
const LEFT_MIN = 180
const LEFT_MAX = 360
const RIGHT_DEFAULT = 322
/** The narrowest tablet window whose bar holds Redo as its own button: the width the Inspector
 *  docks from at the defaults (the tablet design's Parts 3.2 and 4.1). Under it Redo is More's
 *  first row (HIG: "Account for narrow, compact, and intermediate window widths"). */
const TABLET_REDO_FROM = 707
const RIGHT_MIN = 260
const RIGHT_MAX = 460
const SHELF_DEFAULT = 200
const SHELF_MIN = 120
const SHELF_MAX = 420
// The materials pane's own width (ADR 0040 §3) — the same drag-and-persist convention
// as the two docks above, its bounds in `materials/besideWidth.ts` with the rule that
// holds it inside the stage (ADR 0244 §3). 416px is 26rem at the root size, matching the
// CSS fallback (`var(--ed-beside-w, 26rem)`) so the very first paint looks the same as
// the default it is about to set.
const LEFT_KEY = 'katib.editor.leftWidth'
const RIGHT_KEY = 'katib.editor.rightWidth'
const SHELF_KEY = 'katib.editor.shelfHeight'
const BESIDE_KEY = 'katib.editor.besideWidth'
const STANDING_KEY = 'katib.editor.standingPane'
// One saved workspace layout (the After Effects / Premiere "Workspaces" idea), stored
// as JSON so a single key holds the whole panel arrangement.
const SAVED_LAYOUT_KEY = 'katib.editor.savedLayout'

/** Catch up's row until Catch up itself is here to say what waits. */
const NOTHING_WAITS: CatchUpInTree = { row: CATCH_UP_ROW, pages: new Set() }

const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n))

/**
 * HOW WIDE THE WRITING RUNS (View ▸ Editor width, N1) — declared in the preferences
 * module and RE-EXPORTED here (N6).
 *
 * N1 shipped it as a menu setting persisted beside the dock widths. N6 found it is the
 * one existing setting that was already a PREFERENCE rather than a layout: it follows
 * the writer's eyes, not any document and not any arrangement of panels. So its home
 * moved to `features/preferences`, where the Preferences window can act on the same
 * state the View menu does, and it is re-exported from here so nothing that already
 * imported it had to move. The stored key and the saved-layout rung are untouched.
 *
 *  · Standard — the studied default, unchanged: 70ch column over a 64ch measure
 *    (Butterick's 45–90, ideal ~66). Nothing about it moves.
 *  · Wide — 90ch over 84ch: Butterick's upper bound, for a big screen or a writer who
 *    wants fewer, longer lines.
 *  · Full — the pane itself, for reading a whole draft at once beside the docks.
 */
export { EDITOR_WIDTHS, isEditorWidth, type EditorWidthId }

/**
 * The saveable panel arrangement: which containers are open, how big they are, and
 * which tab each tabbed container is showing (ADR 0013 — a workspace is the whole
 * arrangement, not just the widths).
 */
export interface LayoutState {
  showNavigator: boolean
  showProperties: boolean
  showShelf: boolean
  leftWidth: number
  rightWidth: number
  shelfHeight: number
  /**
   * Which of the Navigator's auxiliary sections are OPEN under the project tree, and
   * which sections (the tree included) are folded to their header (ADR 0023 addendum).
   * These replaced `navigatorPanel`, which itself replaced `navigatorTab`; a layout
   * saved by either older build is read forward — see `parseSavedLayout`.
   */
  navigatorPanels: readonly NavigatorPanelId[]
  navigatorCollapsed: readonly NavigatorSectionId[]
  propertiesTab: PropertiesTab
  shelfTab: ShelfTab
  /** How wide the writing runs (N1). A layout saved before this reads as Standard. */
  editorWidth: EditorWidthId
  /**
   * How wide the materials pane runs (ADR 0040 §3). A layout saved before this field
   * existed simply has no width in it, so it reads as the studied default rather than
   * being thrown away — the same read-forward rule `editorWidth` already had.
   */
  besideWidth: number
}

/**
 * Is this a panel this dock actually has? Guards what comes back out of a saved layout.
 * `'materials'` stopped being one in ADR 0040's second addendum — a layout saved by an
 * older build that named it simply reads forward as absent (see `readNavigatorPanels`
 * below), never as a crash or a revived dock section.
 */
export function isNavigatorPanel(value: unknown): value is NavigatorPanelId {
  return value === 'cuts'
}

/** The tree is a section too — it collapses, it just cannot be closed. */
export function isNavigatorSection(value: unknown): value is NavigatorSectionId {
  return value === 'tree' || isNavigatorPanel(value)
}

/** Keep the declared dock order and drop anything unknown, duplicated, or misspelled. */
function readNavigatorPanels(value: unknown): readonly NavigatorPanelId[] {
  if (!Array.isArray(value)) return []
  return NAVIGATOR_PANELS.filter((panel) => value.includes(panel))
}

/** A pending manuscript end is usable only while its exact owner and words still exist. */
export function isCurrentPassageTarget(
  document: StudioDocument | null | undefined,
  target: CanvasBodySelection | null,
): target is CanvasBodySelection {
  if (!document || !target || !Number.isInteger(target.start) || !Number.isInteger(target.end)) return false
  const section = document.sections.find((candidate) => candidate.id === target.sectionId)
  return Boolean(
    section && target.start >= 0 && target.end > target.start && target.end <= section.body.length &&
    section.body.slice(target.start, target.end) === target.quote,
  )
}

const readBool = (value: unknown, fallback: boolean): boolean =>
  typeof value === 'boolean' ? value : fallback

const readNum = (value: unknown, fallback: number, lo: number, hi: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? clamp(value, lo, hi) : fallback

/**
 * Read the one saved layout, sizes CLAMPED to the current bounds. Returns null when
 * nothing is saved or the stored value is unusable — a bad/blocked store never throws.
 *
 * The shape GREW when the workspace did (the shelf, the tabs). A layout saved by an
 * older build simply has no shelf in it, so those fields read as today's defaults
 * rather than the writer's saved arrangement being thrown away.
 */
export function parseSavedLayout(value: unknown): LayoutState | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const parsed = value as Record<string, unknown>
  if (
    typeof parsed.showProperties !== 'boolean' ||
    typeof parsed.leftWidth !== 'number' ||
    typeof parsed.rightWidth !== 'number'
  ) {
    return null
  }
  return {
    // `showBinder` is what the left dock was called before it became the Navigator.
    showNavigator: readBool(parsed.showNavigator ?? parsed.showBinder, true),
    showProperties: parsed.showProperties,
    showShelf: readBool(parsed.showShelf, false),
    leftWidth: clamp(parsed.leftWidth, LEFT_MIN, LEFT_MAX),
    rightWidth: clamp(parsed.rightWidth, RIGHT_MIN, RIGHT_MAX),
    shelfHeight: readNum(parsed.shelfHeight, SHELF_DEFAULT, SHELF_MIN, SHELF_MAX),
    // The Navigator's four tabs became one tree plus one panel slot (ADR 0023), and
    // that slot became a STACK of sections (its addendum). A layout saved by either
    // older build is READ FORWARD through the same ladder: the newest field wins; a
    // single `navigatorPanel` becomes a stack of one; a `navigatorTab` naming one of
    // the two lists that kept a panel selects it, and the two the tree absorbed
    // (Sections, Clips) open with the tree alone. Nothing is thrown away or guessed.
    navigatorPanels: Array.isArray(parsed.navigatorPanels)
      ? readNavigatorPanels(parsed.navigatorPanels)
      : isNavigatorPanel(parsed.navigatorPanel)
        ? [parsed.navigatorPanel]
        : isNavigatorPanel(parsed.navigatorTab)
          ? [parsed.navigatorTab]
          : [],
    // Absent in every older layout, which is exactly right: nothing was collapsed
    // before there was anything to collapse.
    navigatorCollapsed: Array.isArray(parsed.navigatorCollapsed)
      ? parsed.navigatorCollapsed.filter(isNavigatorSection)
      : [],
    propertiesTab: isPropertiesTab(parsed.propertiesTab) ? parsed.propertiesTab : 'inspector',
    shelfTab: isShelfTab(parsed.shelfTab) ? parsed.shelfTab : 'findings',
    editorWidth: isEditorWidth(parsed.editorWidth) ? parsed.editorWidth : 'standard',
    besideWidth: readNum(parsed.besideWidth, BESIDE_DEFAULT, BESIDE_MIN, BESIDE_MAX),
  }
}

function readSavedLayout(viewState: KeyValueStore): LayoutState | null {
  try {
    const raw = viewState.get(SAVED_LAYOUT_KEY)
    return raw ? parseSavedLayout(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

function writeSavedLayout(layout: LayoutState, viewState: KeyValueStore): void {
  // A blocked/full localStorage must never break the editor — layout is best-effort
  // (`viewState.set` is already best-effort, see `shared/persistence/studioStorage.ts`).
  viewState.set(SAVED_LAYOUT_KEY, JSON.stringify(layout))
}

function readSize(
  key: string,
  fallback: number,
  lo: number,
  hi: number,
  viewState: KeyValueStore,
): number {
  try {
    const raw = viewState.get(key)
    if (!raw) return fallback
    const n = Number.parseInt(raw, 10)
    return Number.isFinite(n) ? clamp(n, lo, hi) : fallback
  } catch {
    return fallback
  }
}

function writeSize(key: string, value: number, viewState: KeyValueStore): void {
  // A blocked/full localStorage must never break the editor — layout is best-effort.
  viewState.set(key, String(value))
}


/**
 * One control of the status bar's trailing cluster, as DATA (ADR 0137 addendum): the
 * same row renders as the bar's own button while it fits, or as a row of the "More
 * actions" kebab menu when the bar's width forces it to tuck away — one declaration,
 * two faces, so the two can never drift. Every toggle is icon-only (C-055's own
 * convention; the last two text stragglers, Shelf and Findings, resolved when the
 * owner's 2026-08-28 merge folded Findings into an icon-wearing Shelf — ADR 0137
 * addendum, register row 54); a label-as-content face remains supported for the
 * kebab's rows, which always print the words.
 */
interface StatusToggleEntry {
  kind: 'toggle'
  label: string
  /** Hover words when they differ from the label (Shelf's ⌘J). */
  tooltip?: string
  Icon?: ComponentType<{ className?: string; size?: number }>
  pressed: boolean
  disabled?: boolean
  disabledReason?: string
  press: () => void
}
type StatusClusterEntry = StatusToggleEntry | { kind: 'separator'; id: string }

/**
 * The three project views that are COMMANDS (ADR 0137): the subset of `ProjectViewId`
 * with a registry row and a status-bar button of its own. `publish` stays out because
 * `file.publish` and the project bar's trailing control already carry it (F6, C-044);
 * `material` stays out because a material page is one of MANY (the tree's data-driven
 * rows are its home, like `view.readBeside.*`).
 */
export type CommandableProjectView = 'brief' | 'packaging' | 'deliverables'

/**
 * What the editor screen contributes to the app-wide command registry: the state and
 * the callbacks only THIS screen can know about (which docks are open, which lens is
 * on, which section the writer is working in). The shell folds it into the command
 * context, so a menu row, a keyboard shortcut and an on-screen chip are three handles
 * on the same switch. In the library it is simply absent, and every editor-only
 * command greys out.
 */
export interface EditorCommandBridge {
  /** The open type's own rows for the menus (`typeParts.ts`), which the shell reads as it reads
   *  every contributed row. */
  typeRows?: readonly unknown[]
  /**
   * The section the writer is working IN — what the section commands act on. `reel`
   * rides along because Edit ▸ Mark for reel has to say which way it will flip.
   *
   * `hasContent` replaces the live `body` string (ADR 0153): the ONE consumer
   * repo-wide (`commands.ts`'s `edit.addTake` enabled check) only ever asked "does
   * this section have real words yet", never the text itself — and exposing the live
   * string forced this whole bridge to be rebuilt, with ~15 fresh closures, on every
   * keystroke, since the body changes every keystroke and a boolean does not (except
   * on the one keystroke that first fills or last empties a section). Each retained
   * bridge generation pinned its whole render scope — the measured ~6.5 KB/keystroke
   * leak of the 2026-08-31 memory investigation.
   */
  /** `stays` says why the one with this job cannot be removed or joined (`SectionSlot.stays`). */
  selectedSection: { id: string; title: string; hasContent: boolean; reel: boolean; stays?: string } | null
  /** What a part of the open document is called where that is not a section (`Format.part`). */
  partWord?: string
  /** Is the left Navigator dock open (Sections · Materials · Cuts)? */
  showSections: boolean
  showProperties: boolean
  /** Is the bottom shelf open (Findings · Rhythm)? */
  showShelf: boolean
  hasSavedLayout: boolean
  focusLens: boolean
  /** The Outline (ADR 0250): every section as a row of a table, in place of Skim and Coverage. */
  outlineLens: boolean
  /** The Reels lens — read only what is marked for a reel (surface brief 002). */
  reelsLens: boolean
  /**
   * The Outline's ticked columns (View ▸ Outline columns, ADR 0250), and the tick itself.
   * Optional, like `commentsView`: a bridge without them (a test's) shows none ticked.
   */
  outlineColumns?: readonly OutlineColumnId[]
  toggleOutlineColumn?: (id: OutlineColumnId) => void
  /** Is the teleprompter lens up (ADR 0036 §1)? */
  prompterLens: boolean | RehearsalKind
  /** Is the Preview lens up — the script played through as a video mockup (ADR 0074)? */
  previewLens: boolean
  /** Is Side by side up — the job's alternatives read against each other (ADR 0232)? */
  sideBySideLens: boolean
  /**
   * Which anchored kinds the manuscript is drawing (View ▸ Marks, N1). Show/hide only:
   * a mark that is not drawn is still a record, still counted, still reachable, and the
   * command that made it is still enabled.
   */
  marks: CanvasMarkVisibility
  setAllMarks: (shown: boolean) => void
  toggleMark: (kind: keyof CanvasMarkVisibility) => void
  /**
   * How many comment cards the page shows at once (View ▸ Comments; ADR 0237 C-4): every
   * card beside its words, each an icon, or none. "hide" is `marks.comments` off — the one
   * flag View ▸ Marks' All and None still set — so hiding the cards hides the fill with them.
   */
  commentsView?: 'expand' | 'minimize' | 'hide'
  setCommentsView?: (view: 'expand' | 'minimize' | 'hide') => void
  /**
   * The shot list's own pack label ('Shot list' where the pack declares no other) —
   * what the View ▸ Marks row for shot passages is called (ADR 0054). The same value
   * the tree row already shows, resolved here because only this page holds the
   * deliverables profile; a label hardcoded in `commands.ts` would be the one surface
   * that stopped following the pack (ADR 0002).
   */
  shotListLabel: string
  /** How wide the writing runs (View ▸ Editor width, N1). */
  editorWidth: EditorWidthId
  setEditorWidth: (width: EditorWidthId) => void
  /** How big the reading/writing text is (View ▸ Text size, ADR 0057). */
  textSize: TextSizeId
  setTextSize: (size: TextSizeId) => void
  /**
   * Add a section and REVEAL it. It is on the bridge so the Edit-menu row, the palette,
   * the per-section "+" and the button at the foot of the page all take one route — the
   * page is the only place that knows how to scroll, focus and pulse (N1).
   */
  addSection: (afterId?: string, role?: string) => void
  /**
   * Divide the section at the writer's caret (ADR 0166). Like `addBreathMark` it needs
   * no selection, only a place in the writing, so the registry gates it on
   * `selectedSection` and the provider refuses an impossible offset with its own notice.
   */
  /** The window that sends some of the project's pages as one link (ADR 0259 point 3). */
  sendPage?: () => void
  splitSection?: () => void
  /** The same cut, with an empty section standing between the two halves (ADR 0166). */
  insertSectionHere?: () => void
  /** Put the section back together with the one after it (ADR 0166) — split's inverse. */
  joinWithNext?: () => void
  /**
   * The section a join would take in, or null when the writer is in the last one. It
   * carries the TITLE because the menu row names it: a row that says which section it
   * will absorb is the row a writer can trust (`menu-ordering-and-command-names.md`).
   */
  nextSection?: { id: string; title: string; stays?: string } | null
  /** The section before the selected one, or null in the first: what Move up needs. */
  previousSection?: { id: string; title: string } | null
  /** Move the section the writer is in one place up or down (ADR 0242 §5). */
  moveSection?: (direction: 'up' | 'down') => void
  toggleSections: () => void
  toggleProperties: () => void
  toggleShelf: () => void
  /**
   * Is the WRITING what the middle is showing? False while a project view (Brief,
   * Packaging, Deliverables, a material's page) fills it — the manuscript is hidden
   * then, not unmounted. Since ADR 0137 this is no longer anything's ENABLED condition:
   * a lens toggle called while a project view is up clears the view on its way (the
   * go-there contract below). It remains the pressed/checked fact — a lens is only
   * "showing" when the manuscript it draws is.
   */
  manuscriptOnScreen: boolean
  /** The open document's page is its Format's own (`Format.ownPage`), so no reading of the writing applies. */
  ownPage?: boolean
  /**
   * Which project views this project's TYPE declares (ADR 0137) — the SAME pack data
   * the Navigator tree reads to decide whether each row exists at all (`rootNodes`,
   * the packaging/deliverables profiles), so the `view.brief`/`view.packaging`/
   * `view.deliverables` commands and the status bar's view rail can never offer a
   * destination this kind of project does not have (feature-availability-is-data,
   * ADR 0002). Optional like the other post-F5 fields: an absent value reads as
   * "declares none", the conservative default.
   */
  projectViews?: { brief: boolean; packaging: boolean; deliverables: boolean }
  /**
   * The commandable project view filling the centre now, or null — the three view
   * commands' checked/pressed fact, the complement of `manuscriptOnScreen` (one
   * `projectView` state, two projections). Hand off and a material's page report null
   * here: they have their own controls (`file.publish`; the tree), not these three.
   */
  projectViewOnScreen?: CommandableProjectView | null
  /**
   * THE CULL, AS ONE FACT (ADR 0231) — where the OPEN document stands in the hand-off,
   * and the two acts that move it.
   *
   * It is one object rather than four bridge fields because the four answers are one
   * reading and must never be half-stale: a row that knew the document was set aside but
   * not that the live one had changed would grey the wrong way for one render.
   *
   * Optional, like every post-F5 field here: absent means this kind of project declares
   * no live document, so every document it holds goes in the hand-off, and the three
   * rows grey with that reason rather than vanishing (ADR 0013).
   */
  handoff?: {
    /** The pack's own word for a document of the live Format — the Format's label. */
    word: string
    /** Is the open document one of the alternatives at all — of the live Format? */
    ofLiveFormat: boolean
    /** Is the open document the one that goes in the hand-off? */
    live: boolean
    /** Has the writer set the open document aside? */
    aside: boolean
    /** Put the open document in the hand-off. */
    use: () => void
    /** Set the open document aside, or bring it back. */
    setAside: (aside: boolean) => void
  }
  /**
   * Go to one project view — the three commands' one run seam (ADR 0137). Clears any
   * deliverable child selection the way the tree's own `open-view` action does; asked
   * for the view already showing, it goes back to the script instead — the same
   * second-press-goes-home answer the tree's active-document row and the Findings
   * toggle already ship.
   */
  showProjectView?: (view: CommandableProjectView) => void
  /**
   * ONE LEVEL UP, AND WHAT IT IS CALLED (F6, C-045) — the exact action the project bar's
   * leading control runs, so `View ▸ Back to …`, the command palette and the button can
   * never mean three different things (ADR 0013: the registry is the one wiring seam).
   *
   * It is on the bridge rather than being a second implementation in `commands.ts`
   * because only this page knows what is showing in the middle. `accessibleName` is the
   * whole sentence — the menu row's label, and the button's `aria-label`.
   */
  back: { label: string; accessibleName: string; go: () => void }
  toggleFocusLens: () => void
  /** Turning the Outline on turns Reels off — they both replace the page. */
  toggleOutlineLens: () => void
  /** …and the mirror image: turning Reels on turns the Outline off. */
  toggleReelsLens: () => void
  togglePrompterLens: () => void
  /** The Teleprompter, its timings rehearsed (ADR 0257 VD-8) or the read recorded (VD-9). */
  rehearse?: (kind: RehearsalKind) => void
  /** Turning Preview on puts whichever other read lens was up away (ADR 0074). */
  togglePreviewLens: () => void
  /** The open page and the same one in the other language, side by side (ADR 0259 point 12): null for a page
   *  that has none. */
  languages?: { showing: boolean; toggle: () => void } | null
  /** And again for Side by side — one lens up at a time, whichever door it came through. */
  toggleSideBySideLens: () => void
  defaultLayout: () => void
  hidePanels: () => void
  saveLayout: () => void
  restoreLayout: () => void
  /** Open the document's name as a field where it is shown (File ▸ Rename…). */
  rename: () => void
  /**
   * Open Craft ▸ Memory and put the caret in the worry-capture field (Edit ▸ Park a
   * worry, ADR 0187). It lives on the bridge for `rename`'s reason one line up: only the
   * editor screen has a dock to open and a field to focus.
   */
  parkWorry?: () => void
  /** Open the shelf on Findings and run the writing checks (Tools ▸ Review writing). */
  review: () => void
  /** Open Version history in the Properties dock's place (File ▸ Version history ▸ See version history). */
  versionHistory: () => void
  /** File ▸ Version history ▸ Name current version: its window. */
  lockDraft: () => void
  findReplace: () => void
  findInProject?: () => void
  /** Every line the writer has written, beside the page (`oldLines/`, ADR 0262). */
  searchWriting?: () => void
  /** Read Aloud (View ▸ Read Aloud; ADR 0257 VD-7), and whether its controls are up. There only
   *  for a Format that states a pace to be spoken at (`statesAPace`, pack data). */
  readAloud?: false | { on: boolean; toggle: () => void }
  /** Whether this Format declares the Held Beats lane. */
  heldBeatsDeclared: boolean
  /**
   * Whether this Format declares the Promises lane (ADR 0149 phase 2b — capability
   * follows the format, register row 55a). Gates the two Marker commands and the
   * Inspector's Promises group the same way `heldBeatsDeclared` gates Held Beats: a
   * Thread declares neither `'promises'` nor `'held-beats'`, so both grey with a reason
   * rather than acting on a format the mechanism does not belong to. Optional like
   * `spokenSurface` below: an absent bridge (or an older test fixture) reads as "not
   * declared", the conservative default — never as "every format has promises".
   */
  promisesDeclared?: boolean
  /** The same of the Motifs lane (ADR 0257 VD-16): a phrase's returns are timed, so only a Format that is spoken declares it. */
  motifsDeclared?: boolean
  /** The same of Takes, which every Format declares but a show's own pages (ADR 0238): absent reads as declared. */
  takesDeclared?: boolean
  /** Whether this Format declares the Threads lane (ADR 0149 phase 2b). Gates the Inspector's Threads group; short-video excludes `'threads'`. Optional, same conservative default as `promisesDeclared`. */
  threadsDeclared?: boolean
  /** Whether this Format can have its sections MARKED as Shorts and promoted (ADR 0149 phase 2b — `Format.reelCapable`, only the Video script). Gates "Mark as a Short", Promote-to-Short and the Inspector's Short row. Optional, same conservative default. */
  reelCapable?: boolean
  /**
   * Whether this Format declares the teleprompter READ (ADR 0169) — `previewLenses`
   * containing `'preview.teleprompter'`, which the Video script and the Short declare and
   * no text Format does. That list is pack data written for exactly this and read by
   * nothing until now; gating on it is what stops the Teleprompter lens opening prompter
   * type over a newsletter. Optional, with the same conservative absent-is-false default
   * `spokenSurface` takes.
   */
  prompterDeclared?: boolean
  /**
   * Whether this Format declares a VIDEO FRAME (ADR 0169) — `Format.aspectRatio`, whose
   * own doc comment already says a Format with no video frame (a newsletter, a thread)
   * omits it. It says WHICH frame Preview draws, the video mockup rather than an ad
   * card; what it no longer decides is whether Preview is reachable at all, which is
   * `previewFrameDeclared` below (ADR 0233). Optional, same conservative default.
   */
  videoFrameDeclared?: boolean
  /**
   * Whether this Format declares ANY frame to preview (ADR 0233) — the video frame
   * above, or one of the ad cards a Format names in `previewLenses` and
   * `previewFrameFor` resolves. This is what the Preview row and the Preview chip gate
   * on; `videoFrameDeclared` stays beside it because the canvas still has to choose
   * WHICH lens to mount, and that is a different question from whether to grey.
   * Optional, same conservative absent-is-false default.
   */
  previewFrameDeclared?: boolean
  /**
   * Whether this kind of PROJECT declares a live document Format (ADR 0231's
   * `liveDocumentFormatId`, read through `liveDocumentFormatFor`) — the one fact Side by
   * side needs, because a job with no live Format has no set of alternatives to read
   * against each other: it hands off every document it holds. Unlike the three above it
   * is a fact about the project TYPE rather than the open document's Format, which is
   * why it is its own field and not folded into `handoff` (that one also answers "where
   * does the OPEN document stand", and goes null with no document open). Optional, with
   * the same conservative absent-is-false default.
   */
  liveDocumentDeclared?: boolean
  /**
   * THE SAME DECLARATIONS, ANSWERED FOR THE WHOLE JOB (ADR 0002; the surface audit of
   * 2026-09-25). `spokenSurface` and `deliverableNodeIds` in this bridge say what the
   * OPEN DOCUMENT carries and decide whether a row is live. These say what this KIND OF
   * PROJECT can carry at all — any Format its type seeds, offers from scratch or derives
   * into, and any document it already holds (`formatsOfProjectType`) — and decide whether
   * the row EXISTS: a part a project type does not have is not shown, where a part the
   * open document cannot use right now is greyed with its reason (ADR 0047). The
   * registry reads them through `visible`, so the toolbar's icon, the Insert row, the
   * right-click row and the palette row leave together.
   *
   * Optional, and absent reads as SHOWN — the opposite default from the flags above, on
   * purpose: hiding is the exception (ADR 0013), so a bridge written before this field
   * keeps every row it had.
   */
  job?: {
    /** Does any Format this job holds or can hold have a spoken read? */
    spokenSurface: boolean
    /** Can any of them mark a section as a Short (`Format.reelCapable`)? */
    reelCapable: boolean
    /** Is any of them read off a prompter (`'preview.teleprompter'` in `previewLenses`)? */
    prompterDeclared: boolean
    /** Does any of them declare a frame to preview in — a video frame or an ad card? */
    previewFrameDeclared: boolean
    /** Does any of them declare the Held Beats lane? */
    heldBeatsDeclared: boolean
    /** Every deliverable node this job's TYPE declares, unfiltered by Format. */
    deliverableNodeIds: readonly string[]
  }
  /**
   * What a sentence calls the open document — "script", "message", "web page"
   * (`documentWordFor`, pack data). Read by every
   * row that names the document in prose, so none of them says the video's word to a
   * copywriter. Optional: an absent bridge falls back to the open document's source role
   * in prose case, which in the library is the default production's own.
   */
  documentWord?: string
  /** Open the one Inspector composer used by button, menu and palette. */
  addHeldBeat: () => void
  /** Add a comment to a valid selected manuscript body range. */
  addComment?: () => void
  canAddComment?: boolean
  /**
   * Turn one of the seven formatting/delivery marks on or off (ADR 0035, ADR 0091).
   * Unlike the three ANCHORED actions this one is live on a selection that CROSSES a
   * section break too: each section keeps its own spans over its own string, so there
   * is nothing a boundary can break.
   */
  toggleFormatMark?: (kind: TextMarkKind) => void
  /** Clear text formatting (ADR 0245 §3): all seven kinds off, live on `canFormat` too. */
  clearTextFormatting?: () => void
  canFormat?: boolean
  /**
   * Cut, Copy, Paste, Delete and Select All (`the-edit-menu.md`, `the-text-context-
   * menu.md`, ADR 0237). `hasSelection` is stricter than `canFormat` above — a bare
   * caret cannot be cut, only a real range (a cross-section one included) — and gates
   * Cut, Copy and Delete alike; `canPaste` is a feature check on this browser's own
   * Clipboard API, not a promise the read will succeed (`useProseCanvas.ts`'s
   * `canReadClipboard`). Optional, the same conservative-default shape as `canFormat`:
   * an absent bridge greys every one of the five rows.
   */
  hasSelection?: boolean
  canPaste?: boolean
  cut?: () => void
  copy?: () => void
  paste?: (plain?: boolean) => void
  deleteSelection?: () => void
  selectAll?: () => void
  /**
   * Whether this Format's editor surface is a spoken read (ADR 0091) — the gate for the
   * Emphasis mark, a delivery aid with no purpose where nothing is read aloud. The same
   * `editorSurface === 'teleprompter'` condition `publish.ts` already gates the
   * teleprompter script/chapters/shot list on. Optional like `canFormat` above: the
   * registry treats an absent bridge (or an older test fixture) as "no spoken surface",
   * the conservative default — never as "every format may emphasise".
   */
  spokenSurface?: boolean
  /**
   * The rows that set a paragraph: its direction (ADR 0175), which Arabic it is in and
   * "Do not check" (ADR 0257 VD-18). `paragraph` is what the caret's paragraph carries, and
   * its `available` is the real condition: a BODY paragraph in reach, since the document
   * title and a section heading are not paragraphs and carry none of the three. Optional
   * like `canFormat`: an absent value greys the rows.
   */
  paragraph?: ParagraphState
  setParagraph?: (settings: ParagraphChange) => void
  /** True when a valid selection exists AND this project declares deliverables. */
  canAddScreenNote?: boolean
  /**
   * The Deliverables child nodes THIS document's Format actually carries, by id
   * (ADR 0169) — the project type's declared list filtered by what each node says it
   * needs. The registry reads it so a View ▸ Marks row for an anchored kind can grey on a
   * Format that has no such deliverable, rather than offering to show marks that can
   * never exist. Optional, with the same conservative default the flags above take: an
   * absent bridge reads as an empty list.
   */
  deliverableNodeIds?: readonly string[]
  addOnScreenText?: () => void
  addQuoteCard?: () => void
  /** True when a valid selection exists AND this project declares a shot list. */
  canAddShotRow?: boolean
  addShotRow?: () => void
  /** True when a valid selection exists AND this project declares translations — the real
   *  condition for the do-not-translate mark (LEX-037, ADR 0072). */
  canAddDoNotTranslate?: boolean
  addDoNotTranslate?: () => void
  /**
   * Is there ANY Arabic in this manuscript (ADR 0174)? The gate on the six Arabic
   * operations, and the real condition for them — not a project type and not a pack
   * declaration. Optional like the other post-F5 fields: an absent value reads as "no
   * Arabic", the conservative default, so an older fixture greys the rows rather than
   * offering an operation over words that are not there.
   */
  hasArabic?: boolean
  /**
   * Add the selected words to the project's own names and terms (ADR 0186).
   * `canAddToTerms` is the real condition and it is deliberately the plainest one in this
   * bridge: a run of words chosen in a section's body. It is not gated on a language, on
   * a project type, or on anything having flagged the word — a writer's own name is a
   * writer's own name in either language, and in English nothing ever flags it.
   */
  canAddToTerms?: boolean
  addToTerms?: () => void
  /**
   * Run one Arabic operation over the selection, or over the whole script when nothing
   * is selected. The page owns this rather than the registry because only the page can
   * read the live selection.
   */
  runArabicOperation?: (op: ArabicOperationId) => void
  /** True when a valid manuscript selection exists — the gate for placing a pronunciation
   *  guide at a word's first mention (ADR 0073). Universal to any spoken script, so it is
   *  NOT gated on any deliverable node the way do-not-translate is. */
  canAddPronunciation?: boolean
  addPronunciation?: () => void
  /**
   * Place a breath mark at the writer's caret (ADR 0091 piece 2) — a POINT, so unlike
   * `canAddPronunciation` this needs no selection, only a section to have a caret in
   * (`selectedSection`) plus the same spoken-surface gate emphasis uses.
   */
  addBreathMark?: () => void
  /** Begin an exact source-passage pointer from a valid manuscript selection. */
  linkSourcePassage?: () => void
  canLinkSourcePassage?: boolean
  /** Mark the selected words as needing a source (ADR 0257 VD-15). */
  markSourceNeed?: () => void
  /** Mark the selected words as a motif (ADR 0257 VD-16). */
  markMotif?: () => void
  /**
   * Show one Material in the pane beside the writing, or close the pane when it already
   * shows that one (ADR 0244 §3: the pane shows one material).
   */
  readBeside?: (materialId: string) => void
  /** Open or close the pane: the Materials button and its View row. */
  toggleBesidePane?: () => void
  /** Does the pane show a material, so the button and the View row show pressed/checked. */
  besidePaneOpen?: boolean
  /** Does the pane show this Material right now: the per-material menu rows' tick. */
  isBeside?: (materialId: string) => boolean
  /**
   * The material a right-click just picked in the tree (ADR 0040 second addendum) —
   * `edit.openMaterial`, `edit.removeMaterial` and `view.readBesideMaterial` act on
   * this, the same "acts on what the page last picked" shape `selectedSection` already
   * gives the section commands. Null until a material row is right-clicked.
   */
  selectedMaterial?: { id: string; title: string } | null
  /** Open one Material's own full page in the Centre (ADR 0031). */
  openMaterial?: (materialId: string) => void
  /** Delete it for good, which asks first; absent for anyone but the project's owner (C9-4). */
  deleteForGood?: (materialId: string) => void
  /** True when this project's TYPE declares a publish recipe (ADR 0027). */
  canPublish?: boolean
  /** Why it cannot, in the words the bar's button has. */
  publishWhyNot?: string
  /** Open the Publish view — File ▸ Publish. */
  publish?: () => void
}

interface EditorPageProps {
  /**
   * Hand this screen's commands up to the shell (and null on the way out). Optional so
   * the editor still stands on its own in a test.
   */
  onCommandBridge?: (bridge: EditorCommandBridge | null) => void
  /**
   * How a right-click becomes a menu (N5). The page knows WHERE the pointer is; only
   * the shell can turn that into rows, because only the shell holds the command
   * context. Optional for the same reason as the bridge — without it the studio simply
   * shows the browser's own menu everywhere, which is what it did before N5.
   */
  contextMenu?: ContextMenuSeam
  /** Opens a project through the server, at a document (S-6b): where a prep sheet's place in one
   *  leads (ADR 0257 VD-20). */
  onOpenShared?: (sharedId: string, documentId: string) => void
  /** The person signed in, whose account's projects this device has copies of. */
  personId?: string | null
}

/**
 * The `main` landmark's name for the project stage (F6, C-050) — `projectViewTitle`'s
 * own name, plus the active deliverable CHILD's own name when one is open, so the
 * landmark says what is actually SHOWING rather than only its container (P10, ADR
 * 0096). Without this, a deliverable child's own page (e.g. "On-screen text", its own
 * `<h2>`) announced only "Deliverables" to the landmark — correct for the overview, but
 * a step behind once a child is open, the one sub-surface below Deliverables that has
 * no `ProjectViewId` of its own to look up. `projectViewTitle` itself stays scoped to
 * the five `ProjectViewId`s (unchanged); the gap is closed here, at the one seam that
 * already owns the swap, using the same `Deliverables ▸ …` shape this file's own
 * notices already use for the identical parent/child pair (e.g. `Added under
 * Deliverables ▸ ${where}.`).
 */
function projectStageLabel(
  view: ProjectViewId,
  activeDeliverableId: string | null,
  deliverablesProfile: DeliverablesProfile | null,
  typeParts: TypeParts | null | undefined,
): string {
  if (isTypeView(view)) return typeParts?.views?.[view]?.title ?? ''
  if (view === 'deliverables' && activeDeliverableId !== null && deliverablesProfile) {
    const child = deliverableNodeFor(deliverablesProfile, activeDeliverableId)
    if (child) return `${projectViewTitle(view)} > ${child.label}`
  }
  return projectViewTitle(view)
}

/**
 * The editor — the non-modal, one-continuous-page writing surface (ADR 0003), laid out
 * as the familiar creative-studio DOCKED WORKSPACE and, since ADR 0013, in exactly four
 * containers with hard budgets, so nothing new ever has to become "another tab":
 *
 *  · left    — NAVIGATOR: the lists you jump to (Sections · Materials · Cuts).
 *  · centre  — MANUSCRIPT: the writing, always visible, carrying nothing but the page.
 *  · right   — PROPERTIES: what is selected, and time (Inspector · History).
 *  · bottom  — SHELF: what runs along the piece (Findings · Rhythm).
 *
 * Every container collapses and resizes, and the arrangement can be saved (View ▸ Save
 * current layout). The writing never moves out of reach.
 */
/**
 * What the job-wide findings are read against (ADR 0193) — the pack's answers, resolved
 * once and handed to core, which knows nothing about campaigns.
 */
interface JobPlan {
  observations: readonly JobObservationId[]
  documents: readonly { id: string; title: string }[]
  sourceDocumentId: string
  laneRole?: string
  proofRole?: string
  words: JobWords
}

/**
 * Where a file dragged in from the computer would land as a material (ADR 0244 §2): on
 * the Navigator's Materials row or one of its materials, or on the pane beside the
 * writing; anywhere else on the project where its type reads files, and otherwise nowhere. Read from the handles the tree and the pane already
 * carry, as the page's one right-click handler reads them. Only a drag carrying files
 * counts (the tree's own reorder drag carries text), and a browser keeps the files
 * themselves unreadable until the drop, so this asks only whether there are some.
 */
function fileDropTarget(event: ReactDragEvent): 'materials' | 'pane' | 'project' | null {
  if (!Array.from(event.dataTransfer?.types ?? []).includes('Files')) return null
  if (!(event.target instanceof Element)) return null
  if (event.target.closest('.mr-pane')) return 'pane'
  return event.target.closest('[data-materials-branch], [data-tree-material-id]') ? 'materials' : 'project'
}

/** A new comment's text, whom it mentions, and whom it asks. */
type SaidInTheBox = Parameters<CommentMarginProps['onCompose'] & {}> extends [unknown, ...infer Said] ? Said : never

export function EditorPage({ onCommandBridge, contextMenu, onOpenShared, personId }: EditorPageProps) {
  const {
    activeDocument,
    activeFormat,
    activeProject,
    savedTick,
    nameProject,
    deleteProject,
    documents,
    openDocument,
    closeDocument,
    setSequenceStep,
    dirty,
    unsaved,
    saving,
    editSection,
    reorderSections,
    addSection,
    splitSection,
    joinSectionWithNext,
    removeSection,
    setStatus,
    projectMaterials,
    addMaterial,
    materialSeam,
    editMaterial,
    removeMaterial,
    addMaterialSource,
    editMaterialSource,
    moveMaterialSource,
    removeMaterialSource,
    linkMaterial,
    unlinkMaterial,
    linkMaterialPassage,
    unlinkMaterialPassage,
    markMaterialPassage,
    unmarkMaterialPassage,
    insertMaterialPassage,
    reattachMaterialPassage,
    wordCount,
    runtimeMinutes,
    twoClocks,
    crashRestore,
    lastSavedAt,
    liveSaveState,
    liveSaveDetail,
    versions,
    cuts,
    restoreCut,
    showNotice,
    addRangeComment,
    applyDocumentOperation,
    addHeldBeat: addHeldBeatWithIntention,
    editPackaging,
    editDeliverables,
    editProjectBrief,
    importProjectBrief,
    projectBrief,
    confirmReadBack,
    editProjectTerms,
    renameTermEverywhere,
    renameKeywordEverywhere,
    renameDocument,
    save,
    readJobKeywords,
    loadTheJob,
    projectTerms,
    jobConstraints,
    readDocument,
    promisesKeptElsewhere,
    addTranslation,
    removeTranslation,
    setTranslationLanguage,
    setTranslationRegister,
    setTranslationNumerals,
    setTranslationSection,
    markTranslationReviewed,
    setTranslationNote,
    setTranslatorNote,
    addScreenNote,
    editScreenNote,
    setScreenNoteHold,
    pullScreenNoteSourceQuote,
    removeScreenNote,
    addShotRow,
    editShotRow,
    removeShotRow,
    addDoNotTranslate,
    removeDoNotTranslate,
    addPronunciationAnchor,
    addBreathMark,
    removeBreathMark,
    // The alternates, for the Shelf's new Takes lane (N5). They live in their own
    // store rather than on the document, which is exactly why they had no
    // document-wide view before now.
    takes,
    // The stale guard's jump, waiting for this page (ADR 0038).
    pendingComparison,
    clearPendingComparison,
    // A comment a link named (S-9), waiting for this page.
    pendingComment,
    clearPendingComment,
    // Which alternative goes in the hand-off, and which are set aside (ADR 0231) —
    // resolved once in the provider, read here by the tree, the hand-off's scope, the
    // job plan and the three File-menu rows.
    liveDocument,
    useDocumentInHandoff,
    setDocumentAside,
    changeProject,
    // The open document's shared project, if it is in one: its versions are the server's too (S-7).
    liveRole,
    pagesLimit,
    liveWithoutAccount,
    // The language the project is set to (ADR 0243 §1): the status bar's word, and the
    // hand-off's first Delivery language.
    projectLanguage,
    openedAsProject,
    homeShown,
  } = useStudio()
  const scriptVariety = scriptVarietyOf(projectLanguage)
  // The one storage door (T1-8, ADR 0235 §4) — the writer's own view state (docked
  // panel sizes, the saved layout) and the crash backup's read side, both reached
  // through it instead of `localStorage`/`@/shared/persistence/crashBackup` directly.
  const { viewState, crashBackup, documents: ownDocuments, live } = useStudioStorage()

  // The writer's own settings (N6): how wide the writing runs, what right-click does in
  // the manuscript, and the pace every clock on this page counts at.
  const { preferences, setPreferences, pace } = usePreferences()

  // The live document for CALL-TIME readers (ADR 0153, Unit 2): `activeDocument` is a
  // fresh object every keystroke, so a callback that lists it as a dep only to read it
  // when eventually invoked is re-minted every keystroke — and any such callback on the
  // command bridge's deps rebuilt the whole bridge, whose retained generations were the
  // measured per-keystroke leak. Event-time readers take the CURRENT document through
  // this ref instead (an idempotent latest-value assignment; the same discipline
  // `useProseCanvas`'s wiringRef already follows).
  const activeDocumentRef = useRef(activeDocument)
  activeDocumentRef.current = activeDocument

  /**
   * The job as ADR 0193's reading needs it, kept in a ref for exactly the reason
   * `activeDocumentRef` is: `runChecksNow` and Tools ▸ Review's bridge row must not be
   * re-minted on every keystroke for a read that happens only when the writer asks.
   * Filled from pack data below, once the job's documents and Formats are resolved.
   */
  const jobPlanRef = useRef<JobPlan | null>(null)

  // The project you are inside, resolved to its TYPE (DATA, ADR 0023). A project with
  // no recorded type — every project made before types existed — resolves to the plain
  // type, so it shows only the nodes it really has and nothing on disk is rewritten.
  // THE TYPE'S OWN PARTS OF THE PAGE (`typeParts.ts`): this page's one opening for them.
  const studio = useStudio()
  const studioRef = useRef(studio)
  useEffect(() => {
    studioRef.current = studio
  })
  const activeProjectType = useMemo(
    () => {
      const type = projectTypeFor(activeProject ? projectTypeIdOf(activeProject) : null)
      return pagesLimit?.type(type, activeProject, documents) ?? type
    },
    [activeProject, pagesLimit, documents],
  )
  // A Format whose page is its own brings its parts too (`Format.ownPage`), whatever the project.
  const asNote = namedByFirstLine(activeFormat, activeProject)
  const drawnBy = activeFormat?.drawnBy ?? (asNote ? activeProjectType.draws : undefined)
  const ownParts = useTypeParts(activeProjectType.partsId, activeFormat?.ownPage, drawnBy, activeFormat?.sentAs)
  const [over, showOver] = useState<string | null>(null)
  const [joined, setJoined] = useState<readonly ((parts: TypeParts | null) => TypeParts)[]>([])
  /** What a type that keeps facts has of them, in a project of such a type alone (`facts/factParts.ts`). */
  const keepsFacts = activeProjectType.rootNodes.includes('facts')
  const [withFacts, setWithFacts] = useState<{ parts: (parts: TypeParts | null) => TypeParts } | null>(null)
  useEffect(() => {
    if (keepsFacts && !withFacts) void import('./facts/factParts').then((facts) => setWithFacts({ parts: facts.withFacts }), () => showNotice(partNotLoaded()))
  }, [keepsFacts, withFacts, showNotice])
  const typeParts = useMemo(
    () => ownParts === undefined ? ownParts : [...(keepsFacts && withFacts ? [withFacts.parts] : []), ...joined].reduce<TypeParts | null>((parts, join) => join(parts), ownParts),
    [joined, ownParts, keepsFacts, withFacts],
  )
  /**
   * What the chrome CALLS the project you are inside — the resolved record's own current
   * name, never a constant.
   *
   * Both sites that print this used to read `activeProject?.title ?? DEFAULT_PROJECT_TITLE`,
   * so a document whose stored `projectId` named a deleted project got the hardcoded
   * word "Writing" — wrong outright once the writer had renamed the fallback, and
   * dishonest in general, because the page was naming a place from a constant rather
   * than from the project the document actually resolves to. `StudioProvider` now
   * resolves that fallback itself (the same `?? fallback` rule core's
   * `groupDocumentsByProject` applies), so the record is always real here and its title
   * is the true one. The `??` survives only because the type admits null in the library,
   * where this page is not mounted at all.
   */
  const activeProjectTitle = activeProject?.title ?? DEFAULT_PROJECT_TITLE
  /** THE NOTEBOOK (ADR 0262): a page in it stands by itself, and a note's name is its first line. */
  const inHome = activeProject !== null && isHomeProject(activeProject)
  // Where this project publishes, as DATA declared by its type (ADR 0024) AND by the open
  // document's own Format (ADR 0169). Null for a project type with no declared
  // destination — such a project shows no Packaging node, because there would be no
  // limits, rules or surfaces behind it — and null again for a document whose Format
  // does not declare packaging FOR that destination. That second half is what keeps a
  // Newsletter, Thread or Article cut from a script out of the YouTube Packaging record:
  // it is the video that has a thumbnail, tags and a pinned comment, not the newsletter.
  const packagingProfile = useMemo(
    () => packagingProfileForDocument(activeProjectType.packagingProfileId, activeFormat),
    [activeProjectType, activeFormat],
  )
  // The Format's own name for each section role, so the outline can say what a beat IS
  // beside what it is called. Built here, from the pack, through the one function that
  // already owns that answer (`roleLabel`), so the tree model needs no vocabulary of
  // its own and the outline can never disagree with the manuscript's section marker.
  const pageLanguage = languageOfPage(activeProject, activeDocument?.id, projectLanguage.language)
  const sectionRoleLabels = useMemo(() => {
    const labels: Record<string, string> = {}
    for (const slot of activeFormat?.structureTemplate ?? []) {
      labels[slot.role] = roleInLists(slot.role, activeFormat, pageLanguage)
    }
    // A heading the studio started is its part's own name, as it is on the page (`ProseCanvas`).
    for (const { role, title } of activeFormat?.structureIn?.[pageLanguage!] ?? []) labels[role + title] = title
    return labels
  }, [activeFormat, pageLanguage])
  /**
   * THE FIRST-SAVE NAME (2026-08-17). A typed project is named after its type until
   * the writer says otherwise, which is how a Library fills up with four projects all
   * called "YouTube video" and only a timestamp between them (walkthrough, 2026-08-16).
   *
   * So the studio asks at the first explicit save — Word's moment, and the only one
   * this studio has (see `ProjectBar` for why creation is the wrong moment here). It
   * asks while BOTH are true: the writer has not answered before, and the project is
   * still called exactly what its type called it. A project the writer named "Rome's
   * roads" before this existed is therefore never asked, and neither is one whose
   * answer was to keep the name.
   */
  // Asked of this project as this type: another opened in its place, or this one become another
  // type (Write from it, ADR 0261), is not asked with the old name in the field.
  const projectAsked = `${activeProject?.id} ${activeProjectType.id}`
  const projectNeedsName =
    activeProject != null &&
    !projectIsNamed(activeProject) &&
    activeProject.title === activeProjectType.label
  const [askForProjectName, setAskForProjectName] = useState<string | null>(null)
  const lastAskedTick = useRef(0)
  useEffect(() => {
    if (savedTick === 0 || savedTick === lastAskedTick.current) return
    lastAskedTick.current = savedTick
    if (projectNeedsName) setAskForProjectName(projectAsked)
  }, [savedTick, projectNeedsName, projectAsked])
  const chooseProjectName = useCallback(
    (title: string) => {
      setAskForProjectName(null)
      if (activeProject) void nameProject(activeProject.id, title)
    },
    [activeProject, nameProject],
  )

  // What the edit needs from this kind of production, as DATA declared by the project
  // type (ADR 0025). Null for a type that declares no deliverables, which is also why
  // such a project's Deliverables node has nothing under it.
  const deliverablesProfile = useMemo(
    () => deliverablesProfileFor(activeProjectType.deliverablesProfileId),
    [activeProjectType],
  )
  /**
   * The outputs THIS document's Format actually carries — the profile's declared list
   * filtered by what each node says it needs (ADR 0169). A shot list, on-screen text,
   * quote cards, a caption draft, a pronunciation guide and a teaser post all require a
   * spoken surface; the Shorts list requires a Format that can mark Shorts. Translations
   * and the Editor handoff page require nothing, because a newsletter is translated and
   * handed over exactly as a script is.
   *
   * The unfiltered `deliverablesProfile.nodes` stays what the packet engine and the
   * exports read; every surface that LISTS the nodes for a writer reads this.
   */
  const documentDeliverableNodes = useMemo(
    () => (deliverablesProfile ? deliverableNodesFor(deliverablesProfile, activeFormat) : []),
    [deliverablesProfile, activeFormat],
  )
  /** Does the open document carry that deliverable? The one question every gate asks. */
  const hasDeliverableNode = useCallback(
    (id: string) => documentDeliverableNodes.some((node) => node.id === id),
    [documentDeliverableNodes],
  )
  /**
   * THE DELIVERY MARK's words, resolved for the canvas (`FR-U264`; on the ROW per
   * ADR 0058).
   *
   * The canvas is told the WORD and never how to find it: the row's id lives in the
   * deliverables record the canvas already reads, and the vocabulary is pack DATA,
   * which is not the canvas's business. A project whose type declares no deliverables
   * — or a production with no delivery vocabulary — resolves to '' and the marker
   * never draws.
   */
  const deliveryLabelFor = useCallback(
    (markId: string): string => {
      if (!deliverablesProfile || (deliverablesProfile.deliveryMarks ?? []).length === 0) return ''
      return markId ? deliveryMarkLabel(deliverablesProfile, markId) : ''
    },
    [deliverablesProfile],
  )
  // The pack's own words for the anchored-record kinds, never invented here. Two
  // readers survive the selection bar's removal (ADR 0055): the View ▸ Marks row reads
  // the shot list's word (ADR 0054), and the stacked-marks CHOOSER names every record
  // by its own kind — the same-day ADR 0054 correction, after two screen notes of
  // different kinds read as identical rows. On-screen text takes the NODE's label, not
  // the kind's ("Lower third"), for the recorded one-command-one-spelling reason: the
  // chooser row is an ACTION into the same view the menu rows open.
  const recordKindLabels = useMemo(
    () => ({
      comment: 'Comment',
      sourcePassage: 'Source passage',
      sourceNeed: 'Needs a source',
      onScreenText: deliverablesProfile
        ? (deliverableNodeFor(deliverablesProfile, 'deliverable.on-screen-text')?.label ??
          'On-screen text')
        : 'On-screen text',
      quoteCard: deliverablesProfile
        ? (screenNoteSpecFor(deliverablesProfile, 'quote-card')?.label ?? 'Quote card')
        : 'Quote card',
      shotList: deliverablesProfile
        ? (deliverableNodeFor(deliverablesProfile, 'deliverable.shot-list')?.label ?? 'Shot list')
        : 'Shot list',
      // Universal like `comment` and `sourcePassage` above — a do-not-translate mark is a
      // studio-wide concept, not a per-deliverable node with a configurable pack label.
      doNotTranslate: 'Keep as-is',
    }),
    [deliverablesProfile],
  )
  const shotListLabel = recordKindLabels.shotList
  // The open document's deliverables. `deliverablesOf` supplies an empty record for a
  // document that has none, so nothing downstream has to ask whether it exists.
  const deliverables = useMemo(
    () => (activeDocument ? deliverablesOf(activeDocument) : null),
    [activeDocument],
  )
  // The few lines this production is briefed with, as DATA declared by the project type
  // (ADR 0026). Null for a type that declares none — and then the Brief node's view has
  // no fields behind it, exactly as an undeclared destination has no Packaging.
  const briefProfile = useMemo(
    () => briefProfileFor(activeProjectType.briefProfileId),
    [activeProjectType],
  )
  // Which of this job's documents are read one after another, as DATA declared by the
  // project type (ADR 0205). Null for a type that declares none — and then the Sequence
  // node has nothing behind it, exactly as an undeclared destination has no Packaging.
  const sequenceProfile = useMemo(
    () => sequenceProfileFor(activeProjectType.sequenceProfileId),
    [activeProjectType],
  )
  // What a handoff folder for this production kind holds, as DATA declared by the
  // project type (ADR 0027). Undefined for a type that declares no recipe — and then
  // File ▸ Publish is greyed rather than opening onto an empty folder.
  const publishRecipe = useMemo(
    () => findPublishRecipe(activeProjectType.publishRecipeId),
    [activeProjectType],
  )
  // What a part's Notes are for: what the page's Format says, or the hand-off of every page.
  const sectionNote = publishRecipe?.sectionNote && { ...publishRecipe.sectionNote, ...activeFormat?.partNotes }
  // How a section's spoken length is measured, for the chapter list a packet carries.
  // The SAME clock Packaging derives its chapters from, so the two can never disagree.
  // `spokenWpm` rather than the bare Format clock (ADR 0042 §3) — a document with its
  // own runtime-target pace override was the one place the packet, the chapters and a
  // marked Short's estimate could disagree with each other before this.
  // The ONE resolved, pace-aware spoken tempo for this document (ADR 0042 §3): the
  // document's own runtime target, else the writer's studio-wide pace, else the Format
  // clock. Resolved ONCE and threaded to every duration surface — the status/Inspector
  // readout and the Shelf's Timeline cards — so no surface re-derives it from the bare
  // Format clock and drifts. That drift was the bug F3 left behind: the Timeline and the
  // Inspector's per-section Runtime counted at the Format's 150 while the status bar
  // already honoured the writer's pace (ADR 0042 swept the other surfaces and missed
  // these two, because it re-derived pace at each call site instead of threading one).
  const spokenTempo = activeDocument
    ? spokenWpm(activeDocument, activeFormat, pace)
    : clockTempos(activeFormat, pace).speakingWpm
  const chapterClock = useMemo(() => {
    const declaresBeats = activeFormat?.timelineLanes.includes('held-beats') === true
    const beats = declaresBeats && activeDocument ? validHeldBeats(activeDocument) : []
    return {
      speakingWpm: spokenTempo,
      format: activeFormat,
      heldSecondsForSection: (sectionId: string) =>
        beats
          .filter((beat) => beat.sectionId === sectionId)
          .reduce((total, beat) => total + beat.durationSeconds, 0),
    }
  }, [activeDocument, activeFormat, spokenTempo])
  // The JOB'S brief (ADR 0037 §1). It is resolved in the provider — the project's own
  // record, or the one still sitting on a document from before the brief moved up — so
  // this page reads one value and never has to know which of the two it came from.
  const brief = projectBrief
  /*
   * The three brief facts this page resolves for surfaces that must not know a field id
   * (ADR 0226), resolved here for the same reason `idea` and `angle` already are: which
   * field carries what belongs to the PROFILE, and neither the project bar nor core may
   * learn a pack's ids.
   *
   *  · `strategy` — the LABEL of the aim the writer chose, for the strip. A stored id
   *    this build does not offer resolves to nothing rather than to itself, which is
   *    `briefChoiceFor`'s own rule and the reason this is not `briefField` alone.
   *  · `readBack` — the restatement as it stands, which both the mark below and the
   *    confirm act are about.
   *  · `readBackConfirmed` — the day THIS restatement was confirmed, or null. Words that
   *    have moved since the mark read as null, so editing takes the mark down without
   *    anything being cleared.
   */
  const strategy = useMemo(() => {
    const fieldId = briefProfile?.strategyFieldId
    if (!briefProfile || !fieldId) return ''
    const field = briefFieldFor(briefProfile, fieldId)
    if (!field) return ''
    return briefChoiceFor(field, briefField(brief, fieldId))?.label ?? ''
  }, [briefProfile, brief])
  const readBack = briefProfile?.readBackFieldId
    ? briefField(brief, briefProfile.readBackFieldId)
    : ''
  const readBackConfirmed = useMemo(
    () => (activeProject ? readBackConfirmedOn(activeProject, readBack) : null),
    [activeProject, readBack],
  )
  // The open document's packaging. `packagingOf` supplies an empty record for a
  // document that has none, so nothing downstream has to ask whether it exists.
  const packaging = useMemo(
    () => (activeDocument ? packagingOf(activeDocument) : null),
    [activeDocument],
  )
  // The pinned promise (ADR 0024): the project bar's strip on the desk, Properties' Promise
  // row on a phone. The brief's one idea joins the two it already showed; which FIELD that
  // is comes from the pack (ADR 0026), so it is resolved here and passed in.
  // A page that is its Format's own opens with something else, and has no promise over it (ADR 0261).
  // Nor has a page of somebody who is not shown the Brief (ADR 0259 point 10).
  const pinsPromise = briefProfile?.promiseFieldId !== undefined && !activeFormat?.ownPage && pagesLimit === null
  const promiseIdea = briefProfile?.promiseFieldId ? briefField(brief, briefProfile.promiseFieldId) : ''
  const pinnedPromise = briefProfile?.promiseLabel
    ? { idea: promiseIdea.trim(), title: '', hook: '' }
    : packaging && activeDocument
      ? videoPromise(activeDocument, packaging, promiseIdea)
      : null

  // The manuscript scroll container + a live map of section-id → element, shared
  // by the binder (scroll-into-view) and the scroll-spy (highlight what's on screen).
  const scrollRef = useRef<HTMLDivElement>(null)
  const sectionEls = useRef(new Map<string, HTMLElement>())
  const rangeActions = useRef<{ read: () => CanvasBodySelection | null; readCaret: () => { sectionId: string; position: number } | null; focus: (sectionId: string, start: number, end: number, options?: { quiet?: boolean; title?: boolean }) => void; focusSection: (sectionId: string, options?: { least?: boolean }) => void; measure: (sectionId: string, start: number, end: number) => { top: number; bottom: number } | null; view: RefObject<EditorView | null> } | null>(null)
  const [commentSelection, setCommentSelection] = useState<CanvasBodySelection | null>(null)
  const [canAddComment, setCanAddComment] = useState(false)
  const [passageTarget, setPassageTarget] = useState<CanvasBodySelection | null>(null)
  const [liveBodySelection, setLiveBodySelection] = useState<CanvasBodySelection | null>(null)
  /*
   * FORMATTING (ADR 0035), which needs a different question answered from the three
   * anchored kinds. `canAddComment` means "a valid body range inside ONE section",
   * because a comment, a lower third and a quote card are each single-Section by their
   * own model. A formatting mark is not anchored at all — each section keeps its own
   * spans over its own string — so any real selection can be marked, a cross-section one
   * included, and the canvas reports that separately.
   */
  const formatting = useRef<((kind: TextMarkKind) => void) | null>(null)
  const registerFormatting = useCallback((toggle: ((kind: TextMarkKind) => void) | null) => {
    formatting.current = toggle
  }, [])
  // Clear text formatting (ADR 0245 §3), on the same seam and live on the same flag.
  const clearFormatting = useRef<(() => void) | null>(null)
  const registerClearFormatting = useCallback((clear: (() => void) | null) => {
    clearFormatting.current = clear
  }, [])
  /**
   * THE BAR ON THE KEYBOARD'S OWN SHEET, ON A PHONE (P1D; the phone design's §6.6): Format or
   * Insert standing in the keyboard's place is a second "the keyboard is up", the same role
   * `findOpen` below already plays for Find — the top bar (`documentScreen.tsx`) stays
   * Writing while either is true. `endKeyboardSheet` is the same register seam as
   * `registerFormatting` above, so the top bar's Done can end an open sheet without raising
   * the keyboard back up (`FormattingToolbar.tsx`'s own `dismissSheet`, never `onReturn`).
   */
  const [keyboardSheetOpen, setKeyboardSheetOpen] = useState(false)
  const endKeyboardSheet = useRef<(() => void) | null>(null)
  const registerEndKeyboardSheet = useCallback((end: (() => void) | null) => {
    endKeyboardSheet.current = end
  }, [])
  const [canFormatSelection, setCanFormatSelection] = useState(false)
  /**
   * CUT, COPY, PASTE, DELETE, SELECT ALL (`the-edit-menu.md`, `the-text-context-menu.md`,
   * ADR 0237) — the same two-part seam `registerFormatting`/`canFormatSelection` use one
   * block up: only the canvas holds the one ProseMirror view these act on, and only it
   * knows whether the selection is a real range (`hasSelection`, stricter than
   * `canFormatSelection`, which a bare caret already satisfies).
   */
  const clipboardActions = useRef<{
    cut: () => void
    copy: () => void
    paste: (plain?: boolean) => void
    deleteSelection: () => void
    selectAll: () => void
  } | null>(null)
  const registerClipboardActions = useCallback((actions: typeof clipboardActions.current) => {
    clipboardActions.current = actions
  }, [])
  const [hasSelection, setHasSelection] = useState(false)
  const clipboardReadable = useClipboardReadable()
  /*
   * THE PARAGRAPH'S SETTINGS (ADR 0175), on the same two-part seam formatting uses above and
   * for the same reason: only the canvas can set it, and only the canvas knows what the
   * caret's paragraph carries, but the Edit menu and the command palette have to reach
   * both.
   */
  const paragraphSetter = useRef<((settings: ParagraphChange) => void) | null>(null)
  const registerParagraph = useCallback((set: typeof paragraphSetter.current) => { paragraphSetter.current = set }, [])
  const [paragraph, setParagraphState] = useState<ParagraphState>()
  const [sourceJumpLinkId, setSourceJumpLinkId] = useState<string | null>(null)
  const registerRangeActions = useCallback((actions: typeof rangeActions.current) => { rangeActions.current = actions }, [])

  // "What am I looking at" and "what am I working on" are two different questions,
  // so they get two different answers. Scrolling alone must never re-aim a command
  // at a section the writer only happened to scroll past:
  //  · visibleSectionId — the scroll-spy's answer. Drives the binder highlight ONLY.
  //  · selectedSectionId — where the writer last put the cursor, or the binder row
  //    they clicked. EVERY command that acts on "a section" targets this one. Until
  //    anything has been focused it falls back to what's on screen, so the menus
  //    still do something sensible the moment a document opens.
  const [visibleSectionId, setVisibleSectionId] = useState<string | null>(null)
  const [pickedSectionId, setPickedSectionId] = useState<string | null>(null)
  const selectedSectionId = pickedSectionId ?? visibleSectionId
  const pickedRef = useRef(pickedSectionId)
  useEffect(() => {
    pickedRef.current = pickedSectionId
  }, [pickedSectionId])

  // A different document is a different set of sections. File ▸ Add document, Duplicate and
  // Import all swap the document WITHOUT leaving the editor, so forget the old pick —
  // otherwise the commands would sit greyed out, aimed at a section that isn't here.
  const activeDocId = activeDocument?.id ?? null
  /** The open document's Format id — a stable fact while the writer types (ADR 0231). */
  const activeDocFormatId = activeDocument?.formatId ?? null
  useEffect(() => {
    setVisibleSectionId(null)
    setPickedSectionId(null)
  }, [activeDocId])

  // The containers. Left = Navigator, right = Properties, bottom = Shelf; all three
  // collapse, the centre Manuscript never hides (ADR 0003). The side docks open by
  // default so the studio reads as "all panels open · no modes" (the mockup's premise);
  // the shelf starts closed and comes up when it is asked for — the writing checks and
  // the rhythm strip are things you pull, never things that lead (Charter).
  const [showNavigator, setShowNavigatorChoice] = useState(true)
  const [propertiesChoice, setShowPropertiesChoice] = useState(true)
  // The Notebook opens as its list and its page (ADR 0262, drawing 02); Properties comes when asked for.
  const [propertiesAtHome, setPropertiesAtHome] = useState(false)
  const showProperties = inHome ? propertiesAtHome : propertiesChoice
  const inHomeRef = useRef(inHome)
  inHomeRef.current = inHome
  const [showShelf, setShowShelfChoice] = useState(false)
  /**
   * THE ARRANGEMENT (ADR 0247 points 1, 3 and 8). The desk from 840 with a mouse; a tablet's
   * one bar, sidebar and docks from 600; under 600 the phone's stack, the project's screen
   * (its list) and the document's (its page), one at a time. On a phone the Inspector and the
   * Shelf are sheets over the page, one at a time (`touchSheet`), and on a tablet the
   * Inspector is one where the page cannot keep its line beside it; there the desk's own
   * choices (`showProperties`, `showShelf`, which a saved layout carries) wait as the writer
   * left them.
   */
  const arrangement = useArrangement()
  const isCompact = arrangement === 'phone'
  // The phone's and the tablet's bars: every window but the desk's (`useArrangement`), so an
  // iPad on its side, 1024 to 1376 wide, is a tablet.
  const touchShell = arrangement !== 'desk'
  const touchShellRef = useRef(touchShell)
  touchShellRef.current = touchShell
  const isCompactRef = useRef(isCompact)
  isCompactRef.current = isCompact
  // On a phone, opening a project shows its own screen (the phone design's §1.4); a link to a
  // comment names a place in a document and lands there, the project's screen under it, and
  // so does a search result (`ProjectScreen`'s `onLand`).
  const [stackScreen, setPhoneScreen] = useState<'project' | 'document'>(() =>
    !isCompact || pendingComment ? 'document' : 'project',
  )
  // The way back from what the Notebook holds is its list, which the Library has: it has no project's screen.
  const phoneScreen = inHome ? 'document' : stackScreen
  const phoneScreenRef = useRef(phoneScreen)
  phoneScreenRef.current = phoneScreen
  const [touchSheet, setTouchSheet] = useState<'properties' | 'shelf' | 'outline' | 'wordCount' | null>(null)
  const closeTouchSheet = useCallback(() => setTouchSheet(null), [])
  // A phone's Properties, Outline and Word count are about the document they were opened on: an
  // act in one that opens another document, as an idea's Start episode does, leaves none over it.
  // The Shelf holds the project's materials and stays.
  const sheetWas = useRef({ sheet: touchSheet, documentId: activeDocument?.id })
  useEffect(() => {
    const was = sheetWas.current
    sheetWas.current = { sheet: touchSheet, documentId: activeDocument?.id }
    if (isCompact && touchSheet !== null && touchSheet !== 'shelf' && was.sheet === touchSheet && was.documentId !== activeDocument?.id) setTouchSheet(null)
  }, [touchSheet, activeDocument?.id, isCompact])
  /**
   * A ROUND OF FINDINGS ON A PHONE (the phone design's §6.13): a tap on a finding in Review
   * writing lowers the sheet, marks its words on the page as find marks a match, and shows the
   * finding's bar at the page's foot; the bar's close, or the browser's Back, brings the sheet
   * back where it was (`pages/phone/reviewSheet.tsx`).
   */
  const [phoneRound, setPhoneRound] = useState<PhoneReviewRound | null>(null)
  const [phoneRoundMark, setPhoneRoundMark] = useState<CanvasMatch | null>(null)
  const startPhoneRound = useCallback((round: PhoneReviewRound) => {
    setPhoneRound(round)
    setTouchSheet(null)
  }, [])
  const endPhoneRound = useCallback(() => {
    setPhoneRound(null)
    setPhoneRoundMark(null)
    setTouchSheet('shelf')
  }, [])
  /**
   * THE OUTLINE AND WORD COUNT ON A PHONE (ADR 0247; the phone design's §6.10 and §6.14), two
   * more of the sheets that rise one at a time: the Outline's filter, which dims the page and
   * shows the top bar's Outline as pressed, back to "All sections" (null) with each document.
   */
  const [outlineFilter, setOutlineFilter] = useState<OutlineFilter | null>(null)
  useEffect(() => setOutlineFilter(null), [activeDocId])
  const openWordCount = useCallback(() => setTouchSheet('wordCount'), [])
  /**
   * THE DOCUMENT ON A PHONE (the phone design's §6.2 and §6.16). Reading View is the writer's
   * choice from More, and where the writer's role cannot edit it is the only state; the page
   * is then read, never typed in. The bar keeps the rest of its state itself
   * (`pages/phone/documentScreen.tsx`).
   */
  const [readingViewChosen, setReadingViewChosen] = useState(false)
  // A heading's small line on a phone: its code comes with the document's screen, so the desk
  // never loads it (`pages/phone/sectionLine.ts`).
  const [phoneLine, setPhoneLine] = useState<PhoneSectionLine | undefined>(undefined)
  useEffect(() => {
    if (!isCompact || phoneLine) return
    let live = true
    void import('@/pages/phone/documentScreen').then((screen) => {
      if (live) setPhoneLine(screen.PHONE_SECTION_LINE)
    })
    return () => {
      live = false
    }
  }, [isCompact, phoneLine])
  // Under 480 tall a phone is on its side (§6.21): one bar, which slides away as the writer types.
  const phoneOnItsSide = useMediaMatch('(height < 30rem)')
  // A viewer's or a commenter's page is only ever read (ADR 0236 §1.8; §6.16).
  const editLimit = roleLimit(liveRole, 'edit')
  // Delete for good (C9-4) is the owner's act; nobody else has it, as nobody else has Move to trash.
  const [forGood, setForGood] = useState<AskedForGood | null>(null)
  const ask = useCallback((materialId: string) => setForGood({ materialId }), [])
  const askForGood = liveRole === null || may(liveRole, 'delete-for-good') ? ask : undefined
  /** Somebody with some of the pages who may add no material, and has none, has no place for them (ADR 0259 point 10). */
  const noMaterials = pagesLimit !== null && editLimit !== null && projectMaterials.length === 0
  const phoneReadingView = isCompact && (readingViewChosen || editLimit !== null)
  /** "Request edit access" (§6.9, group 0; S-16): the desk's own window, the note and Send
   *  request; with no account, sign-in first (S-13), as the request is made by name. */
  const openSignIn = useOpenSignIn()
  const [requestingEdit, setRequestingEdit] = useState(false)
  const askToEdit = useCallback(() => {
    if (activeProject?.sharedId === undefined) return
    if (liveWithoutAccount) openSignIn()
    else setRequestingEdit(true)
  }, [activeProject?.sharedId, liveWithoutAccount, openSignIn])
  /**
   * THE DOCKS THAT GIVE WAY TO THE PANE BESIDE THE WRITING (ADR 0244 §3; `besideWidth.ts`
   * `docksGivingWay`). `showNavigator` and `showProperties` stay the writer's own choice,
   * the one a saved layout carries; what the desk draws is that choice less a dock that
   * has given way (`navigatorShown`, `propertiesShown`, below). Showing a dock that has
   * given way brings it back and keeps it (Apple's Split views: "Provide multiple ways to
   * reveal hidden panes"), until the pane closes or the room returns.
   */
  const [navigatorKept, setNavigatorKept] = useState(false)
  // On a tablet, the side panel the writer opened last (`tabletPanelsGivingWay`): the sidebar
  // until they open the Inspector ("Avoid hiding the sidebar by default", HIG).
  const [tabletLast, setTabletLast] = useState<TabletPanel>('navigator')
  /**
   * A TABLET'S SIDEBAR OVER THE PAGE (ADR 0247 point 8; `reference/tablet-navigation-design-
   * 2026-10-16.md`). Where the Inspector stands and the page cannot keep its line beside both,
   * the sidebar no longer gives way: its button opens it over the page, and a pick, a tap on
   * the dimmed page or Escape closes it. UIKit's split view, `oneOverSecondary`: "One sidebar
   * is layered on top of the secondary view controller … The secondary view controller is
   * dimmed out, preventing interaction with its view. Touching the dimmed view dismisses the
   * overlay". `navigatorFloatsRef` says whether this window is such a one; the open state is
   * the moment's, never saved.
   */
  const [navigatorOverPageOpen, setNavigatorOverPageOpen] = useState(false)
  const navigatorFloatsRef = useRef(false)
  /** Whether the Inspector is a sheet in this window: a phone's, or a tablet's under the floor. */
  const inspectorIsSheetRef = useRef(false)
  const [propertiesKept, setPropertiesKept] = useState(false)
  const givingWayRef = useRef<DocksGivingWay>(NO_DOCK_GIVES_WAY)
  const setShowNavigator = useCallback((show: boolean) => {
    // Under 600 the Navigator is the project's own screen: showing it goes there, and
    // hiding it goes back to the page. The desk's choice waits as the writer left it.
    if (isCompactRef.current) {
      setPhoneScreen(show ? 'project' : 'document')
      return
    }
    // Where the sidebar floats, showing it opens it over the page and keeps the Inspector;
    // the writer has asked for the sidebar, so it docks when the room comes back.
    if (navigatorFloatsRef.current) {
      setNavigatorOverPageOpen(show)
      if (show) setShowNavigatorChoice(true)
      return
    }
    if (show) setTabletLast('navigator')
    setShowNavigatorChoice(show)
    setNavigatorKept((kept) => show && (kept || givingWayRef.current.navigator))
  }, [])
  const setShowProperties = useCallback((show: boolean) => {
    // Where the Inspector is a sheet (a phone, a tablet under the floor), showing it raises
    // the sheet. Where it docks, a tablet remembers it was opened last, so the sidebar gives
    // way to it.
    if (inspectorIsSheetRef.current) {
      setTouchSheet((open) => (show ? 'properties' : open === 'properties' ? null : open))
      return
    }
    if (show) setTabletLast('properties')
    if (inHomeRef.current) setPropertiesAtHome(show)
    else setShowPropertiesChoice(show)
    setPropertiesKept((kept) => show && (kept || givingWayRef.current.properties))
  }, [])
  /** The Shelf's show and hide: its sheet on a phone; from 600 it docks under the page. */
  const setShowShelf = useCallback((next: SetStateAction<boolean>) => {
    if (isCompactRef.current) {
      setTouchSheet((open) => {
        const show = typeof next === 'function' ? next(open === 'shelf') : next
        return show ? 'shelf' : open === 'shelf' ? null : open
      })
      return
    }
    setShowShelfChoice(next)
  }, [])
  // The Navigator is one project tree plus, when a node asks for them, the auxiliary
  // sections stacked under it (ADR 0023 and its N2 addendum). Two separate facts, on
  // purpose: which sections are OPEN in the dock at all, and which are folded to their
  // header. An empty list means the tree has the dock to itself, which is where a
  // writer starts.
  const [navigatorPanels, setNavigatorPanels] = useState<readonly NavigatorPanelId[]>([])
  const [navigatorCollapsed, setNavigatorCollapsed] = useState<ReadonlySet<NavigatorSectionId>>(
    () => new Set(),
  )

  /**
   * Open a list in the dock. Idempotent, and it UNFOLDS a section the writer had
   * collapsed — asking for Materials from the tree must always end with Materials in
   * front of you, never with a header that quietly already existed.
   */
  const openNavigatorPanel = useCallback((panel: NavigatorPanelId) => {
    setShowNavigator(true)
    setNavigatorPanels((current) => (current.includes(panel) ? current : [...current, panel]))
    setNavigatorCollapsed((current) => {
      if (!current.has(panel)) return current
      const next = new Set(current)
      next.delete(panel)
      return next
    })
  }, [setShowNavigator])

  /** The × — the section leaves the dock. Its tree row is how it comes back. */
  const closeNavigatorPanel = useCallback((panel: NavigatorPanelId) => {
    setNavigatorPanels((current) => current.filter((open) => open !== panel))
  }, [])

  /** The chevron — fold to the header, or unfold, without leaving the dock. */
  const toggleNavigatorSection = useCallback((section: NavigatorSectionId) => {
    setNavigatorCollapsed((current) => {
      const next = new Set(current)
      if (!next.delete(section)) next.add(section)
      return next
    })
  }, [])
  const [propertiesTab, setPropertiesTab] = useState<PropertiesTab>('inspector')
  const [heldBeatComposerOpen, setHeldBeatComposerOpen] = useState(false)
  const [shelfTab, setShelfTab] = useState<ShelfTab>('findings')

  /* ---- the project tree (ADR 0023) ------------------------------------------
   * Which nodes are open, which row the tree's cursor is on, and which node's view is
   * showing. All three are VIEW state: they live here, never in the document, and are
   * never written to a save or a `.ktb` copy.
   */
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(() => defaultExpanded(activeDocId))
  const [treeFocusedId, setTreeFocusedId] = useState<string | null>(null)
  const [treeSelectedId, setTreeSelectedId] = useState<string | null>(null)
  // Which project view fills the middle. Null = the manuscript, the default and the
  // place you land. Brief/Packaging/Deliverables are labelled destinations whose
  // contents later phases build.
  const [chosenView, setProjectView] = useState<ProjectViewId | null>(null)
  /** The version whose page is showing (S-7, Version history): a past page, never the live draft. */
  const [versionView, setVersionView] = useState<VersionView | null>(null)
  /** The open document's own page, where its Format has one in place of the writing: a count's. It
   *  stands wherever the writing would, so it is the document that shows and no view over it. A phone's version is a screen over it. */
  const ownPage: TypeViewId | null = activeFormat?.ownPage && (isCompact || !versionView) ? `type.${activeFormat.ownPage}` : null
  const projectView = chosenView ?? ownPage
  // With some of the pages (ADR 0259 point 10), a view that is the project's own is only read. A page
  // that is its Format's own is theirs, and so is what Find in project and Catch up do on their pages.
  const pagesWhy = pagesLimit?.() ?? null
  const limitHere = editLimit ?? pagesLimit?.(`on.${chosenView}`) ?? null
  const whyLimited = limitHere ?? pagesWhy
  /** The open document is the one a type's own view was opened over (`ProjectType.opensOn`), and
   *  the writer has not been to it: no Back leads to it, and nothing marks it or states its length. */
  const [landed, setLanded] = useState(false)
  /**
   * The name whose own page Names and terms shows (ADR 0257 VD-2), and the place last gone to
   * from it. Null is the list. Kept while the writer is at that place, so Names and terms
   * opens where they left it; on a phone, the document's Back returns to it.
   */
  const [openTerm, setOpenTerm] = useState<OpenTerm | null>(null)
  /** Find in project's view, once it has shown, or the facts': a phone goes back to it from what it opened. */
  const [findView, setFindView] = useState<TypeViewId | null>(null)
  /** The fact whose own page the facts' view shows, or null for their list (ADR 0259 point 5). */
  const [openFact, setOpenFact] = useState<string | null>(null)
  const showFact = useCallback((id: string | null) => {
    setOpenFact(id)
    setProjectView(FACTS_VIEW)
    setFindView(FACTS_VIEW)
    setActiveDeliverableId(null)
    if (isCompactRef.current) setPhoneScreen('document')
  }, [])
  const [prepHeld, setPrepHeld] = useState<HeldPrep | null>(null)
  const openTermEntry = openTerm && projectTerms.find((entry) => entry.id === openTerm.id)
  useEffect(() => {
    if (phoneScreen !== 'project') return
    setOpenTerm(null)
    setOpenFact(null)
    setFindView(null)
    setPhonePlace(null)
  }, [phoneScreen])

  /** The phone is showing the writing: its page scrolls the window (the phone design's §1.7). */
  const phonePage = isCompact && phoneScreen === 'document' && projectView === null
  const phonePageRef = useRef(phonePage)
  phonePageRef.current = phonePage

  // On a phone, opening a project view (Deliverables, Packaging, Brief, Hand off…) — by any
  // route: the list's row, a More row, the palette — pushes the document's screen, which
  // shows it (ADR 0247 point 1). It fires only when `projectView` itself changes, so going
  // Back to the list while a project view stays open does not push it again.
  useEffect(() => {
    if (isCompact && chosenView !== null) setPhoneScreen('document')
  }, [isCompact, chosenView])
  // Which deliverable's own view is showing. Null while the Deliverables OVERVIEW is
  // showing, so exactly one tree row can read as current (ADR 0023).
  const [activeDeliverableId, setActiveDeliverableId] = useState<string | null>(null)
  /**
   * The research surfaces' state (ADR 0031; ADR 0244 §3).
   *
   * `activeMaterialId`: whose own page fills the middle, when `projectView` is
   * `'material'`. `besideOpen` and `besideMaterialId`: whether the pane beside the
   * writing is open, and the ONE material it shows. The material is also the one read
   * last, so the Materials button opens on it again. The pane shows only with a material:
   * one removed while shown takes the pane with it, and ⌘Z brings both back.
   *
   * The pane stays with its document (ADR 0244 §3): switching documents keeps each one's
   * pane as it was left (`besideByDocumentRef`, below). Session state, never written to a
   * saved layout: a material's id belongs to one document, and a studio-wide layout
   * naming one would point into a document it may not be opened beside.
   */
  const [activeMaterialId, setActiveMaterialId] = useState<string | null>(null)
  const [besideOpen, setBesideOpen] = useState(false)
  const [besideMaterialId, setBesideMaterialId] = useState<string | null>(null)
  /** Words to show in the pane's body: the way back from a link (ADR 0244 §5). */
  const [besideReveal, setBesideReveal] = useState<{ start: number; end: number; token: number } | null>(null)
  /** Each document's pane, as it was left, kept for the session (ADR 0244 §3). */
  const besideByDocumentRef = useRef(new Map<string, { open: boolean; materialId: string | null }>())
  const besideNowRef = useRef({ open: besideOpen, materialId: besideMaterialId })
  besideNowRef.current = { open: besideOpen, materialId: besideMaterialId }
  /** The document the pane's state above belongs to. */
  const besideDocumentRef = useRef<string | null>(null)
  /**
   * Bumped when a link starts while a reading surface is showing, so the surface takes
   * the caret and the writer's next act is selecting the words. A counter rather than a
   * boolean, because starting a second link on the same surface must focus it again.
   */
  const [readerFocusToken, setReaderFocusToken] = useState(0)
  /**
   * Which material a right-click just picked in the tree (ADR 0040 second addendum): the
   * "act on what was right-clicked" rule `pickedSectionId` follows for `tree-section`.
   * Feeds `edit.openMaterial`, `edit.removeMaterial` and `view.readBesideMaterial`
   * through the command bridge's `selectedMaterial`.
   */
  const [pickedMaterialId, setPickedMaterialId] = useState<string | null>(null)
  /** The screen note just created, so its view can reveal it and focus its chooser. */
  const [newScreenNoteId, setNewScreenNoteId] = useState<string | null>(null)
  /** The shot row just created, so the shot list can reveal it and focus its first field. */
  const [newShotRowId, setNewShotRowId] = useState<string | null>(null)

  /**
   * The two research surfaces share one set of link callbacks with the dock's own
   * Materials section, because there is one linking act (ADR 0020) and only the surface
   * it is performed on differs. Defined once here rather than three times inline.
   */
  const materialPassageLinks = useCallback(
    (materialId: string) =>
      (activeDocument?.passageLinks ?? []).filter((link) => link.material.materialId === materialId),
    [activeDocument],
  )

  /** One Material's marked passages, resolved exactly as its links above are (ADR 0228). */
  const materialMarkedPassages = useCallback(
    (materialId: string) =>
      (activeDocument?.markedPassages ?? []).filter((passage) => passage.material.materialId === materialId),
    [activeDocument],
  )

  /**
   * One Material's own coarse Material↔Section links (ADR 0008), resolved to the
   * section's title. This used to be the dock card's "Linked to:" chips; the Addendum
   * moved a material's own inspection onto its full page (`MaterialView`) rather than
   * dropping the capability — a link no section-body card offers still needs a place a
   * writer can take it OFF, and this is now that place.
   */
  const materialSectionLinks = useCallback(
    (materialId: string) =>
      (activeDocument?.links ?? [])
        .filter((link) => link.materialId === materialId)
        .flatMap((link) => {
          const section = (activeDocument?.sections ?? []).find((s) => s.id === link.sectionId)
          if (!section) return []
          return [{ linkId: link.id, sectionId: link.sectionId, title: section.title.trim() || 'Untitled section' }]
        }),
    [activeDocument],
  )

  // Resolved from the LIVE record every render, never held as a copy: removing a source
  // while its surface is showing must empty that surface, not leave a ghost of it.
  const materialById = (id: string | null) =>
    id === null ? null : (projectMaterials.find((m) => m.id === id) ?? null)
  const activeMaterial = materialById(activeMaterialId)
  /** The material a right-click just picked (ADR 0040 second addendum) — resolved live,
   *  the same reason `activeMaterial` above is, so removing it clears the pick rather
   *  than leaving the Edit/View menu rows aimed at a record that is gone. */
  const pickedMaterial = materialById(pickedMaterialId)

  /** One Material's reading surface fills the middle — an ordinary project view. */
  const [materialWords, setMaterialWords] = useState<{ start: number; end: number; token: number } | null>(null)
  const openMaterial = useCallback((materialId: string) => {
    setMaterialWords(null)
    setActiveMaterialId(materialId)
    setProjectView('material')
    setActiveDeliverableId(null)
  }, [])

  /** The material the pane shows, resolved live: one removed takes the pane with it. */
  const besideMaterial = besideOpen ? materialById(besideMaterialId) : null
  /** Opened with nothing to read: the pane shows its way to add one (the owner, 2026-09-26). */
  const besideEmpty = besideOpen && besideMaterialId === null && projectMaterials.length === 0 && !noMaterials
  // Something of the type's own in the same pane (a guest's answers), by its id: there while the
  // open document has it, so it stays from episode to episode.
  const [chosenPane, setOwnPane] = useState<string | null>(null)
  // What a document of this Format stands beside until the writer closes it, a post's feed: Preview
  // shows and hides it there. Upright or on a phone, Preview is in the page's place.
  const onItsSide = useMediaMatch('(orientation: landscape)')
  const standing = (!touchShell || (!isCompact && onItsSide) ? typeParts?.pane?.standing?.(activeFormat) : null) ?? null
  const [standingClosed, setStandingClosed] = useState(() => viewState.get(STANDING_KEY) === 'closed')
  useEffect(() => viewState.set(STANDING_KEY, standingClosed ? 'closed' : ''), [standingClosed, viewState])
  const standingWaits = typeParts?.pane?.waits?.(activeFormat) === true
  // One chosen for a page that has it gives its place to what stands beside a page that has not.
  const chosenHere = chosenPane !== null && (standing === null || typeParts?.pane?.has(chosenPane, activeFormat, studio)) ? chosenPane : null
  const ownPane = chosenHere ?? (besideOpen || standingClosed || standingWaits || projectView !== null ? null : standing)
  const OwnPane = ownPane !== null && typeParts?.pane?.has(ownPane, activeFormat, studio) ? typeParts.pane.Pane : undefined
  // One drawn in the page's own column takes no place beside it.
  const inPage = !isCompact && OwnPane !== undefined && typeParts?.pane?.inPage?.(ownPane!, activeFormat) === true
  const besideShowing = !inPage && (besideMaterial !== null || besideEmpty || OwnPane !== undefined)

  /**
   * Show one material in the pane beside the writing (ADR 0244 §3). A second one takes
   * the first one's place (Scrivener's copyholder shows one document). Showing it also
   * returns the middle to the writing: "beside the script" means something only while the
   * script is what is showing.
   */
  const besideRevealTokenRef = useRef(0)
  const showBeside = useCallback((materialId: string, reveal?: { start: number; end: number }) => {
    setBesideMaterialId(materialId)
    setBesideOpen(true)
    setOwnPane(null)
    setProjectView(null)
    // Words to show travel with this one opening only: a pane opened later without any
    // shows the material as it was left, never these words again.
    besideRevealTokenRef.current += 1
    setBesideReveal(reveal ? { ...reveal, token: besideRevealTokenRef.current } : null)
  }, [])

  /**
   * THE WAY BACK (ADR 0244 §5): a passage linked from a material opens in the pane at its
   * words, the writing staying where it is (Zotero's "Show on Page"). Only an attached
   * end has words to show; a detached one returns false, and the caller keeps its own
   * route to the link, where Reattach is.
   */
  const showLinkedWords = useCallback(
    (link: MaterialPassageLink): boolean => {
      const { materialId, start, end, state } = link.material
      if (state !== 'attached') return false
      if (!studioRef.current.projectMaterials.some((material) => material.id === materialId)) return false
      showBeside(materialId, { start, end })
      return true
    },
    [showBeside],
  )

  /**
   * The tree row's "Read beside" and View ▸ Read beside ▸ [material]: shows that material
   * in the pane, or, when the pane already shows it, closes the pane, the same command
   * closing what it opened (Word's View Side by Side).
   */
  const toggleReadBeside = useCallback(
    (materialId: string) => {
      if (besideShowing && !ownPane && besideMaterialId === materialId) {
        setBesideOpen(false)
        return
      }
      showBeside(materialId)
    },
    [besideShowing, besideMaterialId, ownPane, showBeside],
  )

  /** The empty pane's "Add material" takes the keyboard when the Materials button opened it. */
  const [pendingAddFocus, setPendingAddFocus] = useState(false)
  const addFocusTaken = useCallback(() => setPendingAddFocus(false), [])

  /**
   * The status bar's Materials button and View ▸ Materials beside the [Script] (ADR 0244
   * §3): closes the pane when it shows; otherwise opens it on the material read last, or
   * the first one. With no materials it opens the pane empty, with the keyboard on its "Add
   * material": the pane is its own door, never a jump to the Navigator (the owner,
   * 2026-09-26). Read at CALL time through the ref (ADR 0153), so the callback does not
   * change on every keystroke.
   */
  const closeBeside = useCallback(() => {
    // A material closed gives the place back to what stands there.
    if (ownPane !== null && ownPane === standing && !standingWaits) setStandingClosed(true)
    setBesideOpen(false)
    setOwnPane(null)
  }, [ownPane, standing, standingWaits])
  const materialsShowing = besideShowing && ownPane === null
  const toggleBesidePane = useCallback(() => {
    if (materialsShowing) {
      closeBeside()
      return
    }
    const materials = studioRef.current.projectMaterials
    const last = materials.find((material) => material.id === besideMaterialId) ?? materials[0]
    if (last) {
      showBeside(last.id)
      return
    }
    setBesideMaterialId(null)
    setBesideOpen(true)
    setOwnPane(null)
    setProjectView(null)
    setPendingAddFocus(true)
  }, [materialsShowing, besideMaterialId, showBeside, closeBeside])

  /** Does the pane show this material right now: the per-material menu rows' tick. */
  const isBeside = useCallback(
    (materialId: string) => materialsShowing && besideMaterialId === materialId,
    [materialsShowing, besideMaterialId],
  )

  // Opening a different document re-opens ITS branch, so the tree always shows where
  // you now are without collapsing anything the writer opened themselves. It never
  // scrolls the tree or moves the cursor — Figma tested full auto-reveal and found it
  // disorienting ("I've lost all context of the parent items"); Scrivener refuses it
  // outright. This is the damped version: reveal, do not chase.
  useEffect(() => {
    if (isCompact ? phonePage : chosenView === null) setLanded(false)
  }, [isCompact, phonePage, chosenView])
  useEffect(() => {
    if (!activeDocId) return
    setProjectView(null)
    setActiveDeliverableId(null)
    setExpandedNodes((current) => {
      const next = new Set(current)
      for (const id of documentBranchIds(activeDocId)) next.add(id)
      // No project node to re-open on the way: the tree roots at the project's children,
      // so Documents is the outermost thing that can be collapsed at all.
      for (const id of listsOpenedWith(activeProjectType, activeDocFormatId)) next.add(id)
      const folder = folderOf(activeProject, activeDocId)
      if (folder !== null) next.add(folderNodeId(folder))
      return next
    })
    // A project of a type that opens on a view opens there; a phone opens the project's screen.
    const lands = activeProjectType.opensOn !== undefined && openedAsProject()
    setLanded(lands)
    if (lands && !isCompactRef.current) setProjectView(activeProjectType.opensOn!)
    // A project that opens on a count is that count, on a phone too.
    if (activeFormat?.ownPage && openedAsProject()) setPhoneScreen('document')
    // The type and the Format are the document's, read as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDocId])

  const toggleNode = useCallback((id: string) => {
    setExpandedNodes((current) => {
      const next = new Set(current)
      if (!next.delete(id)) next.add(id)
      return next
    })
  }, [])

  // The reading/writing LENSES over the manuscript — Focus (dim everything but the
  // paragraph being written) and the Outline (the piece as a table). They live
  // here, not inside the manuscript, because three things drive them now: the header
  // chips, the View menu and a keyboard shortcut. One state, three handles.
  const [focusLens, setFocusLens] = useState(false)
  // The Outline (ADR 0250) — every section as a row, every fact as a column.
  const [outlineLens, setOutlineLens] = useState(false)
  // Reels (surface brief 002) — read only the sections marked for a reel, in order.
  const [reelsLens, setReelsLens] = useState(false)
  // Teleprompter — the script as the presenter will read it (ADR 0036 §1).
  // `'rehearse'` while its timings are being rehearsed (ADR 0257 VD-8), `'record'` while the read
  // is recorded (VD-9).
  const [prompterLens, setPrompterLens] = useState<boolean | RehearsalKind>(false)
  // Preview — the script played through as a video mockup (ADR 0074).
  const [previewChosen, setPreviewLens] = useState(false)
  const previewLens = previewChosen && standing === null
  // Preview pressed before what it opens beside this page was here, or on the page before this one.
  if (previewChosen && standing !== null && standingWaits) {
    setPreviewLens(false)
    setOwnPane(standing)
  }
  // Side by side — the job's alternatives read against each other (ADR 0232).
  const [sideBySideLens, setSideBySideLens] = useState(false)
  // A lens of the type's own, by its id (`typeParts.ts`).
  const [chosenLens, setOwnLens] = useState<string | null>(null)
  // The Outline's columns (ADR 0250): one studio-wide layout, kept where the dock widths are
  // kept, and the sort, which lasts only while the studio is open and never moves a section
  // (Scrivener's own rule, "it will not impact the underlying order").
  const [outlineLayout, setOutlineLayout] = useState<OutlineLayout>(() => {
    try {
      return parseOutlineLayout(viewState.get(OUTLINE_LAYOUT_KEY))
    } catch {
      return parseOutlineLayout(null)
    }
  })
  useEffect(() => viewState.set(OUTLINE_LAYOUT_KEY, JSON.stringify(outlineLayout)), [outlineLayout, viewState])
  const [outlineSort, setOutlineSort] = useState<OutlineSort | null>(null)
  const toggleOutlineColumn = useCallback(
    (id: OutlineColumnId) => setOutlineLayout((layout) => withColumnShown(layout, id, !layout.shown.includes(id))),
    [],
  )
  // A header's right-click: the column list (View ▸ Outline columns' own rows), then the
  // Outline's own Move column left and right for the column it was opened on.
  const [outlineMenu, setOutlineMenu] = useState<{
    column: OutlineColumnId
    x: number
    y: number
    moves: readonly MenuBarAction[]
  } | null>(null)
  const openOutlineMenu = useCallback(
    (column: OutlineColumnId, at: { x: number; y: number }, moves: readonly MenuBarAction[]) =>
      setOutlineMenu({ column, ...at, moves }),
    [],
  )

  // THE one transition seam for centre read lenses. A past version's page is a lens just
  // like the Outline and Reels, so no route can leave an older lens behind to reappear
  // when the writer returns to the manuscript.
  const transitionReadLens = useCallback((
    target: 'manuscript' | 'outline' | 'reels' | 'prompter' | RehearsalKind | 'preview' | 'sideBySide' | 'comparison',
    comparison: VersionView | null = null,
  ) => {
    setOutlineLens(target === 'outline')
    setReelsLens(target === 'reels')
    setPrompterLens(target === 'rehearse' || target === 'record' ? target : target === 'prompter')
    setPreviewLens(target === 'preview')
    setSideBySideLens(target === 'sideBySide')
    setOwnLens(null)
    setVersionView(target === 'comparison' ? comparison : null)
    // A version is shown in the page's place, whatever view stood over it: Catch up, or Facts.
    if (target === 'comparison') setProjectView(null)
    // On the desk the page in the centre IS Version history's (S-14): any other lens closes
    // it, and the dock comes back. A phone's list is a screen of its own, left by its Back.
    if (target !== 'comparison' && !isCompact) setPropertiesTab((tab) => (tab === 'history' ? 'inspector' : tab))
  }, [isCompact])
  /** Something is read in the page's place. */
  const inLens = outlineLens || reelsLens || prompterLens !== false || previewLens || sideBySideLens || chosenLens !== null || versionView !== null
  /** Two texts to read across the stage, whichever draws the second. */
  const twoAcross = besideShowing || (inPage && !inLens)
  const leaveLens = useCallback(() => transitionReadLens('manuscript'), [transitionReadLens])
  const showOwnLens = useCallback((id: string | null) => {
    if (id !== null) setProjectView(null)
    transitionReadLens('manuscript')
    setOwnLens(id)
  }, [transitionReadLens])
  // Rehearse timings (ADR 0257 VD-8): into it, back to the Teleprompter, or, its times kept, to
  // the Outline with them shown, as PowerPoint goes to Slide Sorter.
  const moveRehearsal = useCallback((to: RehearsalMove) => {
    setProjectView(null)
    const kept = to === 'outline'
    if (kept) setOutlineLayout((layout) => withColumnShown(layout, 'read', true))
    if (kept && isCompact) setTouchSheet(to)
    transitionReadLens(kept && isCompact ? 'manuscript' : to)
  }, [isCompact, transitionReadLens])

  /**
   * GO-THERE FROM ANYWHERE (ADR 0137) — the one press seam behind every lens handle:
   * the status bar's buttons, the View-menu rows and the ⌘K palette all land here
   * through the command bridge, so no surface can behave differently.
   *
   * With the manuscript on screen these are the plain toggles they always were. With a
   * project view up they used to be greyed ("Go back to the script first.", F5) — but a
   * real view rail never greys a button because its own view is not the one showing
   * (Resolve's page bar, Premiere's header tabs; the view-switchers corpus, third
   * addendum), and the correct shape was already shipped one control over:
   * `toggleBesidePane` clears the project view on its way. So a lens press from a
   * Brief or a Packaging now performs that same two-step — back to the script, lens
   * applied — instead of doing nothing. Applied, not toggled: from a project view the
   * button reads unpressed (the lens is not what you are looking at), so the press
   * means "show me the script through this lens", even if the lens state was left on
   * behind the view.
   */
  const pressReadLens = useCallback(
    (target: 'outline' | 'reels' | 'prompter' | 'preview' | 'sideBySide', on: boolean) => {
      if (projectView !== null) {
        setProjectView(null)
        transitionReadLens(target)
        return
      }
      transitionReadLens(on ? 'manuscript' : target)
    },
    [projectView, transitionReadLens],
  )
  /** Focus is not in the exclusive family (it dims, it does not replace the page), so
   *  it keeps its own state — but the go-there step is the same. */
  const pressFocusLens = useCallback(() => {
    if (projectView !== null) {
      setProjectView(null)
      setFocusLens(true)
      return
    }
    setFocusLens((v) => !v)
  }, [projectView])

  // Resizable container sizes (persisted). Applied to the grid as CSS custom properties.
  const [leftWidth, setLeftWidth] = useState(() =>
    readSize(LEFT_KEY, LEFT_DEFAULT, LEFT_MIN, LEFT_MAX, viewState),
  )
  const [rightWidth, setRightWidth] = useState(() =>
    readSize(RIGHT_KEY, RIGHT_DEFAULT, RIGHT_MIN, RIGHT_MAX, viewState),
  )
  const [shelfHeight, setShelfHeight] = useState(() =>
    readSize(SHELF_KEY, SHELF_DEFAULT, SHELF_MIN, SHELF_MAX, viewState),
  )
  // The materials pane's own width (ADR 0040 §3) — same drag-and-persist shape.
  const [besideWidth, setBesideWidth] = useState(() =>
    readSize(BESIDE_KEY, BESIDE_DEFAULT, BESIDE_MIN, BESIDE_MAX, viewState),
  )
  useEffect(() => writeSize(LEFT_KEY, leftWidth, viewState), [leftWidth, viewState])
  useEffect(() => writeSize(RIGHT_KEY, rightWidth, viewState), [rightWidth, viewState])
  useEffect(() => writeSize(SHELF_KEY, shelfHeight, viewState), [shelfHeight, viewState])
  useEffect(() => writeSize(BESIDE_KEY, besideWidth, viewState), [besideWidth, viewState])

  // How wide the writing runs (View ▸ Editor width, or Preferences ▸ Editor). ONE piece
  // of state with two surfaces on it (N6): the preferences provider owns it and
  // persists it under the key it has always used, so a saved layout still carries it
  // and the menu row still sets it — but the Preferences window can now set it too,
  // including from the library where there is no editor at all.
  const editorWidth = preferences.editorWidth
  const setEditorWidth = useCallback(
    (next: EditorWidthId) => setPreferences({ editorWidth: next }),
    [setPreferences],
  )

  // How big the reading/writing text is (View ▸ Text size, or Preferences ▸ Editor,
  // ADR 0057) — the same one-fact-two-surfaces shape as `editorWidth` above, but a plain
  // writer preference rather than a piece of the workspace layout: unlike `editorWidth`
  // it is not part of `LayoutState` and is not reset by "Default layout" or carried by
  // Save/Restore layout, the same way `theme` and `rightClick` below are not — it is a
  // fact about the writer's own eyes, not about how the docks are arranged.
  const textSize = preferences.textSize
  const setTextSize = useCallback(
    (next: TextSizeId) => setPreferences({ textSize: next }),
    [setPreferences],
  )

  /**
   * The room the desk has for the pane beside the writing (ADR 0244 §3): the body's
   * width, which does not change when a dock hides (so the docks' giving way never feeds
   * back into its own measure), the root size the writing's floor is in, and the reading
   * size the pane's reading floor is in. A callback ref, as the stage's is; it measures
   * again when the writer changes View ▸ Text size.
   */
  const [bodyRoom, setBodyRoom] = useState({ width: 0, remPx: 16, readingPx: 18 })
  const bodyObserver = useRef<ResizeObserver | null>(null)
  const bodyRef = useCallback(
    (body: HTMLDivElement | null) => {
      bodyObserver.current?.disconnect()
      bodyObserver.current = null
      if (!body) return
      const measure = () => {
        const remPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
        const readingPx = parseFloat(getComputedStyle(body).getPropertyValue('--w-reading-size')) || 18
        setBodyRoom({ width: body.clientWidth, remPx, readingPx })
      }
      measure()
      bodyObserver.current = new ResizeObserver(measure)
      bodyObserver.current.observe(body)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new text size is a new measure
    [textSize],
  )
  // A dock gives way only where the docks are columns beside the stage, from 840: under it the
  // Inspector is a sheet, and the Navigator a screen (a phone) or a sidebar the writer hides (a
  // tablet), so hiding one gives the pane nothing it lacks.
  const docksAreColumns = !touchShell
  const paneFloor = Math.min(besideWidth, readingFloorPx(bodyRoom.readingPx))
  const docksGive =
    twoAcross && docksAreColumns
      ? docksGivingWay(
          bodyRoom.width,
          showNavigator ? { width: leftWidth, kept: navigatorKept } : null,
          showProperties ? { width: rightWidth, kept: propertiesKept } : null,
          paneFloor,
          bodyRoom.remPx,
        )
      : NO_DOCK_GIVES_WAY
  givingWayRef.current = docksGive
  // A TABLET'S PANELS (the tablet design's Part 3.2; `reference/tablet-navigation-design-
  // 2026-10-16.md`): the Inspector docks while the page keeps its 45-character line beside
  // it, and is a sheet under that. Where the page cannot keep the line beside both side
  // panels, the Inspector the writer opened stays and the sidebar floats over the page,
  // opened from its button; an Inspector the writer did not open waits, and the sidebar
  // docks. The sidebar is counted as shown here, so a sidebar the writer hid still opens
  // over the page and never takes the Inspector's place.
  const tablet = touchShell && !isCompact
  const pageFloor = readingFloorPx(bodyRoom.readingPx)
  const inspectorDocks = tablet && inspectorDocksOnTablet(bodyRoom.width, rightWidth, pageFloor)
  const inspectorIsSheet = touchShell && !inspectorDocks
  inspectorIsSheetRef.current = inspectorIsSheet
  const tabletGive = inspectorDocks
    ? tabletPanelsGivingWay(
        bodyRoom.width,
        { width: leftWidth, shown: true },
        { width: rightWidth, shown: showProperties },
        pageFloor,
        tabletLast,
        twoAcross ? paneFloor : 0,
      )
    : NO_DOCK_GIVES_WAY
  const navigatorFloats = tabletGive.navigator
  navigatorFloatsRef.current = navigatorFloats
  // Out of the squeeze (the window grew, the Inspector closed, or it became a sheet) the
  // sidebar is not over the page any more: it docks, as the writer asked for it.
  useEffect(() => {
    if (!navigatorFloats) setNavigatorOverPageOpen(false)
  }, [navigatorFloats])
  /** The sidebar beside the page: the writer's choice, less a dock that gave way or floats. */
  const navigatorDocked = showNavigator && !docksGive.navigator && !navigatorFloats
  /** The sidebar over the page, for the moment the writer picks a screen. */
  const navigatorOverPage = navigatorFloats && navigatorOverPageOpen
  /** What is drawn: docked beside the page, or over it. */
  const navigatorShown = navigatorDocked || navigatorOverPage
  /** Close the sidebar over the page, the keyboard back on its button (APG Dialog's return). */
  const closeNavigatorOverPage = useCallback(() => {
    setNavigatorOverPageOpen(false)
    requestAnimationFrame(() => {
      const active = document.activeElement
      // The tablet bar's sidebar button (`editorScreens.tsx`), found by its name so the phone's
      // screens carry nothing more for it.
      if (active === null || active === document.body)
        document.querySelector<HTMLElement>('.phone-bar--editor [aria-label="Show navigator"]')?.focus({ preventScroll: true })
    })
  }, [])
  /**
   * While the sidebar is over the page, the page, the toolbar and the Inspector behind the dim
   * take no touch, no keyboard and no VoiceOver (UIKit: "preventing interaction with its
   * view"), the way a modal sheet makes the page behind it inert (`Sheet.tsx`); the top bar
   * stays live. The keyboard lands on the tree's current row, and Escape closes it.
   */
  useLayoutEffect(() => {
    if (!navigatorOverPage) return
    const sidebar = document.getElementById(NAVIGATOR_ID)
    const body = sidebar?.parentElement
    if (!sidebar || !body) return
    const behind = [...body.children].filter(
      (element): element is HTMLElement =>
        element instanceof HTMLElement && element !== sidebar && !element.classList.contains('ed-nav-scrim') && !element.inert,
    )
    for (const element of behind) element.inert = true
    const frame = requestAnimationFrame(() => {
      if (sidebar.contains(document.activeElement)) return
      const row =
        sidebar.querySelector<HTMLElement>('[role="tree"] [tabindex="0"]') ?? sidebar.querySelector<HTMLElement>('[role="treeitem"]')
      row?.focus({ preventScroll: true })
    })
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      const active = document.activeElement
      if (active !== null && active !== document.body && !sidebar.contains(active)) return
      event.preventDefault()
      closeNavigatorOverPage()
    }
    document.addEventListener('keydown', onEscape)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onEscape)
      for (const element of behind) element.inert = false
    }
  }, [navigatorOverPage, closeNavigatorOverPage])
  const propertiesShown = inspectorIsSheet
    ? touchSheet === 'properties'
    : showProperties && !docksGive.properties && !tabletGive.properties
  // The pane closed or the room came back: a dock the writer kept gives way again next time.
  const roomForEveryDock =
    !twoAcross ||
    !docksAreColumns ||
    docksGivingWay(
      bodyRoom.width,
      showNavigator ? { width: leftWidth, kept: false } : null,
      showProperties ? { width: rightWidth, kept: false } : null,
      paneFloor,
      bodyRoom.remPx,
    ) === NO_DOCK_GIVES_WAY
  useEffect(() => {
    if (!roomForEveryDock) return
    setNavigatorKept(false)
    setPropertiesKept(false)
  }, [roomForEveryDock])
  /**
   * The room the stage gives the pane (ADR 0244 §3): the stage's width, from the same
   * measure (the body less the docks the desk draws beside it, the grid's own columns), so
   * the pane's ceiling is what keeps the writing at its floor on THIS stage, in the same
   * render the docks give way in: the pane is never drawn once at the old stage's width
   * and again at the new one. The width drawn, stated and dragged is then one number
   * (`besideShown`).
   */
  const stageWidth =
    bodyRoom.width > 0
      ? bodyRoom.width -
        (docksAreColumns
          ? (navigatorDocked ? leftWidth : 0) + (propertiesShown ? rightWidth : 0)
          : !isCompact
            ? (navigatorDocked ? leftWidth : 0) + (inspectorDocks && propertiesShown ? rightWidth : 0)
            : 0)
      : 0
  const besideMax = besideMaxOnStage(stageWidth, bodyRoom.remPx)
  const besideShown = clamp(besideWidth, BESIDE_MIN, besideMax)
  const besideMaxRef = useRef(besideMax)
  besideMaxRef.current = besideMax

  /**
   * WHICH MARKS ARE DRAWN (View ▸ Marks, N1).
   *
   * Session state on purpose, not persisted and not per document: every tool that ships
   * this switch — Word's Show Markup, Google Docs' View ▸ Comments, Premiere's marker
   * swatches — has the writer reach for it deliberately and opens showing everything.
   * Hiding a kind changes nothing underneath it (see `CanvasMarkVisibility`).
   */
  const [marks, setMarks] = useState<CanvasMarkVisibility>(ALL_MARKS_SHOWN)
  const setAllMarks = useCallback((shown: boolean) => {
    setMarks({ comments: shown, sourceLinks: shown, screenNotes: shown, shotPassages: shown, doNotTranslate: shown })
  }, [])
  const toggleMark = useCallback((kind: keyof CanvasMarkVisibility) => {
    setMarks((current) => ({ ...current, [kind]: !current[kind] }))
  }, [])
  /**
   * HOW MANY COMMENT CARDS THE PAGE SHOWS (View ▸ Comments; ADR 0237 C-4; the comments
   * record's rows 37 to 39): every card beside its words, each an icon, or none. "Hide" is
   * the comments' flag of `marks` turned off, so View ▸ Marks' All and None still govern it
   * and hiding the cards hides the fill with them; the other two turn it back on.
   */
  const [commentsView, setCommentsViewState] = useState<CommentsView>('expand')
  const setCommentsView = useCallback((view: CommentsView | 'hide') => {
    if (view === 'hide') {
      setMarks((current) => (current.comments ? { ...current, comments: false } : current))
      return
    }
    setCommentsViewState(view)
    setMarks((current) => (current.comments ? current : { ...current, comments: true }))
  }, [])
  const commentsViewSetting: CommentsView | 'hide' = marks.comments ? commentsView : 'hide'
  /**
   * A LINK TO A COMMENT (the comments record's row 19): the project's link with the comment
   * named, the address a comment email gives (S-9, `readCommentLink`). Only a shared project
   * has an address; a writer's own project gives none.
   */
  const sharedProjectId = liveRole !== null ? (activeProject?.sharedId ?? null) : null
  const commentLinkTo = useCallback(
    (commentId: string): string | null => (sharedProjectId ? `${projectLink(sharedProjectId)}&comment=${encodeURIComponent(commentId)}` : null),
    [sharedProjectId],
  )

  // Saveable workspace layouts (the familiar After Effects / Premiere "Workspaces",
  // exposed through the View menu). `hasSavedLayout` is read once and kept in sync when
  // the writer saves, so "Restore saved layout" only lights up once a layout exists.
  const [hasSavedLayout, setHasSavedLayout] = useState(() => readSavedLayout(viewState) !== null)

  // The strong default arrangement: both side docks open at their default sizes, the
  // shelf down — the arrangement a writer should land in.
  //
  // THE COMPANION PANE IS PART OF THE LAYOUT (F6). Both of these commands used to reset
  // the pane's WIDTH and leave the pane itself open, which is the half-move: after
  // "Default layout" a writer still had a pane they never asked for, now at its default
  // width, and after "Hide panels" it kept about a third of the stage while every other
  // container went away. The pane is a container in the middle exactly as the docks are
  // containers at the sides, so a command that arranges the containers has to include
  // it. `besideOpen` stays the ONE piece of state saying whether it is up — these two
  // set it, they do not keep a second copy.
  const applyDefaultLayout = useCallback(() => {
    setShowNavigator(true)
    setShowProperties(true)
    setShowShelf(false)
    closeBeside()
    setStandingClosed(false)
    setLeftWidth(LEFT_DEFAULT)
    setRightWidth(RIGHT_DEFAULT)
    setShelfHeight(SHELF_DEFAULT)
    setBesideWidth(BESIDE_DEFAULT)
    setEditorWidth('standard')
  }, [setEditorWidth, setShowNavigator, setShowProperties, setShowShelf, closeBeside])

  // Distraction-free writing: hide everything around the page, leave the sizes as they
  // are so returning to them keeps the writer's chosen arrangement. Which is why this
  // one closes the pane WITHOUT touching `besideWidth`: reopening it later restores the
  // writer's own split, the same promise the two docks already make.
  const applyFocusLayout = useCallback(() => {
    setShowNavigator(false)
    setShowProperties(false)
    setShowShelf(false)
    closeBeside()
    setStandingClosed(true)
  }, [setShowNavigator, setShowProperties, setShowShelf, closeBeside])

  const saveCurrentLayout = useCallback(() => {
    writeSavedLayout(
      {
        showNavigator,
        showProperties,
        showShelf,
        leftWidth,
        rightWidth,
        shelfHeight,
        navigatorPanels,
        navigatorCollapsed: [...navigatorCollapsed],
        propertiesTab,
        shelfTab,
        editorWidth,
        besideWidth,
      },
      viewState,
    )
    setHasSavedLayout(true)
  }, [
    showNavigator,
    showProperties,
    showShelf,
    leftWidth,
    rightWidth,
    shelfHeight,
    navigatorPanels,
    navigatorCollapsed,
    propertiesTab,
    shelfTab,
    editorWidth,
    besideWidth,
    viewState,
  ])

  const restoreSavedLayout = useCallback(() => {
    const layout = readSavedLayout(viewState)
    if (!layout) return
    setShowNavigator(layout.showNavigator)
    setShowProperties(layout.showProperties)
    setShowShelf(layout.showShelf)
    setLeftWidth(layout.leftWidth)
    setRightWidth(layout.rightWidth)
    setShelfHeight(layout.shelfHeight)
    setNavigatorPanels(layout.navigatorPanels)
    setNavigatorCollapsed(new Set(layout.navigatorCollapsed))
    setPropertiesTab(layout.propertiesTab)
    setShelfTab(layout.shelfTab)
    setEditorWidth(layout.editorWidth)
    setBesideWidth(layout.besideWidth)
  }, [setEditorWidth, setShowNavigator, setShowProperties, setShowShelf, viewState])

  // Pointer-drag to resize a container: capture the start point + size, then track
  // moves on the window until pointer-up. The side docks drag across (width), the
  // shelf drags up and down (height) from its top edge. A ref holds the teardown so
  // an unmount mid-drag still detaches the listeners.
  const resizeCleanup = useRef<(() => void) | null>(null)
  const startResize = (which: 'left' | 'right' | 'shelf' | 'beside') => (e: ReactPointerEvent) => {
    e.preventDefault()
    const startX = e.clientX
    const startY = e.clientY
    const startLeft = leftWidth
    const startRight = rightWidth
    const startShelf = shelfHeight
    const startBeside = besideShown
    const onMove = (ev: PointerEvent) => {
      if (which === 'left') {
        setLeftWidth(clamp(startLeft + (ev.clientX - startX), LEFT_MIN, LEFT_MAX))
      } else if (which === 'right') {
        setRightWidth(clamp(startRight - (ev.clientX - startX), RIGHT_MIN, RIGHT_MAX))
      } else if (which === 'beside') {
        // The pane sits at the trailing edge of the manuscript, like the right dock —
        // its resizer is its own inline-start edge, so the same "drag toward the
        // manuscript to grow" math applies (`PropertiesPanel`'s `.ed-resizer--start`).
        setBesideWidth(clamp(startBeside - (ev.clientX - startX), BESIDE_MIN, besideMaxRef.current))
      } else {
        setShelfHeight(clamp(startShelf - (ev.clientY - startY), SHELF_MIN, SHELF_MAX))
      }
    }
    const cursorClass = which === 'shelf' ? 'ed-resizing-rows' : 'ed-resizing'
    const stop = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', stop)
      document.body.classList.remove(cursorClass)
      resizeCleanup.current = null
    }
    resizeCleanup.current = stop
    document.body.classList.add(cursorClass)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', stop)
  }
  useEffect(() => () => resizeCleanup.current?.(), [])

  // File ▸ Rename…, the palette, a phone's More, and the Navigator row's Rename…. The
  // document's name is not a line of the page (`canvas/titleOffPage.ts`), so it is renamed
  // where it is shown. 'bar': the bar that names it, the project bar's name on the desk
  // (Figma renames the file where its name shows, `ProjectBar.tsx`) and the top bar's title
  // on a tablet or a phone (`a-document-menu-in-the-title.md`, row 2). 'row': the open
  // document's row in the Navigator, when its own menu asked (VS Code's Explorer, the Finder
  // and Scrivener's binder rename in the row), and when a view other than the writing fills
  // the middle, whose bar names that view; the Navigator is shown first if it was hidden.
  const [renamingDocument, setRenamingDocument] = useState<'bar' | 'row' | null>(null)
  // A phone's project More's Rename…: the project's name as a field in its bar (Part 5).
  const [renamingProject, setRenamingProject] = useState(false)
  // On a phone, the list the project's screen has pushed (Deliverables, Shorts to cut, Cuts,
  // Materials), by its row's id. It stays under a page opened from it, so Back returns to it.
  const [phoneList, setPhoneList] = useState<string | null>(null)
  // Which materials have made it into the writing, of any page (ADR 0259 point 2), and which have not: the
  // other half of the Outline's Source column, read from the same links from the other end (ADR 0008).
  // Derived, never ticked. The other pages are read while their answer shows.
  const goesOut = projectView === 'publish' || projectView === 'packaging'
  const elsewhere = useNamedElsewhere(goesOut || besideMaterial !== null || projectView === 'material' || expandedNodes.has(MATERIALS_ID) || phoneList === MATERIALS_ID, studio)
  const materialUsage = useMemo(() => usageOf(projectMaterials, activeDocument ? [activeDocument, ...(elsewhere ?? [])] : []), [projectMaterials, activeDocument, elsewhere])
  const goingOut = useMemo(() => (goesOut && activeDocument ? withUnnamed(activeDocument, activeProject?.sharedMaterials, elsewhere) : activeDocument), [goesOut, activeDocument, activeProject?.sharedMaterials, elsewhere])
  /** Which right-click menu is open: a row's command runs after the menu closes, and still
   *  reads the menu it came from here (`contextMenuAt` below keeps it current). */
  const openContextMenuKind = useRef<ContextMenuKind | null>(null)
  const startRename = useCallback(() => {
    // On a phone's project screen the open document's row is where its name shows.
    const onPhoneList = isCompactRef.current && phoneScreenRef.current === 'project'
    const inRow = onPhoneList || (!isCompactRef.current && (openContextMenuKind.current === 'tree-document' || chosenView !== null))
    if (inRow && !onPhoneList) {
      setShowNavigator(true)
      setExpandedNodes((current) => new Set(current).add(documentListId(activeProjectType, activeDocFormatId)))
    }
    setRenamingDocument(inRow ? 'row' : 'bar')
  }, [chosenView, setShowNavigator, activeProjectType, activeDocFormatId])
  const justMade = useRef<string | null>(null)
  const endRename = useCallback(
    (name: string | null) => {
      setRenamingDocument(null)
      const made = justMade.current === activeDocId
      justMade.current = null
      if (name === null || !activeDocId) return
      // Its first name is the end of making it, so it is kept with it, as a new folder's is.
      void renameDocument(activeDocId, name).then(() => (made && !isCompactRef.current ? save() : undefined))
    },
    [activeDocId, renameDocument, save],
  )
  useEffect(() => setRenamingDocument(null), [activeDocId, chosenView])
  // A document the type has just made opens with its name being typed, once it is the open one.
  const [naming, setNaming] = useState<string | null>(null)
  useEffect(() => {
    if (naming === null || naming !== activeDocId || chosenView !== null) return
    setNaming(null)
    justMade.current = activeDocId
    setRenamingDocument('bar')
  }, [naming, activeDocId, chosenView])
  // The lists a phone's project screen pushes are the open document's, but Materials: another
  // document opens with none pushed, but the folder it is in.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- where it is as it opens
  useEffect(() => setPhoneList((now) => (now === folderNodeId(folderOf(activeProject, activeDocId ?? '') ?? '') ? now : null)), [activeDocId])

  // The scroll-spy's observer lives in a ref so THIS funnel can keep it aimed at the
  // live elements. A document restore (or any canvas rebuild) replaces the section
  // DOM nodes without changing their ids, and an observer that only met the elements
  // at effect time was left watching detached nodes — the spy went silent until the
  // section LIST changed. Observing at the registration seam ties the observer's
  // subjects to element identity, which is what it actually watches.
  const sectionObserver = useRef<IntersectionObserver | null>(null)
  const registerSection = useCallback((id: string, el: HTMLElement | null) => {
    const prev = sectionEls.current.get(id)
    if (el) {
      if (prev && prev !== el) sectionObserver.current?.unobserve(prev)
      sectionEls.current.set(id, el)
      sectionObserver.current?.observe(el)
    } else {
      if (prev) sectionObserver.current?.unobserve(prev)
      sectionEls.current.delete(id)
    }
  }, [])

  // Jumping to a section (a binder row, a Review finding) is an EXPLICIT pick, so it
  // sets both: the highlight moves at once (before the scroll-spy catches up) and the
  // section commands re-aim at what was just chosen.
  const scrollToSection = useCallback((id: string) => {
    setVisibleSectionId(id)
    setPickedSectionId(id)
    sectionEls.current.get(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  /**
   * The PULSE (ADR 0023) — the short highlight a locator leaves on the place it just
   * took you to, so the eye can find it without the tool having to announce anything.
   * The frames themselves live in `pulse.ts` now, shared with the Inspector's card
   * reveal (ADR 0054) — this wrapper owns only what is section-specific: waiting for
   * the scroll, and restarting cleanly when the same target is pulsed twice.
   *
   * It waits for the scroll to settle before it starts: a highlight that begins during
   * a smooth scroll is usually over by the time you arrive, and smooth-scroll duration
   * is not something a page can control. `scrollend` answers exactly that question
   * where it exists; elsewhere a short timer stands in.
   *
   * No `aria-live`. Moving focus IS the announcement, and firing both at once makes
   * screen readers talk over themselves.
   */
  const pulseAnimations = useRef(new Map<string, Animation>())
  // A pulse's own timers, cleared when the page goes, so none fires after it has.
  const pulseTimers = useRef(new Set<number>())
  const pulseSection = useCallback((id: string) => {
    const el = sectionEls.current.get(id)
    if (!el || typeof el.animate !== 'function') return
    // Restart cleanly if the same target is pulsed twice in a row.
    pulseAnimations.current.get(id)?.cancel()

    const reduced = prefersReducedMotion()

    const start = () => {
      const animation = startPulse(el)
      if (!animation) return
      animation.addEventListener('finish', () => pulseAnimations.current.delete(id))
      pulseAnimations.current.set(id, animation)
    }

    // Under reduced motion the scroll is instant, so there is nothing to wait for.
    if (reduced) {
      start()
      return
    }
    // On a phone the page scrolls the window (§1.7), so the window says when it has settled.
    const scroller: HTMLElement | Window | null = phonePageRef.current ? window : scrollRef.current
    if (scroller && 'onscrollend' in window) {
      const onEnd = () => {
        scroller.removeEventListener('scrollend', onEnd)
        window.clearTimeout(fallback)
        pulseTimers.current.delete(fallback)
        start()
      }
      // A jump that needs no scrolling fires no `scrollend`, so the fallback is not
      // an optimisation — it is what makes the already-visible case work at all.
      const fallback = window.setTimeout(onEnd, SCROLL_SETTLE_MS)
      pulseTimers.current.add(fallback)
      scroller.addEventListener('scrollend', onEnd)
      return
    }
    const settle = window.setTimeout(() => {
      pulseTimers.current.delete(settle)
      start()
    }, SCROLL_SETTLE_MS)
    pulseTimers.current.add(settle)
  }, [])

  useEffect(() => {
    const running = pulseAnimations.current
    const timers = pulseTimers.current
    return () => {
      for (const timer of timers) window.clearTimeout(timer)
      timers.clear()
      for (const animation of running.values()) animation.cancel()
      running.clear()
    }
  }, [])

  /**
   * Jump to a section AND pulse it — what a locator row in the project tree does.
   *
   * The caret goes with the page. ADR 0041 rule 5 says every reveal shares ONE
   * mechanism ("adding a section, jumping from a comment, a locator row"), and this
   * path was the lone exception: it scrolled and pulsed but never called the canvas
   * bridge, so a tree row moved the view while leaving the keyboard wherever it had
   * been — the section looked chosen and was not (C-030's real half; the reported
   * "does not jump at all" was a mis-measurement, corrected 2026-08-20). The three
   * lines below are now the same three, in the same order, that the comment jump and
   * the link jump already use.
   */
  const locateSection = useCallback(
    (id: string) => {
      transitionReadLens('manuscript')
      setProjectView(null)
      scrollToSection(id)
      rangeActions.current?.focusSection(id)
      pulseSection(id)
    },
    [scrollToSection, pulseSection, transitionReadLens],
  )

  /**
   * A NEW SECTION SHOWS ITSELF (N1, QA 11).
   *
   * Adding one used to change nothing a writer could see: no scroll, no caret, no word —
   * so a section added off-screen was invisible, and clicking again (producing a second
   * empty section) was the reasonable response. Now the page goes there, the caret lands
   * in the new title ready to be typed over, and the section pulses exactly as a locator
   * row's jump does — the same three moves, so "I was taken somewhere" reads the same
   * way whoever asked for it.
   *
   * It waits a frame because the section does not exist on the page yet: the provider's
   * document goes down to the canvas, which patches it in, and only then is there
   * anything to scroll to or put a caret in.
   */
  const [pendingReveal, setPendingReveal] = useState<PendingReveal | null>(null)
  /** The words a phone went to, marked until the page's sections change under their offsets. */
  const [phonePlace, setPhonePlace] = useState<{ match: CanvasMatch; sections: StudioDocument['sections'] } | null>(null)
  const revealSection = useCallback(
    (id: string, options: Omit<PendingReveal, 'id'> = {}) => {
      transitionReadLens('manuscript')
      setProjectView(null)
      setPickedSectionId(id)
      setPendingReveal({ id, ...options })
    },
    [transitionReadLens],
  )
  useEffect(() => {
    if (!pendingReveal) return
    const { id, least, at, to, title, pulse, from, enter, keep, fromIndex } = pendingReveal
    // Wait for the section to really be there. It is asked for through the provider, so
    // it exists on the page one render later — and the canvas patches it into the
    // editor in its OWN effect, which runs before this one because it is below it. A
    // timer would have been a guess; this is the moment itself.
    const index = activeDocument?.sections.findIndex((section) => section.id === id) ?? -1
    if (index < 0) return
    // A section that was already there (a join's first part, a moved section) waits for
    // the document the act made, not the one it replaced. A move in a shared project comes
    // back from the server later, so it waits for the section to stand somewhere new.
    if (from !== undefined && activeDocument === from) return
    if (fromIndex !== undefined && index === fromIndex) return
    setPendingReveal(null)
    setVisibleSectionId(id)
    if (enter === false) {
      // Shown in place: the least scroll, none when it is on screen.
      sectionEls.current
        .get(id)
        ?.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
      // Moving a row moves its element, and a moved element loses the focus it held.
      if (keep instanceof HTMLElement && keep.isConnected && document.activeElement !== keep) {
        keep.focus({ preventScroll: true })
      }
    } else if (at !== undefined && to !== undefined && isCompact && activeDocument) {
      // A phone marks the words as Find does: a selection is not drawn on a page that is only
      // read, and taking the focus would call the keyboard up over what the writer came to see.
      setPhonePlace({ match: { sectionId: id, field: title ? 'title' : 'body', start: at, end: to }, sections: activeDocument.sections })
    } else if (at !== undefined) rangeActions.current?.focus(id, at, to ?? at, { title })
    else if (least) rangeActions.current?.focusSection(id, { least })
    else rangeActions.current?.focusSection(id)
    if (pulse !== false) pulseSection(id)
  }, [pendingReveal, activeDocument, pulseSection, isCompact])

  /** Add a section, then reveal it — the one route every "+" in the studio takes. */
  const addSectionAndReveal = useCallback(
    (afterId?: string, role?: string) => {
      // After a numbered row, another of them; after a row of a table, a whole one.
      const { activeDocument: page, activeFormat: format } = studioRef.current
      const id =
        (role ? undefined : typeParts?.row?.(studioRef.current, afterId)?.add()) ??
        addSection(afterId, role ?? rowSlotOf(format, page?.sections.find((section) => section.id === afterId) ?? {})?.role)
      // What has no name to give first is begun at its words (`Format.part`).
      if (id) revealSection(id, format?.part && { at: 0 })
    },
    [addSection, revealSection, typeParts],
  )

  /**
   * A SECTION MOVED OR PUT BACK SHOWS ITSELF WHERE IT NOW STANDS (ADR 0242 §5): one pulse
   * in its new place (ADR 0054), and a scroll only when it is off screen, the least that
   * brings it on. Nothing else moves. A move from the tree keeps the tree's focus; a move
   * from the page keeps the caret at its place in the section's words.
   */
  const showSectionInPlace = useCallback((id: string, fromIndex?: number) => {
    const focused = document.activeElement
    const caret = focused?.closest('.ProseMirror') ? (rangeActions.current?.readCaret() ?? null) : null
    setPickedSectionId(id)
    setPendingReveal(
      caret?.sectionId === id
        ? { id, at: caret.position, fromIndex }
        : { id, enter: false, keep: focused, fromIndex },
    )
  }, [])

  /** Every move of a section, by drag, by the tree's pair or by the chord, takes this route. */
  const moveSectionAndShow = useCallback(
    (fromId: string, toId: string) => {
      const fromIndex = activeDocumentRef.current?.sections.findIndex((section) => section.id === fromId) ?? -1
      if (fromIndex < 0 || fromId === toId) return
      reorderSections(fromId, toId)
      showSectionInPlace(fromId, fromIndex)
    },
    [reorderSections, showSectionInPlace],
  )

  /** ⌃⌘↑ / ⌃⌘↓: the section the writer is in, one place (ADR 0242 §5). */
  const moveSelectedSection = useCallback(
    (direction: 'up' | 'down') => {
      const at = unitAt(activeDocumentRef.current?.sections ?? [], studioRef.current.activeFormat, selectedSectionId)
      const target = at?.[direction === 'up' ? 'before' : 'after']?.[0]
      if (selectedSectionId && target) moveSectionAndShow(selectedSectionId, target.id)
    },
    [moveSectionAndShow, selectedSectionId],
  )

  /**
   * GO TO A SECTION IN ANY DOCUMENT OF THE JOB (ADR 0229) — the Keywords board's rows
   * point at places in documents the writer may not have open, and `locateSection` above
   * can only reach the open one.
   *
   * The closed case is `revealSection`'s own problem one step later: after `openDocument`
   * resolves, the section is not on the page yet — the provider has the new document,
   * React has to render it and the canvas has to patch it in — which is exactly why
   * `revealSection` waits for the section to really exist before it scrolls, puts the
   * caret in and pulses. So this is the two moves in order and no third mechanism.
   */
  const locateSectionInDocument = useCallback(
    (documentId: string, sectionId: string, words?: { start: number; end: number }) => {
      const reveal = () => {
        if (isCompactRef.current) {
          setPhoneScreen('document')
          setTouchSheet(null)
        }
        revealSection(sectionId, words && { at: words.start, ...(words.end > words.start && { to: words.end }), pulse: false })
      }
      if (!words && documentId === activeDocId && projectView === null && activeDocumentRef.current?.sections.some(({ id }) => id === sectionId)) {
        locateSection(sectionId)
        return
      }
      // Not on the page yet: a view is over it, or an act has just made the document or the section.
      if (documentId === activeDocId || documentId === studioRef.current.activeDocument?.id) return reveal()
      void openDocument(documentId).then(reveal)
    },
    [activeDocId, projectView, locateSection, openDocument, revealSection],
  )

  /**
   * ONE REVEAL, FOUR CALLERS (ADR 0054, closing B7f). `editSectionRole`, the old Name this
   * draft (a window since S-14) and `showRuntimeTarget` were three hand-copies of the same move — open the
   * Properties dock, pick the tab, then reach a control once the tab has rendered —
   * and B7f's own trigger said the extraction is owed "the moment a fourth copy
   * appears". The fourth is here: a click on a marked range reveals that comment's
   * card or that source link's row (ADR 0054). So the move is now ONE function and one
   * effect, and each caller only says WHAT to reveal.
   *
   * The dock-side kind ('source-link') hands the reach-and-light step to the Inspector
   * itself (its rows own their DOM), through the `revealSourceLink` prop below; the
   * three original kinds keep their exact reach here, unchanged — they sit on
   * F4-tested paths.
   *
   * The token makes a REPEAT press reveal again (the bump counter the originals used);
   * the effect clears the state after acting so a later tab switch cannot replay a
   * stale focus steal — which is why the original role effect cleared too.
   */
  const [propertiesReveal, setPropertiesReveal] = useState<{
    target: PropertiesRevealTarget
    token: number
  } | null>(null)
  const revealToken = useRef(0)
  const revealInProperties = useCallback((target: PropertiesRevealTarget) => {
    // The kinds that name a section pick it first, so the section-scoped Inspector is
    // showing the right section before anything is reached for (ADR 0054 §5).
    if (
      target.kind === 'role' ||
      target.kind === 'source-link' ||
      target.kind === 'promises' ||
      target.kind === 'held-beats'
    ) {
      setPickedSectionId(target.sectionId)
    }
    setShowProperties(true)
    setPropertiesTab(target.kind === 'worries' ? 'craft' : 'inspector')
    revealToken.current += 1
    setPropertiesReveal({ target, token: revealToken.current })
  }, [setShowProperties])

  // A page of the project the lens is not for shows its writing, and the next one it is for the lens.
  const ownLens = chosenLens === null || typeParts?.lenses?.[chosenLens]?.why?.(activeFormat) ? null : chosenLens
  const projectId = activeProject?.id
  const closedParts = useClosedParts(
    activeProjectType,
    useMemo(() => documents.filter((doc) => projectIdOf(doc) === projectId), [documents, projectId]),
    activeDocId,
    readDocument,
  )
  /**
   * A view of any document, with the material or the deliverable it opens at (a source's own page is
   * where a marked passage is read). Opening a document RESETS the project view (the branch-reveal
   * effect above) and the open material (the research-surface reset further down, ADR 0031), a moment
   * after its promise is done. So the view is held here and shown by an effect declared BELOW the last
   * of those resets, which is what puts it last in the same pass, the ordering `revealSection`'s own
   * effect already relies on.
   */
  const [pendingView, setPendingView] = useState<{ view: ProjectViewId | 'cuts'; id: string | null; words?: { start: number; end: number } } | null>(null)
  /** The cut to show in its tray, asked for once. */
  const [shownCut, setShownCut] = useState<{ id: string } | null>(null)
  const showViewOf = useCallback(
    (documentId: string, view: ProjectViewId | 'cuts', id: string | null = null, words?: { start: number; end: number }) => {
      const show = () => setPendingView({ view, id, words })
      // A material is the project's, and is read from whichever page is open (ADR 0259 point 2).
      if (documentId === activeDocId || view === 'material') show()
      else void openDocument(documentId).then(show)
    },
    [activeDocId, openDocument],
  )
  const [partNotes, setPartNotes] = useState<Readonly<Record<string, string>>>({})
  const [waiting, setWaiting] = useState<CatchUpInTree | null>(null)
  const sectionMenuRef = useRef<(sectionId: string, button: HTMLElement) => void>(() => undefined)
  // A deliverable the type draws itself, where this document's Format carries it.
  const ownDeliverable = projectView === 'deliverables' ? documentDeliverableNodes.find(({ id }) => id === activeDeliverableId) : undefined
  const OwnDeliverable = ownDeliverable && typeParts?.deliverables?.[ownDeliverable.id]?.View
  const ownDeliverableId = OwnDeliverable ? ownDeliverable.id : null
  const typeActs = useMemo<TypeActs>(() => ({
    view: projectView,
    showView: setProjectView,
    deliverable: ownDeliverableId,
    lens: projectView === null ? ownLens : null,
    showLens: showOwnLens,
    pane: ownPane,
    over,
    showOver,
    showPane: (id) => {
      setOwnPane(id)
      if (id !== null) {
        setProjectView(null)
        // On a phone it is a sheet, and one is up at a time.
        if (isCompactRef.current) setTouchSheet(null)
      }
      if (id === standing && !standingWaits) setStandingClosed(false)
    },
    goToSection: locateSectionInDocument,
    goToView: showViewOf,
    showBeside,
    nameDocument: (id) => {
      setProjectView(null)
      setPhoneScreen('document')
      setNaming(id)
    },
    showField: (sectionId, control, page) => revealInProperties({ kind: 'role', sectionId, control, page }),
    caret: () => {
      const view = rangeActions.current?.view.current
      const inTitle = view ? sectionIdAt(view.state) : null
      const at = rangeActions.current?.readCaret() ?? (inTitle ? { sectionId: inTitle, position: null } : null)
      // A part picked without the caret, by its length or in the tree, is the one the Inspector names.
      const picked = pickedRef.current
      return picked && at?.sectionId !== picked ? { sectionId: picked, position: null } : at
    },
    selection: () => rangeActions.current?.read() ?? null,
    landed: (sectionId, { start, end, title }) => {
      if (title && !isCompact) return revealSection(sectionId)
      setPickedSectionId(sectionId)
      setPendingInsertCaret({ sectionId, position: title ? 0 : end, quiet: isCompact })
      // A finger puts in several with the sheet up, and the keyboard would take its place.
      if (isCompact) revealSection(sectionId, { at: start, to: end, title, pulse: false })
    },
    moveSection: moveSectionAndShow,
    fact: openFact,
    showFact,
    tellTree: setWaiting,
    pickComment: (id) => pickComment(id),
    sectionMenu: (id, button) => sectionMenuRef.current(id, button),
    studio: () => studioRef.current,
    parts: closedParts,
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `pickComment`, made further down, is the same for good
  }), [moveSectionAndShow, projectView, ownDeliverableId, ownLens, showOwnLens, ownPane, over, standing, standingWaits, locateSectionInDocument, revealInProperties, isCompact, revealSection, closedParts, showViewOf, showBeside, openFact, showFact])
  const type = useMemo(() => (typeParts ? { parts: typeParts, acts: typeActs } : null), [typeParts, typeActs])
  const inTwoLanguages = typeParts?.pane?.has(LANGUAGE_PANE, activeFormat, studio) === true
  const languagesShowing = inTwoLanguages && ownPane === LANGUAGE_PANE && projectView === null && !inLens
  const languages = useMemo(
    () =>
      inTwoLanguages
        ? {
            showing: languagesShowing,
            toggle: () => {
              if (languagesShowing) return closeBeside()
              transitionReadLens('manuscript')
              typeActs.showPane(LANGUAGE_PANE)
            },
          }
        : null,
    [inTwoLanguages, languagesShowing, closeBeside, transitionReadLens, typeActs],
  )
  const previewing = standing === null ? previewLens : projectView === null && ownPane === standing
  const pressPreview = useCallback(
    () => (standing === null ? pressReadLens('preview', previewLens) : previewing ? closeBeside() : typeActs.showPane(standing)),
    [standing, previewLens, previewing, pressReadLens, closeBeside, typeActs],
  )
  const factNames = useMemo(() => (activeProject ? typeParts?.factNames?.(activeProject) : undefined), [typeParts, activeProject])
  // Again as a fact is kept, renamed or let go: each has a row of its own.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const typeRows = useMemo(() => typeParts?.commands?.(typeActs, () => studioRef.current), [typeParts, typeActs, factNames])
  const OwnLens = projectView === null && ownLens !== null ? typeParts?.lenses?.[ownLens]?.Lens : undefined
  const showsTypeView = projectView !== null && isTypeView(projectView)
  const OwnView = showsTypeView ? typeParts?.views?.[projectView]?.View : undefined
  // The type's parts could not be fetched: said as any part that was not is, with the writing
  // (on a phone the project's screen) in the place of a view of theirs.
  const typePartsLost = ownParts === null && (activeProjectType.partsId ?? activeFormat?.ownPage ?? drawnBy ?? activeFormat?.sentAs) !== undefined
  useEffect(() => {
    if (typePartsLost) showNotice(partNotLoaded())
  }, [typePartsLost, showNotice])
  useEffect(() => {
    if (!typePartsLost || !showsTypeView) return
    setProjectView(null)
    if (isCompactRef.current) setPhoneScreen('project')
    showNotice(partNotLoaded())
  }, [typePartsLost, showsTypeView, showNotice])

  /** Go to one place a name is written (ADR 0257 VD-2): those exact words, in any document. */
  const goToTermPlace = useCallback(
    ({ documentId, sectionId, field, start, end }: WordsPlace) => {
      const reveal = () => revealSection(sectionId, { at: start, to: end, title: field === 'title', pulse: false })
      if (documentId === activeDocId) reveal()
      else void openDocument(documentId).then(reveal)
    },
    [activeDocId, openDocument, revealSection],
  )

  useEffect(() => {
    // A phone's Properties sheet reaches for its own rows (`phonePropertiesReveal`, below).
    if (!propertiesReveal || isCompact) return
    const { target } = propertiesReveal
    // The Inspector's own rows light themselves (SourcesGroup reads
    // the reveal as a prop and report back through onRevealed below). HeldBeatsGroup
    // joins them here rather than below: its card is a `<details>` that may be
    // collapsed, so IT has to open itself before anything can be scrolled into view.
    if (
      target.kind === 'source-link' ||
      target.kind === 'held-beats' ||
      target.kind === 'worries'
    )
      return
    // The control exists only after the dock and tab have rendered — which is exactly
    // when an effect runs. A timer here would be a guess about how long React takes.
    if (target.kind === 'role') {
      const select = document.getElementById(target.control ?? `ed-insp-role-${target.sectionId}`)
      if (!select) return
      setPropertiesReveal(null)
      select.focus()
      select.scrollIntoView({ block: 'nearest' })
      return
    }
    if (target.kind === 'promises') {
      // The Promises card's own first control — it renders once the badge's section is
      // picked (the card needs a selected section to offer "Mark as setup" at all).
      const button = document.querySelector<HTMLButtonElement>('.ed-promise-add')
      if (!button) return
      setPropertiesReveal(null)
      button.focus()
      button.scrollIntoView({ block: 'nearest' })
      return
    }
    // runtime-target. The row is the last of the last card in a panel that scrolls
    // (~1300px down at 720p, which is the whole of C-051), so the reveal is the point
    // — `focus()` alone relies on the browser's own scrolling.
    const el = document.getElementById('ed-insp-target-minutes')
    if (!(el instanceof HTMLInputElement)) return
    setPropertiesReveal(null)
    el.focus()
    el.scrollIntoView({ block: 'nearest' })
  }, [propertiesReveal, selectedSectionId, propertiesTab, propertiesShown, isCompact])
  /** The Inspector's card reveals, cleared when the card reports it has lit. */
  const clearPropertiesReveal = useCallback(() => setPropertiesReveal(null), [])
  const revealSourceLink =
    propertiesReveal?.target.kind === 'source-link'
      ? { ...propertiesReveal.target, token: propertiesReveal.token }
      : null
  // The Held Beats card is section-scoped, not id-scoped (there is one card per
  // selected section, not one row per beat) — so the reveal it self-lights on names
  // the SECTION rather than one beat, unlike revealSourceLink above.
  const revealHeldBeats =
    propertiesReveal?.target.kind === 'held-beats'
      ? { sectionId: propertiesReveal.target.sectionId, token: propertiesReveal.token }
      : null
  /** The Craft drawer's worry-capture field, asked for by Edit ▸ Park a worry. */
  const revealWorries =
    propertiesReveal?.target.kind === 'worries' ? { token: propertiesReveal.token } : null
  /** The same reveals on a phone, where Properties is its own sheet and finds its own place
   *  for each (§6.12). */
  const phonePropertiesReveal = useMemo((): PhonePropertiesReveal | null => {
    if (!propertiesReveal || !isCompact) return null
    const { target, token } = propertiesReveal
    return { ...target, token }
  }, [propertiesReveal, isCompact])
  const parkAWorry = useCallback(
    () => revealInProperties({ kind: 'worries' }),
    [revealInProperties],
  )

  /**
   * The canvas's role MARKER, pressed (N1, GAP 18c). A role has one home — the
   * Inspector's Role select (ADR 0013) — so this reveals and focuses that exact control
   * rather than growing a second one in the canvas. The marker is the way in; the select
   * is still the place.
   */
  const editSectionRole = useCallback(
    (id: string) => revealInProperties({ kind: 'role', sectionId: id }),
    [revealInProperties],
  )

  /**
   * The canvas's promise BADGE, pressed (ADR 0133 addendum). A promise mark has one
   * home — the Inspector's Promises card (ADR 0013) — so the badge reveals that card
   * through the same one-reveal seam the role marker rides (ADR 0054), landing on its
   * "Mark as setup" control. The badge is the way in; the card is still the place.
   */
  const openPromisesCard = useCallback(
    (id: string) => revealInProperties({ kind: 'promises', sectionId: id }),
    [revealInProperties],
  )

  /**
   * The canvas's Held Beat BADGE, pressed (register row 49). A Held Beat mark has one
   * home — the Inspector's Held Beats card (ADR 0013) — so the badge reveals that card
   * through the same one-reveal seam the role marker and the promise badge ride
   * (ADR 0054). The badge is the way in; the card is still the place.
   */
  const openHeldBeatsCard = useCallback(
    (id: string) => revealInProperties({ kind: 'held-beats', sectionId: id }),
    [revealInProperties],
  )

  // Selection follows the caret through ProseCanvas's explicit callback. The focus
  // listener also preserves selection when a section tool receives keyboard focus.
  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const target = e.target
      if (!(target instanceof Element)) return
      // A section's row in the tree picks its section too, so ⌃⌘↑ from the tree moves
      // the row the writer is on (ADR 0242 §5), as a right-click on it already does.
      const id =
        target.closest('[data-section-id]')?.getAttribute('data-section-id') ??
        target.closest('[data-tree-section-id]')?.getAttribute('data-tree-section-id')
      if (id) setPickedSectionId(id)
    }
    document.addEventListener('focusin', onFocusIn)
    return () => document.removeEventListener('focusin', onFocusIn)
  }, [])

  // Deterministic writing checks — the Review tab's data. `null` until run at least
  // once for this view; the tab shows a Run/Refresh affordance either way.
  const [checks, setChecks] = useState<CheckFinding[] | null>(null)
  // Whether the checks have been run at all, for the one reader that must not START them:
  // adding a word must not turn "Not run yet" into a full list nobody asked for.
  const checksRef = useRef<CheckFinding[] | null>(checks)
  /** The run in hand: one started later is the one that answers. */
  const checksRunRef = useRef(0)
  useEffect(() => {
    checksRef.current = checks
  }, [checks])
  /**
   * Whether this manuscript is predominantly Arabic — the same share and threshold the
   * speaking clock's Arabic caution already judges by (ADR 0042 §2), read here so
   * Findings can say what its English-only checks can and cannot see (ADR 0163).
   */
  const arabicManuscript = useMemo(
    () => (activeDocument ? documentIsPredominantlyArabic(activeDocument) : false),
    [activeDocument],
  )
  /**
   * Whether there is ANY Arabic in the manuscript — the gate on the six Arabic
   * operations (ADR 0174), and the honest condition for them: a bidi hygiene operation
   * belongs to any script carrying Arabic and to no script without, which is a fact
   * about the words and not about the project type. Same shape and same cost as the
   * predominance read above it.
   */
  const hasArabic = useMemo(
    () => (activeDocument ? documentHasArabic(activeDocument) : false),
    [activeDocument],
  )

  /** The project's own words, for the checks and for the two ways of adding one. */
  const projectTermsRef = useRef<readonly LexiconEntry[]>(projectTerms)
  useEffect(() => {
    projectTermsRef.current = projectTerms
  }, [projectTerms])

  /** Do a press's act once the part of the studio it needs has been fetched (ADR 0129), and say so
   *  where it could not be. */
  const onDemand = useCallback(
    <Part,>(load: () => Promise<Part>, act: (part: Part) => unknown, undo?: () => void) =>
      void load().then(act).catch(() => {
        undo?.()
        showNotice(partNotLoaded())
      }),
    [showNotice],
  )
  /** Parts for every type join the open type's own, each once. */
  const join = (one: (parts: TypeParts | null) => TypeParts) => setJoined((now) => (now.includes(one) ? now : [...now, one]))
  /** The open page has words with a last day, saved or not. */
  const timed = useMemo(() => activeDocument !== null && firstEnds(activeDocument) !== undefined, [activeDocument])
  // Answers to a page (`answers/`) and Catch up, once a project has somebody to give one, or one has
  // come, or a page of it has a question.
  const answered =
    over !== null || studio.liveRole !== null || timed || documents.some(({ until }) => until) || activeDocument?.comments?.some((comment) => comment.verdict || comment.for || comment.by) || documents.some(({ asks }) => asks) || activeProject?.facts?.some(({ comments }) => comments?.length) || /"(asks|sheet)":/.test(viewState.get('katib.sentPages.v1') ?? '')
  useEffect(() => {
    if (answered) onDemand(() => import('./answers/answerParts'), (acts) => join(acts.withAnswers))
  }, [answered, onDemand])
  // Folders, and a page's other language, join once the page is up.
  useEffect(() => {
    void folderParts()
      .then((part) => {
        join(part.withFolders)
        return part.otherLanguage()
      })
      .then((part) => join(part.withLanguages), () => {})
  }, [])
  // A page that has gone out (`went/`), and words that have a last day (`until/`), wherever there are some;
  // and where a type keeps facts, the act that gives a passage one.
  const isOut = activeFormat?.goesOut !== undefined && activeDocument?.episodeStage === activeFormat.goesOut.id
  useEffect(() => {
    if (isOut) onDemand(() => import('./went/wentParts'), (went) => join(went.withWent))
  }, [isOut, onDemand])
  const keepsUsual = timed || keepsFacts || documents.some(({ until }) => until)
  useEffect(() => {
    if (keepsUsual) onDemand(() => import('./until/untilParts'), (until) => join(until.withUntil))
  }, [keepsUsual, onDemand])
  const findInProject = useCallback(
    () =>
      onDemand(() => import('./find/findParts'), (part) => {
        join(part.withFind)
        setProjectView(part.FIND)
        setFindView(part.FIND)
        // Left for the project's screen it is still the view, and is shown again.
        if (isCompactRef.current) setPhoneScreen('document')
      }),
    [onDemand],
  )
  /** Whether the Inspector was up when the search took its place: closing the search leaves it so. */
  const beforeLines = useRef(false)
  const dockNow = useRef({ tab: propertiesTab, shown: propertiesShown })
  dockNow.current = { tab: propertiesTab, shown: propertiesShown }
  const searchWriting = useCallback(
    () => {
      if (isCompact) holdKeyboard('Search all your writing')
      onDemand(() => import('./oldLines/lineParts'), (part) => {
        join(part.withLines)
        if (isCompact) return showOver(part.LINES)
        const { tab, shown } = dockNow.current
        if (tab === 'lines' && shown) return part.focusSearch()
        beforeLines.current = shown
        // A version on the page goes back to the page itself.
        if (tab === 'history') transitionReadLens('manuscript')
        setShowProperties(true)
        setPropertiesTab('lines')
      })
    },
    [onDemand, isCompact, setShowProperties, transitionReadLens],
  )
  const closeLines = useCallback(() => {
    setPropertiesTab('inspector')
    if (!beforeLines.current || inspectorIsSheetRef.current) setShowProperties(false)
  }, [setShowProperties])

  /**
   * Run one Arabic operation over the writer's selection, or over the whole script when
   * nothing is selected (ADR 0174).
   *
   * THE SCOPE RULE, in one line: a selection is the writer's own word about what they
   * meant, so it is applied verbatim; with no selection the operation sweeps the script
   * the way Find and replace's Replace all does, and the two operations that would be
   * wrong in English prose gate themselves per paragraph on the way (the core function's
   * own rule, not this page's).
   *
   * The count comes back from core and is SAID afterwards. An operation that rewrote a
   * hundred places silently would be the machine normaliser this studio is not; a number
   * a writer can check against the Findings panel is what makes it an offer.
   *
   * `activeDocumentRef` rather than `activeDocument` for ADR 0153's reason: a dep on the
   * live document re-mints this callback, and the whole command bridge with it, on every
   * keystroke.
   */
  const runArabicOperation = useCallback(
    (op: ArabicOperationId) => {
      onDemand(() => import('@/features/session/jobWideActs'), ({ applyArabicOperation }) => {
        const doc = activeDocumentRef.current
        if (!doc) return
        const selection = rangeActions.current?.read() ?? null
        const scope: ArabicOperationScope =
          selection && selection.end > selection.start
            ? {
                kind: 'selection',
                sectionId: selection.sectionId,
                start: selection.start,
                end: selection.end,
              }
            : { kind: 'document' }
        const result = applyArabicOperation(doc, op, scope)
        if (result.count === 0) {
          showNotice({ kind: 'info', text: arabicOperationFoundNothing(op) })
          return
        }
        // The document core already built is the one to keep — it walked `updateSection`
        // one small edit at a time so the writer's comments and links stayed attached.
        // The recompute is only for the case where the document moved underneath us.
        applyDocumentOperation((cur) =>
          cur === doc ? result.doc : applyArabicOperation(cur, op, scope).doc,
        )
        showNotice({ kind: 'info', text: arabicOperationDone(op, result.count) })
      })
    },
    [applyDocumentOperation, onDemand, showNotice],
  )

  /**
   * THE JOB'S HALF OF THE FINDINGS (ADR 0193) — what only the whole job can see: a
   * Pillar no asset carries, a setup no document pays off, a Proof nothing draws on.
   *
   * It is READ ON DEMAND, exactly as the Arabic stem list is (ADR 0173): the job's other
   * documents are in the store, not in memory (the studio holds SUMMARIES, never every
   * body), and this is the one moment a writer has asked for a reading. A document that
   * fails to load is left out rather than failing the run, which is the same posture the
   * stem fetch takes — a reason to say less, never a reason to say nothing.
   *
   * Everything the reading needs is pack DATA resolved here: which observations this
   * project type declares, which document is the one the assets are cut from, and the
   * source Format's own words for its lane and proof slots. Core is handed facts and
   * never asked what a campaign is.
   */
  const jobObservationsFor = useCallback(
    async (doc: StudioDocument): Promise<CheckFinding[]> => {
      const plan = jobPlanRef.current
      if (plan === null || plan.observations.length === 0) return []
      const loaded = await Promise.all(
        plan.documents.map(async (row) =>
          row.id === doc.id
            ? { document: doc, title: row.title }
            : await readDocument(row.id).then(
                (found) => (found ? { document: found, title: row.title } : null),
                () => null,
              ),
        ),
      )
      const documents = loaded.filter((row): row is { document: StudioDocument; title: string } => row !== null)
      const { findJobObservations } = await import('@katib/core/jobFindings')
      return findJobObservations({
        observations: plan.observations,
        documents,
        sourceDocumentId: plan.sourceDocumentId,
        ...(plan.laneRole === undefined ? {} : { laneRole: plan.laneRole }),
        ...(plan.proofRole === undefined ? {} : { proofRole: plan.proofRole }),
        words: plan.words,
        activeDocumentId: doc.id,
      })
    },
    [readDocument],
  )

  /**
   * Run the checks over one named document. Separate from `runChecksNow` below, and
   * deliberately NOT the same function with an optional argument: `runChecksNow` is
   * handed straight to a button's `onClick`, so a first parameter would arrive as a
   * MouseEvent and the checks would run over an event object. (Found in a browser pass,
   * not by a test — jsdom never wired the click.)
   */
  const runChecksOver = useCallback(async (doc: StudioDocument, terms = projectTermsRef.current) => {
    // The checks come with their first run (ADR 0129).
    const run = ++checksRunRef.current
    const { activeProject: project } = studioRef.current
    const [engine, owing] = await Promise.all([
      import('@katib/core/checks').catch(() => null),
      // What this piece owes of the Brief's lines, and of the facts it says (ADR 0259 point 6).
      briefProfile?.mustSayKinds || project?.facts ? import('./brief/owing').catch(() => null) : null,
    ])
    if (run !== checksRunRef.current || activeDocumentRef.current?.id !== doc.id) return
    // A browser remembers a part it could not fetch, so a second press would fail as this one did.
    if (!engine) return showNotice({ ...errorNotice('Sorry, the checks could not load.'), action: { label: 'Reload', run: () => window.location.reload() } })
    const { briefTerms, runChecks } = engine
    // The project's own names and terms (ADR 0186), read through a ref for the same
    // reason the document is: this runs on an explicit press, and a dep on the list
    // itself would re-mint the callback — and Tools ▸ Review's bridge row with it — on
    // every keystroke in the Names and terms view. Adding a word is the one caller that hands
    // the list in: it re-runs the checks in the same turn, before React has committed the list
    // the ref is fed from.
    const ownWords = lexiconWords(terms)
    // Every judgement this writer has already made is applied HERE, against the very
    // document the checks just read (ADR 0177). It cannot be done later, in a memo over
    // the live document, and the reason is the findings' own offsets: they are a snapshot
    // of the text at run time, so once the writer types again a span means something else,
    // and a judgement re-derived from the current text would be re-derived from the wrong
    // words. Running it here also costs nothing per keystroke, which the memo would.
    const judged = (findings: CheckFinding[]) => partitionDismissedFindings(doc, findings).kept
    // The job's findings land in the same list as the document's own, so the panel keeps
    // one list and one set of chips (ADR 0193). The document's half is shown first and
    // immediately; the job's half is appended when the store has answered. Both halves go
    // through `judged`, because a job's observation the writer has already dismissed is
    // dismissed like any other finding — the Ignore they pressed means what it says.
    const withJob = (own: CheckFinding[]) => {
      setChecks(own)
      void jobObservationsFor(doc).then(
        (job) => {
          const kept = judged(job)
          if (kept.length > 0 && activeDocumentRef.current?.id === doc.id) {
            setChecks([...own, ...kept])
          }
        },
        () => {},
      )
    }
    // No Arabic in the manuscript, no reason to fetch 48 kB of Arabic stems (ADR 0173).
    // With Arabic, the list is fetched once and the run waits for it; if that fetch fails
    // the other seven checks still run, because a missing word list is a reason to say
    // less, never a reason to say nothing.
    // WHAT MAY BE LOOKED FOR, and what to look for with it (ADR 0191). The Format
    // declares which checks run over a document written in it; the brief profile declares
    // which of its own fields hold the job's must-say and must-not-say lines. Both are
    // pack data, so no field id and no check id is written out here — a project type that
    // declares neither simply gets neither, with nothing to change on this screen.
    const asked = briefProfile?.mustSayFieldId ? briefTerms(briefField(brief, briefProfile.mustSayFieldId)) : []
    const inputs = {
      format: formatFor(doc.formatId),
      mustSay: owing ? owing.mustSayOn(doc, formatFor(doc.formatId), asked, briefProfile, project) : asked,
      mustNotSay: briefProfile?.mustNotSayFieldId
        ? briefTerms(briefField(brief, briefProfile.mustNotSayFieldId))
        : [],
      // And the words this project has told the studio are its own (ADR 0186), which is a
      // fact about the PROJECT rather than about the Format or the brief — so it joins the
      // same object rather than getting a route of its own.
      ownWords,
      // The job's own constraints (ADR 0227) — the wording rules written on the project,
      // or the ones its type seeds. They ride here for `ownWords`' reason: a fact about
      // the project, resolved on this side, handed over as core's own records. The
      // Format still decides whether they are read at all, because they are the
      // `constraint` check and every Format declares it.
      jobConstraints,
    }
    // Names in two forms (ADR 0257 VD-4) are read over the project's own list, by a module
    // fetched here; everything lands at once, so a finding never leaves the list and returns.
    // The quotes that changed (VD-5) come the same way, where the document has one.
    // What each passage is asked (VD-18) too, where the writer has set anything on one, or
    // said which Arabic the script is in.
    // The words that need a source (VD-15) too, where the writer marked some. They are the writer's
    // own marks and no check of the words, so a passage that is not to be checked keeps them.
    const nothing = () => undefined
    const passages =
      (scriptVariety || doc.sections.some((section) => section.paragraphDirections)) && import('@katib/core/passageChecks').catch(nothing)
    const arabic = documentHasArabic(doc) && loadArabicStemLexicon().catch(nothing)
    const forms = terms.length > 0 && import('./spellingForms').catch(nothing)
    const quotes = doc.passageLinks?.some((link) => link.exact) && import('./exactQuotes').catch(nothing)
    const needs = inputs.format?.checkIds?.includes('source-need') && doc.sections.some((section) => sourceNeedsOf(section).length > 0) && loadSourceNeeds().catch(nothing)
    // A motif's uses (VD-16) are told against the writer's own rules, and Echo leaves them, once
    // everything else has been said.
    const planted = inputs.format?.checkIds?.includes('motif') && !!doc.motifs && loadMotifUses().catch(nothing)
    const ask = (arabicStems?: ArabicStemLexicon) => [...runChecks(doc, { ...inputs, arabicStems }), ...(owing?.conditionsOn(doc, inputs.format, project) ?? [])]
    if (!arabic && !forms && !quotes && !passages && !needs && !planted) withJob(judged(ask()))
    else
      void Promise.all([arabic || undefined, forms || undefined, quotes || undefined, passages || undefined, needs || undefined, planted || undefined]).then(([stems, found, quoted, asked, marked, motifs]) => {
        const own = [...ask(stems), ...(found?.namesInTwoForms(doc, inputs.format, terms, stems) ?? [])]
        const all = quoted?.checkQuotes(doc, inputs.format, own) ?? own
        const heard = asked?.asEachPassageAsks(doc, all, scriptVariety, (read) => runChecks(read, { ...inputs, arabicStems: stems })) ?? all
        const said = [...heard, ...(marked?.findSourceNeeds(doc) ?? [])]
        withJob(judged(motifs?.withMotifs(doc, inputs.format, pace, stems, said) ?? said))
      })
  }, [brief, briefProfile, jobConstraints, jobObservationsFor, pace, scriptVariety, showNotice])

  const runChecksNow = useCallback(() => {
    // The CURRENT document at the moment the writer asks (ADR 0153): a dep on
    // `activeDocument` itself re-minted this — and Tools ▸ Review's bridge row with
    // it — every keystroke, for a read that only happens on an explicit run.
    const doc = activeDocumentRef.current
    if (doc) void runChecksOver(doc)
  }, [runChecksOver])

  /** The same, where the checks have been run at all: what they ask of the writing has changed. */
  const recheck = useCallback(() => {
    if (checksRef.current !== null) runChecksNow()
  }, [runChecksNow])
  useEffect(recheck, [scriptVariety]) // eslint-disable-line react-hooks/exhaustive-deps
  // The list and the tree's filled row are the open document's. One opened by any other way than its
  // row (File ▸ Add, the palette, a link) takes both with it; a row of its own that was pressed stays.
  useEffect(() => {
    if (!activeDocId) return
    const own = documentNodeId(activeDocId)
    setTreeSelectedId((row) => (row?.startsWith(own) ? row : row && own))
    recheck()
  }, [activeDocId]) // eslint-disable-line react-hooks/exhaustive-deps

  /** One press in Findings, from any of its rows: the document changed in one step of Undo and
   *  the checks run again over it, or the sentence for a press that changed nothing. */
  const changeFromFindings = useCallback(
    (change: (doc: StudioDocument) => StudioDocument): string | null => {
      const before = activeDocumentRef.current
      if (!before) return null
      const after = change(before)
      // Nothing to do — no fix, or the words moved. Say so rather than looking broken:
      // the writer pressed a button and has to be told why the text did not change, on the
      // finding's own row where it was pressed (ADR 0237 C-4).
      if (after === before) return FINDING_MOVED_ON
      applyDocumentOperation(() => after)
      // Over `after`, never off the ref: React has not committed the edit yet, so the ref
      // still holds the document from before and a re-run off it would put the row the
      // writer just fixed straight back into the list.
      void runChecksOver(after)
      return null
    },
    [applyDocumentOperation, runChecksOver],
  )

  /**
   * APPLY A FINDING'S ONE CORRECTION (ADR 0176), from the row that reported it.
   *
   * Three things happen, and each is the convention the grounding pass found rather than
   * a choice made here (`research/fix-from-a-findings-list.md`):
   *
   *  · The document is rewritten through `applyFindingFix`, which resolves the finding's
   *    place — a real section, or one of the Packaging pseudo-sections the same checks
   *    mint — and refuses outright if the writing moved under the offsets since the
   *    checks ran. One `applyDocumentOperation`, so ⌘Z takes it back the way ⌘Z takes
   *    back anything else; every product surveyed treats an applied fix as an ordinary
   *    undoable edit rather than shipping a bespoke undo.
   *  · The checks are RE-RUN, so the row that was just fixed leaves the list — Word's
   *    Editor pane and Docs' sidebar both drop a row once it has been acted on, and a
   *    list still offering a correction that has already been made is a list lying.
   *  · The manuscript scrolls to the place, so the writer sees the change land. Applying
   *    from a list moves the document to the location in every product where that was
   *    confirmed (InDesign Preflight, Word's Editor pane, LibreOffice's Accessibility
   *    Check), and it is the same gesture this panel's rows already make on a plain click.
   *    A Packaging fix has no section to scroll to, so it simply does not.
   */
  const fixFinding = useCallback(
    (finding: CheckFinding): string | null => {
      const why = changeFromFindings((doc) => applyFindingFix(doc, finding))
      if (why === null && !finding.sectionId.startsWith('packaging:')) {
        scrollToSection(finding.sectionId)
        if (isCompact) setPhoneScreen('document')
      }
      return why
    },
    [changeFromFindings, scrollToSection, isCompact],
  )

  /**
   * ADD ONE WORD TO THE PROJECT'S OWN NAMES AND TERMS (ADR 0186).
   *
   * The one place the act lives, because it has three ways in — a finding row, the Edit
   * menu over a selection, and the list's own Add — and all three do the same thing to
   * the same record. Two things happen beyond the write:
   *
   *  · The writer is TOLD, naming the word. Word and Docs both drop the flag instead,
   *    which they can afford because the word was flagged in the text a moment ago; here
   *    the word can come from a menu over a selection nothing had flagged, and a control
   *    that appears to do nothing is the one thing a control must never do.
   *  · The checks are re-run when they have been run at all, so a spelling row answered
   *    by "this word is mine" leaves the list — the same convention the fix button
   *    follows, and off the NEW list rather than the ref, which React has not committed.
   */
  const addWordToTerms = useCallback(
    (word: string) => {
      const trimmed = word.trim()
      if (!trimmed) return
      const current = projectTermsRef.current
      if (lexiconHasWord(current, trimmed)) {
        showNotice({ kind: 'info', text: alreadyInTerms(trimmed) })
        return
      }
      const next = addLexiconEntry(current, crypto.randomUUID(), trimmed)
      editProjectTerms(() => next)
      showNotice({ kind: 'info', text: addedToTerms(trimmed) })
      const doc = activeDocumentRef.current
      if (doc && checksRef.current !== null) void runChecksOver(doc, next)
    },
    [editProjectTerms, runChecksOver, showNotice],
  )

  /**
   * The Edit-menu route: the selected words, as they stand in the writing.
   *
   * A style sheet is built the moment a decision is made, while reading — the copyeditor
   * adds the line there and then rather than going to a settings page
   * (research/writers-own-words-dictionaries-and-glossaries.md §2). This studio ships no
   * English spell check at all, so for a writer working in English NOTHING is ever
   * flagged and the finding row is not a route they will ever have: without this one,
   * half the studio's writers could only reach the list through its own page.
   */
  const addSelectionToTerms = useCallback(() => {
    const doc = activeDocumentRef.current
    const selection = rangeActions.current?.read() ?? null
    if (!doc || !selection || selection.end <= selection.start) return
    const section = doc.sections.find((candidate) => candidate.id === selection.sectionId)
    if (!section) return
    addWordToTerms(section.body.slice(selection.start, selection.end))
  }, [addWordToTerms])

  /**
   * SET A FINDING ASIDE, AT THE SCOPE THE WRITER PRESSED (ADR 0177).
   *
   * The same three beats as a fix one cell over, for the same reasons: the document is
   * rewritten through core, in ONE `applyDocumentOperation` so ⌘Z takes the judgement
   * back the way it takes back any edit; the checks are re-run over the result, so the
   * row leaves the list at once rather than waiting for the next Run; and a press that
   * changes nothing says so rather than looking broken.
   *
   * It does NOT scroll the manuscript. A fix changed words and the writer has to see
   * where; ignoring changed none, and moving the page under someone who just said "leave
   * this alone" would be answering a decision with a jump.
   */
  const ignoreFinding = (finding: CheckFinding, grain: FindingDismissalGrain) =>
    changeFromFindings((doc) => dismissFinding(doc, finding, grain))

  /** Take one stored judgement back; the finding it covered returns at this very run. */
  const restoreDismissal = (key: string) => void changeFromFindings((doc) => removeDismissal(doc, key))

  // Tools ▸ Review writing: raise the shelf on Findings and run the checks.
  const openReview = useCallback(() => {
    setShowShelf(true)
    setShelfTab('findings')
    runChecksNow()
  }, [runChecksNow, setShowShelf])

  // File ▸ Version history ▸ See version history: the list in the Properties dock's place, and
  // the newest version on the page (`version-history-in-a-document.md`, step 1).
  const openVersions = useCallback(() => {
    setShowProperties(true)
    setPropertiesTab('history')
    // Every other lens closes; the list then puts the newest version on the page.
    if (!isCompact) transitionReadLens('comparison', null)
  }, [setShowProperties, isCompact, transitionReadLens])
  // Back, at the top left of the page (step 7): the list closes, the dock and the editable
  // page come back.
  // Open on the desk: the list stands in the dock's place and the page shows a version.
  const versionsOpen = propertiesShown && propertiesTab === 'history' && !isCompact
  /** The search of all the writing, in the dock's place too. */
  const linesShown = propertiesTab === 'lines' && typeParts?.Dock ? { Dock: typeParts.Dock } : null
  const closeVersions = useCallback(() => {
    setPropertiesTab('inspector')
    transitionReadLens('manuscript')
  }, [transitionReadLens])

  // The localStorage reader returns a fresh array on every call. Memoize it by the
  // document/version-store identities so an unrelated render (such as opening Rhythm)
  // cannot recreate the tree's rows or the version jumps below on every one.
  // Keyed on the three events that can actually CHANGE the list — a document switch
  // (id), a save (every version is written on save, and every save moves
  // `lastSavedAt`), and a store-side rename/name (which bumps `versions`' own
  // identity) — never on `activeDocument` itself, which is a fresh object every
  // keystroke and re-derived this list, then the command bridge, on every one of them
  // (ADR 0153).
  const activeDocumentId = activeDocument?.id ?? null
  const historyVersions = useMemo(
    () => (activeDocumentId ? versions(activeDocumentId) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- lastSavedAt is a memo-bust key: a save writes a version without changing `versions`' identity (same pattern as the provider's own versionsRev)
    [activeDocumentId, lastSavedAt, versions],
  )
  /* ---- the tree's rows, and what a click on one does ------------------------- */

  // The same rule for the Cuts tray: keyed on the id and on `cuts`, whose identity moves
  // whenever the tray does (the provider's `cutsRev`), so a keystroke never reads and
  // parses every document's Cuts from localStorage again.
  const documentCuts = useMemo(
    () => (activeDocumentId ? cuts(activeDocumentId) : []),
    [activeDocumentId, cuts],
  )

  /** Restore from Cuts, and show the section back in its place (ADR 0242 §5). Why it could not
   *  come back, for the Cuts tray to say under the cut's row (ADR 0237 C-4), or null. */
  const restoreCutAndShow = useCallback(
    (cutId: string): string | null => {
      const id = documentCuts.find((cut) => cut.id === cutId)?.section.id
      const stopped = restoreCut(cutId)
      if (stopped === null && id) showSectionInPlace(id)
      return stopped
    },
    [documentCuts, restoreCut, showSectionInPlace],
  )

  /**
   * WHERE EACH DOCUMENT STANDS IN THE JOB, in the tree's own words (ADR 0231).
   *
   * The live one says so ONLY when the job holds more than one document of that Format.
   * With one, the word would label what needs no label — the same restraint the format
   * note beside it already keeps (`showFormatNote`, `projectTreeModel.ts`), and the
   * reason a fresh campaign's tree looks exactly as it looked yesterday.
   *
   * A set-aside id that names a document the job no longer holds is simply not drawn;
   * the record is tolerant by design and the tree never invents a row to carry one.
   */
  const openApproved = useMemo(() => activeDocument?.comments && partsApproved(activeDocument), [activeDocument])
  const documentStanding = useMemo(() => {
    const words = new Map<string, string>()
    const formatId = liveDocument.formatId
    if (!activeDocument || formatId === null) return words
    const projectId = projectIdOf(activeDocument)
    const ofFormat = documents.filter(
      (doc) => projectIdOf(doc) === projectId && doc.formatId === formatId,
    )
    for (const id of liveDocument.setAsideIds) {
      if (ofFormat.some((doc) => doc.id === id)) words.set(id, SET_ASIDE_WORD)
    }
    if (ofFormat.length > 1 && liveDocument.id !== null) {
      words.set(liveDocument.id, IN_HANDOFF_WORD)
    }
    return words
  }, [documents, activeDocument, liveDocument])

  /**
   * WHERE THE OPEN DOCUMENT STANDS, and the two acts, as the command registry needs them
   * (ADR 0231). Null for a kind of project with no live document, which is what makes
   * the three rows grey with that reason rather than with a wrong one.
   *
   * The dependencies are the open document's ID and FORMAT ID, never the document
   * itself: this object rides the command bridge, and a bridge rebuilt on every
   * keystroke is the ~6.5 KB/keystroke leak of the 2026-08-31 memory investigation
   * (see `selectedSection`'s own note on `EditorCommandBridge`). Neither fact changes
   * while the writer types.
   */
  const handoffStanding = useMemo(() => {
    const formatId = liveDocument.formatId
    if (formatId === null || activeDocId === null) return null
    return {
      word: formatFor(formatId).label,
      ofLiveFormat: activeDocFormatId === formatId,
      live: activeDocId === liveDocument.id,
      aside: liveDocument.setAsideIds.includes(activeDocId),
      use: () => useDocumentInHandoff(activeDocId),
      setAside: (aside: boolean) => setDocumentAside(activeDocId, aside),
    }
  }, [activeDocId, activeDocFormatId, liveDocument, useDocumentInHandoff, setDocumentAside])

  // The project's documents in the project's own display order. Every row reads a
  // record the studio already keeps — the tree invents nothing.
  const projectDocuments = useMemo(() => {
    if (!activeDocument) return []
    const projectId = projectIdOf(activeDocument)
    // The Notebook's list has the others, and there may be a thousand.
    const members = documents.filter((doc) => (inHome ? doc.id === activeDocument.id : projectIdOf(doc) === projectId))
    const order = pageOrder(activeProject)
    return [...members]
      .sort((left, right) => {
        const l = order.indexOf(left.id)
        const r = order.indexOf(right.id)
        if (l === -1 && r === -1) return 0
        if (l === -1) return 1
        if (r === -1) return -1
        return l - r
      })
      .map((doc) => ({
        id: doc.id,
        // The OPEN document's name is read live, not from its saved summary: the row is
        // where the name is shown and renamed now the page draws no line for it
        // (`canvas/titleOffPage.ts`), so a new name shows the moment it is given.
        title: doc.id === activeDocument.id ? activeDocument.title : doc.title,
        formatLabel: formatFor(doc.formatId).label,
        formatId: doc.formatId,
        day: doc.id === activeDocument.id ? activeDocument.day : doc.day,
        ...standingWith(documentStanding.get(doc.id), doc.id === activeDocument.id ? openApproved : doc.approved, doc.formatId),
      }))
  }, [documents, activeDocument, activeProject, inHome, documentStanding, openApproved])
  /**
   * The job's sequence, derived (ADR 0205): its steps in the project's own document
   * order, each one's declared gap, and the day that follows from them. The OPEN
   * document is read live rather than from its saved summary — `publishScopeDocuments`
   * does the same for the title one memo down — so a gap the writer has just typed is
   * the gap this reads.
   */
  const sequenceRows = useMemo(() => {
    if (!sequenceProfile || !activeDocument) return []
    const projectId = projectIdOf(activeDocument)
    const order = pageOrder(activeProject)
    const outOf = ({ formatId, episodeStage }: { formatId: string; episodeStage?: string }) => {
      const { goesOut } = formatFor(formatId)
      return episodeStage !== undefined && goesOut?.id === episodeStage ? goesOut.label : undefined
    }
    const members = documents
      .filter((doc) => projectIdOf(doc) === projectId)
      .sort((left, right) => {
        const l = order.indexOf(left.id)
        const r = order.indexOf(right.id)
        if (l === -1 && r === -1) return 0
        if (l === -1) return 1
        if (r === -1) return -1
        return l - r
      })
      .map((doc) =>
        doc.id === activeDocument.id
          ? {
              id: doc.id,
              title: activeDocument.title,
              formatId: activeDocument.formatId,
              step: sequenceStepOf(activeDocument),
              day: activeDocument.day,
              hour: activeDocument.hour,
              goesTo: activeDocument.goesTo,
              out: outOf(activeDocument),
            }
          : { id: doc.id, title: doc.title, formatId: doc.formatId, step: doc.sequenceStep, day: doc.day, hour: doc.hour, goesTo: doc.goesTo, out: outOf(doc) },
      )
    return readSequence(members, sequenceProfile.stepFormatIds)
  }, [sequenceProfile, documents, activeDocument, activeProject])

  /**
   * The job's documents as Hand off's scope list needs them (ADR 0037 §3) — the same
   * membership and the same order the tree uses, carrying the Format id so each
   * document is counted at its own clock.
   *
   * THE ALTERNATIVES ARE NOT IN IT (ADR 0231). A job may hold several documents of its
   * live Format, and exactly one of them is handed over: the client sees one Message,
   * never the three the writer chose between. So the others drop out here, which is the
   * one place that decides what the folder holds and what the job's findings are read
   * against — two questions with one answer, rather than a filter written twice. A set
   * aside document drops for the same reason and is not deleted by it: it is still in
   * the project, still in the tree, still one press from coming back.
   */
  const publishScopeDocuments = useMemo(() => {
    if (!activeDocument) return []
    const projectId = projectIdOf(activeDocument)
    const order = pageOrder(activeProject)
    const aside = new Set(liveDocument.setAsideIds)
    // The one that goes is in two languages where its page is (ADR 0259 point 12).
    const liveInOther = liveDocument.id && otherLanguageOf(activeProject, liveDocument.id)?.id
    return documents
      .filter((doc) => (inHome ? doc.id === activeDocument.id : projectIdOf(doc) === projectId))
      .filter(
        (doc) =>
          !aside.has(doc.id) &&
          // A page of a Format's own is not a piece: what a piece took from it is among its materials (ADR 0261).
          !formatFor(doc.formatId).ownPage &&
          (doc.formatId !== liveDocument.formatId || doc.id === liveDocument.id || doc.id === liveInOther),
      )
      .sort((left, right) => {
        const l = order.indexOf(left.id)
        const r = order.indexOf(right.id)
        if (l === -1 && r === -1) return 0
        if (l === -1) return 1
        if (r === -1) return -1
        return l - r
      })
      .map((doc) => ({
        id: doc.id,
        // The OPEN document's title is read live, so a rename the writer has not saved
        // still names the folder they are about to make.
        title: doc.id === activeDocument.id ? activeDocument.title : doc.title,
        formatId: doc.formatId,
        // Does this document hold work its last save does not (ADR 0217)? Read from the
        // crash backup with the SAME test `openDocument` uses to offer a restore — a
        // backup written after the save it was taken against. Reading it here is not
        // restoring it: ADR 0011's backup is offered and never silently applied, and
        // nothing about the packet changes; Hand off only says which documents it is
        // about to take from their last save. The OPEN document is excluded because it
        // reaches the packet live, edits and all, as a page left open does: its row's time
        // is its last edit's, which no backup of it is newer than.
        editsNotSaved:
          doc.id !== activeDocument.id &&
          (crashBackup.readBackup(doc.id)?.backedUpAt ?? '') > doc.updatedAt,
      }))
  }, [documents, activeDocument, activeProject, inHome, liveDocument, crashBackup])
  /** What the folder is of: the whole job, or the open document alone where the recipe makes a
   *  folder of one (ADR 0238); then the files the type makes for it. */
  const openId = activeDocument?.id
  const oneDocument = publishRecipe?.oneDocument !== undefined
  const handedDocuments = useMemo(
    () => (oneDocument ? publishScopeDocuments.filter(({ id }) => id === openId) : publishScopeDocuments),
    [oneDocument, publishScopeDocuments, openId],
  )
  const makeFiles = useMemo(
    () => typeParts?.files && ((read: Omit<Parameters<NonNullable<typeof typeParts.files>>[0], 'studio' | 'pace'>) => typeParts.files!({ ...read, studio, pace })),
    // Made again when a page of the show is saved, and not with everything else the studio holds.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [typeParts, documents, activeProject, pace],
  )

  /**
   * WHAT THE JOB'S FINDINGS ARE READ AGAINST (ADR 0193), resolved from pack data alone.
   *
   * The SOURCE is the document the assets are cut from, and it is the job's LIVE one
   * (ADR 0231): the type names the Format and the project names the document, resolved
   * once in the provider. It used to be read off `singleDocumentFormatIds`, on the
   * reasoning that the Format a job may hold one of is the Format its assets are cut
   * from — true while a campaign held one Message, and false the moment it holds two,
   * when the findings would have been read against whichever of them sorted first.
   *
   * The lane and proof roles, and the three words the findings are written in, come from
   * that document's own Format. A type that declares no observations produces a null
   * plan and the reading never runs.
   */
  const jobPlan = useMemo<JobPlan | null>(() => {
    const observations = activeProjectType.jobObservations ?? []
    if (observations.length === 0 || publishScopeDocuments.length < 2) return null
    const source = publishScopeDocuments.find((doc) => doc.id === liveDocument.id) ?? null
    if (!source) return null
    const format = formatFor(source.formatId)
    const labelOf = (role: string | undefined): string | undefined =>
      role === undefined
        ? undefined
        : format.structureTemplate.find((slot) => slot.role === role)?.label
    const lane = labelOf(format.laneRole)
    const proof = labelOf(format.proofRole)
    return {
      observations,
      documents: publishScopeDocuments.map((doc) => ({ id: doc.id, title: doc.title })),
      sourceDocumentId: source.id,
      ...(format.laneRole === undefined ? {} : { laneRole: format.laneRole }),
      ...(format.proofRole === undefined ? {} : { proofRole: format.proofRole }),
      words: {
        source: sourceRoleLabelFor(format) ?? format.label,
        lane: lane ?? 'Lane',
        proof: proof ?? 'Proof',
      },
    }
  }, [activeProjectType, publishScopeDocuments, liveDocument.id])
  jobPlanRef.current = jobPlan

  // Its parts as a list names them: a slide with no title of its own is "Slide 3", and a film's
  // shot is one of them, "Shot 3", which the first of its parts stands for.
  const namedParts = useMemo(() => activeDocument && partsListed(activeDocument.sections, activeFormat), [activeDocument, activeFormat])
  const listedAt = (id: string | null) => (activeDocument && unitAt(activeDocument.sections, activeFormat, id)?.unit[0]!.id) ?? null
  const visibleListed = listedAt(visibleSectionId)
  // What the tree reads, less what is expanded: the desk's tree and a phone's project screen
  // are built from the one input, so the two never name different things.
  const treeInput = useMemo<Omit<ProjectTreeInput, 'expanded'> | null>(
    () =>
      activeDocument
        ? {
            // Every member of a shared project has the row, so it stands from the first and moves none of
            // the others down under a press as Catch up arrives. A visitor with no account never has it.
            catchUp: waiting ?? (liveRole === null || liveWithoutAccount ? null : NOTHING_WAITS),
            facts: factNames,
            fixed: pagesLimit !== null,
            activeFactId: openFact,
            projectType: activeProjectType,
            documents: projectDocuments,
            project: activeProject,
            unsaved,
            activeDocumentId: activeDocument.id,
            sections: namedParts!,
            closedParts,
            partNotes,
            roleLabels: sectionRoleLabels,
            cuts: documentCuts,
            // A shared document's versions are mostly the server's, which the panel reads
            // when it opens: the row shows no count it could not stand behind (S-7).
            versionCount: liveRole === null ? historyVersions.length : 0,
            materials: noMaterials ? null : projectMaterials,
            activeMaterialId,
            materialUsage,
            activeView: chosenView,
            // The scroll-spy's answer, so the outline can light the section the
            // viewport is showing (the Binder had this wire before f477e6f; the split
            // that commit made was right, the re-wire into the unified tree was the
            // part that went missing).
            visibleSectionId: visibleListed,
            deliverableNodes: documentDeliverableNodes,
            activeDeliverableId,
            showsPackaging: packagingProfile !== null,
            showsReels: activeFormat?.reelCapable === true,
            ownPage: activeFormat?.ownPage !== undefined,
            // Packaging and Deliverables act on the OPEN document, which is the only
            // one whose rows the tree draws — so the node they light is that document's
            // (ADR 0037 §2), and exactly one row can read as current.
            activeDocumentNodeId:
              chosenView === 'packaging' || chosenView === 'deliverables'
                ? activeDocument.id
                : null,
          }
        : null,
    [
      activeDocument,
      activeProjectType,
      projectDocuments,
      activeProject,
      unsaved,
      closedParts,
      partNotes,
      waiting,
      factNames,
      pagesLimit,
      noMaterials,
      openFact,
      sectionRoleLabels,
      documentCuts,
      historyVersions.length,
      liveRole,
      liveWithoutAccount,
      chosenView,
      visibleListed,
      documentDeliverableNodes,
      packagingProfile,
      activeFormat,
      namedParts,
      activeDeliverableId,
      activeMaterialId,
      materialUsage,
      projectMaterials,
    ],
  )
  // What is typed over a long tree keeps the rows that have it (ADR 0259 point 12), in this project only.
  const [typed, setTyped] = useState({ words: '', project: '' })
  const filtering = typed.project === activeProject?.id ? typed.words : ''
  const setFiltering = (words: string) => setTyped({ words, project: activeProject?.id ?? '' })
  const longTree = projectDocuments.length >= LONG_TREE
  const [filter, setFilter] = useState<typeof FindPageModule | null>(null)
  useEffect(() => {
    if (longTree) void folderParts().then((part) => part.filterOver()).then(setFilter, () => {})
  }, [longTree])
  const filtered = useMemo(() => (treeInput && filter && longTree && filtering.trim() ? filter.narrowTree(treeInput, filtering) : null), [treeInput, filter, longTree, filtering])
  // Its place is there before it is, so no row moves from under a press as it comes.
  const findOver = (phone?: boolean) =>
    longTree && (filter ? <filter.FindPage phone={phone} value={filtering} onChange={setFiltering} none={filtered?.length === 0} /> : <div style={{ height: phone ? 52 : 64 }} />)
  const treeRows = useMemo(
    () => filtered ?? (treeInput ? buildProjectTree({ ...treeInput, expanded: expandedNodes }) : []),
    [filtered, treeInput, expandedNodes],
  )
  /** The project's own screen on a phone (the phone design's Part 5). */
  // The project's own screen on a phone, its rows made by the module that draws them.
  const [phoneScreens, setPhoneScreens] = useState<typeof TouchScreensModule | null>(null)
  useEffect(() => {
    if (isCompact) void touchScreens().then(setPhoneScreens, () => {})
  }, [isCompact])
  const phoneProject = useMemo(
    () => (isCompact && phoneScreens && treeInput ? phoneScreens.buildPhoneProjectScreen(landed ? { ...treeInput, activeDocumentId: '' } : treeInput) : null),
    [isCompact, phoneScreens, landed, treeInput],
  )

  /**
   * ONE router for every tree row, so a node's behaviour is decided by its own declared
   * action rather than by where it happens to sit. A primary row goes to a destination;
   * a locator row jumps to a place and pulses it, leaving the middle alone.
   *
   * `moveFocus` is false for the Space "peek" — the destination updates but the caret
   * stays in the tree.
   */
  const activateTreeRow = useCallback(
    (row: TreeRow, moveFocus: boolean) => {
      setTreeSelectedId(row.id)
      const action = row.action
      switch (action.kind) {
        case 'branch':
          // A branch only ever expands, and the TREE owns that: `ProjectTree`'s own click
          // and Space handlers call `onToggle` for a branch and never reach this at all.
          // The case stays so the switch is exhaustive over `TreeAction` — selecting the
          // row above is the whole of what activating a container means here.
          break
        case 'empty':
          // Unreachable by construction (F6, C-031c): an empty-state row is rendered
          // `aria-disabled` and `ProjectTree` returns before calling `onActivate` for it.
          // It is a sentence the writer reads, not a place they can go.
          break
        case 'open-document':
          if (action.documentId !== activeDocId) void openDocument(action.documentId)
          else setProjectView(null)
          break
        case 'open-view':
          // A project view fills the middle; the manuscript is not torn down, it is
          // simply not what is showing (ADR 0003 — navigation, never a mode).
          //
          // A per-document node names its document (ADR 0037 §2). Only the open
          // document's rows are drawn, so that name is always the open one — it is
          // checked rather than assumed so the row stays correct by construction if a
          // later phase ever draws a closed document's nodes.
          if (action.documentId !== undefined && action.documentId !== activeDocId) {
            void openDocument(action.documentId)
            break
          }
          setProjectView(action.view)
          setActiveDeliverableId(null)
          // Names and terms pressed while a name's page shows is its list.
          if (action.view === 'terms' && projectView === 'terms') setOpenTerm(null)
          // The Brief pressed while its prep sheet shows is its fields.
          if (action.view === 'brief') setPrepHeld(null)
          break
        case 'open-fact':
          showFact(action.factId)
          break
        case 'open-deliverable':
          if (action.documentId !== activeDocId) {
            void openDocument(action.documentId)
            break
          }
          setProjectView('deliverables')
          setActiveDeliverableId(action.deliverable)
          break
        case 'open-panel':
          openNavigatorPanel(action.panel)
          break
        case 'open-material':
          // A Material's own reading surface, sized for the document it holds (ADR
          // 0031). It fills the middle like any other project view — the manuscript is
          // hidden, never unmounted.
          openMaterial(action.materialId)
          break
        case 'reveal':
          // Versions already have a home — Version history (S-7, S-14). The tree reveals that
          // home rather than growing a second copy of the list.
          openVersions()
          break
        case 'locate-section':
          locateSectionInDocument(action.documentId ?? activeDocId ?? '', action.sectionId)
          break
        case 'restore-cut': {
          // The tree's row holds no line for it, so a cut that cannot come back says why in a
          // notice that stays (`notices-that-pass.md` step 6: an act with no field).
          const stopped = restoreCutAndShow(action.cutId)
          if (stopped !== null) showNotice(errorNotice(stopped))
          break
        }
      }
      // Focus itself is handled by the tree: the existing jump machinery always focuses
      // the manuscript, so "peek" is expressed by the tree taking focus back afterwards
      // rather than by asking every jump route to behave differently.
      void moveFocus
    },
    [
      activeDocId,
      projectView,
      openDocument,
      openNavigatorPanel,
      openMaterial,
      locateSectionInDocument,
      restoreCutAndShow,
      openVersions,
      showFact,
      showNotice,
    ],
  )

  // A different document is a clean slate: different sections, different history.
  useEffect(() => {
    transitionReadLens('manuscript')
  }, [activeDocId, transitionReadLens])

  /** A version picked in Version history (S-7, S-14): its page in the centre, read-only. */
  const pickVersion = useCallback((view: VersionView) => transitionReadLens('comparison', view), [transitionReadLens])

  /**
   * THE JUMPS INTO VERSION HISTORY, ARRIVING (N9, ADR 0038; S-6b). A derived document's stale
   * line asks for its SOURCE's save compared with the save it was made from; the offline
   * notice's Compare asks for the version it kept compared with the page as it is now. The
   * provider opens that document and leaves the request here, because the version showing is
   * this page's own state; this opens Version history and shows that version's page.
   *
   * It is declared AFTER the effect above that clears the lens when the document changes, so
   * on arrival that reset runs first and this lands on top of it in the same commit — the
   * writer sees the version, not a blank manuscript.
   *
   * A request whose versions are not in this document's history is DROPPED rather than
   * left pending: history is capped, and a request that could never be satisfied would
   * otherwise fire the moment some unrelated version happened to match.
   */
  useEffect(() => {
    if (!pendingComparison || pendingComparison.documentId !== activeDocId) return
    const before = historyVersions.find((v) => v.id === pendingComparison.beforeVersionId)
    clearPendingComparison()
    const { afterVersionId, serverVersion, view: found } = pendingComparison
    const after = historyVersions.find((v) => v.id === afterVersionId)
    let view: VersionView
    // The offline notice's Review after a return that took out somebody's words (C9-1): the page
    // the server kept, beside the page as the returning person had it.
    if (found) view = found as VersionView
    else if (serverVersion) view = { entry: serverEntry({ ...serverVersion, editors: [] }, new Map()), base: null, beside: before && savedEntry(before) }
    // The offline notice's Compare (S-6b): the kept version beside the page as it is now.
    else if (before && afterVersionId === null) view = { entry: savedEntry(before), base: 'page' }
    else if (before && after && before.id !== after.id) view = { entry: savedEntry(after), base: savedEntry(before) }
    else return
    setShowProperties(true)
    setPropertiesTab('history')
    transitionReadLens('comparison', view)
  }, [
    pendingComparison,
    activeDocId,
    historyVersions,
    clearPendingComparison,
    transitionReadLens,
    setShowProperties,
  ])

  /**
   * THE PICKED COMMENT (ADR 0237 C-4; the comments record's rows 9 and 10): the one whose card
   * is lit in the margin and whose words draw stronger. A click on the words picks it, and so
   * does the writer's focus landing in its card (`comments/CommentMargin.tsx`); the two light
   * each other, and neither moves the caret. The token makes a jump to an already-picked
   * comment scroll and pulse again; a plain re-pick of the same card changes nothing. `from`
   * says a card was opened from its icon in the minimized lane, where Escape hands the
   * keyboard back.
   */
  const [pickedComment, setPickedComment] = useState<{ id: string; token: number; reply?: boolean; from?: 'icon' } | null>(null)
  const pickToken = useRef(0)
  /**
   * A PHONE'S COMMENTS (ADR 0247 P2B; the phone design's §6.11): the Comments sheet on its list
   * or on one thread, or the box for a new comment; null while none is up. Every way in lands
   * here: the bar's count and More ▸ Comments, a tap on a comment's words in Reading View, a
   * link or an email naming a comment, and Add comment. While a thread shows, it is the picked
   * comment, so its words draw stronger above the sheet, and only the sheet lets it go.
   */
  const [phoneComments, setPhoneComments] = useState<PhoneCommentsAt | null>(null)
  const phoneThreadShown = useRef(false)
  phoneThreadShown.current = phoneComments?.page === 'thread'
  const phoneCommentsNow = useRef(phoneComments)
  phoneCommentsNow.current = phoneComments
  const showPhoneThread = useCallback((id: string, reply?: boolean) => {
    setTouchSheet(null)
    setPhoneComments({ page: 'thread', id, ...(reply ? { reply } : {}) })
    setPickedComment({ id, token: (pickToken.current += 1) })
  }, [])
  const leavePhoneThread = useCallback((to: PhoneCommentsAt | null) => {
    setPhoneComments(to)
    setPickedComment(null)
  }, [])
  // One sheet at a time (§3.2): Properties, the Shelf, the Outline or Word count rising takes the
  // comments down. So does leaving the page: left up, they stood over the next page's Approve.
  useEffect(() => {
    if ((touchSheet !== null || phoneScreen === 'project') && phoneCommentsNow.current !== null) leavePhoneThread(null)
  }, [touchSheet, phoneScreen, leavePhoneThread])
  /**
   * WHERE THE WRITER LAST PICKED A COMMENT: on the page (its words, or its card in the
   * margin) or in the Comments tab. A comment has one Reply field on screen, and it stands
   * in that home; the other shows the thread without it (the comments record's Differences
   * row for rows 20, 21 and 35). Kept apart from the pick itself, so moving between the two
   * homes neither scrolls nor pulses the card again.
   */
  const [pickedIn, setPickedIn] = useState<'page' | 'list'>('page')
  /** The words typed into the box for a new comment or a Reply field, whichever home shows it. */
  const [commentDrafts] = useState(createCommentDrafts)
  const pickCommentIn = useCallback((id: string, home: 'page' | 'list', from?: 'icon') => {
    if (phoneThreadShown.current) setPhoneComments({ page: 'thread', id })
    setPickedComment((current) => (current?.id === id ? current : { id, token: (pickToken.current += 1), ...(from ? { from } : {}) }))
    setPickedIn(home)
  }, [])
  const pickComment = useCallback((id: string, from?: 'icon') => pickCommentIn(id, 'page', from), [pickCommentIn])
  // The tab holds the field only while it is on screen, and holds it too while the page
  // shows no cards to hold it (View ▸ Comments ▸ Hide comments).
  const commentsTabShown = propertiesShown && propertiesTab === 'comments'
  const replyInCommentsTab = commentsTabShown && (pickedIn === 'list' || !marks.comments)
  /**
   * LETTING GO OF THE PICKED COMMENT (the comments record's Differences row for rows 9, 10, 35
   * and 38; `comments/commentRelease.ts`). One rule for all its homes: a press anywhere that is
   * not its words or its card, the caret moved out of its words (`canvas/chrome.ts`), or Escape
   * from the writing, the card or the row. Let go, a card opened from its icon closes back to
   * it, and a card in the lane and a row in the Comments tab lose their light. Escape from the
   * card or the row hands the keyboard back where the pick came from: the row, the icon, or
   * the writing at its caret; Escape in the writing leaves it there. A card whose Reply field
   * holds typed words is kept (the Differences row for rows 5, 8, 20 and 21) until Reply or
   * Cancel. Read through refs, so the page's two listeners are set once.
   */
  const pickedNow = useRef(pickedComment)
  pickedNow.current = pickedComment
  const pickedInNow = useRef(pickedIn)
  pickedInNow.current = pickedIn
  const composingNow = useRef(commentSelection)
  composingNow.current = commentSelection
  const focusBack = useRef<{ id: string; to: 'writing' | 'icon' | 'row' } | null>(null)
  // A row given the keyboard back as it is let go; focus landing in a row otherwise picks it.
  const quietRow = useRef<string | null>(null)
  const releaseComment = useCallback(
    (returnFocus: boolean): boolean => {
      const current = pickedNow.current
      if (!current || phoneThreadShown.current || holdsWords(commentDrafts.get(replyDraftKey(current.id)))) return false
      pickedNow.current = null
      if (returnFocus) focusBack.current = { id: current.id, to: pickedInNow.current === 'list' ? 'row' : current.from === 'icon' ? 'icon' : 'writing' }
      setPickedComment(null)
      return true
    },
    [commentDrafts],
  )
  const releaseInWriting = useCallback(() => {
    releaseComment(false)
  }, [releaseComment])
  const releaseFromCard = useCallback(() => {
    releaseComment(true)
  }, [releaseComment])
  useEffect(() => {
    const back = focusBack.current
    if (!back || pickedComment) return
    focusBack.current = null
    if (back.to === 'row') {
      const row = document.querySelector<HTMLElement>(`.ed-comments-rows .ed-comment[data-comment-id="${back.id}"]`)
      if (row) {
        quietRow.current = back.id
        row.focus({ preventScroll: true })
        quietRow.current = null
        return
      }
    }
    const scroller = scrollRef.current
    const icon = back.to === 'icon' ? scroller?.querySelector<HTMLElement>(`.ed-comment-icon[data-comment-id="${back.id}"]`) : null
    const to = icon ?? scroller?.querySelector<HTMLElement>('.ProseMirror')
    to?.focus({ preventScroll: true })
  }, [pickedComment])
  useEffect(() => {
    // `mousedown`, as the menus' own dismissal (`ContextMenu.tsx`): let go before whatever
    // sits underneath reacts. The box for a new comment closes on it too while it is empty;
    // holding typed words, it stays.
    const onDown = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof Element)) return
      const selection = composingNow.current
      if (selection && !target.closest('.ed-comment-compose')) {
        const key = composeDraftKey(selection)
        if (!holdsWords(commentDrafts.get(key))) {
          commentDrafts.set(key, null)
          setCommentSelection(null)
        }
      }
      // The bar above a phone's keyboard, and the Format and Insert sheets it opens in the
      // keyboard's place, act where the caret is: a press on them is not the writer turning
      // away, and their "View comment" opens the comment the caret picked.
      const picked = pickedNow.current
      if (picked && !inCommentHome(target, picked.id) && !target.closest('.pc-keyboard-bar, .pc-keyboard-place')) releaseComment(false)
    }
    // After the page's own keys: a field that answers Escape (an edit, the "@" list, the box)
    // closes first and alone (`shared/answeredKeys.ts`: in the writing, ProseMirror prevents
    // every Escape's default, so that is not the question). Set once, before any Find bar
    // opens, so the comment is let go before the bar would close on the same key.
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || keyAnswered(event) || event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return
      const picked = pickedNow.current
      const target = event.target
      if (!picked || !(target instanceof Element)) return
      const from = escapeFrom(target, picked.id, scrollRef.current?.querySelector('.ProseMirror') ?? null)
      if (from === null) return
      // The card's key either way: one kept for its typed reply still takes it, so nothing
      // behind it closes instead.
      if (releaseComment(from === 'card') || from === 'card') answerKey(event)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [commentDrafts, releaseComment])
  /**
   * GO TO A COMMENT — a row of the Comments tab, or a comment email's link (S-9): leave any
   * read lens or project view, select its words (its section, when the words are gone), and
   * pick it so its card scrolls into view and pulses. The cards come back if they were hidden:
   * the writer asked for this one. `reply` puts the caret in the card's Reply field after.
   */
  const goToComment = useCallback(
    (comment: RangeComment, options?: { reply?: boolean }) => {
      if (isCompact) setPhoneScreen('document')
      transitionReadLens('manuscript')
      setProjectView(null)
      setPickedSectionId(comment.anchor.sectionId)
      setMarks((current) => (current.comments ? current : { ...current, comments: true }))
      if (isCompact) {
        // In the next frame, as the desk's pick is: a link that opens its document lands after
        // the reset the document's arrival makes, which lets every pick go.
        requestAnimationFrame(() => showPhoneThread(comment.id, options?.reply))
        return
      }
      requestAnimationFrame(() => {
        if (options?.reply) {
          // The Reply field takes the caret, not the words; the card scrolls into view
          // on its own when picked, and its words stand beside it.
        } else if (comment.anchor.state === 'attached') {
          rangeActions.current?.focus(comment.anchor.sectionId, comment.anchor.start, comment.anchor.end)
        } else {
          scrollToSection(comment.anchor.sectionId)
          rangeActions.current?.focusSection(comment.anchor.sectionId)
        }
        setPickedComment({ id: comment.id, token: (pickToken.current += 1), ...(options?.reply ? { reply: true } : {}) })
        setPickedIn('page')
      })
    },
    [isCompact, transitionReadLens, scrollToSection, showPhoneThread],
  )
  /**
   * A ROW OF THE COMMENTS TAB (the comments record's row 35): its words on the page, lit,
   * the card scrolled beside them; a comment whose words are gone goes to its section. No
   * focus move: the reader is in the list and may be reaching for its Reply.
   */
  const goToCommentRow = useCallback(
    (id: string) => {
      if (quietRow.current === id) return
      const comment = activeDocument?.comments?.find((candidate) => candidate.id === id)
      if (!comment) return
      if (isCompact) setPhoneScreen('document')
      transitionReadLens('manuscript')
      setProjectView(null)
      setMarks((current) => (current.comments ? current : { ...current, comments: true }))
      if (comment.anchor.state !== 'attached') scrollToSection(comment.anchor.sectionId)
      pickCommentIn(id, 'list')
    },
    [activeDocument?.comments, isCompact, transitionReadLens, setProjectView, scrollToSection, pickCommentIn],
  )
  /**
   * A COMMENT A LINK NAMED (S-9: a comment email's Reply and Open, `?project=…&comment=…`). The
   * provider opens its document and leaves the request here; this goes to the comment the way a
   * row of the Comments tab does. A comment no longer in the document is dropped, as a
   * comparison whose version is gone is.
   */
  useEffect(() => {
    if (!pendingComment || pendingComment.documentId !== activeDocId || !activeDocument) return
    clearPendingComment()
    const comment = (activeDocument.comments ?? []).find((candidate) => candidate.id === pendingComment.commentId)
    if (!comment) return
    goToComment(comment, { reply: pendingComment.reply })
  }, [pendingComment, clearPendingComment, activeDocId, activeDocument, goToComment])

  // File ▸ Version history ▸ Name current version: its window, with the field taking the caret
  // (`version-history-in-a-document.md` rows 4 and 5).
  const [namingVersion, setNamingVersion] = useState(false)
  const openLockDraft = useCallback(() => setNamingVersion(true), [])

  /**
   * The runtime target's pointers, from Packaging and the Brief (F6, C-051; ADR 0050
   * §6b). The number stays where ADR 0013 put it — the Inspector's Document card — and
   * the two surfaces a writer actually hunted on get a control that OPENS that home
   * rather than a second copy of the field. Another `revealInProperties` caller
   * (ADR 0054, B7f); nothing greys it — the Properties dock renders beside every
   * project view, and both pointer surfaces only exist with a document open.
   */
  const showRuntimeTarget = useCallback(
    () => revealInProperties({ kind: 'runtime-target' }),
    [revealInProperties],
  )

  // ---- Find and replace (Edit ▸ Find and replace / ⌘F) -------------------
  // The familiar find bar: a query over the whole document, walked match-by-match,
  // with case-insensitive default. `findIndex` is the current match; it is always
  // read back CLAMPED, so an edit or replace that shrinks the match list can never
  // point past the end.
  const [findOpen, setFindOpen] = useState(false)
  const [findQuery, setFindQuery] = useState('')
  const [findReplacement, setFindReplacement] = useState('')
  const [findCase, setFindCase] = useState(false)
  const [findIndex, setFindIndex] = useState(0)
  const findInputRef = useRef<HTMLInputElement>(null)

  const matches = useMemo(
    () =>
      activeDocument && findQuery
        ? findMatches(activeDocument, findQuery, { caseSensitive: findCase })
        : [],
    [activeDocument, findQuery, findCase],
  )

  // The lanes that exist across the whole document — drives the manuscript's Lanes
  // control and the "+ thread" picker's suggestions. Recomputed only when the doc changes.
  const threads = useMemo(
    () => (activeDocument ? documentThreads(activeDocument) : []),
    [activeDocument],
  )

  // What the keyword picker in a Material offers: the keywords on the sections AND the
  // ones already on marked passages, one vocabulary (ADR 0228). The job's other
  // documents are in the store, not in memory, so this reads the open one — the board
  // that gathers the whole job is its own unit.
  const keywordSuggestions = useMemo(
    () => (activeDocument ? documentKeywords(activeDocument) : []),
    [activeDocument],
  )

  // The promises still waiting for a payoff (ADR 0015), resolved to the section each
  // one was set up in so the Findings row can name it and jump to it. A promise whose
  // setup section has since gone still shows — flagged, never quietly dropped.
  const promiseRows = useMemo(() => {
    if (!activeDocument) return []
    // A promise another document of the job has taken as its payoff is not open (ADR
    // 0193). Without this subtraction the same promise reads as kept over there and as
    // waiting over here, which is one fact with two answers.
    const keptElsewhere = new Set(promisesKeptElsewhere.map((row) => row.promiseId))
    return openPromises(activeDocument)
      .filter((promise) => !keptElsewhere.has(promise.id))
      .map((promise) => {
        const section = activeDocument.sections.find((s) => s.id === promise.setupSectionId)
        return {
          id: promise.id,
          text: promise.setupText,
          sectionId: promise.setupSectionId,
          sectionTitle: section
            ? section.title.trim() || 'Untitled section'
            : 'the section is gone',
        }
      })
  }, [activeDocument, promisesKeptElsewhere])

  /**
   * Structural search's two data facts (ADR 0079, IDE-007) — "Hook sections with no
   * linked Material" — computed here rather than in `FindingsPanel`, which stays a
   * pure renderer of what it's handed, the same layering every other Findings prop
   * already follows. Neither condition is a new computation: a section "has a linked
   * Material" is the same `passageLinks` fact `sourceLinks` above reads (here counting
   * EVERY link regardless of attach state — a link that lost its exact place is still
   * a link, and a lost anchor is its own, separate Findings row); "has no translation"
   * reuses LANG-009's own `translationCoverage` (ADR 0064) as one condition rather than
   * inventing a second "which sections lack X" computation.
   */
  const noMaterialSectionIds = useMemo(() => {
    if (!activeDocument) return new Set<string>()
    const linked = new Set((activeDocument.passageLinks ?? []).map((link) => link.manuscript.sectionId))
    return new Set(activeDocument.sections.filter((s) => !linked.has(s.id)).map((s) => s.id))
  }, [activeDocument])
  const noTranslationSectionIds = useMemo(() => {
    if (!activeDocument) return new Set<string>()
    const coverage = translationCoverage(activeDocument.sections, translationsOf(activeDocument))
    return new Set(coverage.sections.filter((s) => s.translatedIn.length === 0).map((s) => s.id))
  }, [activeDocument])

  const clampedFindIndex = matches.length > 0 ? Math.min(findIndex, matches.length - 1) : -1

  const openFind = useCallback(() => {
    setFindOpen(true)
    setFindIndex(0)
    const el = findInputRef.current
    if (el) {
      el.focus()
      el.select()
    }
  }, [])
  /** The keyboard goes from Find back to the page: on the match Find was at, selected, or where
   *  the caret was. A writer already on the page keeps their place, and a phone its keyboard down. */
  const closeFind = () => {
    const match = matches[clampedFindIndex]
    // Safari gives a pressed button no focus, and so the page's body has it.
    const at = document.activeElement
    const fromFind = !isCompact && (at === document.body || at?.closest('.ed-find'))
    // Find's marks go off the page first. A page redrawn after it has the keyboard can put back the
    // selection an arrow has just left.
    flushSync(() => setFindOpen(false))
    if (!fromFind) return
    if (match) rangeActions.current?.focus(match.sectionId, match.start, match.end, { title: match.field === 'title' })
    else rangeActions.current?.view.current?.focus()
  }

  // Focus AND select the query when the bar appears, so reopening on a previous
  // search lets the writer type straight over it — the familiar find behaviour.
  // (The ref is null until the bar has rendered, so `openFind`'s own focus/select
  // only fires when it is re-triggered while already open.)
  useEffect(() => {
    if (!findOpen) return
    const el = findInputRef.current
    if (el) {
      el.focus()
      el.select()
    }
  }, [findOpen])

  const gotoNextMatch = () => {
    const len = matches.length
    if (len > 0) setFindIndex((i) => (Math.min(i, len - 1) + 1) % len)
  }
  const gotoPrevMatch = () => {
    const len = matches.length
    if (len > 0) setFindIndex((i) => (Math.min(i, len - 1) - 1 + len) % len)
  }

  const replaceCurrent = (written: (before: string, words: string) => string) => {
    if (clampedFindIndex < 0 || !activeDocument) return
    const m = matches[clampedFindIndex]
    if (!m) return
    const section = activeDocument.sections.find((s) => s.id === m.sectionId)
    if (!section) return
    const field = m.field === 'title' ? section.title : section.body
    const before = field.slice(0, m.start)
    const next = before + written(before, findReplacement) + field.slice(m.end)
    editSection(m.sectionId, m.field === 'title' ? { title: next } : { body: next })
    // Leave findIndex put: once this match is gone the following one shifts into
    // its place, so "Replace" naturally advances to the next hit.
  }

  const toggleFindCase = () => {
    setFindCase((v) => !v)
    setFindIndex(0)
  }
  const onFindQueryChange = (value: string) => {
    setFindQuery(value)
    setFindIndex(0)
  }

  // Reversible remove (nothing-lost). The section goes to the Cuts tray at once, and the
  // provider's one toast carries its Undo (`notices-that-pass.md` steps 2 and 4).
  const handleRemoveSection = useCallback((section: Section) => removeSection(section.id), [removeSection])

  // The toast, its clock and when it stays live ONCE, in `NoticeToast`, which the
  // provider mounts above every page (C-027; ADR 0237 C-4).

  // Resolve the selection against the LIVE document, so an id left over from a section
  // that has since gone simply reads as "nothing selected" — the commands grey out
  // instead of quietly aiming at thin air.
  const selectedSection = useMemo(
    () =>
      selectedSectionId && activeDocument
        ? (activeDocument.sections.find((s) => s.id === selectedSectionId) ?? null)
        : null,
    [activeDocument, selectedSectionId],
  )

  /**
   * The section AFTER the selected one — what a join would take in (ADR 0166). Resolved
   * against the LIVE document for the same reason `selectedSection` is, and named once
   * so the command's gate and its label read the same fact.
   */
  const listed = namedParts?.findIndex(({ id }) => id === listedAt(selectedSectionId)) ?? -1
  const nextSection = (listed >= 0 && namedParts![listed + 1]) || null
  /** The section BEFORE the selected one — what Move up would pass (ADR 0242 §5). */
  const previousSection = namedParts?.[listed - 1] ?? null

  const heldBeatsDeclared = activeFormat?.timelineLanes.includes('held-beats') === true
  // ADR 0149 phase 2b — the Promises and Threads lanes, declared per-Format the same way
  // Held Beats is above. A Thread declares neither Promises nor Held Beats; short-video
  // omits Threads. Gate the section-narrative acts on the lane the format actually carries.
  const promisesDeclared = activeFormat?.timelineLanes.includes('promises') === true
  const motifsDeclared = activeFormat?.timelineLanes.includes('motifs') === true
  const takesDeclared = activeFormat?.timelineLanes.includes('takes') !== false
  const threadsDeclared = activeFormat?.timelineLanes.includes('threads') === true
  // The Shorts capability (ADR 0149 phase 2b) — a per-Format flag, not a lane. Only the
  // Video script declares it; marking a section as a Short belongs to long-form video.
  const reelCapable = activeFormat?.reelCapable === true
  // ADR 0091 — the Emphasis mark's own gate. `editorSurface` is declared per-Format the
  // same way `timelineLanes` is above; today only Video script and Short set it to
  // 'teleprompter'. Read through core's own `isSpokenSurface` rather than re-testing the
  // field here (ADR 0169): the packet engine, the deliverable nodes and this page must
  // all be answering the one question with the one predicate.
  const spokenSurface = isSpokenSurface(activeFormat)
  // The two lens capabilities, both read off pack data the Formats already declare
  // (ADR 0169): the prompter read is an entry in `previewLenses`, and the video frame is
  // `aspectRatio`. Same shape as the four flags above.
  const prompterDeclared = activeFormat?.previewLenses.includes('preview.teleprompter') === true
  const videoFrameDeclared = activeFormat?.aspectRatio !== undefined
  // The ad cards (ADR 0233) — the second kind of frame, and pack data the same way: the
  // Format names its destination's frame in `previewLenses` and the record is resolved
  // here, once, for the canvas to draw and for the gate to read.
  const previewFrame = previewFrameFor(activeFormat)
  // What Preview greys on: a Format that declares ANY frame has something to draw. The
  // video frame is not folded into this — `videoFrameDeclared` is still the canvas's own
  // answer to which lens to mount, and it wins where a Format ever declares both.
  const previewFrameDeclared = videoFrameDeclared || previewFrame !== null
  // Side by side's own gate (ADR 0232), one level up from those two: not what this
  // FORMAT can do, but whether this kind of PROJECT names one Format as the one it hands
  // off (ADR 0231). A campaign does — the alternatives are its Messages; a video job does
  // not, and hands off every document it holds. Resolved once in the provider, read here.
  const liveDocumentDeclared = liveDocument.formatId !== null
  /*
   * THE SAME QUESTIONS, ASKED OF THE WHOLE JOB (ADR 0002; the surface audit of
   * 2026-09-25). The flags above say what the OPEN DOCUMENT's Format carries and decide
   * whether a control is live. These say what this KIND OF PROJECT can carry at all, and
   * decide whether the control is THERE: the video's own parts — the pinned promise, the
   * runtime-target signpost on the Brief, the toolbar's screen acts, its pronunciation
   * button and its Emphasis mark — showed on every project type, greyed with a sentence
   * that was false there. A part a type does not have is not shown; a part the open
   * document cannot use right now stays greyed with its reason (ADR 0047).
   *
   * The Formats a job can hold are the pack's own declaration (`formatsOfProjectType`),
   * plus the ones this project already holds: a project written before types existed
   * resolves to the blank type and holds a script all the same, and it keeps every
   * control that script had (ADR 0023's lossless rule).
   */
  // The Formats of every document already in this project, as ONE SORTED STRING. A
  // primitive dep, not the `documents` array — that is a fresh array on every keystroke,
  // and the `job` facts below ride on the command bridge, which must keep its identity
  // across ordinary typing (ADR 0153; `hasContent` is the same rule one level down).
  const projectFormatKey = useMemo(() => {
    if (!activeDocument) return ''
    const projectId = projectIdOf(activeDocument)
    const ids = new Set<string>()
    for (const doc of documents) if (projectIdOf(doc) === projectId) ids.add(doc.formatId)
    return [...ids].sort().join('|')
  }, [activeDocument, documents])
  const jobFormats = useMemo(() => {
    const held = new Map(formatsOfProjectType(activeProjectType).map((format) => [format.id, format]))
    for (const id of projectFormatKey.split('|')) {
      if (id !== '' && !held.has(id)) held.set(id, formatFor(id))
    }
    return [...held.values()]
  }, [activeProjectType, projectFormatKey])
  const job = useMemo<NonNullable<EditorCommandBridge['job']>>(
    () => ({
      spokenSurface: jobFormats.some((format) => isSpokenSurface(format)),
      reelCapable: jobFormats.some((format) => format.reelCapable === true),
      prompterDeclared: jobFormats.some((format) =>
        format.previewLenses.includes('preview.teleprompter'),
      ),
      previewFrameDeclared: jobFormats.some(
        (format) => format.aspectRatio !== undefined || previewFrameFor(format) !== null,
      ),
      heldBeatsDeclared: jobFormats.some((format) => format.timelineLanes.includes('held-beats')),
      // Every deliverable node the TYPE declares, unfiltered — the same list the packet
      // engine reads (`profile.nodes`), where `documentDeliverableNodes` above is the
      // open document's own share of it.
      deliverableNodeIds: deliverablesProfile ? deliverablesProfile.nodes.map((node) => node.id) : [],
    }),
    [jobFormats, deliverablesProfile],
  )
  const jobSpeaks = job.spokenSurface
  // What a sentence calls the open document — "script", "message", "web page" — from the
  // pack, for every surface that used to say the video's word to everyone.
  const documentWord = useMemo(() => documentWordFor(activeProjectType, activeFormat), [activeProjectType, activeFormat])
  // A boolean dep, not the section OBJECT (fresh every keystroke) — the guard only
  // ever asks whether a section is selected at all (ADR 0153).
  const hasSelectedSection = selectedSection !== null && selectedSection !== undefined
  const openHeldBeatComposer = useCallback(() => {
    if (!hasSelectedSection || !heldBeatsDeclared) return
    setShowProperties(true)
    setPropertiesTab('inspector')
    setHeldBeatComposerOpen(true)
  }, [hasSelectedSection, heldBeatsDeclared, setShowProperties])
  /**
   * ADD COMMENT (ADR 0237 C-4; the comments record's rows 1 to 3 and Steps 1): the box
   * opens in the margin beside the selected words (`comments/CommentMargin.tsx`), the
   * cards coming back if they were hidden. Posting and Cancel both hand the caret back
   * to the words.
   */
  const openCommentComposer = useCallback(() => {
    const selection = rangeActions.current?.read() ?? null
    if (!selection) {
      addRangeComment('', 0, 0, '')
      return
    }
    // On a phone with no account (S-13), the comment tool opens sign-in, as tldraw's does: the
    // box on the keyboard would hold no field to type in. The desk's box is "Sign in to comment".
    // The role already lets them comment: the tool is greyed for one that does not (`needs`).
    if (isCompactRef.current && liveWithoutAccount) {
      // The words let go first, so the bar they bring does not stand over the sign-in.
      rangeActions.current?.focus(selection.sectionId, selection.end, selection.end, { quiet: true })
      openSignIn()
      return
    }
    setPickedSectionId(selection.sectionId)
    setMarks((current) => (current.comments ? current : { ...current, comments: true }))
    if (isCompactRef.current) {
      setTouchSheet(null)
      setPhoneComments({ page: 'new', selection })
      return
    }
    setCommentSelection(selection)
  }, [addRangeComment, liveWithoutAccount, openSignIn])
  const composeComment = useCallback(
    (selection: CanvasBodySelection, ...said: SaidInTheBox) => {
      addRangeComment(selection.sectionId, selection.start, selection.end, ...said)
      setCommentSelection(null)
      requestAnimationFrame(() => rangeActions.current?.focus(selection.sectionId, selection.start, selection.end))
    },
    [addRangeComment],
  )
  const cancelCompose = useCallback((selection: CanvasBodySelection) => {
    setCommentSelection(null)
    requestAnimationFrame(() => rangeActions.current?.focus(selection.sectionId, selection.start, selection.end))
  }, [])
  const measureBodyRange = useCallback(
    (sectionId: string, start: number, end: number) => rangeActions.current?.measure(sectionId, start, end) ?? null,
    [],
  )
  /**
   * Open one deliverable's own view, with a freshly made card revealed in it.
   *
   * Everything the marking route used to do the instant a note was made — swap the
   * middle, aim it at the right output, open the tree branch that holds it, and hand the
   * new card's id down so it reveals itself and takes the caret in its first control
   * (ADR 0028's rule for a new section, applied to a card; it matters most for a quote
   * card, whose empty quote field the writer must find to author it, de-personalization
   * #5). It is ALL still here and unchanged — what moved is WHEN it runs (see `startScreenNote`).
   */
  const openScreenNote = useCallback(
    (noteId: string, deliverable: string) => {
      setNewScreenNoteId(noteId)
      setProjectView('deliverables')
      setActiveDeliverableId(deliverable)
      setExpandedNodes((current) =>
        activeDocId ? new Set(current).add(deliverablesNodeId(activeDocId)) : current,
      )
    },
    [activeDocId],
  )
  /** Open the shot list on a just-made row, so it reveals it and takes the caret (ADR 0025 addendum). */
  const openShotRow = useCallback(
    (rowId: string) => {
      setNewShotRowId(rowId)
      setProjectView('deliverables')
      setActiveDeliverableId('deliverable.shot-list')
      setExpandedNodes((current) =>
        activeDocId ? new Set(current).add(deliverablesNodeId(activeDocId)) : current,
      )
    },
    [activeDocId],
  )
  /** Open the Translations grid — the do-not-translate mark's one home, where its phrase is
   *  listed to keep verbatim and can be removed (LEX-037, ADR 0072). */
  const openTranslations = useCallback(() => {
    setProjectView('deliverables')
    setActiveDeliverableId('deliverable.translations')
    setExpandedNodes((current) =>
      activeDocId ? new Set(current).add(deliverablesNodeId(activeDocId)) : current,
    )
  }, [activeDocId])
  /** Open the Pronunciation list — the inline guide's one home (ADR 0013/0073), where the
   *  anchored term is listed with its respelling and variant. Reached from the small guide
   *  standing after the word's first mention in the script. */
  const openPronunciation = useCallback(() => {
    showViewOf(activeDocId ?? '', 'deliverables', 'deliverable.pronunciation')
  }, [activeDocId, showViewOf])
  /**
   * Start an on-screen-text note or a quote card over the live selection (ADR 0025).
   *
   * Deliberately the same route as a comment: read the same body selection through the
   * same substrate, and let the provider refuse an invalid one. The command is greyed with
   * its reason until the selection fits (ADR 0047), so a refusal says nothing more.
   *
   * **THE MARK LANDS AND THE WRITER STAYS PUT (F6, C-046).** This used to navigate to the
   * deliverable's own view the moment the note was made, which took a writer out of the
   * script mid-sentence every time they marked a line — and, before C-045 was closed,
   * dropped them somewhere with no way back. The mark itself is untouched: the same
   * `addScreenNote` call, the same range, the same one undoable step.
   *
   * Three things say it landed, and none of them moves the writer:
   *  1. **the words themselves** — the marked range takes the manuscript's own screen-note
   *     decoration (`.pc-screen-note`) the same render, right under the caret;
   *  2. **one notice**, naming the output the card went into so it can be found again,
   *     with **the way to it** as its action — `promoteShort`'s exact shape (`StudioProvider`),
   *     which is this studio's already-shipped answer to "an act that reads the document
   *     you are looking at must not throw you into what it made". The action is the
   *     record's "View [item]" (`notices-that-pass.md` row 5) and the toast passes on the
   *     common clock, because the project tree reaches the same place (step 4);
   *  3. the notice is the shared toast, which is a live region — so it is announced,
   *     which a dotted underline never is.
   *
   * The capability the old navigation existed for is not dropped, only made a choice: the
   * card's fields are one press away instead of unavoidable (ADR 0008).
   */
  const startScreenNote = useCallback(
    (kind: ScreenNoteKind, text?: string) => {
      const selection = rangeActions.current?.read() ?? null
      if (!selection) return
      // `text` is the inline entry's route (ADR 0145 addendum 3): the words typed in
      // the line land in the note's primary field in the same undoable step. Every
      // other caller leaves it out and the card starts empty, exactly as before.
      const noteId = addScreenNote(selection.sectionId, selection.start, selection.end, kind, text)
      // Null means the provider refused this selection. Nothing to announce and nowhere to go.
      if (noteId === null) return
      const deliverable =
        kind === 'quote-card' ? 'deliverable.quote-cards' : 'deliverable.on-screen-text'
      // The DESTINATION's own name, from the pack (ADR 0002) — the words the tree row and
      // the view's own heading use, so "where did it go" has one answer everywhere.
      const where = deliverablesProfile
        ? (deliverableNodeFor(deliverablesProfile, deliverable)?.label ?? 'Deliverables')
        : 'Deliverables'
      showNotice({
        kind: 'info',
        text: `Added under Deliverables > ${where}.`,
        action: { label: `View ${where}`, run: () => openScreenNote(noteId, deliverable) },
      })
    },
    [addScreenNote, deliverablesProfile, openScreenNote, showNotice],
  )
  const openOnScreenText = useCallback(() => startScreenNote('lower-third'), [startScreenNote])
  const openQuoteCard = useCallback(() => startScreenNote('quote-card'), [startScreenNote])

  /**
   * Start a shot-list row over the live selection (ADR 0025 addendum) — the exact
   * `startScreenNote` shape: read the same body selection, let the provider refuse an
   * invalid one, and on success the mark lands and the writer STAYS PUT (F6, C-046), with
   * one notice naming where the row went and offering the way to it.
   */
  const startShotRow = useCallback(() => {
    const selection = rangeActions.current?.read() ?? null
    if (!selection) return
    const rowId = addShotRow(selection.sectionId, selection.start, selection.end)
    if (rowId === null) return
    const where = deliverablesProfile
      ? (deliverableNodeFor(deliverablesProfile, 'deliverable.shot-list')?.label ?? 'Shot list')
      : 'Shot list'
    showNotice({
      kind: 'info',
      text: `Added under Deliverables > ${where}.`,
      action: { label: `View ${where}`, run: () => openShotRow(rowId) },
    })
  }, [addShotRow, deliverablesProfile, openShotRow, showNotice])

  /**
   * Mark the live selection "keep as-is (do not translate)" (LEX-037, ADR 0072) — the exact
   * `startShotRow` shape: read the same body selection, let the provider refuse an invalid
   * one, and on success the dashed mark lands and the writer STAYS PUT (F6, C-046), with one
   * notice naming where the phrase is listed and offering the way to it.
   */
  const startDoNotTranslate = useCallback(() => {
    const selection = rangeActions.current?.read() ?? null
    if (!selection) return
    const markId = addDoNotTranslate(selection.sectionId, selection.start, selection.end)
    if (markId === null) return
    const where = deliverablesProfile
      ? (deliverableNodeFor(deliverablesProfile, 'deliverable.translations')?.label ?? 'Translations')
      : 'Translations'
    showNotice({
      kind: 'info',
      text: 'Kept as-is.',
      action: { label: `View ${where}`, run: () => openTranslations() },
    })
  }, [addDoNotTranslate, deliverablesProfile, openTranslations, showNotice])

  /**
   * Place a pronunciation guide at the selected word's first mention (ADR 0073) — the same
   * shape as `startDoNotTranslate`: read the live selection, let the provider refuse an
   * invalid one, and on success stay put while a notice offers the way to where the term
   * is listed. The mark itself is one undoable step; the writer never leaves the script.
   */
  const startPronunciation = useCallback((respelling?: string) => {
    const selection = rangeActions.current?.read() ?? null
    if (!selection) return
    // `respelling` is the inline entry's route (ADR 0145 addendum 3) — same one-step
    // rule as `startScreenNote`'s text.
    const termId = addPronunciationAnchor(selection.sectionId, selection.start, selection.end, respelling)
    if (termId === null) return
    const where = deliverablesProfile
      ? (deliverableNodeFor(deliverablesProfile, 'deliverable.pronunciation')?.label ?? 'Pronunciation')
      : 'Pronunciation'
    showNotice({
      kind: 'info',
      text: 'Pronunciation added.',
      action: { label: `View ${where}`, run: () => openPronunciation() },
    })
  }, [addPronunciationAnchor, deliverablesProfile, openPronunciation, showNotice])

  /**
   * Place a breath mark at the writer's current INSERTION POINT (ADR 0091 piece 2) —
   * the caret, or the end of a live selection when a right-click reached this through
   * the Selection menu. The same shape as `startPronunciation`: read the live point; on
   * the rare miss (nowhere in the writing at all) there is nothing to mark, and the
   * command is greyed with its reason until there is (ADR 0047).
   */
  const startBreathMark = useCallback(() => {
    const point = rangeActions.current?.readCaret() ?? null
    if (!point) return
    const markId = addBreathMark(point.sectionId, point.position)
    if (markId === null) return
    showNotice({ kind: 'info', text: 'Breath mark added.' })
  }, [addBreathMark, showNotice])

  /**
   * DIVIDE the section at the writer's own insertion point (ADR 0166) — the gesture the
   * studio had no answer to: "a new section starts here". The same shape as
   * `startBreathMark`, because it is the same kind of act — read the live caret; on the
   * rare miss (nowhere in the writing at all) there is nothing to divide.
   *
   * On success the new section is REVEALED, which is what puts the caret in its empty
   * title: the next thing a writer does after deciding a section starts here is say what
   * it is. No notice — the page moving to the new section is the confirmation, exactly
   * as it is for "Add section" (`addSectionAndReveal`).
   */
  const startSplitSection = useCallback((blankBetween = false) => {
    const point = rangeActions.current?.readCaret() ?? null
    if (!point) return
    // A row of a table is divided whole, by its type's own code.
    const divide = typeParts?.row?.(studioRef.current, point.sectionId)?.divide(blankBetween)
    const created = splitSection(point.sectionId, point.position, { blankBetween, arrange: divide?.arrange })
    // The new part's heading is at the cut, where the writer already is: the page moves
    // only if it is off screen (ADR 0242 §4).
    if (created) revealSection(divide?.land ?? created, { least: true })
  }, [splitSection, revealSection, typeParts])

  /**
   * The same cut, with an EMPTY section standing between the halves — for a writer who
   * wants to begin something new at this point rather than only divide what is there. It
   * is the distinction Descript's own script editor draws with one gesture (typing "/"
   * mid-script divides and carries the words on; on an empty line it opens an empty
   * scene), given two named rows here because this studio's structural acts are named
   * commands rather than a typed character (`research/splitting-and-joining-text-units.md`
   * §8, and the canvas's own refusals in `canvas/keymap.ts`).
   */
  const startInsertSectionHere = useCallback(() => startSplitSection(true), [startSplitSection])

  /**
   * Put the section the writer is in back together with the one after it (ADR 0166). The
   * caret lands where the two met, and the page moves only if that place is off screen
   * (ADR 0242 §4). No pulse: nothing new appeared, the two parts became one in place.
   */
  const startJoinWithNext = useCallback(() => {
    if (!selectedSectionId) return
    // The ref, not the value: a dep on the document would rebuild the command bridge on
    // every keystroke (ADR 0153).
    const from = activeDocumentRef.current
    void joinSectionWithNext(selectedSectionId, typeParts?.row?.(studioRef.current, selectedSectionId)?.join).then((at) => {
      if (at !== null) revealSection(selectedSectionId, { at, pulse: false, from })
    })
  }, [joinSectionWithNext, revealSection, selectedSectionId, typeParts])

  /**
   * AN INLINE ENTRY COMMITTED (unit 2, ADR 0145 addendum 3). The plugin has already
   * taken its ghost out of the writing; this runs the chosen act with the annotation's
   * text, through the SAME starters and provider calls every other route uses — the
   * entry is a faster way of typing what the composer or the card would have taken,
   * never a second implementation of the act. Which acts can arrive here is the
   * `ENTRY_ACT_IDS` data (`contextMenus.ts`), pinned by its own guard test.
   */
  const runEntryAct = useCallback(
    (actId: string, text: string) => {
      if (actId === 'edit.addComment') {
        const selection = rangeActions.current?.read() ?? null
        // The provider refuses an invalid range with its own sentence, exactly as the
        // composer route does.
        if (!selection) {
          addRangeComment('', 0, 0, text)
          return
        }
        addRangeComment(selection.sectionId, selection.start, selection.end, text)
        return
      }
      if (actId === 'edit.addOnScreenText') {
        startScreenNote('lower-third', text)
        return
      }
      if (actId === 'edit.addPronunciation') {
        startPronunciation(text)
        return
      }
      if (actId === 'edit.addHeldBeat') {
        if (!selectedSection || !heldBeatsDeclared) return
        // The typed text is the beat's INTENTION; the duration starts at the
        // composer's own initial value (1s, `InspectorTab`'s Held Beat composer) and
        // is the writer's to adjust there — the entry carries words, not numbers.
        addHeldBeatWithIntention(selectedSection.id, 1, text)
      }
    },
    [
      addRangeComment,
      startScreenNote,
      startPronunciation,
      selectedSection,
      heldBeatsDeclared,
      addHeldBeatWithIntention,
    ],
  )

  /**
   * A CLICK ON A MARKED RANGE OPENS ITS RECORD (ADR 0054). One record, one home —
   * every route below is a door that already exists, never a new surface:
   *
   *  · a comment → the Properties dock's Inspector tab, that card lit
   *    (Scrivener's click-reveals-the-Inspector, the architectural match);
   *  · a source link → the source, in the pane beside the writing, at its words (the way
   *    back, ADR 0244 §5); a link whose source end is detached has no words to show, so it
   *    lights the Inspector's Sources row instead, where its states and Unlink are;
   *  · a screen note → `openScreenNote`, the EXACT route the marking notice's
   *    "Open it" ran once (ADR 0050's own door, now standing);
   *  · a shot row → `openShotRow`, likewise.
   *
   * SEVERAL records on the same words → a chooser at the pointer (below), because the
   * text never disambiguates; the record side does (Final Draft's counted marker,
   * Confluence's "related comment(s)" — `research/annotated-text-interaction.md`).
   */
  const openAnchoredRecord = useCallback(
    (record: AnchoredRecordRef) => {
      if (!activeDocument) return
      switch (record.kind) {
        case 'comment':
          // Its card is beside the words already (ADR 0237 C-4): picking it lights both. A
          // phone has no card beside them: the tap opens the thread (§6.16).
          if (isCompact) showPhoneThread(record.id)
          else pickComment(record.id)
          return
        case 'sourceLink': {
          const link = (activeDocument.passageLinks ?? []).find((l) => l.id === record.id)
          if (!link) return
          if (showLinkedWords(link)) return
          revealInProperties({ kind: 'source-link', id: link.id, sectionId: link.manuscript.sectionId })
          return
        }
        case 'sourceNeed': {
          const section = activeDocument.sections.find((each) => each[`need:${record.id}`])
          if (section) revealInProperties({ kind: 'source-link', id: record.id, sectionId: section.id })
          return
        }
        case 'screenNote': {
          const note = (deliverablesOf(activeDocument).screenNotes ?? []).find((n) => n.id === record.id)
          if (!note) return
          openScreenNote(
            note.id,
            note.kind === 'quote-card' ? 'deliverable.quote-cards' : 'deliverable.on-screen-text',
          )
          return
        }
        case 'shotRow':
          openShotRow(record.id)
          return
        case 'doNotTranslate':
          // The mark's one home is the Translations grid, where its phrase is listed to
          // keep verbatim and can be removed (LEX-037, ADR 0072).
          openTranslations()
      }
    },
    [activeDocument, revealInProperties, showLinkedWords, pickComment, isCompact, showPhoneThread, openScreenNote, openShotRow, openTranslations],
  )
  /** Several records under one click: the chooser's place and rows (null = closed). */
  const [recordChooser, setRecordChooser] = useState<{
    records: readonly AnchoredRecordRef[]
    x: number
    y: number
  } | null>(null)
  const closeRecordChooser = useCallback(() => setRecordChooser(null), [])
  const onOpenAnchoredRecords = useCallback(
    (records: readonly AnchoredRecordRef[], at: { x: number; y: number }) => {
      if (records.length === 0) return
      const [first] = records
      if (records.length === 1 && first) {
        openAnchoredRecord(first)
        return
      }
      setRecordChooser({ records, x: at.x, y: at.y })
    },
    [openAnchoredRecord],
  )
  // The chooser's rows, one per record, worded by the record's OWN kind in the pack's
  // words (a category cannot tell two screen notes apart — the owner's day-one find).
  // Comment and source passage take the nouns their own commands already ship ("Add
  // comment", "Link source passage"). Built at render (not stored) so an undo that
  // removes a record while the menu stands drops its row rather than showing a lie.
  const recordChooserRows = useMemo<MenuBarItem[]>(
    () =>
      recordChooser && activeDocument
        ? anchoredChooserRows(recordChooser.records, activeDocument, recordKindLabels).map(
            (row) => ({
              kind: 'action' as const,
              id: row.id,
              label: row.label,
              run: () => openAnchoredRecord(row.record),
            }),
          )
        : [],
    [recordChooser, activeDocument, openAnchoredRecord, recordKindLabels],
  )

  /**
   * Start `Link source passage` (ADR 0020, unchanged) and aim the writer at wherever
   * they are reading.
   *
   * The research is where a source's own body is: the pane beside the writing, or the
   * material's own page. So the pane opens on the material read last, or the first one,
   * if it was not showing, and takes the banner and the caret (ADR 0244 §3).
   */
  const openPassageTarget = useCallback((words?: CanvasBodySelection) => {
    const selection = words ?? rangeActions.current?.read() ?? null
    if (!selection) return
    setPassageTarget(selection)
    if (!materialsShowing) toggleBesidePane()
    setReaderFocusToken((token) => token + 1)
  }, [materialsShowing, toggleBesidePane])

  /** Mark the selected words, as `load`'s kind of mark; the writer stays put. */
  const markSelected = useCallback((load: () => Promise<{ markWords: (...args: Parameters<typeof MarkWords>) => unknown }>) => {
    const selection = rangeActions.current?.read()
    if (!selection) return
    onDemand(load, ({ markWords }) => {
      const document = activeDocumentRef.current
      if (document)
        void markWords(selection, {
          document,
          format: formatFor(document.formatId),
          pace,
          apply: (run) => {
            applyDocumentOperation(run)
            // Back to the words from the menu, as a posted comment does, unless another menu has been
            // opened while this was fetched; a phone's menu goes back itself.
            if (!isCompactRef.current)
              requestAnimationFrame(() => {
                if (!window.document.querySelector('[role="menu"]')) rangeActions.current?.focus(selection.sectionId, selection.start, selection.end)
              })
          },
          say: showNotice,
          reveal: (id, focus = false) => revealInProperties({ kind: 'source-link', id, sectionId: selection.sectionId, focus }),
        })
    })
  }, [applyDocumentOperation, onDemand, pace, revealInProperties, showNotice])
  /** As needing a source (ADR 0257 VD-15), and as a motif (VD-16). */
  const markSourceNeed = useCallback(() => markSelected(loadSourceNeeds), [markSelected])
  const markMotif = useCallback(() => markSelected(loadMotifUses), [markSelected])

  /**
   * Finish the link from a selection in a Material — ADR 0020's completion step,
   * unchanged, now callable from any of the three surfaces that can hold a selection.
   *
   * The stale-target guard is the shipped one: if the manuscript words moved under the
   * pending target, the target is dropped rather than pinned to the wrong range.
   */
  const completePassageLink = useCallback(
    (materialId: string, start: number, end: number): string | null => {
      if (!isCurrentPassageTarget(activeDocument, passageTarget)) {
        setPassageTarget(null)
        return null
      }
      const linkId = linkMaterialPassage(
        materialId, start, end,
        passageTarget.sectionId, passageTarget.start, passageTarget.end,
      )
      if (linkId) setPassageTarget(null)
      return linkId
    },
    [activeDocument, passageTarget, linkMaterialPassage],
  )

  /**
   * Where a source's words would go if the writer pressed Insert right now, or `null`
   * when there is nowhere (ADR 0230). Only this page can answer it — the reader knows
   * the passage, never the writing — so it travels to both mounts as ONE prop and the
   * greyed button says the sentence rather than leaving it to be guessed.
   *
   * The section is the reactive half of the target rule below: `selectedSectionId` is
   * where the writer last put the cursor, falling back to what is on screen, so a
   * document with sections always has somewhere to receive words. The exact POINT inside
   * it is read live at the press, because a caret moves without re-rendering this page.
   */
  const insertPassageUnavailable = selectedSection
    ? null
    : 'Put the cursor in the section that should receive the words.'

  /**
   * PUT A SOURCE'S OWN WORDS INTO THE WRITING, CITED (ADR 0230) — the act both of the
   * reader's insert controls call.
   *
   * The target rule, in the order it is asked:
   *
   *  1. A live selection in the canvas is REPLACED by the words while the writing is on
   *     screen. That is what inserting at a selection means in every editor, and saying it
   *     here is the whole reason `read()` is asked before `readCaret()` — `readInsertPoint`
   *     answers with the END of a selection, so asking it first would insert after the
   *     words the writer had picked out and leave them standing. From a Material's own
   *     page, which hides the writing, the words go after the selection instead.
   *  2. Otherwise the caret, in the section it is in — the same `readCaret` the breath
   *     mark and the section split already aim with.
   *  3. Otherwise the end of the section the writer last worked in, with no blank line
   *     added: the writer is reading a source, not looking at the manuscript, and the
   *     section they were last in is the honest answer to "where was I".
   *
   * A selection spanning TWO sections is not one body range, so `read()` refuses it and
   * the caret branch takes it: the words land at the end of that selection rather than
   * replacing both halves of it. That is the refusal `Link source passage` and
   * `Add comment` already make on a cross-section selection, not a new rule.
   *
   * After it lands, stay where the writer is, and the manuscript's caret goes after the
   * inserted words in EVERY case, so the next passage lands after them. From the
   * Read-beside pane the manuscript is on screen and the caret is put there in the open:
   * the writer can keep typing. From the Material's own page the caret advances quietly —
   * no scroll, no focus — because a writer inserting several passages in a row should not
   * be thrown out of the source between each one. The notice says where the words went
   * either way.
   *
   * The caret is placed the way `revealSection` places its own: a pending state, consumed
   * by the effect below once the section's body really holds the words. A first cut waited
   * one animation frame, as `jumpToLinkedPassage` does — but a jump's words are already on
   * the page, and these are not: the canvas takes the new body in its own effect, after
   * paint, so the frame fired on the old body and the caret stayed where it was. The
   * 2026-09-12 walk met it as two passages landing in reverse order, from the pane and from
   * the page alike (the page case never moved the caret at all).
   */
  const [pendingInsertCaret, setPendingInsertCaret] = useState<{ sectionId: string; position: number; quiet: boolean } | null>(null)
  useEffect(() => {
    if (!pendingInsertCaret) return
    const body = activeDocument?.sections.find((section) => section.id === pendingInsertCaret.sectionId)?.body
    if (body === undefined || body.length < pendingInsertCaret.position) return
    setPendingInsertCaret(null)
    rangeActions.current?.focus(
      pendingInsertCaret.sectionId,
      pendingInsertCaret.position,
      pendingInsertCaret.position,
      { quiet: pendingInsertCaret.quiet },
    )
  }, [pendingInsertCaret, activeDocument])
  const insertSourcePassage = useCallback(
    async (materialId: string, start: number, end: number, place?: { sectionId: string; at: number }) => {
      const quotes = await import('./exactQuotes').catch(() => null)
      if (!quotes) return showNotice(partNotLoaded())
      const target = quotes.whereAPassageGoes(place, rangeActions.current, selectedSection, projectView === null)
      if (!target) return
      const landed = insertMaterialPassage(materialId, start, end, target, quotes.insertPassageIntoSection)
      if (!landed) return
      setPickedSectionId(landed.sectionId)
      setPendingInsertCaret({ sectionId: landed.sectionId, position: landed.end, quiet: projectView !== null })
    },
    [insertMaterialPassage, selectedSection, projectView, showNotice],
  )
  /** A source in the writer's hand (ADR 0257 VD-21), its words or its row in the tree: a drop puts
   *  the words where the line stands, the act above, or links the section under it. */
  const dragSource = useCallback(
    (source: DraggedSource) =>
      onDemand(() => import('./sourceDrag'), ({ followDrag }) =>
        followDrag(source, { view: rangeActions.current?.view.current ?? null, mayEdit: editLimit === null, land: (...words) => void insertSourcePassage(...words), link: linkMaterial }),
      ),
    [editLimit, insertSourcePassage, linkMaterial, onDemand],
  )

  /**
   * The way to a source before the "pull the source's words" copy can offer anything
   * (de-personalization #5): arm `Link source passage` over the card's OWN anchor and
   * open the pane, so the writer keeps looking at the card while they choose the source
   * (ADR 0040 Addendum: the dock's list holds no body to choose from any more — the pane does).
   *
   * It arms the shipped command with the card's anchor rather than inventing a second
   * linking route — the card's anchor IS a valid manuscript body range, which is what
   * makes it a card at all. A DETACHED anchor has no range left to link, so the button
   * takes the writer to the section to fix the line instead, which is the only act that
   * can help.
   */
  const linkFromQuoteCard = useCallback(
    (note: ScreenNote) => {
      if (note.anchor.state !== 'attached') {
        locateSection(note.anchor.sectionId)
        return
      }
      setPassageTarget({
        sectionId: note.anchor.sectionId,
        start: note.anchor.start,
        end: note.anchor.end,
        quote: note.anchor.quote,
      })
      if (!materialsShowing) toggleBesidePane()
      setReaderFocusToken((token) => token + 1)
    },
    [materialsShowing, locateSection, toggleBesidePane],
  )

  /** Go to the manuscript end of a link — or to its section when that end detached. */
  const jumpToLinkedPassage = useCallback(
    (link: MaterialPassageLink) => {
      transitionReadLens('manuscript')
      setProjectView(null)
      setPickedSectionId(link.manuscript.sectionId)
      requestAnimationFrame(() => {
        if (link.manuscript.state === 'attached') {
          rangeActions.current?.focus(link.manuscript.sectionId, link.manuscript.start, link.manuscript.end)
        } else {
          rangeActions.current?.focusSection(link.manuscript.sectionId)
        }
      })
    },
    [transitionReadLens],
  )

  useEffect(() => {
    setHeldBeatComposerOpen(false)
  }, [activeDocId, selectedSection?.id])
  useEffect(() => {
    setCommentSelection(null)
    setPickedComment(null)
    setPassageTarget(null)
    setLiveBodySelection(null)
    setSourceJumpLinkId(null)
    setCanAddComment(false)
    // A Material belongs to a DOCUMENT. Its own page closes with the document; the pane
    // beside the writing stays with its document (ADR 0244 §3): the one left behind keeps
    // its pane as it was, and the one arriving gets back the pane it had.
    setActiveMaterialId(null)
    setPickedMaterialId(null)
    const leaving = besideDocumentRef.current
    if (leaving) besideByDocumentRef.current.set(leaving, besideNowRef.current)
    const kept = activeDocId ? besideByDocumentRef.current.get(activeDocId) : undefined
    setBesideOpen(kept?.open ?? false)
    setBesideMaterialId(kept?.materialId ?? null)
    setBesideReveal(null)
    besideDocumentRef.current = activeDocId ?? null
    setNewScreenNoteId(null)
    setPendingMaterialFocus(null)
  }, [activeDocId])

  /**
   * …and the Keywords board's passage jump lands HERE, after that reset (ADR 0229). It
   * is the second half of `showViewOf` above: the view is shown only once
   * its document has really arrived, and only after the resets that clear the project
   * view and the open material have run for that same document switch. Declared below
   * them on purpose — effects run in the order they are written, and that order is the
   * whole of why this works.
   */
  useEffect(() => {
    if (!pendingView) return
    const { view, id, words } = pendingView
    if (view === 'material' && !projectMaterials.some((item) => item.id === id)) return
    setPendingView(null)
    if (view === 'cuts') {
      if (id) setShownCut({ id })
      if (isCompact && activeDocId) {
        setPhoneList(cutsNodeId(activeDocId))
        setPhoneScreen('project')
      } else openNavigatorPanel('cuts')
      return
    }
    // A page's own view is the page itself, and no view over it.
    const page = view === ownPage
    setProjectView(page ? null : view)
    if (page) setPhoneScreen('document')
    setActiveDeliverableId(view === 'material' ? null : id)
    if (view === 'material') {
      setActiveMaterialId(id)
      besideRevealTokenRef.current += 1
      setMaterialWords(words ? { ...words, token: besideRevealTokenRef.current } : null)
    }
    if (view === 'deliverables' && activeDocId) setExpandedNodes((current) => new Set(current).add(deliverablesNodeId(activeDocId)))
  }, [pendingView, activeDocId, projectMaterials, isCompact, openNavigatorPanel, ownPage])

  /** The prep sheet over the Brief, and the way back to it (ADR 0257 VD-20). After the resets above,
   *  for their reason: it shows the Brief again once its document has opened. */
  const prep = usePrepVisit({
    held: prepHeld,
    setHeld: setPrepHeld,
    documentId: activeDocument?.id,
    sharedId: activeProject?.sharedId,
    now: placeOf(activeDocId ?? '', chosenView, chosenView === 'material' ? activeMaterialId : projectView === 'terms' ? openTerm?.id : null),
    away: isCompact && phoneScreen === 'project',
    showBrief: () => {
      setProjectView('brief')
      setActiveDeliverableId(null)
    },
    openDocument,
    openShared: onOpenShared,
    homeOf: async (id) =>
      !personId || (await ownDocuments.get(id).catch(() => undefined))
        ? undefined
        : (await live.copiedDocuments(personId).catch(() => [])).find(({ document }) => document.id === id)?.sharedId,
    goTo: goToTermPlace,
  })
  const backToPrep = prep.back
  const prepShows = prep.visit !== null

  /**
   * EVERY ADDED MATERIAL OPENS IN THE PANE (ADR 0244 §2), beside the writing, and the
   * caret lands where the writer's next act is: the text of a pasted one, which opens
   * editing, or the address of one added from a web address. A file's material has
   * nothing to type first, so the caret stays where it was. The pane takes the caret
   * itself as the material appears, because it loads on demand and may arrive after this
   * render (ADR 0129's budget), the way Find's bar does.
   */
  const [pendingMaterialFocus, setPendingMaterialFocus] = useState<{
    id: string
    field: 'body' | 'address'
  } | null>(null)
  const showAdded = useCallback(
    (id: string, field: 'body' | 'address' | null) => {
      // On a phone each new material opens its own page with its field focused (the phone
      // design's §7.14), from the project's screen, the Materials list or the empty sheet.
      if (isCompact) {
        openMaterial(id)
        setPhoneScreen('document')
      } else showBeside(id)
      setPendingMaterialFocus(field ? { id, field } : null)
    },
    [isCompact, openMaterial, showBeside],
  )
  const materialFocusTaken = useCallback(() => setPendingMaterialFocus(null), [])
  /** Files chosen or dropped, each kept as a material of its own named for it (§1), and the last one shows. */
  const addFileMaterials = useCallback(
    (files: readonly File[]) =>
      onDemand(materialFileActsOnDemand, async (acts) => {
        let last: string | null = null
        for (const file of files) last = (await acts.addFromFile(materialSeam, file)) ?? last
        if (last) showAdded(last, null)
      }),
    [materialSeam, onDemand, showAdded],
  )
  /**
   * The Navigator's one "+" for materials opens the three ways a material comes in (ADR
   * 0244 §2; `adding-a-material.md` Differences row "1, 2, 3"): a file, a web address, a
   * paste. `ContextMenu` runs a row inside the press itself, so the computer's file
   * dialog, which a browser opens only for a person's own act, opens from it.
   */
  const addMaterialMenu = useKebabMenu(Boolean(activeDocument))
  const addMaterialRows = useMemo<MenuBarItem[]>(
    () => ([
      {
        kind: 'action',
        id: 'material.add-file',
        label: 'From a file…',
        run: () => void chooseFiles().then(addFileMaterials),
      },
      {
        kind: 'action',
        id: 'material.add-address',
        label: 'From a web address…',
        run: () => {
          const id = addMaterial({ address: '' })
          if (id) showAdded(id, 'address')
        },
      },
      {
        kind: 'action',
        id: 'material.add-paste',
        label: 'Paste text',
        run: () => {
          const id = addMaterial()
          if (id) showAdded(id, 'body')
        },
      },
    ] satisfies MenuBarItem[]).map(writesUnder(editLimit).row),
    [addFileMaterials, addMaterial, showAdded, editLimit],
  )
  /**
   * FILES DROPPED on the Materials row or on the pane are added the way chosen ones are
   * (ADR 0244 §2; Scrivener's drag onto its Research folder, `adding-a-material.md` row
   * 3). The place they will land is outlined while they are over it.
   */
  const [fileOver, setFileOver] = useState<ReturnType<typeof fileDropTarget>>(null)
  /** All of the project takes one where its type reads files (`TypeParts.takesFile`). */
  const takesFile = pagesLimit ? undefined : typeParts?.takesFile
  const fileTarget = useCallback(
    (event: ReactDragEvent) => {
      const target = fileDropTarget(event)
      return target === 'project' && !takesFile ? null : target
    },
    [takesFile],
  )
  const onFileDragOver = useCallback((event: ReactDragEvent<HTMLDivElement>) => {
    const target = fileTarget(event)
    if (target && editLimit !== null) {
      // The page may not be changed, so it takes no file, and the browser opens none in its place.
      event.preventDefault()
      event.dataTransfer.dropEffect = 'none'
      return
    }
    setFileOver(target)
    if (!target) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
  }, [editLimit, fileTarget])
  const onFileDragLeave = useCallback((event: ReactDragEvent<HTMLDivElement>) => {
    // Moving on to another part of the page is not leaving it; the next dragover says
    // where the file is now.
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return
    setFileOver(null)
  }, [])
  const onFileDrop = useCallback(
    (event: ReactDragEvent<HTMLDivElement>) => {
      const target = fileTarget(event)
      setFileOver(null)
      if (!target) return
      event.preventDefault()
      const files = [...event.dataTransfer.files]
      if (!files[0]) return
      const keep = () => addFileMaterials(files)
      // The type reads one at a time.
      if (target === 'project' && !files[1]) void takesFile?.(files[0], typeActs, keep)
      else keep()
    },
    [addFileMaterials, fileTarget, takesFile, typeActs],
  )
  /** A kept file's acts, the same on the material's page and in the pane (ADR 0244 §1). */
  const materialFileActs = useMemo(
    () => ({
      open: (id: string) => {
        // The tab opens inside the press, before anything is awaited: a tab opened after
        // an await is a pop-up to a browser's blocker. It is cut from this page before it
        // is given anything to show.
        const tab = window.open('', '_blank')
        if (tab) tab.opener = null
        onDemand(materialFileActsOnDemand, (acts) => acts.openFile(materialSeam, id, tab), () => tab?.close())
      },
      download: (id: string) => onDemand(materialFileActsOnDemand, (acts) => acts.downloadFile(materialSeam, id)),
      replace: (id: string, file: File) => onDemand(materialFileActsOnDemand, (acts) => acts.replaceFile(materialSeam, id, file)),
    }),
    [materialSeam, onDemand],
  )

  useEffect(() => {
    if (passageTarget && !isCurrentPassageTarget(activeDocument, passageTarget)) {
      setPassageTarget(null)
    }
  }, [activeDocument, passageTarget])

  /**
   * Is the shelf ACTUALLY on screen? Not the same question as `showShelf`, and the
   * difference was a bug: the shelf renders on `showShelf && projectView === null`,
   * because with a project view in the middle there is no manuscript for it to run
   * along. So "raised, but standing down behind Packaging" is a real state, and three
   * things downstream have to agree about it — the `.no-shelf` layout class (or the
   * Properties dock keeps a gap for a shelf that is not there and touches the status
   * bar), and both status-bar toggles (or a screen reader is told "Shelf, pressed"
   * with no shelf rendered). One value, so they cannot drift apart again.
   */
  /** Whether the Shelf is up: its sheet under 840, the desk's choice from 840. */
  const shelfShown = isCompact ? touchSheet === 'shelf' : showShelf
  const shelfOnScreen = shelfShown && projectView === null
  // A round of findings ends, its sheet not coming back, when the writer goes elsewhere:
  // another sheet, Find, the project's screen, a project view, another document.
  const phoneRoundGoes = touchSheet !== null || findOpen || phoneScreen === 'project' || projectView !== null
  useEffect(() => {
    if (!phoneRoundGoes) return
    setPhoneRound(null)
    setPhoneRoundMark(null)
  }, [phoneRoundGoes])
  useEffect(() => {
    setPhoneRound(null)
    setPhoneRoundMark(null)
  }, [activeDocId])

  // ---- Read Aloud (View ▸ Read Aloud; ADR 0257 VD-7) ---------------------
  // Open over one document's page, and gone once anything else takes the page's place, or on a
  // phone its bar's.
  const [readAloudOver, setReadAloudOver] = useState<string | null | false>(false)
  const readingAloud =
    readAloudOver === activeDocId &&
    !((isCompact ? phoneRoundGoes : projectView) || phoneRound || outlineLens || reelsLens || prompterLens || previewLens || sideBySideLens || ownLens || versionView || versionsOpen)
  useEffect(() => {
    if (!readingAloud) setReadAloudOver(false)
  }, [readingAloud])

  /**
   * And the same question about the WRITING, for the same reason (F5's review). A project
   * view hides the manuscript rather than unmounting it. This used to be the six lens
   * toggles' ENABLED condition; since ADR 0137 they go there instead of greying (see
   * `pressReadLens`), and this value is only their pressed/checked fact — a lens is
   * "showing" only when the manuscript it draws is. One value drives both the
   * registry's `view.lens.*` rows and the cluster below, so the menu and the bar
   * cannot disagree.
   */
  const manuscriptOnScreen = projectView === null

  /**
   * WHICH PROJECT VIEWS EXIST HERE AT ALL (ADR 0137) — the same three per-project-type
   * facts the Navigator tree reads to decide whether each row is drawn
   * (`buildProjectTree`: `rootNodes` for the Brief; a declared document node PLUS the
   * profile/outputs behind it for Packaging and Deliverables), computed once and handed
   * to both the registry rows and the status bar's view rail. Data from the pack, never
   * hardcoded (ADR 0002): a project type that declares none of these grows no live
   * buttons for them.
   */
  const declaredProjectViews = useMemo(
    () => ({
      brief: activeProjectType.rootNodes.includes('brief'),
      packaging:
        (activeProjectType.documentNodes ?? []).includes('packaging') &&
        packagingProfile !== null,
      // Filtered by the open document's Format (ADR 0169): a project type may declare
      // Deliverables while a document in it carries none of them, and then the view is
      // not declared for that document either.
      deliverables:
        (activeProjectType.documentNodes ?? []).includes('deliverables') &&
        documentDeliverableNodes.length > 0,
    }),
    [activeProjectType, packagingProfile, documentDeliverableNodes],
  )

  /** The three commands' checked/pressed fact — `projectView`, projected onto the
   *  commandable subset (a material page or Hand off reads as none of the three). */
  const commandableProjectView: CommandableProjectView | null =
    projectView === 'brief' || projectView === 'packaging' || projectView === 'deliverables'
      ? projectView
      : null

  /**
   * GO to one project view (ADR 0137) — the run seam behind `view.brief`,
   * `view.packaging`, `view.deliverables` and the status bar's own buttons; the exact
   * state change the tree's `open-view` action makes (view in, deliverable child
   * cleared). Asked for the view already showing, it returns to the script — the
   * second-press-goes-home answer the tree's active-document row and the Findings
   * toggle already ship, and the bar's pressed state says so honestly.
   */
  const showProjectView = useCallback(
    (view: CommandableProjectView) => {
      if (projectView === view && !(isCompact && phoneScreen === 'project')) {
        setProjectView(null)
        return
      }
      setProjectView(view)
      setActiveDeliverableId(null)
      if (isCompact) setPhoneScreen('document')
    },
    [projectView, isCompact, phoneScreen],
  )

  /**
   * THE WAY BACK, FROM WHEREVER YOU ARE (F6, C-045).
   *
   * The defect: opening any node view — Brief, Packaging, Deliverables and its children,
   * a source's page, Transcripts, Hand off — swaps the manuscript for that surface, and
   * the only back-shaped control in the whole studio was the project bar's fixed
   * "← Library", which leaves the entire project. While the Navigator is up the tree is
   * the way back (Resolve's page bar, Premiere's Edit tab: where a persistent rail drives
   * the swap, the rail IS the exit, and neither tool ships a separate back control). But
   * the tree can be hidden — `View ▸ Hide panels`, or the dock's own collapse — and at
   * that moment a rail swap silently becomes a drill-down with no exit at all.
   *
   * The rule is written HERE, at the one seam that owns the swap, and not per view:
   * **back goes up exactly one level, and the control says where that is.** The studio's
   * hierarchy is the tree's own —
   *
   *   Library  ›  the open document (the manuscript)  ›  a swapped surface
   *                                                   ›  Deliverables  ›  one deliverable
   *
   * — so there are exactly three answers, and every `ProjectViewId` is covered by the
   * last of them by construction rather than by a list that a seventh view could be left
   * off. A deliverable's own page is the one genuine fourth level: its parent is the
   * Deliverables overview, which is a real destination with its own tree row, and which
   * a writer who came from the tree's child row could otherwise only reach through the
   * tree they may have hidden.
   *
   * It is never greyed and never hidden: every level has a parent, so the "nothing in the
   * backstack" case Microsoft's disable-don't-remove rule is written for cannot arise.
   * Sources and verdicts: `docs/studio/research/sub-surfaces-and-the-way-back.md`.
   */
  const backTarget = useMemo<ProjectBarBack>(() => {
    if (backToPrep) return backToPrep
    if (prepShows) {
      const title = briefProfile?.label ?? 'Brief'
      return { label: title, accessibleName: `Back to ${title}`, onBack: () => setPrepHeld(null) }
    }
    // The view a type opens on (a show's Episodes) is that project's own top.
    if (chosenView === null || projectView === activeProjectType.opensOn) {
      return { label: 'Library', accessibleName: 'Back to the Library', onBack: closeDocument }
    }
    if (projectView === 'deliverables' && activeDeliverableId !== null) {
      return {
        label: 'Deliverables',
        accessibleName: 'Back to Deliverables',
        onBack: () => setActiveDeliverableId(null),
      }
    }
    if (projectView === FACTS_VIEW && openFact !== null) {
      return { label: 'Facts', accessibleName: 'Back to Facts', onBack: () => setOpenFact(null) }
    }
    if (projectView === 'terms' && openTermEntry) {
      return { label: 'Names and terms', accessibleName: 'Back to Names and terms', onBack: () => setOpenTerm(null) }
    }
    // The open document's own title, which is what the tree row you came from says too —
    // "Script" in a plain video job, whatever the writer renamed it to otherwise. Apple's
    // back button carries the previous screen's title; this is that, with this studio's
    // words.
    const top = landed && documentsNodes(activeProjectType).find(({ view }) => view?.id === activeProjectType.opensOn)
    const title = top ? top.label : activeDocument?.title.trim() || 'Untitled'
    return {
      label: title,
      accessibleName: `Back to “${title}”`,
      onBack: () => {
        setProjectView(top ? top.view!.id : null)
        setActiveDeliverableId(null)
      },
    }
  }, [chosenView, projectView, activeDeliverableId, openTermEntry, openFact, activeDocument?.title, activeProjectType, landed, closeDocument, backToPrep, prepShows, briefProfile])

  /**
   * THE WAY IN TO THE EXPORT STEP (F6, C-044) — the same seam, the opposite direction.
   *
   * Step 2 above gave every swapped surface a way OUT. This is what that sharpened: the
   * studio then had a way out of everything and still no way IN to Hand off except the
   * File menu and a tree row that does not exist for it — nothing in the standing chrome
   * named the export step at all, which is the whole of C-044.
   *
   * ONE OBJECT, THREE SURFACES, exactly as `backTarget` above does it: the project bar's
   * trailing control renders from it, and the `file.publish` registry row runs the very
   * same `onOpen` through the bridge below. That is ADR 0013's law made structural rather
   * than remembered — the menu row and the bar control cannot disagree about whether Hand
   * off is available or about what pressing it does, because there is only one of each.
   * The design and its sources are in `ProjectBar`'s own `ProjectBarHandoff` comment.
   */
  // From a page that is no piece (ADR 0261), the folder is still the project's. An id and not the
  // documents, which are new ones on every key (ADR 0153).
  const pieceHanded = activeFormat?.ownPage ? (publishScopeDocuments.find(({ id }) => id === liveDocument.id) ?? publishScopeDocuments[0])?.id : undefined
  const openHandoff = useCallback(() => {
    if (pieceHanded) return showViewOf(pieceHanded, 'publish')
    setProjectView('publish')
    setActiveDeliverableId(null)
  }, [pieceHanded, showViewOf])

  const handoff = useMemo<ProjectBarHandoff>(
    () => ({
      // The condition is the project TYPE's recipe and nothing else (ADR 0027) — see
      // `HANDOFF_NO_RECIPE_WHY` for why the sentence had to stop saying "write
      // something first", which named an act that would never have helped.
      // A type whose folder is of one document (ADR 0238) needs the open one to be such a
      // document, and on the page: the desk's table of episodes shows none.
      available: {
        enabled:
          publishRecipe !== undefined &&
          (!publishRecipe.oneDocument || (activeFormat?.deliverableSetIds?.includes(publishRecipe.id) === true && (isCompact || !showsTypeView))),
        whyDisabled: publishRecipe?.oneDocument?.whyNot ?? HANDOFF_NO_RECIPE_WHY,
      },
      current: projectView === 'publish',
      onOpen: openHandoff,
    }),
    [publishRecipe, activeFormat, isCompact, showsTypeView, projectView, openHandoff],
  )

  // ---- right-click (N5, option C) -----------------------------------------
  /**
   * ONE delegated handler for the whole editor, rather than an `onContextMenu` threaded
   * into the tree, three panel headers, the deliverables list and the canvas. That is
   * how a desktop app dispatches a context menu — the shell asks "what is under the
   * pointer?" — and it means not one of those components had to learn about menus.
   *
   * THE ORDER OF THE CHECKS IS THE DESIGN.
   *
   * 1. **The manuscript, and only on a real selection.** This is the probe's option C
   *    and the whole reason the studio does not override right-click everywhere: a
   *    caret sitting in a misspelled word falls through to the browser, so the
   *    spellcheck suggestions, "Add to dictionary" and "Look up" all survive. A page
   *    cannot re-create those, and for a studio whose main surface is prose in two
   *    languages losing them would be a real cost, not a theoretical one. Words the
   *    writer has actually chosen are the case where the studio has the better menu.
   * 2. **Any other field stays native**, for the same reason one step down: an input in
   *    a panel wants Paste and its own spelling suggestions.
   * 3. Then the chrome: a section row, a panel header, a deliverable row. Chrome has no
   *    native menu worth keeping — right-clicking a tree row in a browser offers Back
   *    and View Source, which is exactly the "this is a web page" answer the probe
   *    identified.
   * 4. Anything else falls through untouched. There is no catch-all menu.
   */
  const [contextMenuAt, setContextMenuAt] = useState<{
    kind: ContextMenuKind
    x: number
    y: number
    /** Set for a tree row: hold the menu until the registry sees this section. */
    forSectionId?: string
    /** Set for a material row (ADR 0040 second addendum): the same hold-back, for the
     *  material this click just picked rather than a section. */
    forMaterialId?: string
    /** The button that opened it, on a phone (a heading's ⋯): the menu goes back to it. */
    anchor?: HTMLElement
    /** The menu's own title where it names its object in full (a section's menu on a phone). */
    title?: string
  } | null>(null)
  openContextMenuKind.current = contextMenuAt?.kind ?? null
  const closeContextMenu = useCallback(() => setContextMenuAt(null), [])
  /**
   * TOUCH AND HOLD ON A TABLET'S TREE (ADR 0247 points 8 and 9, unit T4; the tablet design's
   * Part 4.3). A finger held on a row asks for the row's own menu, the one a secondary click
   * opens, where the finger is: Safari on an iPad sends no `contextmenu` for a finger, so the
   * hold sends it, and the one handler below answers both. The hold's code is fetched only on
   * a device with a touch screen (`ProjectRow.tsx`'s own way), so a desk never loads it.
   * Precedent: `reference/patterns/a-long-press-menu-on-a-row.md`.
   */
  const treeHold = useCallback((element: HTMLElement | null) => {
    if (!element || !window.matchMedia?.('(any-pointer: coarse)').matches) return
    const attached = import('@/shared/phone/useLongPress').then((module) =>
      module.attachLongPress(element, ({ x, y }) =>
        document
          .elementFromPoint(x, y)
          ?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: x, clientY: y })),
      ),
    )
    return () => void attached.then((detach) => detach())
  }, [])

  /**
   * A phone heading's ⋯ (the phone design's §6.3 and §6.7): the section's menu, titled with the
   * section's full title, opened from the button and going back to it. The section is picked
   * first, as a right-click on its row does, so every row names it.
   */
  const openSectionMenu = useCallback(
    (sectionId: string, button: HTMLElement) => {
      if (!contextMenu) return
      const { activeDocument: page, activeFormat: format } = studioRef.current
      const section = page?.sections.find(({ id }) => id === sectionId)
      const title = (section && unitTitle(section, page!.sections, format)) || 'Untitled section'
      const box = button.getBoundingClientRect()
      setPickedSectionId(sectionId)
      setContextMenuAt({ kind: 'tree-section', x: box.left, y: box.bottom, forSectionId: sectionId, anchor: button, title })
    },
    [contextMenu],
  )
  sectionMenuRef.current = openSectionMenu

  const onEditorContextMenu = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      if (!contextMenu) return
      const target = event.target as HTMLElement | null
      if (!target?.closest) return
      const open = (kind: ContextMenuKind, forSectionId?: string, forMaterialId?: string) => {
        event.preventDefault()
        setContextMenuAt({ kind, x: event.clientX, y: event.clientY, forSectionId, forMaterialId })
      }

      /**
       * FIELDS FIRST — and this order is a fix, not a preference.
       *
       * It used to test `.ed-manuscript` first, and the find bar lives INSIDE
       * `.ed-manuscript` (ProseCanvas renders it as the first child). So: select a
       * phrase, press ⌘F, right-click the Find field to paste a search term — and
       * because `canAddComment` is still true (focusing the input does not change
       * ProseMirror's selection), the studio's Selection menu opened over a text field
       * with no Paste and no spellcheck in it. The same applies to the persistent
       * formatting toolbar and the masthead's lens chips, which are also inside the
       * manuscript. A field always keeps the browser's menu.
       */
      if (target.closest('input, textarea, [contenteditable="true"]:not(.pc-editor)')) return

      if (target.closest('.ed-manuscript')) {
        /**
         * THE OPTION-C TEST, and it reads the EDITOR's selection rather than the DOM's.
         *
         * `window.getSelection()` is the obvious check and it is the wrong one, proved
         * in the browser: right-clicking words that are visibly selected reports
         * `isCollapsed: true`. Two reasons, both real — the right mousedown collapses
         * the DOM selection before `contextmenu` fires, and ProseMirror draws some
         * selections (a heading taken whole) from its OWN state without a DOM range at
         * all. Gating on the DOM would mean the studio menu never appeared for the
         * exact gesture it exists for.
         *
         * `hasSelection` is ProseMirror's own answer to "are there words in hand" (a
         * real range, in one section or across a break), fed by the canvas from the
         * same selection `canAddComment` reads, and it survives the right-click. It
         * also makes the rule honest in the other direction: the menu appears exactly
         * when its rows are live. The text menu's record (`reference/patterns/the-text-
         * context-menu.md`) opens over selected words, wherever they run: Bold, Cut and
         * Copy act across a section break, and Add comment and Link source passage,
         * which need one section, are left out of the menu there. It used to gate on
         * `canAddComment`, when every row the menu held was an act anchored in one
         * section. On a caret — or on a heading — nothing is prevented and the
         * browser's own menu appears, so the spellcheck suggestions, "Add to
         * dictionary" and "Look up" survive on the surface where they matter most (the
         * record's Differences, ADR 0033 §2).
         */
        // A writer may turn this off (Preferences ▸ Editor). The probe raised the
        // trade-off and refused to settle it for everyone: overriding right-click over
        // prose destroys the browser's spelling suggestions, and option C narrows that
        // loss to a caret-only click rather than removing it. Someone who leans on
        // those suggestions can have them everywhere, and loses nothing — every row in
        // the studio menu also lives on the menu bar, in the palette and on a key (N6).
        if (hasSelection && preferences.rightClick === 'selection') open('manuscript')
        return
      }

      if (target.closest('input, textarea, [contenteditable="true"]')) return

      /**
       * A DOCUMENT ROW (ADR 0038). The tree draws its rows FLAT — nesting is `aria-level`
       * and an indent, not containment — so this and the section test below can never both
       * match one click, and their order is only reading order.
       *
       * It does not pick the row first, unlike a section row below: `Add document from Script`
       * reads the OPEN document, and opening a closed document just to fill a menu would be
       * a navigation the writer did not ask for and would carry them out of their words. A
       * closed one, and a folder, have a menu of their own (`folders/FolderWindows.tsx`).
       */
      const documentRow = target.closest('[data-tree-document-id], [data-tree-folder-id]')
      if (documentRow) {
        const id = documentRow.getAttribute('data-tree-document-id')
        const folder = documentRow.getAttribute('data-tree-folder-id')
        if (id && id === activeDocId) return open('tree-document')
        event.preventDefault()
        showOver(askFolders({ kind: 'menu', id: (id ?? folder)!, ...(folder !== null && { folder: true }), x: event.clientX, y: event.clientY }))
        return
      }

      const sectionRow = target.closest('[data-tree-section-id]')
      if (sectionRow) {
        const id = sectionRow.getAttribute('data-tree-section-id')
        if (id) {
          // Act on what was right-clicked, never on a stale earlier selection — the
          // universal behaviour (Finder, VS Code). Picking it also leaves the tree and
          // the Inspector agreeing with the menu about which section is in hand.
          setPickedSectionId(id)
          open('tree-section', id)
        }
        return
      }

      /**
       * A MATERIAL CHILD ROW (ADR 0040 second addendum): Open · Read beside the script
       * · Remove, the same "pick it, then open" shape the section row above uses.
       */
      const materialRow = target.closest('[data-tree-material-id]')
      if (materialRow) {
        const id = materialRow.getAttribute('data-tree-material-id')
        if (id) {
          setPickedMaterialId(id)
          open('tree-material', undefined, id)
        }
        return
      }

      if (target.closest('.ed-dock-head, .ed-shelf-head, .mr-pane__head')) {
        open('panel')
        return
      }

      if (target.closest('.dl-overview__row')) open('deliverable')
    },
    [contextMenu, hasSelection, preferences.rightClick, activeDocId],
  )

  /**
   * Hold a tree-row menu back for the one commit it takes the shell to see the section
   * (or material) this click just picked. Without this every label would read the
   * PREVIOUS row's name for a frame — in a menu whose entire job is naming what you
   * clicked.
   */
  // A phone heading's ⋯ (`openSectionMenu`, below) reports the same 'tree-section' kind the
  // desk's tree-row right-click does — the object is the same, a section — but its rows are a
  // phone's own (Properties, short labels, Studio help), never the desk's right-click set.
  // `openSectionMenu` is reachable only on a phone (`sectionLine.ts`, `phone &&
  // onOpenSectionMenu` in `ProseCanvas.tsx`), so `isCompact` alone decides.
  const resolveBuiltMenu = (seam: ContextMenuSeam, at: { kind: ContextMenuKind }): BuiltContextMenu =>
    isCompact && at.kind === 'tree-section' ? (seam.buildSectionMenu?.() ?? NO_SECTION_MENU) : seam.build(at.kind)

  const builtContextMenu =
    contextMenu && contextMenuAt
      ? (contextMenuAt.forSectionId === undefined ||
          contextMenuAt.forSectionId === contextMenu.selectedSectionId) &&
        (contextMenuAt.forMaterialId === undefined ||
          contextMenuAt.forMaterialId === contextMenu.selectedMaterialId)
        ? resolveBuiltMenu(contextMenu, contextMenuAt)
        : null
      : null

  /**
   * The gate above is allowed to be unresolved for exactly ONE commit, while the shell
   * catches up with the section this click just picked. If it is still unresolved a
   * beat later the target is gone — a section undone with ⌘Z while its menu was open,
   * say — and `contextMenuAt` would otherwise sit there with no menu rendered and so no
   * click-outside or Escape listener to clear it, ready to re-open at stale
   * coordinates the moment the gate happened to resolve again.
   */
  useEffect(() => {
    if (!contextMenuAt || builtContextMenu) return
    const timer = window.setTimeout(() => setContextMenuAt(null), 120)
    return () => window.clearTimeout(timer)
  }, [contextMenuAt, builtContextMenu])

  // ---- what this screen contributes to the command registry ---------------
  // The keyboard lives in ONE place now: the shell dispatches every shortcut from the
  // registry, so ⌘S and ⌘F can never say something different from the File and Edit
  // rows they belong to. This screen just hands up its own state and callbacks.
  // Named down to plain values first, so the bridge is only rebuilt when something a
  // command can actually see has changed (not on every keystroke).
  const selectedId = selectedSection?.id ?? null
  const selectedTitle = namedParts?.[listed]?.title ?? ''
  // A boolean, recomputed per render (cheap) and compared by VALUE in the deps below —
  // so ordinary typing in a non-empty section no longer rebuilds the bridge (ADR 0153).
  const selectedHasContent = (selectedSection?.body ?? '').trim().length > 0
  const selectedReel = selectedSection?.reel === true
  const staysOf = (section: Section | null) => activeFormat?.structureTemplate.find((slot) => slot.role === section?.role)?.stays
  const selectedStays = staysOf(selectedSection)
  // Named down to plain values the same way, so a keystroke in a section does not
  // rebuild the bridge just because `nextSection` is a fresh object every render.
  const nextSectionId = nextSection?.id ?? null
  const nextSectionTitle = nextSection?.title ?? ''
  const inTable = (section: Section | null) => !!rowSlotOf(activeFormat, section ?? {})?.rows.across
  const nextStays = staysOf(nextSection) ?? (nextSection && inTable(nextSection) !== inTable(selectedSection) ? 'A row joins only another row.' : undefined)
  const nextSectionFact = useMemo(
    () => (nextSectionId ? { id: nextSectionId, title: nextSectionTitle, stays: nextStays } : null),
    [nextSectionId, nextSectionTitle, nextStays],
  )
  const previousSectionId = previousSection?.id ?? null
  const previousSectionTitle = previousSection?.title ?? ''
  const previousSectionFact = useMemo(
    () => (previousSectionId ? { id: previousSectionId, title: previousSectionTitle } : null),
    [previousSectionId, previousSectionTitle],
  )
  const commandBridge = useMemo<EditorCommandBridge>(
    () => ({
      typeRows,
      selectedSection: selectedId
        ? { id: selectedId, title: selectedTitle, hasContent: selectedHasContent, reel: selectedReel, stays: selectedStays }
        : null,
      partWord: activeFormat?.part?.one,
      showSections: navigatorShown,
      showProperties: propertiesShown,
      showShelf: shelfShown,
      hasSavedLayout,
      focusLens,
      outlineLens,
      reelsLens,
      outlineColumns: outlineLayout.shown,
      toggleOutlineColumn,
      prompterLens,
      previewLens: previewing,
      sideBySideLens,
      marks,
      setAllMarks,
      toggleMark,
      commentsView: commentsViewSetting,
      setCommentsView,
      // The pack's word for the shot list — the View ▸ Marks row reads it (ADR 0054).
      shotListLabel,
      editorWidth,
      setEditorWidth,
      textSize,
      setTextSize,
      addSection: addSectionAndReveal,
      sendPage: () => showOver('send'),
      splitSection: () => startSplitSection(),
      insertSectionHere: startInsertSectionHere,
      joinWithNext: startJoinWithNext,
      nextSection: nextSectionFact,
      previousSection: previousSectionFact,
      moveSection: moveSelectedSection,
      toggleSections: () => setShowNavigator(!navigatorShown),
      toggleProperties: () => setShowProperties(!propertiesShown),
      toggleShelf: () => setShowShelf((v) => !v),
      manuscriptOnScreen,
      ownPage: activeFormat?.ownPage !== undefined,
      // The view rail's three facts (ADR 0137): what this project type declares, what
      // is showing, and the one go-there action — read by `view.brief`/`view.packaging`/
      // `view.deliverables` and rendered by the status bar's own buttons.
      projectViews: declaredProjectViews,
      projectViewOnScreen: commandableProjectView,
      showProjectView,
      // The cull's one fact and its two acts (ADR 0231), or absent for a kind of project
      // that declares no live document — the three File-menu rows read this and nothing
      // else, so what they grey on and what the tree's words say is one reading.
      ...(handoffStanding === null ? {} : { handoff: handoffStanding }),
      // The SAME object the project bar's leading control renders from — one way back,
      // one destination, three surfaces reading it (button, menu row, palette).
      back: {
        label: backTarget.label,
        accessibleName: backTarget.accessibleName,
        go: backTarget.onBack,
      },
      // Every lens toggle goes through the go-there presses above (ADR 0137), so a menu
      // row and a status-bar button can never disagree — about which lens is up, or
      // about what pressing one from a project view does.
      toggleFocusLens: pressFocusLens,
      toggleOutlineLens: () => pressReadLens('outline', outlineLens),
      toggleReelsLens: () => pressReadLens('reels', reelsLens),
      togglePrompterLens: () => pressReadLens('prompter', !!prompterLens),
      rehearse: moveRehearsal,
      togglePreviewLens: pressPreview,
      languages,
      toggleSideBySideLens: () => pressReadLens('sideBySide', sideBySideLens),
      defaultLayout: applyDefaultLayout,
      hidePanels: applyFocusLayout,
      saveLayout: saveCurrentLayout,
      restoreLayout: restoreSavedLayout,
      rename: startRename,
      parkWorry: parkAWorry,
      review: openReview,
      versionHistory: openVersions,
      lockDraft: openLockDraft,
      findReplace: openFind,
      findInProject,
      searchWriting,
      readAloud: statesAPace(activeFormat) && { on: readingAloud, toggle: () => {
          // From a lens or a project view it goes back to the page first, as the lenses do
          // (ADR 0137); Find gives up its place over the page.
          setProjectView(null)
          transitionReadLens('manuscript')
          setFindOpen(false)
          setReadAloudOver(!readingAloud && activeDocId)
        } },
      heldBeatsDeclared,
      promisesDeclared,
      motifsDeclared,
      takesDeclared,
      threadsDeclared,
      reelCapable,
      prompterDeclared,
      videoFrameDeclared,
      previewFrameDeclared,
      liveDocumentDeclared,
      // The whole job's answers, for the rows that exist only on a kind of project
      // that has the part at all (ADR 0002; see the field's own note).
      job,
      documentWord,
      addHeldBeat: openHeldBeatComposer,
      addComment: openCommentComposer,
      canAddComment,
      hasArabic,
      runArabicOperation,
      canAddToTerms: canAddComment,
      addToTerms: addSelectionToTerms,
      // Formatting (ADR 0035). Its enabled test is deliberately NOT `canAddComment`:
      // that one is "a valid single-Section body range", which is what the three
      // ANCHORED kinds need. A mark is not anchored, so any real selection will do —
      // including one that crosses a section break.
      toggleFormatMark: (kind: TextMarkKind) => formatting.current?.(kind),
      clearTextFormatting: () => clearFormatting.current?.(),
      canFormat: canFormatSelection,
      // Cut, Copy, Paste, Delete, Select All (`the-edit-menu.md`, `the-text-context-
      // menu.md`, ADR 0237). `canPaste`: this browser has a clipboard the menu can read,
      // and the person has not refused it (`useClipboardReadable`).
      hasSelection,
      canPaste: clipboardReadable,
      cut: () => clipboardActions.current?.cut(),
      copy: () => clipboardActions.current?.copy(),
      paste: (plain?: boolean) => clipboardActions.current?.paste(plain),
      deleteSelection: () => clipboardActions.current?.deleteSelection(),
      selectAll: () => clipboardActions.current?.selectAll(),
      paragraph,
      setParagraph: (settings: ParagraphChange) => {
        paragraphSetter.current?.(settings)
        // What the checks ask of the paragraph has changed, so Findings asks again.
        if (settings.dir === undefined) setTimeout(recheck)
      },
      spokenSurface,
      linkSourcePassage: () => openPassageTarget(),
      markSourceNeed,
      markMotif,
      canLinkSourcePassage: canAddComment,
      readBeside: toggleReadBeside,
      toggleBesidePane: noMaterials ? undefined : toggleBesidePane,
      besidePaneOpen: materialsShowing,
      isBeside,
      // The material a right-click just picked (ADR 0040 second addendum) — what
      // `edit.openMaterial`, `edit.removeMaterial` and `view.readBesideMaterial` act
      // on, and `openMaterial` itself, the same route the tree's own row click takes.
      selectedMaterial: pickedMaterial ? { id: pickedMaterial.id, title: pickedMaterial.title.trim() || pickedMaterial.address ? materialName(pickedMaterial) : '' } : null,
      openMaterial,
      deleteForGood: askForGood,
      addOnScreenText: openOnScreenText,
      addQuoteCard: openQuoteCard,
      // The ids of the deliverables THIS document carries, for the registry's own gates.
      deliverableNodeIds: documentDeliverableNodes.map((node) => node.id),
      // The two deliverable notes are only offered where the OPEN DOCUMENT carries the
      // node they write into (ADR 0169, sharpening ADR 0025's addendum). It used to be
      // enough that the PROJECT declared deliverables, which is why a Newsletter in a
      // video project was offered a lower third and a quote card — both of them words the
      // edit puts over a picture there is none of.
      canAddScreenNote:
        canAddComment &&
        (hasDeliverableNode('deliverable.on-screen-text') ||
          hasDeliverableNode('deliverable.quote-cards')),
      // Add to shot list follows the same rule, one node over.
      addShotRow: startShotRow,
      canAddShotRow: canAddComment && hasDeliverableNode('deliverable.shot-list'),
      // Keep as-is (do not translate) is offered only where this project type declares
      // TRANSLATIONS — the real condition, since the mark is a translation aid (LEX-037,
      // ADR 0072; the feature-availability-is-data rule, gated on the pack's own node).
      addDoNotTranslate: startDoNotTranslate,
      canAddDoNotTranslate: canAddComment && hasDeliverableNode('deliverable.translations'),
      // A pronunciation guide is UNIVERSAL to any SPOKEN script (ADR 0073), and that second
      // word became the gate in ADR 0169 — but it lives in the REGISTRY beside the breath
      // mark's, not here, so this flag stays what it always said: is there a selection to
      // place one on. The old note's premise, "always true for every current project
      // type", stopped holding the day a Newsletter, Thread or Article became a sibling
      // document in the same project (ADR 0038). Still deliberately NOT gated on a
      // deliverable node the way the do-not-translate mark above is.
      addPronunciation: startPronunciation,
      canAddPronunciation: canAddComment,
      addBreathMark: startBreathMark,
      // File ▸ Hand off opens the Hand off view. What it opens is an ordinary project
      // view, so the manuscript is hidden rather than unmounted (ADR 0027).
      //
      // Both halves come from the SAME object the project bar's trailing control renders
      // from (see `handoff` above): the menu row and the bar button cannot disagree about
      // whether it is available, or about what pressing it does. It no longer has "no
      // tree row and therefore no home" — the bar is its home now (F6, C-044).
      canPublish: handoff.available.enabled,
      publishWhyNot: handoff.available.whyDisabled,
      publish: handoff.onOpen,
    }),
    [
      handoffStanding,
      markSourceNeed,
      markMotif,
      parkAWorry,
      moveRehearsal,
      selectedId,
      selectedTitle,
      selectedHasContent,
      setEditorWidth,
      selectedReel,
      selectedStays,
      hasArabic,
      runArabicOperation,
      addSelectionToTerms,
      navigatorShown,
      propertiesShown,
      setShowNavigator,
      setShowProperties,
      setShowShelf,
      shelfShown,
      hasSavedLayout,
      focusLens,
      outlineLens,
      reelsLens,
      outlineLayout.shown,
      toggleOutlineColumn,
      prompterLens,
      previewing,
      pressPreview,
      sideBySideLens,
      languages,
      marks,
      setAllMarks,
      toggleMark,
      commentsViewSetting,
      setCommentsView,
      shotListLabel,
      editorWidth,
      textSize,
      setTextSize,
      addSectionAndReveal,
      startSplitSection,
      startInsertSectionHere,
      startJoinWithNext,
      nextSectionFact,
      previousSectionFact,
      moveSelectedSection,
      pressFocusLens,
      pressReadLens,
      declaredProjectViews,
      commandableProjectView,
      showProjectView,
      applyDefaultLayout,
      applyFocusLayout,
      saveCurrentLayout,
      restoreSavedLayout,
      startRename,
      openReview,
      openVersions,
      openLockDraft,
      openFind,
      findInProject,
      searchWriting,
      activeFormat,
      readingAloud,
      activeDocId,
      transitionReadLens,
      heldBeatsDeclared,
      promisesDeclared,
      motifsDeclared,
      takesDeclared,
      threadsDeclared,
      reelCapable,
      prompterDeclared,
      videoFrameDeclared,
      previewFrameDeclared,
      job,
      documentWord,
      liveDocumentDeclared,
      spokenSurface,
      openHeldBeatComposer,
      openCommentComposer,
      canAddComment,
      canFormatSelection,
      hasSelection,
      clipboardReadable,
      paragraph,
      recheck,
      manuscriptOnScreen,
      backTarget,
      openPassageTarget,
      toggleReadBeside,
      toggleBesidePane,
      noMaterials,
      materialsShowing,
      isBeside,
      pickedMaterial,
      askForGood,
      openMaterial,
      openOnScreenText,
      openQuoteCard,
      startShotRow,
      startDoNotTranslate,
      startPronunciation,
      startBreathMark,
      documentDeliverableNodes,
      hasDeliverableNode,
      typeRows,
      handoff,
    ],
  )
  useEffect(() => {
    onCommandBridge?.(commandBridge)
  }, [commandBridge, onCommandBridge])
  // Leaving the editor takes these commands with it — in the library they grey out
  // rather than pointing at a screen that isn't there.
  useEffect(() => () => onCommandBridge?.(null), [onCommandBridge])

  // Scroll-spy: mark the section nearest the top of the manuscript as active, so
  // the binder and Inspector track where you are. Rebuilds when the list changes.
  // The callback's entries are DELTAS, so the answer folds them into a tracked set
  // and measures positions live — reducing over the entries alone kept stale and
  // wrong answers in both directions (the defect scrollSpy.ts records).
  const sectionKey = activeDocument?.sections.map((s) => s.id).join('|') ?? ''
  useEffect(() => {
    const root = scrollRef.current
    if (!root) return
    const intersecting = new Set<string>()
    const observer = new IntersectionObserver(
      (entries) => {
        spyUpdate(
          intersecting,
          entries.map((e) => ({
            id: e.target.getAttribute('data-section-id'),
            isIntersecting: e.isIntersecting,
          })),
        )
        const topmost = spyTopmost(
          intersecting,
          (id) => sectionEls.current.get(id)?.getBoundingClientRect().top ?? Infinity,
        )
        if (topmost) setVisibleSectionId(topmost)
      },
      // On a phone the page scrolls the window (the phone design's §1.7), so the viewport is
      // the root; the desk's page scrolls inside its own box.
      { root: phonePageRef.current ? null : root, rootMargin: '0px 0px -68% 0px', threshold: 0 },
    )
    for (const el of sectionEls.current.values()) observer.observe(el)
    // Hand the observer to the registration funnel, so elements that re-register
    // after a canvas rebuild (a restore, an import) are observed too.
    sectionObserver.current = observer
    return () => {
      sectionObserver.current = null
      observer.disconnect()
    }
  }, [sectionKey, phonePage])

  // ── The status bar's trailing cluster, as data (ADR 0137 + its addendum) ─────────
  // The twelve toggles in the bar's own pinned order — what each one MEANS is the
  // footer's own comment block below; here is only the wiring. Rebuilt every render so
  // pressed and greyed states stay as live as the menu rows always were. When the bar
  // cannot fit them, the trailing entries tuck into a "More actions" kebab instead of
  // clipping off the window's edge — the SAME shared mechanism the formatting toolbar
  // ships (`shared/overflowCollapse.ts`; the view-switchers corpus's fourth addendum:
  // VS Code's status bar and macOS's menu bar both just clip, so the studio's own
  // proven collapse is the evidenced form). Priority order = declaration order,
  // trailing first: the panel toggles go before any view switcher, and the Navigator
  // toggle (the bar's leading corner, outside this cluster) and the readouts never
  // collapse — they are structurally different citizens (ADR 0137).
  const statusClusterAll: StatusClusterEntry[] = [
    { kind: 'toggle', label: 'Focus', Icon: FocusIcon, pressed: focusLens, disabled: activeFormat?.ownPage !== undefined, disabledReason: NO_WRITING_PAGE_WHY, press: pressFocusLens },
    { kind: 'toggle', label: 'Outline', Icon: OutlineIcon, disabled: activeFormat?.ownPage !== undefined, disabledReason: NO_WRITING_PAGE_WHY, pressed: manuscriptOnScreen && outlineLens, press: () => pressReadLens('outline', outlineLens) },
    // The type's own ways to read the page.
    ...Object.entries(typeParts?.lenses ?? {}).map(([id, { label, Icon, why }]): StatusToggleEntry => {
      const pressed = manuscriptOnScreen && ownLens === id
      const disabledReason = why?.(activeFormat) ?? undefined
      return { kind: 'toggle', label, Icon, pressed, disabled: disabledReason !== undefined, disabledReason, press: () => showOwnLens(pressed ? null : id) }
    }),
    // THREE OF THE SIX LENSES BELONG TO A FORMAT, and the rail says so the same way the
    // three view switchers below already do — greyed with the reason, never missing
    // (ADR 0169, and ADR 0013's greyed-not-hidden rule). Each condition is the pack's own
    // declaration, and each is the SAME one its View-menu row reads, so the two handles on
    // one switch can never disagree. Focus and the Outline carry no condition: they read
    // the writing and the sources behind it, which every Format has.
    { kind: 'toggle', label: 'Shorts', Icon: ClipIcon, pressed: manuscriptOnScreen && reelsLens, disabled: !reelCapable, disabledReason: 'This format does not use Shorts.', press: () => pressReadLens('reels', reelsLens) },
    { kind: 'toggle', label: 'Teleprompter', Icon: PrompterIcon, pressed: manuscriptOnScreen && !!prompterLens, disabled: !prompterDeclared, disabledReason: 'This format is not read off a prompter.', press: () => pressReadLens('prompter', !!prompterLens) },
    // Preview's condition is "does this Format declare a frame at all" (ADR 0233) — a
    // video frame or one of the ad cards — and the sentence comes from the one home that
    // spells it, the way Side by side's does below.
    { kind: 'toggle', label: 'Preview', Icon: PlayIcon, pressed: manuscriptOnScreen && previewing, disabled: !previewFrameDeclared, disabledReason: NO_PREVIEW_FRAME_WHY, press: pressPreview },
    // Side by side is the page in its other language, where it has one, or on a campaign's
    // Message its alternatives (ADR 0232), and greys with its View-menu row's own sentence.
    { kind: 'toggle', label: 'Side by side', Icon: ColumnsIcon, pressed: languages ? languages.showing : manuscriptOnScreen && sideBySideLens, disabled: liveDocument.formatId !== activeDocument?.formatId && !languages, disabledReason: NO_OTHER_LANGUAGE_WHY, press: () => (languages ? languages.toggle() : pressReadLens('sideBySide', sideBySideLens)) },
    { kind: 'separator', id: 'sep-views' },
    ...(
      [
        { view: 'brief', label: 'Brief', Icon: BriefIcon, why: NO_BRIEF_WHY },
        { view: 'packaging', label: 'Packaging', Icon: PackagingIcon, why: NO_PACKAGING_WHY },
        { view: 'deliverables', label: 'Deliverables', Icon: DeliverablesIcon, why: NO_DELIVERABLES_WHY },
      ] as const
    ).map(({ view, label, Icon, why }): StatusToggleEntry => ({
      kind: 'toggle',
      label,
      Icon,
      pressed: projectView === view,
      disabled: !declaredProjectViews[view],
      disabledReason: why,
      press: () => showProjectView(view),
    })),
    { kind: 'separator', id: 'sep-panels' },
    { kind: 'toggle', label: 'Materials', Icon: BookIcon, pressed: materialsShowing, disabled: noMaterials, disabledReason: editLimit ?? '', press: toggleBesidePane },
    {
      kind: 'toggle',
      label: 'Shelf',
      tooltip: 'Show or hide the shelf (⌘J)',
      // ONE toggle per panel (owner directive 2026-08-28, register row 54; ADR 0137
      // addendum): the separate Findings toggle read as a duplicate of this one from
      // the writer's seat — both raised the same panel — so it folded in here. The
      // tab is chosen inside the panel; View ▸ Review writing still runs the checks
      // AND raises Findings, its own distinct act.
      Icon: PanelBottomIcon,
      pressed: shelfOnScreen,
      press: () => setShowShelf((open) => !open),
    },
    { kind: 'toggle', label: 'Properties', Icon: PanelRightIcon, pressed: propertiesShown, press: () => setShowProperties(!propertiesShown) },
  ]
  // What can never apply to what the Notebook holds is not in its bar: the page is as quiet as a note.
  const statusClusterEntries = inHome ? statusClusterAll.filter((entry) => entry.kind === 'separator' || !entry.disabled) : statusClusterAll
  const statusCollapsible = statusClusterEntries.filter((e) => e.kind === 'toggle').length
  // The whole FOOTER is the measured root: the readouts shrink first (their own
  // min-inline-size/ellipsis rule), and the moment the bar's rigid content no longer
  // fits its box, one more trailing cluster entry tucks away per pass.
  const { rootRef: statusBarRef, hiddenCount: statusHiddenCount } =
    useOverflowCollapse<HTMLElement>(statusCollapsible)
  const statusVisibleTarget = Math.max(0, statusCollapsible - statusHiddenCount)
  // Split the cluster: toggles up to the visible quota stay the bar's own buttons; the
  // rest become the kebab's menu rows. A separator follows whichever side its
  // predecessor took, and the orphans a cut leaves behind are stripped on both sides
  // (the FormattingToolbar split, same shape).
  const statusBarSlice: StatusClusterEntry[] = []
  const statusMenuSlice: StatusClusterEntry[] = []
  {
    let placed = 0
    let side = statusBarSlice
    for (const entry of statusClusterEntries) {
      if (entry.kind === 'separator') {
        side.push(entry)
        continue
      }
      side = placed < statusVisibleTarget ? statusBarSlice : statusMenuSlice
      if (side === statusBarSlice) placed += 1
      side.push(entry)
    }
  }
  const statusBarRows = withoutOrphanSeparators(statusBarSlice)
  const statusMenuRows: MenuBarItem[] = withoutOrphanSeparators(statusMenuSlice).map((entry) =>
    entry.kind === 'separator'
      ? { kind: 'separator', id: entry.id }
      : {
          kind: 'action',
          id: `statusbar.overflow.${entry.label}`,
          label: entry.label,
          // A collapsed toggle stays a TOGGLE: the row is checkable, ticked while its
          // surface is the one showing — and it keeps its per-TYPE greyed reason, the
          // only grey this cluster may carry (never the current view — ADR 0137).
          checked: entry.pressed,
          disabled: entry.disabled,
          disabledReason: entry.disabledReason,
          icon: entry.Icon ? <entry.Icon /> : undefined,
          run: entry.press,
        },
  )
  const statusKebabNeeded = statusMenuRows.some((i) => i.kind === 'action')
  const statusKebab = useKebabMenu(statusKebabNeeded)
  // The project's language in the status bar opens File ▸ Language's own rows, the way the
  // "More actions" button opens its menu (ADR 0243 §1). Only the shell can build the rows.
  const languageMenu = useKebabMenu(contextMenu !== undefined)
  const languageRows = contextMenu && languageMenu.at ? contextMenu.build('language') : null

  if (!activeDocument) return null

  // THE LENGTH, the format's own unit first (`formatLengthFigure`; ADR 0250, and the phone
  // design's Part 2, decision 3, ADR 0247): "4 min run · 576 words". The status bar, the
  // Inspector's Length row, the Outline's head line on the desk and on a phone, and a phone's
  // Word count all read this one figure.
  const unit = activeFormat?.lengthUnit ?? 'read-min'
  // Counted only when the Format asks for it: a Format whose sections are a destination's
  // capped slots is measured in characters (ADR 0208), and no arithmetic over words and
  // minutes produces that number. Segmenting the whole manuscript on every keystroke to feed
  // a figure that will not print it is work nobody sees.
  const characterCount = unit === 'chars' ? documentCharacterCount(activeDocument) : undefined
  // The section count goes with it because a thread is measured in POSTS, and one section is
  // one post (ADR 0038). Every other unit ignores it.
  const planned = plansLengths(activeFormat)
  const figure =
    planned || (unit === 'words' && !statesAPace(activeFormat))
      ? formatPlanned(activeDocument, activeFormat, wordCount, runtimeMinutes)
      : formatLengthFigure(wordCount, runtimeMinutes, unit, activeDocument.sections.length, characterCount)
  const readout = (activeFormat && typeParts?.readout?.(activeDocument, activeFormat, spokenTempo)) ?? [rowsCounted(activeDocument, activeFormat), figure].filter(Boolean).join(' · ')
  // The Outline's head line leads with the same numbers, the format's own unit first
  // (ADR 0250; the phone design's Part 2, decision 3), and its header's menu is built here,
  // where the registry's rows are.
  const outlineSettings = {
    layout: outlineLayout,
    onLayoutChange: setOutlineLayout,
    sort: outlineSort,
    onSortChange: setOutlineSort,
    length: readout,
    onColumnMenu: openOutlineMenu,
  }
  const outlineMenuRows =
    contextMenu && outlineMenu
      ? [...contextMenu.build('outline-columns').items, { kind: 'separator', id: 'outline-move' } as const, ...outlineMenu.moves]
      : null
  const formatLabel = activeFormat?.label ?? 'Document'
  // The passive save-state readout for the status bar (the explicit-save model,
  // ADR 0011 — this only REPORTS state; the Save action lives in the File menu). A shared
  // project saves as it changes (ADR 0236 §1 point 5), and the same place says where its work
  // is saved, in its pattern record's words (`SaveStatus.tsx`, S-12).
  const savedAt = lastSavedAt ? when(lastSavedAt, TIME) : ''
  const saveState =
    liveSaveState !== null
      ? ''
      : saving
        ? 'Saving…'
        : unsaved.size > 0
          ? 'Unsaved changes'
          : savedAt
            ? `Saved ${savedAt}`
            : ''
  // ADR 0114 — the honest storage-status fact beside it. `null` (not yet checked)
  const backedUpAt = crashRestore.backedUpAt
  // The per-section Runtime readout counts at the SAME resolved pace as everything else
  // (ADR 0042 §3), not the bare Format clock — one of the two surfaces F3's sweep missed.
  const tempo = spokenTempo

  /** A source link's "Go to passage", from Properties on the desk and on a phone alike. */
  const goToWords = ({ sectionId, start, end, state }: Pick<RangeAnchor, 'sectionId' | 'start' | 'end'> & Partial<RangeAnchor>) => {
    transitionReadLens('manuscript')
    requestAnimationFrame(() => {
      if (state === 'detached') rangeActions.current?.focusSection(sectionId)
      else rangeActions.current?.focus(sectionId, start, end)
    })
  }
  const jumpToPassage = (link: MaterialPassageLink) => goToWords(link.manuscript)
  /** A source link's "Go to source": the source beside the writing, at the words (ADR 0244
   *  §5). A detached source end opens the material's own page on its link row instead, where
   *  "Reattach source" is. */
  const jumpToSourcePassage = (link: MaterialPassageLink) => {
    transitionReadLens('manuscript')
    if (showLinkedWords(link)) return
    openMaterial(link.material.materialId)
    setSourceJumpLinkId(link.id)
  }

  // The runtime goal, if the writer set one (`targets.ts`). It rides in the status bar
  // beside the length for the same reason the length is there: it is a passive readout
  // of where the piece stands, and a writer wants it in view while writing rather than
  // in a panel they have to open. Scrivener puts its target bar in the editor footer
  // and iA Writer puts its stats there; the goal is SET in the Inspector, and stated
  // here. Nothing about it gates a keystroke.
  const target = runtimeTargetOf(activeDocument)
  // `pace` reaches this readout for the same reason it reaches the Inspector's: a
  // target set without it silently ignored the writer's own studio-wide pace, so a
  // status bar and a Properties panel open on the same document could disagree.
  const targetLive = targetReadout(activeDocument, target, activeFormat, pace)
  const targetLine = targetLive
    ? `Target ${targetLive.minutes} min · ${chromeCount(targetLive.words)} / ${chromeCount(targetLive.budgetWords)} words${
        targetLive.over
          ? ` · ${chromeCount(Math.abs(targetLive.remainingWords))} over`
          : ''
      }`
    : ''

  // The chosen editor width rides in as two custom properties — the column's cap and
  // the paragraph's measure — because the paragraph is capped tighter than the column
  // and widening only one of them would move nothing (`canvas.css`, `editor.css`).
  const width = EDITOR_WIDTHS.find((step) => step.id === editorWidth) ?? EDITOR_WIDTHS[0]!
  const bodyStyle = {
    '--ed-left-w': `${leftWidth}px`,
    '--ed-right-w': `${rightWidth}px`,
    '--ed-shelf-h': `${shelfHeight}px`,
    '--ed-beside-w': `${besideShown}px`,
    '--ed-column': width.column,
    '--ed-measure': width.measure,
  } as CSSProperties

  /**
   * UNDER 840: EACH SCREEN'S TOP BAR, AND THE STATUS READOUT (ADR 0247 points 1, 2, 7, 8).
   * On a phone the project's screen names the project, with Back to the Library and the
   * project's More; the document's screen names what its page shows (the list's current
   * row), with Back to the project and the document's own buttons. On a tablet the one screen
   * of sidebar and page keeps the desk's Back and adds the sidebar button. Each screen of the
   * stack holds one browser history entry, the project's under the document's, so the
   * system's Back goes back one screen (`historyStack.ts`). Nothing here reaches the desk.
   */
  const onProjectScreen = isCompact && phoneScreen === 'project'
  const buildMore = contextMenu?.buildMore
  const buildProjectMenu = contextMenu?.buildProjectMenu
  // A page the tree does not list, a post, is named by itself and not by the row that leads to it.
  const pageTitle = (chosenView === null && activeDocument.title) || (treeRows.find((row) => row.current)?.label ?? activeDocument.title)
  // The seam the phone screens of Names and terms, Keywords, the Sequence, the Brief,
  // Packaging and Hand off read (ADR 0247 P3C to P3F): Back to the project's own screen.
  // Each view's own wrapper draws its phone screen only under 600 (`useCompactShell`).
  const toFind = isCompact && findView !== null && projectView !== findView
  const phoneBackToProject = {
    back: toFind
      ? { accessibleName: `Back to ${typeParts?.views?.[findView]?.title}`, onBack: () => setProjectView(findView) }
      : inHome
        ? { accessibleName: homeShown ? 'Back to the Notebook' : 'Back to the Library', onBack: closeDocument }
        : { accessibleName: `Back to “${activeProjectTitle}”`, onBack: () => setPhoneScreen('project') },
  }
  // Every project view draws its own bar on a phone, every deliverable's screen among them (ADR
  // 0247 P2G, P3A to P3F; the phone design's §7.1 to §7.18), and the status readout is not over them.
  const phoneInstrumentBar = isCompact && projectView !== null
  /**
   * THE DOCUMENT'S SCREEN ON A PHONE (the phone design's §6.2): one bar in the state the page
   * is in, over a page that scrolls the window.
   */
  const documentTitle = activeDocument.title.trim() || (asNote ? '' : 'Untitled')
  const phoneNameField =
    renamingDocument === 'bar' ? (
      <DocumentNameField className="phone-bar__title phone-bar__name-input" name={activeDocument.title} onDone={endRename} />
    ) : undefined
  const phoneVersions = isCompact && propertiesShown && propertiesTab === 'history'
  const openThreads = (activeDocument.comments ?? []).filter((comment) => comment.state === 'open').length
  const openComments = () => {
    setTouchSheet(null)
    setPhoneComments({ page: 'list' })
  }
  // A phone draws its own material page and sheet in the desk page's and pane's places, with
  // the same props and a `phone` seam (ADR 0247 P2G).
  const MaterialPageView = isCompact ? PhoneMaterialPage : MaterialView
  const Beside = (OwnPane ?? (isCompact ? PhoneMaterialBeside : ReadBesidePane)) as ComponentType<ReadBesidePaneProps & { shown: string }>
  // The bar's "View comment" (`a-comment-on-a-phone.md` row 6): the thread of the comment the
  // caret picked, as a tap on its words in Reading View opens it. The keyboard goes down first,
  // so the sheet stands at its own height with the words in view above it. The Insert sheet's
  // row names the comment it was built for.
  const viewCommentAtCaret = (id = pickedNow.current?.id) => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    if (id) showPhoneThread(id)
    else openComments()
  }
  /**
   * THE INSERT SHEET'S FIRST ROWS, WHERE THE CARET IS (the phone design's §6.6): "View comment"
   * in a comment's words, "Open "[its name]"" in words linked to a material. The page hands
   * where the caret is; the sheet makes the rows (`pages/phone/keyboardSheets.tsx`), so none of
   * it is in the desk's download.
   */
  const insertRows = contextMenu?.buildInsertMenu
  const insertMenuWithCaret = insertRows
    ? (): BuiltContextMenu => ({
        ...insertRows(),
        atCaret: {
          caret: rangeActions.current?.read() ? null : (rangeActions.current?.readCaret() ?? null),
          comment: pickedNow.current?.id,
          links: activeDocument.passageLinks,
          material: materialById,
          name: materialName,
          viewComment: viewCommentAtCaret,
          openLinked: showLinkedWords,
        },
      })
    : undefined
  // A row of a phone's project screen that goes to a page (ADR 0247 point 1): the row's own
  // act, then the document's screen, where the page shows; a version row with the
  // Inspector's sheet up.
  const openFromProjectScreen = (row: TreeRow) => {
    activateTreeRow(row, false)
    if (row.action.kind === 'reveal') setTouchSheet('properties')
    setPhoneScreen('document')
  }
  // The project's bar (Part 5): its second line says the project's state while there is one.
  const projectState =
    [
      liveRole === 'viewer' ? 'View only' : liveRole === 'commenter' ? 'Commenting' : null,
      liveSaveState === 'offline' ? 'Offline' : null,
      liveSaveState === null && unsaved.size > 0 ? 'Unsaved changes' : null,
    ]
      .filter(Boolean)
      .join(' · ') || undefined
  // A list the project's screen pushed stays under the page opened from it; Back names it.
  const pushedList = phoneList !== null ? phoneProject?.lists[phoneList] : undefined
  // Where a page on a phone goes back to: the list it was opened from, while one is pushed
  // (its own studio word, "Deliverables", "Materials" — never quoted, it is not writer-typed),
  // else the project's own screen (the writer's own title, quoted as every title is). A document
  // or a pronunciation list opened from a name's page goes back to that page (VD-2).
  const termWord = openTermEntry?.word.trim()
  const backToTerm =
    isCompact && termWord && openTerm?.place !== undefined && (projectView === null || projectView === 'deliverables')
      ? { label: termWord, accessibleName: `Back to “${termWord}”`, onBack: () => setProjectView('terms') }
      : undefined
  const backToProjectOrPushedList = (isCompact ? backToPrep : undefined) ?? backToTerm ?? (pushedList
    ? {
        label: pushedList.title,
        accessibleName: `Back to ${pushedList.title}`,
        // Closes whatever view the page opened onto (a deliverable's own page, say) so the
        // list it was pushed from — not that view's own overview — is what shows again.
        onBack: () => {
          setProjectView(null)
          setActiveDeliverableId(null)
          setPhoneScreen('project')
        },
      }
    : { ...phoneBackToProject.back, label: activeProjectTitle })
  // The project's own facts for its bar on a phone and for the head of a tablet's sidebar: its
  // name, the name as a field while Rename… is under way, Rename…'s limit, and its More.
  const projectHead = {
    title: activeProjectTitle,
    titleField: renamingProject ? (
      <DocumentNameField
        className="phone-bar__title phone-bar__name-input"
        label="Project name"
        name={activeProjectTitle}
        onDone={(name) => {
          setRenamingProject(false)
          if (name !== null) chooseProjectName(name)
        }}
      />
    ) : undefined,
    rename: { reason: editLimit ?? pagesWhy, start: () => setRenamingProject(true) },
    more: buildMore ? (locals: readonly MenuBarAction[]) => buildMore('project', locals) : undefined,
  }
  const touchBar = touchShell ? (
    <Suspense fallback={isCompact && !onProjectScreen ? null : barRoom('calc(48px + env(safe-area-inset-top))')}>
      {onProjectScreen ? (
        <ProjectTopBar
          {...projectHead}
          subtitle={projectState}
          back={{ label: 'Library', accessibleName: 'Back to the Library', onBack: closeDocument }}
          // Hand off: the desk bar's act (`handoff`, the File menu row's own source).
          handOff={activeProjectType.handsOff === false ? undefined : {
            reason: handoff.available.enabled ? null : handoff.available.whyDisabled,
            run: () => {
              handoff.onOpen()
              setPhoneScreen('document')
            },
          }}
          trash={
            liveRole === null && activeProject
              ? {
                  run: () => {
                    const projectId = activeProject.id
                    closeDocument()
                    void deleteProject(projectId)
                  },
                }
              : undefined
          }
        />
      ) : phoneInstrumentBar && !phoneVersions ? null : isCompact ? (
        <DocumentTopBar
          title={documentTitle}
          back={pushedList?.folder ? backToProjectOrPushedList : (backToPrep ?? backToTerm ?? { ...phoneBackToProject.back, label: activeProjectTitle })}
          titleField={phoneNameField}
          readingView={phoneReadingView}
          role={editLimit === null ? null : liveRole === 'viewer' ? 'viewer' : 'commenter'}
          offline={liveSaveState === 'offline'}
          comments={{ count: openThreads, open: phoneComments !== null && phoneComments.page !== 'new', onOpen: openComments }}
          // The Outline (§6.10): its sheet, and pressed while its filter is on.
          outline={{
            open: touchSheet === 'outline',
            filtered: outlineFilter !== null,
            onOpen: () => setTouchSheet((open) => (open === 'outline' ? null : 'outline')),
          }}
          // Word count (§6.14): More's row.
          onWordCount={openWordCount}
          buildMore={buildMore ? (locals) => buildMore('document', locals) : undefined}
          onReadingView={setReadingViewChosen}
          onAskToEdit={askToEdit}
          hidesOnTyping={focusLens || phoneOnItsSide}
          findOpen={findOpen}
          keyboardSheetOpen={keyboardSheetOpen}
          onEndTyping={() => endKeyboardSheet.current?.()}
          // Teleprompter, Preview and Side by side (§6.17 to §6.19); Done lands on the section
          // handed back with no caret, as the Outline's rows do.
          fullScreen={
            prompterLens || previewLens || sideBySideLens
              ? {
                  lens: prompterLens ? 'prompter' : previewLens ? 'preview' : 'sideBySide',
                  from: visibleSectionId,
                  profile: deliverablesProfile,
                  frame: previewFrame,
                  tempo: spokenTempo,
                  rehearsing: prompterLens,
                  onRehearsal: moveRehearsal,
                  onDone: (id) => {
                    leaveLens()
                    if (id) scrollToSection(id)
                  },
                }
              : undefined
          }
          // Version history (§6.20): More's row opens the list; a version picked shows its page.
          history={
            phoneVersions
              ? {
                  view: versionView,
                  show: transitionReadLens,
                  onClose: () => {
                    closeTouchSheet()
                    setPropertiesTab('inspector')
                  },
                }
              : undefined
          }
        />
      ) : (
        <EditorTopBar
          title={pageTitle}
          back={isCompact ? backToProjectOrPushedList : backTarget}
          navigator={isCompact ? undefined : { shown: navigatorShown, onToggle: () => setShowNavigator(!navigatorShown) }}
          acts={contextMenu?.buildBarActs?.() ?? null}
          titleField={
            renamingDocument === 'bar' ? (
              <DocumentNameField className="phone-bar__title phone-bar__name-input" name={activeDocument.title} onDone={endRename} />
            ) : undefined
          }
          propertiesOpen={propertiesShown}
          more={buildMore && isCompact ? () => buildMore('document') : undefined}
          // A tablet's bar (the tablet design's Part 4.1): Hand off as its one primary act, Redo
          // beside Undo where the bar has the room, and a More that holds the project's group
          // only while the sidebar, whose head has the project's More, is hidden.
          {...(isCompact
            ? {}
            : {
                primary: inHome || activeProjectType.handsOff === false ? undefined : {
                  label: HANDOFF_LABEL,
                  onPress: handoff.onOpen,
                  disabled: !handoff.available.enabled,
                  reason: handoff.available.enabled ? undefined : handoff.available.whyDisabled,
                },
                redoButton: bodyRoom.width >= TABLET_REDO_FROM,
                // The title's second line, only while there is a state to say (Part 4.1).
                subtitle: projectState,
                onWordCount: openWordCount,
                moreWith: buildMore
                  ? (locals) => buildMore(navigatorShown && !inHome ? 'page-beside-sidebar' : 'sidebar-and-page', locals)
                  : undefined,
              })}
        />
      )}
      <ScreenLayer onBack={closeDocument} />
      {isCompact && !inHome && phoneScreen === 'document' ? <ScreenLayer onBack={() => setPhoneScreen('project')} /> : null}
      {toFind && projectView === null ? <ScreenLayer onBack={phoneBackToProject.back.onBack} /> : null}
      {backToTerm && projectView === null && !backToPrep ? <ScreenLayer onBack={backToTerm.onBack} /> : null}
      {isCompact && backToPrep && projectView !== 'terms' ? <ScreenLayer onBack={backToPrep.onBack} /> : null}
    </Suspense>
  ) : null
  /**
   * WORD COUNT AND ITS COUNTER UNDER 840 (the phone design's §6.14): the phone's own code reads
   * the status bar's facts and lays them out (`editorScreens.tsx`); the page hands in what only
   * it holds, the selection and the save time. The counter shows once the writer turns it on,
   * on a phone and on a tablet (Pages on iPad; the tablet design's Part 4.6).
   */
  const touchStatus =
    touchShell && !onProjectScreen && !phoneInstrumentBar ? (
      <Suspense fallback={null}>
        <DocumentWordCount
          open={touchSheet === 'wordCount'}
          onClose={closeTouchSheet}
          figure={readout}
          selection={liveBodySelection?.quote ?? ''}
          savedAt={savedAt}
          onOpen={openWordCount}
        />
      </Suspense>
    ) : null

  // THE SESSION-RECOVERY BANNER (G20; OPEN-QUESTIONS §B7c, owner register row 40).
  // Built here, same as `findBar` below, and handed to `ProseCanvas` as a slot rendered
  // below the formatting toolbar — never an overlay on top of it (C-021 reconciled:
  // only the manuscript's own flex column shifts, the toolbar never moves).
  const crashBanner = crashRestore.available ? (
    <div className="ed-banner" role="status">
      <span>
        Unsaved changes from a previous session were found
        {backedUpAt ? ` (backed up ${when(backedUpAt)})` : ''}.
      </span>
      <span className="ed-banner-spacer" />
      <button type="button" className="ed-banner-btn" onClick={crashRestore.onRestore}>
        Restore
      </button>
      <button type="button" className="ed-banner-btn ghost" onClick={crashRestore.onDismiss}>
        Dismiss
      </button>
    </div>
  ) : null

  // ONE find bar above the manuscript, using the same core query and replace functions
  // as the provider-backed document (ADR 0014).
  const findBar = findOpen ? (
    <Suspense fallback={null}>
      <FindReplaceBar
        query={findQuery}
        onQueryChange={onFindQueryChange}
        replacement={findReplacement}
        onReplacementChange={setFindReplacement}
        caseSensitive={findCase}
        onToggleCase={toggleFindCase}
        matchCount={matches.length}
        currentIndex={clampedFindIndex}
        onNext={gotoNextMatch}
        onPrev={gotoPrevMatch}
        onReplace={replaceCurrent}
        document={activeDocument}
        onChangeDocument={applyDocumentOperation}
        onClose={closeFind}
        inputRef={findInputRef}
        phone={isCompact}
      />
    </Suspense>
  ) : null

  /**
   * What the Shelf reads and does, handed alike to the desk's dock and to a phone's Review
   * writing (ADR 0247; the phone design's §6.13), so the two never differ in a row or an act.
   * Built only while one of them is up.
   */
  const shelfProps =
    shelfOnScreen || phoneRound !== null
      ? {
          findings: checks,
          documentWord,
          onRunChecks: runChecksNow,
          arabicManuscript,
          onJump: (id: string) => {
            // A must-say line that is MISSING has no place in the manuscript to jump to,
            // so its finding points at the brief that asks for it (ADR 0191) — and this
            // is where that pseudo-section id becomes the one move that helps: go and
            // read the line. Every other finding is in the writing, and scrolls to it.
            if (id.startsWith('brief:')) {
              setProjectView('brief')
              return
            }
            scrollToSection(id)
          },
          onFixFinding: fixFinding,
          onAddOwnWord: addWordToTerms,
          onIgnoreFinding: ignoreFinding,
          dismissals: dismissalsOf(activeDocument),
          onRestoreDismissal: restoreDismissal,
          terms: projectTerms,
          onGoToPlace: goToTermPlace,
          onChangeWords: changeFromFindings,
          promises: promiseRows,
          sourceLinks: (activeDocument.passageLinks ?? []).filter(
            (link) => link.material.state === 'detached' || link.manuscript.state === 'detached',
          ),
          onJumpSourceLink: (link: MaterialPassageLink) => {
            if (link.manuscript.state === 'attached') {
              transitionReadLens('manuscript')
              setPickedSectionId(link.manuscript.sectionId)
              requestAnimationFrame(() => rangeActions.current?.focus(link.manuscript.sectionId, link.manuscript.start, link.manuscript.end))
            } else if (link.material.state === 'attached') {
              transitionReadLens('manuscript')
              // The source beside the writing, at the words the loose end came from
              // (ADR 0244 §5), so the writer finds where it belongs without leaving the page.
              showLinkedWords(link)
            } else {
              transitionReadLens('manuscript')
              requestAnimationFrame(() => rangeActions.current?.focusSection(link.manuscript.sectionId))
            }
          },
          screenNotes: (deliverables?.screenNotes ?? []).filter((note) => note.anchor.state === 'detached'),
          onJumpScreenNote: (note: ScreenNote) => locateSection(note.anchor.sectionId),
          shotRows: deliverables ? shotListRows(activeDocument, deliverables).filter((row) => row.detached) : [],
          onJumpShotRow: (row: { sectionId: string }) => locateSection(row.sectionId),
          sections: namedParts!,
          format: activeFormat,
          document: activeDocument,
          takes,
          timelineTempoWpm: spokenTempo,
          noMaterialSectionIds,
          noTranslationSectionIds,
        }
      : null

  return (
    // What this person's role keeps them from, for every control on the page (`projectLimit.ts`).
    <TypeContext.Provider value={type}>
      {typeParts?.TreeNotes && !isCompact ? <typeParts.TreeNotes onNotes={setPartNotes} /> : null}
    <PagesOnly.Provider value={pagesLimit}>
    <ProjectLimit.Provider value={limitHere}>
    {/* The words typed into a comment's box or Reply field, the page's to keep (`commentDrafts.ts`). */}
    <CommentDraftsContext.Provider value={commentDrafts}>
      {/* `data-text-size` is the mechanism View ▸ Text size / Preferences ▸ Editor
          drives (ADR 0057): `editor.css` overrides `--w-reading-size` under this
          attribute, which every reading surface already reads (`canvas.css`'s
          `.pc-para`, `materials.css`'s `.mr-page`, this file's own empty-state rows),
          so setting it once here reaches all of them. Standard carries the attribute
          too, purely so a test can read it back — there is no CSS rule keyed to
          `[data-text-size="standard"]`, so it changes nothing. */}
      <div
        className={cn(
          'ed-root',
          touchShell && 'ed-root--touch',
          isCompact && 'ed-root--compact',
          // The phone's page, which scrolls the window under its bar (`canvas.css`).
          phonePage && 'ed-root--phone-page',
        )}
        data-text-size={textSize}
        data-file-over={fileOver ?? undefined}
        onContextMenu={onEditorContextMenu}
        // A row lifted for a drag lets its menu go, as a held item does on an iPad.
        onDragStart={closeContextMenu}
        onDragOver={onFileDragOver}
        onDragLeave={onFileDragLeave}
        onDrop={onFileDrop}
      >
      {touchShell ? touchBar : (
      <ProjectBar
        key={projectAsked}
        projectTitle={inHome ? null : activeProjectTitle}
        typeLabel={inHome ? (activeFormat?.label ?? null) : activeProjectType.documents.length > 0 ? activeProjectType.label : null}
        back={backTarget}
        handoff={inHome || activeProjectType.handsOff === false ? undefined : handoff}
        own={typeParts?.Bar && chosenView === null ? <typeParts.Bar /> : null}
        // The open document's name after the project's, while the writing fills the middle;
        // a click renames it there, as File ▸ Rename… does (`ProjectBarDocument`).
        openDocument={
          chosenView === null
            ? {
                name: renamingDocument === 'bar' ? activeDocument.title : activeDocument.title.trim() || (asNote ? '' : 'Untitled'),
                renaming: renamingDocument === 'bar',
                onRename: asNote ? undefined : () => setRenamingDocument('bar'),
                onDone: endRename,
              }
            : undefined
        }
        askForName={askForProjectName === projectAsked}
        onNameChosen={chooseProjectName}
        // The pinned promise (ADR 0024): the CHOSEN title, and the script's own first
        // line. Both are read live, so rewriting either updates the strip — which is
        // the point of pinning it while you draft.
        promise={pinnedPromise}
        // The one aim the job was cut to, beside the idea (ADR 0226). Resolved from the
        // pack above; empty for a production kind whose brief declares no such field, so
        // a video's strip is exactly the strip it was.
        strategy={strategy}
        // Whether there is a strip at all is the pack's answer too (ADR 0002): a kind of
        // project pins a promise where its brief names a promise line, and its empty
        // strip may say where the pieces come from only where the type has every place
        // that sentence names — the blank fallback pins nothing, and a campaign has no
        // Packaging to be sent to.
        pinsPromise={pinsPromise}
        promiseLabel={briefProfile?.promiseLabel}
        promisePlaceholder={activeProjectType.packagingProfileId !== undefined}
      />
      )}

      {/* The shelf's own ROW needs no class: it is `auto`, so with the shelf down it
          simply has nothing in it and takes no height. `.no-shelf` says something
          different, and only the depth work needs it (N5): the right dock leaves its
          block-end gap to the shelf below, so when there is no shelf the dock has to
          take that edge back or it touches the window frame. Inferring that from the
          DOM would hide the dependency; the class states it, the way `.no-navigator`
          and `.no-properties` already do. */}
      <div
        ref={bodyRef}
        className={cn(
          'ed-body',
          !navigatorDocked && 'no-navigator',
          (inspectorIsSheet || !propertiesShown) && 'no-properties',
          (isCompact || !shelfOnScreen) && 'no-shelf',
        )}
        style={bodyStyle}
        // On a phone, which of the stack's two screens is showing: the project's list or the
        // document's page (`editor.css`). Absent from 600 up.
        data-phone-screen={isCompact ? phoneScreen : undefined}
      >
        {isCompact && phoneProject ? (
          <Suspense fallback={null}>
            <ProjectScreen
              typePartsLost={typePartsLost}
              hidden={phoneScreen !== 'project'}
              projectTitle={activeProjectTitle}
              screen={phoneProject}
              find={findOver(true)}
              found={filtered}
              onOpen={openFromProjectScreen}
              documentMenu={buildProjectMenu ? () => buildProjectMenu('document-row') : undefined}
              renaming={
                renamingDocument === 'row' ? (
                  <DocumentNameField className="phone-bar__name-input" name={activeDocument.title} onDone={endRename} />
                ) : undefined
              }
              addMenu={buildProjectMenu ? () => buildProjectMenu('add', addMaterialRows) : undefined}
              onAdded={() => setPhoneScreen('document')}
              onLand={() => setPhoneScreen('document')}
              // Restore from Cuts (§7.17): the section back in its place, on the page.
              onRestoreCut={(id) => {
                // A cut that cannot come back keeps the list up, with why under its row.
                const stopped = restoreCutAndShow(id)
                if (stopped !== null) return stopped
                setPhoneList(null)
                setPhoneScreen('document')
                return null
              }}
              pushed={phoneList}
              onPush={setPhoneList}
              drawn={{
                [MATERIALS_ID]: (
                  <Suspense fallback={null}>
                    <PhoneMaterials
                      materials={projectMaterials}
                      usage={materialUsage}
                      documentWord={documentWord}
                      back={{ ...phoneBackToProject.back, onBack: () => setPhoneList(null) }}
                      onOpen={(id) => {
                        openMaterial(id)
                        setPhoneScreen('document')
                      }}
                      onReadBeside={(id) => {
                        showBeside(id)
                        setPhoneList(null)
                        setPhoneScreen('document')
                      }}
                      onRemove={removeMaterial}
                      onDeleteForGood={askForGood}
                      addRows={addMaterialRows}
                      editLimit={editLimit}
                    />
                  </Suspense>
                ),
              }}
            />
          </Suspense>
        ) : null}
        {navigatorOverPage ? (
          // The dim over the page and the Inspector: a tap on it closes the sidebar and does
          // nothing else (UIKit: "Touching the dimmed view dismisses the overlay"). Reached by
          // touch; the keyboard closes the sidebar with Escape or its button.
          <button
            type="button"
            className="ed-nav-scrim"
            aria-label="Hide navigator"
            tabIndex={-1}
            onClick={closeNavigatorOverPage}
          />
        ) : null}
        {!isCompact && navigatorShown && (
          <NavigatorDock
            touch={touchShell}
            Own={typeParts?.Sidebar}
            tree={!asNote || (activeDocument.materials ?? []).length > 0 || navigatorPanels.length > 0}
            overPage={navigatorOverPage}
            resizes={!isCompact && !navigatorOverPage}
            treeHold={tablet ? treeHold : undefined}
            head={
              // The Notebook has a sidebar of its own on its way, and is no project to rename.
              touchShell && !isCompact ? asNote && typeParts === undefined ? barRoom('49px') : (
                <Suspense fallback={barRoom('49px')}>
                  <SidebarHead {...projectHead} />
                </Suspense>
              ) : undefined
            }
            onCollapse={() => setShowNavigator(false)}
            onResizeStart={startResize('left')}
            resizerValue={leftWidth}
            resizerMin={LEFT_MIN}
            resizerMax={LEFT_MAX}
            resizerDefault={LEFT_DEFAULT}
            onResizerChange={setLeftWidth}
            find={findOver()}
            rows={treeRows}
            treeFocusedId={treeFocusedId}
            onTreeFocusedIdChange={setTreeFocusedId}
            treeSelectedId={treeSelectedId}
            expanded={expandedNodes}
            // A folder that was found opens where it stands, as the Finder shows one.
            onToggleNode={
              filtered
                ? (id) => {
                    setFiltering('')
                    setExpandedNodes((prev) => new Set(prev).add(id))
                    setTreeFocusedId(id)
                  }
                : toggleNode
            }
            onActivateNode={
              navigatorOverPage
                ? (row, moveFocus) => {
                    activateTreeRow(row, moveFocus)
                    // A pick closes the sidebar over the page (Obsidian on a tablet: "the
                    // sidebar collapses after opening a file"); a row that opens a list in
                    // the sidebar itself (Cuts) keeps it.
                    if (row.action.kind !== 'open-panel') closeNavigatorOverPage()
                  }
                : activateTreeRow
            }
            onReorderNode={moveSectionAndShow}
            onArrangeNode={(move) => onDemand(() => folderParts().then((part) => part.arranging()), (acts) => acts.arrange(studioRef.current, activeProject!.id, move))}
            onDragMaterial={editLimit === null ? dragSource : undefined}
            panels={navigatorPanels}
            collapsedSections={navigatorCollapsed}
            onToggleSection={toggleNavigatorSection}
            onClosePanel={closeNavigatorPanel}
            addMaterialMenu={addMaterialMenu}
            renaming={renamingDocument === 'row' ? { documentId: activeDocument.id, name: activeDocument.title, onDone: endRename } : undefined}
            cuts={documentCuts}
            onRestoreCut={restoreCutAndShow}
            shownCut={shownCut}
          />
        )}

        {/* The manuscript stays MOUNTED while a project view is showing, and is only
            hidden. That is what makes "switching is navigation, never a mode" true
            (ADR 0003): the caret, the current lens, the find bar and the live
            ProseMirror document all survive a trip to Packaging and back, and nothing
            is committed or lost on the way. Unmounting it would destroy the editor
            view, its undo history and the writer's place in the page. */}
        <div className="ed-centre" hidden={projectView !== null}>
        {/* `.ed-stage` is `.ed-centre`'s OWN flex row (manuscript beside the pane),
            kept as a separate element from `.ed-centre` itself because `.ed-centre`
            is also the `@container` query CONTAINER the narrow-stage breakpoint reads
            (ADR 0040 §3) — a container query can only ever match a container's
            DESCENDANTS, never the container element itself, so the flex-wrap this
            breakpoint toggles has to live one level down (`materials.css`, the same
            fix that made the pane actually shrink instead of wrapping early). */}
        <div className="ed-stage">
        <ProseCanvas
          scrollRef={scrollRef}
          registerSection={registerSection}
          registerRangeActions={registerRangeActions}
          // The toolbar's Emphasis mark exists only on a kind of project with a spoken
          // read somewhere in it (ADR 0002); the canvas still greys it per Format.
          emphasisOffered={jobSpeaks}
          registerFormatting={registerFormatting}
          registerClearFormatting={registerClearFormatting}
          onCanFormatChange={setCanFormatSelection}
          onHasSelectionChange={setHasSelection}
          registerClipboardActions={registerClipboardActions}
          registerParagraph={registerParagraph}
          onParagraphChange={setParagraphState}
          deliveryLabels={deliveryLabelFor}
          onOpenDelivery={openShotRow}
          onOpenPronunciation={openPronunciation}
          onRemoveBreathMark={removeBreathMark}
          onOpenPromises={openPromisesCard}
          onOpenHeldBeats={openHeldBeatsCard}
          onBodySelectionChange={(selection) => {
            setCanAddComment(selection !== null)
            setLiveBodySelection(selection)
          }}
          onAddComment={openCommentComposer}
          onLinkSourcePassage={openPassageTarget}
          // The toolbar's five action rows (ADR 0136 + its addendum), resolved by the
          // shell the same way the right-click rows are — only the shell holds the
          // command context.
          toolbarOverflow={contextMenu?.buildToolbarOverflow}
          atMenu={contextMenu?.buildAtMenu}
          slashMenu={contextMenu?.buildSlashMenu}
          entryActIds={contextMenu?.entryActIds}
          onEntryAct={runEntryAct}
          manuscriptHidden={projectView !== null}
          // Under a view that stands in the page's place, the row the writer is in is the part they are in.
          onSelectSection={OwnLens ? undefined : setPickedSectionId}
          onAddSection={addSectionAndReveal}
          onEditRole={editSectionRole}
          onOpenAnchoredRecords={onOpenAnchoredRecords}
          // The comments' cards beside their words (ADR 0237 C-4), in the manuscript's own
          // scroller; picking goes both ways through `pickComment`. Hidden comments (View ▸
          // Comments ▸ Hide comments, or View ▸ Marks ▸ None) have no lane at all.
          margin={
            activeDocument && marks.comments && !isCompact ? (
              <CommentMargin
                scrollRef={scrollRef}
                comments={activeDocument.comments ?? NO_COMMENTS}
                view={commentsView}
                picked={pickedComment}
                onPick={pickComment}
                onRelease={releaseFromCard}
                replyHere={!replyInCommentsTab}
                linkTo={commentLinkTo}
                composing={commentSelection}
                measureRange={measureBodyRange}
                onCompose={composeComment}
                onCancelCompose={cancelCompose}
                editorWidth={editorWidth}
              />
            ) : null
          }
          pickedCommentId={pickedComment?.id ?? null}
          composingComment={phoneComments?.page === 'new' ? phoneComments.selection : null}
          onPickComment={pickComment}
          onReleaseComment={releaseInWriting}
          marks={marks}
          onRemove={handleRemoveSection}
          threads={threads}
          find={
            findOpen
              ? { matches, current: clampedFindIndex }
              : phoneRound && phoneRoundMark
                ? { matches: [phoneRoundMark], current: 0 }
                : phonePlace && phonePlace.sections === activeDocument?.sections
                  ? { matches: [phonePlace.match], current: 0 }
                  : null
          }
          keyboardBarAway={phoneRound !== null || readingAloud}
          focus={focusLens}
          onLeaveLens={leaveLens}
          outline={outlineLens}
          outlineSettings={outlineSettings}
          reels={reelsLens}
          // On a phone these three are full screens over the page (the document's bar opens
          // them, `pages/phone/fullScreens.tsx`), so the page stays under them.
          prompter={!isCompact && prompterLens}
          onRehearsal={moveRehearsal}
          preview={previewLens && !isCompact}
          sideBySide={sideBySideLens && !isCompact}
          previewFrame={previewFrame}
          deliverableProfile={deliverablesProfile}
          tempo={spokenTempo}
          // `null` when closed, never `false`: the page counts any other value as a lens up.
          comparisonLens={(versionView !== null || versionsOpen) && !isCompact && activeDocument ? (
            <Suspense fallback={<p className="app-shell__view-loading">Opening…</p>}>
              <VersionLens
                view={versionView}
                documentId={activeDocument.id}
                sharedId={liveRole !== null ? (activeProject?.sharedId ?? null) : null}
                page={activeDocument}
                onReturn={closeVersions}
                onRestored={closeVersions}
              />
            </Suspense>
          ) : OwnLens && !isCompact ? (
            <Suspense fallback={<p className="app-shell__view-loading">Opening…</p>}>
              <OwnLens phone={false} onClose={leaveLens} tempo={spokenTempo} section={selectedSectionId} onPick={setPickedSectionId} />
            </Suspense>
          ) : null}
          banner={crashBanner}
          findBar={
            <>
              {findBar}
              {readingAloud && (
                <Suspense>
                  <ReadAloudBar phone={isCompact} page={rangeActions} titles={!spokenSurface} onClose={() => setReadAloudOver(false)} />
                </Suspense>
              )}
            </>
          }
          // The page on a phone (the phone design's §6.2 and §6.3): each heading's small line
          // and its ⋯, Reading View, and the caret kept clear of the bar over the page.
          phone={isCompact}
          phoneLine={phoneLine}
          onOpenSectionMenu={openSectionMenu}
          // The Outline on a phone (§6.10): a tap closes it and puts the heading at the top of
          // the page, with no caret, so no keyboard rises; a move goes the way every move does.
          phoneOutline={
            phonePage
              ? {
                  open: touchSheet === 'outline',
                  onClose: closeTouchSheet,
                  filter: outlineFilter,
                  onFilter: setOutlineFilter,
                  currentId: visibleListed,
                  onPick: scrollToSection,
                  onOpenWordCount: openWordCount,
                  onMove: moveSectionAndShow,
                  length: readout,
                }
              : undefined
          }
          // The bar on the keyboard (`FormattingToolbar.tsx`'s head comment; §6.4 and §6.6):
          // Undo/Redo, "View comment" (the thread of the comment the caret is in, the keyboard
          // down under its sheet), Insert and the Format sheet's Arabic rows — each resolved
          // live, only the shell holds the context.
          barActs={contextMenu?.buildBarActs}
          onViewComment={() => viewCommentAtCaret()}
          insertMenu={isCompact ? insertMenuWithCaret : contextMenu?.buildInsertMenu}
          arabicMenu={contextMenu?.buildArabicMenu}
          onKeyboardSheetOpenChange={setKeyboardSheetOpen}
          registerEndKeyboardSheet={registerEndKeyboardSheet}
          readingView={phoneReadingView}
          scrollMargin={isCompact ? PHONE_PAGE_MARGIN : undefined}
          // Only a derived document has one (ADR 0038). An episode takes the show's standing parts
          // and is not one more form of its template, which each part says for itself (ADR 0238).
          lineage={
            activeDocument && !activeFormat?.stages && !asNote && derivedStampOf(activeDocument) ? (
              <Suspense fallback={null}>
                <LineageLine />
              </Suspense>
            ) : null
          }
        />
        {/* THE PANE BESIDE THE WRITING (ADR 0031; ADR 0244 §3): one material, a flex
            sibling of the manuscript inside the same stage, so the two divide the middle
            and nothing else in the grid moves. It never shows while a project view is up,
            because there is no manuscript beside it to be beside. It lists the materials and
            adds one (the owner, 2026-09-26), and with none it opens empty, with its add. */}
        {twoAcross && (
          <Suspense fallback={null}>
          <Beside
            shown={ownPane ?? ''}
            section={selectedSectionId}
            onPick={setPickedSectionId}
            otherRows={typeParts?.pane?.rows(typeActs, activeFormat, studio)}
            documentWord={documentWord}
            material={besideMaterial}
            materials={projectMaterials}
            onShow={showBeside}
            addRows={addMaterialRows}
            onEdit={editMaterial}
            onAddSource={addMaterialSource}
            onEditSource={editMaterialSource}
            onMoveSource={moveMaterialSource}
            onRemoveSource={removeMaterialSource}
            onRemove={removeMaterial}
            onDeleteForGood={askForGood}
            fileActs={materialFileActs}
            passageLinks={besideMaterial ? materialPassageLinks(besideMaterial.id) : []}
            markedPassages={besideMaterial ? materialMarkedPassages(besideMaterial.id) : []}
            keywordSuggestions={keywordSuggestions}
            onMarkPassage={markMaterialPassage}
            onUnmarkPassage={unmarkMaterialPassage}
            onInsertPassage={insertSourcePassage}
            onDragSource={dragSource}
            insertUnavailableReason={insertPassageUnavailable}
            passageTarget={passageTarget}
            onCancelPassageTarget={() => setPassageTarget(null)}
            onLinkPassage={completePassageLink}
            onJumpPassage={jumpToLinkedPassage}
            onUnlinkPassage={unlinkMaterialPassage}
            elsewhere={elsewhere ?? undefined}
            onOpenPage={locateSectionInDocument}
            onClose={closeBeside}
            onOpenFull={openMaterial}
            focusToken={readerFocusToken}
            takeFocus={
              besideMaterial
                ? pendingMaterialFocus?.id === besideMaterial.id
                  ? pendingMaterialFocus.field
                  : null
                : pendingAddFocus
                  ? 'add'
                  : null
            }
            onFocusTaken={besideMaterial ? materialFocusTaken : addFocusTaken}
            reveal={besideReveal}
            onResizeStart={startResize('beside')}
            resizerValue={besideShown}
            resizerMin={BESIDE_MIN}
            resizerMax={besideMax}
            resizerDefault={Math.min(BESIDE_DEFAULT, besideMax)}
            onResizerChange={setBesideWidth}
            // A phone's sheet over the page (ADR 0247 P2G, mock 29), up while the document's
            // page shows and no other sheet is.
            phone={
              isCompact
                ? {
                    shown: projectView === null && phoneScreen === 'document' && phoneComments === null && touchSheet === null,
                    editLimit: editLimit,
                  }
                : undefined
            }
          />
          </Suspense>
        )}
        </div>
        </div>

        {/* A project node's own view, mounted on demand. Each one shows only when the
            project's TYPE declares the DATA behind it — a destination to publish to
            (ADR 0024), a set of outputs (ADR 0025), a set of brief fields (ADR 0026) —
            so a node never opens onto something that does not exist for this project.

            THE VISIBLE SURFACE OWNS THE `main` LANDMARK (F6, C-050). Every view below
            used to be a plain `<div>` while the one real `<main>` (the manuscript) sat
            inside `.ed-centre[hidden]` — so with Packaging or the Brief on screen the
            page had NO main landmark at all, and anything that reads `<main>` read the
            hidden script instead of what the writer was looking at. Whichever half of
            the swap is SHOWING is the landmark, and it says which one it is.

            `role="main"` here rather than a second `<main>` ELEMENT, and the reason is
            the spec's own wording: "A document mustn't have more than one `main` element
            that doesn't have the `hidden` attribute specified" (MDN, `<main>`, checked
            2026-08-20). The manuscript's `<main>` is not itself `hidden` — its WRAPPER
            is, which is what keeps the caret, the lens and the undo history alive across
            a switch — so a second `<main>` element would break that rule on a technicality
            while a `role` does not. Only one of the two is ever EXPOSED, because a hidden
            subtree is out of the accessibility tree entirely, so the one-main-landmark
            rule holds where it actually matters. One wrapper, not a `role` per view, so
            the rule lives at the seam that owns the swap and a seventh view cannot be
            added without one. */}
        {projectView !== null && (
        <div
          className="ed-project-stage"
          role="main"
          aria-label={prepShows ? `${projectViewTitle('brief')} > Prep sheet` : projectStageLabel(projectView, activeDeliverableId, deliverablesProfile, typeParts)}
        >
        {/* THE SAME `crashBanner` VALUE, RENDERED A SECOND TIME (ADR 0041, second
            addendum; register found-item F5). The banner states a project-wide fact,
            and its manuscript slot rides inside `.ed-centre`, which is `hidden` the
            whole time this stage is up — so without this row a writer on Brief,
            Packaging or Deliverables was never told there is work to restore. Word's
            Document Recovery pane, Word/Excel's AutoRecover bar and VS Code's session
            restore are all window-level, never scoped to one content view. One
            insertion point covers all three views, and because this stage occupies
            only the `stage` grid cell, mounting the banner shifts the view's own
            content and nothing else — NOT the rejected above-`.ed-body` row whose
            mount shifted the whole chrome (C-021). One implementation, two render
            sites (ADR 0046). */}
        {crashBanner}
        {/* One honest status line while a project-node surface is fetched, the same
            shape and the same words the app shell uses for the editor itself — one
            implementation, two render sites (ADR 0046). Nothing else moves: the view
            occupies the same cell before and after. */}
        <Suspense fallback={<p className="app-shell__view-loading">Opening…</p>}>
        {projectView === 'terms' ? (
          <TermsView
            entries={projectTerms}
            onEdit={editProjectTerms}
            mintId={() => crypto.randomUUID()}
            /* The act on the row (ADR 0225). Availability needs no new declaration: this
               view only exists where the project type declares `terms` in its
               `rootNodes`, so the act is exactly as available as the list it acts on. */
            onRenameEverywhere={renameTermEverywhere}
            /* "Go there" is the studio's own three-step, the one `locateSection` makes:
               leave the read lens, leave the project view, then open. Names and terms is
               a PROJECT view, so opening a document under it would change which document
               is open and leave the writer looking at the same page. */
            onOpenDocument={(id) => {
              transitionReadLens('manuscript')
              setProjectView(null)
              if (id !== activeDocument.id) void openDocument(id)
            }}
            openDocumentId={activeDocument.id}
            open={openTerm}
            onOpen={setOpenTerm}
            job={{
              read: loadTheJob,
              openDocument: activeDocument,
              onGoTo: goToTermPlace,
              acts: typeActs,
              onOpenPronunciation: (id) => {
                showViewOf(id, 'deliverables', 'deliverable.pronunciation')
              },
            }}
            phone={backToPrep ? { ...phoneBackToProject, fromRecord: backToPrep } : phoneBackToProject}
          />
        ) : projectView === 'keywords' ? (
          <KeywordBoardView
            /* The whole job's reading, asked for on open and again after each act
               (ADR 0229). Availability needs no new declaration for the same reason
               Names and terms' does not: this view only exists where the project type
               declares `keywords` in its `rootNodes`. */
            onRead={readJobKeywords}
            onRenameEverywhere={renameKeywordEverywhere}
            /* Both jumps leave the read lens and the project view first — the studio's
               own three-step — and then reach a place that may be in a document nobody
               has open, which is what these two callbacks add over `locateSection`. */
            onOpenSection={(documentId, sectionId) => {
              transitionReadLens('manuscript')
              locateSectionInDocument(documentId, sectionId)
            }}
            onOpenPassage={(_, materialId, words) => {
              transitionReadLens('manuscript')
              showViewOf(activeDocument.id, 'material', materialId, words)
            }}
            openDocumentId={activeDocument.id}
            /* The open document's keywords as they stand, so an undo of a rename, or a
               keyword put on or taken off while the board shows, re-reads the job. */
            openDocumentKeywords={keywordSuggestions}
            phone={backToPrep ? { back: backToPrep } : phoneBackToProject}
          />
        ) : projectView === 'brief' && briefProfile ? (
          <BriefView
            profile={briefProfile}
            brief={brief}
            onEdit={editProjectBrief}
            // The signpost to the runtime target is there only while the open document has
            // one (ADR 0002). A campaign's Brief, or a show's opened over its Ideas, carries
            // no pointer rather than one that reveals nothing.
            onShowRuntimeTarget={spokenSurface ? showRuntimeTarget : undefined}
            documentWord={documentWord}
            onImportFile={importProjectBrief}
            // The read-back's mark (ADR 0226), resolved above for the restatement as it
            // stands right now — so a rewritten restatement arrives here unmarked.
            readBackConfirmedOn={readBackConfirmed}
            onConfirmReadBack={() => confirmReadBack(readBack)}
            // The phone's own screen (ADR 0247 P3E): Back to the project's own screen, the
            // same seam Packaging's and Hand off's phone screens already use.
            phone={phoneBackToProject}
            // The prep sheet (ADR 0257 VD-20), where the profile has one.
            prep={
              briefProfile.prepSheet && {
                visit: prep.visit,
                onVisit: prep.onVisit,
                project: activeProject,
                document: activeDocument,
                read: loadTheJob,
                names: projectTerms,
                language: projectLanguage.language,
                onOpenMaterial: (materialId, entry) =>
                  prep.leaveFor(entry, placeOf(activeDocument.id, 'material', materialId), () => showViewOf(activeDocument.id, 'material', materialId)),
                onOpenName: (id, entry) =>
                  prep.leaveFor(entry, placeOf(activeDocument.id, 'terms', id), () => {
                    setOpenTerm({ id })
                    setProjectView('terms')
                  }),
                onOpenKeywords: (entry) => prep.leaveFor(entry, placeOf(activeDocument.id, 'keywords'), () => setProjectView('keywords')),
                onOpenPlace: prep.leaveForPlace,
              }
            }
          />
        ) : projectView === 'packaging' && packagingProfile && packaging ? (
          <PackagingView
            document={goingOut!}
            format={activeFormat}
            profile={packagingProfile}
            packaging={packaging}
            onEdit={editPackaging}
            onShowRuntimeTarget={showRuntimeTarget}
            documentWord={documentWord}
            // Read-only here, for the story spine (P6, ADR 0082): `packaging` is
            // non-null only when `activeDocument` is, and `deliverables` is derived
            // from the same document the same way, so the two are always in step —
            // the fallback only satisfies the type, it never actually differs live.
            deliverables={deliverables ?? deliverablesOf({})}
            // The Brief's own story-spine line, resolved here exactly like `idea` is
            // for `videoPromise` above: which field that is belongs to the pack.
            angle={briefProfile?.storySpineFieldId ? briefField(brief, briefProfile.storySpineFieldId) : ''}
            onOpenSection={locateSection}
            // The phone's own screen (ADR 0247 P3C), Deliverables' own `phone` seam.
            phone={phoneBackToProject}
          />
        ) : OwnDeliverable ? (
          <OwnDeliverable title={ownDeliverable.label} phone={phoneBackToProject} />
        ) : projectView === 'deliverables' && deliverablesProfile && deliverables ? (
          <DeliverablesView
            document={activeDocument}
            format={activeFormat}
            profile={deliverablesProfile}
            // The profile is the project TYPE's whole list; `nodes` is what THIS
            // document has, filtered by Format (ADR 0169). The Navigator's tree is
            // built from the same array, so the page and the tree cannot disagree.
            nodes={documentDeliverableNodes}
            deliverables={deliverables}
            documentWord={documentWord}
            // Read-only there too (ADR 0186): the Hand off page carries the project's own
            // names and terms to whoever receives the script, and the Names and terms
            // view is the only place they can be written.
            ownWords={projectTerms}
            // Read-only there (ADR 0144): the teaser page says WHEN the video premieres,
            // and Packaging's own view is the only place that moment can be set.
            packaging={packaging}
            packagingProfile={packagingProfile}
            activeId={activeDeliverableId}
            language={projectLanguage.language}
            scriptVariety={scriptVariety}
            project={activeProject}
            onEdit={editDeliverables}
            onEditScreenNote={editScreenNote}
            onSetScreenNoteHold={setScreenNoteHold}
            onPullSourceQuote={pullScreenNoteSourceQuote}
            onRemoveScreenNote={removeScreenNote}
            onEditShotRow={editShotRow}
            onRemoveShotRow={removeShotRow}
            newShotRowId={newShotRowId}
            onNewShotRowRevealed={() => setNewShotRowId(null)}
            onLocateSection={locateSection}
            onLinkSourcePassage={linkFromQuoteCard}
            onOpenMaterial={openMaterial}
            newScreenNoteId={newScreenNoteId}
            onNewScreenNoteRevealed={() => setNewScreenNoteId(null)}
            onAddTranslation={addTranslation}
            onRemoveTranslation={removeTranslation}
            onSetTranslationLanguage={setTranslationLanguage}
            onSetTranslationRegister={setTranslationRegister}
            onSetTranslationNumerals={setTranslationNumerals}
            onSetTranslationSection={setTranslationSection}
            onMarkTranslationReviewed={markTranslationReviewed}
            onSetTranslationNote={setTranslationNote}
            onSetTranslatorNote={setTranslatorNote}
            onRemoveDoNotTranslate={removeDoNotTranslate}
            onOpenAnchoredRecords={onOpenAnchoredRecords}
            onOpen={(id) => {
              setActiveDeliverableId(id)
              // Opening a child from the overview reveals its row in the tree too, so
              // the two never disagree about where you are.
              setExpandedNodes((current) =>
                activeDocId ? new Set(current).add(deliverablesNodeId(activeDocId)) : current,
              )
            }}
            // The phone's screens (ADR 0247 P3A): Back to the project's own screen, a
            // deliverable's close, and the way to Packaging's premiere moment. The row that
            // opens Deliverables is the project's screen's own (`projectTreeModel.ts`), not a
            // pushed copy, so this is never reached by way of a pushed list (ADR 0046).
            phone={{
              ...phoneBackToProject,
              onClose: () => setActiveDeliverableId(null),
              from: backToTerm,
              openPackaging: () => showProjectView('packaging'),
            }}
          />
        ) : projectView === 'sequence' && sequenceProfile ? (
          <SequenceView
            profile={sequenceProfile}
            rows={sequenceRows}
            onOpen={(id) => {
              if (id !== activeDocId) void openDocument(id)
              else setProjectView(null)
            }}
            onSetGap={(id, days) => void setSequenceStep(id, { gapDays: days })}
            onSetReason={(id, reason) => void setSequenceStep(id, { reason })}
            phone={phoneBackToProject}
          />
        ) : projectView === 'material' && activeMaterial ? (
          <MaterialPageView
            material={activeMaterial}
            documentWord={documentWord}
            onEdit={editMaterial}
            onAddSource={addMaterialSource}
            onEditSource={editMaterialSource}
            onMoveSource={moveMaterialSource}
            onRemoveSource={removeMaterialSource}
            passageLinks={materialPassageLinks(activeMaterial.id)}
            markedPassages={materialMarkedPassages(activeMaterial.id)}
            keywordSuggestions={keywordSuggestions}
            onMarkPassage={markMaterialPassage}
            onUnmarkPassage={unmarkMaterialPassage}
            onInsertPassage={insertSourcePassage}
            onDragSource={dragSource}
            insertUnavailableReason={insertPassageUnavailable}
            passageTarget={passageTarget}
            onCancelPassageTarget={() => setPassageTarget(null)}
            onLinkPassage={completePassageLink}
            onJumpPassage={jumpToLinkedPassage}
            onUnlinkPassage={unlinkMaterialPassage}
            elsewhere={elsewhere ?? undefined}
            onOpenPage={locateSectionInDocument}
            reveal={materialWords}
            onRepinPassage={(linkId, materialId, start, end) => reattachMaterialPassage(linkId, 'material', materialId, start, end)}
            onRemove={removeMaterial}
            onDeleteForGood={askForGood}
            fileActs={materialFileActs}
            focusToken={readerFocusToken}
            sectionLinks={materialSectionLinks(activeMaterial.id)}
            onJumpSection={locateSection}
            onUnlinkSection={unlinkMaterial}
            sourceJumpLinkId={sourceJumpLinkId}
            onSourceJumpHandled={() => setSourceJumpLinkId(null)}
            // A phone's own page (ADR 0247 P2G, mock 63). Back goes to the list it was opened
            // from; else, while a material is read beside the writing, to the document it sits
            // over ("Open in full"); else to the project.
            phone={
              isCompact
                ? {
                    back: pushedList || backToPrep
                      ? backToProjectOrPushedList
                      : besideOpen
                        ? { accessibleName: `Back to “${documentTitle}”`, onBack: () => setProjectView(null) }
                        : {
                            ...phoneBackToProject.back,
                            onBack: () => {
                              setProjectView(null)
                              setPhoneScreen('project')
                            },
                          },
                    pushed: !pushedList && besideOpen,
                    subtitle: projectState,
                    readBeside: (id) => {
                      showBeside(id)
                      setPhoneList(null)
                    },
                    editLimit: editLimit,
                    takeFocus: pendingMaterialFocus?.id === activeMaterial.id ? pendingMaterialFocus.field : null,
                    onFocusTaken: materialFocusTaken,
                  }
                : undefined
            }
          />
        ) : projectView === 'publish' && publishRecipe && activeFormat ? (
          // No `deliverablesProfile` in this gate (ADR 0158). What Hand off assembles is
          // the RECIPE's business, and a project type may declare a recipe and no
          // deliverables — the Campaign does. Requiring both meant a campaign project
          // opened Hand off onto the empty project-node placeholder.
          <HandOff
            document={goingOut!}
            format={activeFormat}
            project={activeProject}
            onChangeProject={changeProject}
            editLimit={editLimit}
            recipe={publishRecipe}
            deliverablesProfile={deliverablesProfile}
            briefProfile={briefProfile}
            brief={brief}
            takes={takes}
            ownWords={projectTerms}
            projectDocuments={handedDocuments}
            makeFiles={makeFiles}
            loadDocument={readDocument}
            formatOf={(formatId) => formatFor(formatId)}
            chapterClock={chapterClock}
            pace={pace}
            // The PROJECT's destination, not the open document's: the packet's caps
            // belong to the place the job publishes to, and which document happens to
            // be open when Hand off is chosen has nothing to do with it (ADR 0208).
            packagingProfile={packagingProfileFor(activeProjectType.packagingProfileId)}
            dirty={dirty}
            unsaved={unsaved}
            versions={historyVersions}
            projectLanguage={projectLanguage.language}
            scriptVariety={scriptVariety}
            // The phone's own screen (ADR 0247 P3D): Back to the project's own screen, the
            // same seam Packaging's and Deliverables' phone screens already use.
            phone={phoneBackToProject}
          />
        ) : isTypeView(projectView) ? (
          OwnView ? <OwnView phone={projectView === ownPage ? { ...phoneBackToProject, titleField: phoneNameField, away: phoneScreen === 'project', more: () => buildMore?.('document') ?? [] } : phoneBackToProject} /> : <p className="app-shell__view-loading">Opening…</p>
        ) : (
          <ProjectNodeView view={projectView} />
        )}
        </Suspense>
        </div>
        )}
        {OwnLens && isCompact ? (
          <Suspense fallback={null}>
            <OwnLens phone onClose={leaveLens} tempo={spokenTempo} section={selectedSectionId} onPick={setPickedSectionId} />
          </Suspense>
        ) : null}

        {propertiesShown && isCompact && propertiesTab !== 'history' ? (
          <Suspense fallback={null}>
            <PhoneProperties
              onClose={closeTouchSheet}
              tab={propertiesTab === 'craft' ? 'craft' : 'inspector'}
              onTab={setPropertiesTab}
              section={selectedSection}
              readout={readout}
              tempo={tempo}
              promiseLabel={briefProfile?.promiseLabel}
              promise={
                !pinsPromise
                  ? ''
                  : [pinnedPromise?.idea, strategy, pinnedPromise?.title, pinnedPromise?.hook].filter(Boolean).join('\n').replace(/\n+/g, '\n')
              }
              {...(sectionNote ? { sectionNote } : {})}
              heldBeatComposerOpen={heldBeatComposerOpen}
              onHeldBeatComposerOpenChange={setHeldBeatComposerOpen}
              onJumpPassage={jumpToPassage}
              onGoToWords={goToWords}
              onLinkWords={openPassageTarget}
              onJumpSourcePassage={jumpToSourcePassage}
              // As the Outline's rows go (§6.10): the heading at the top, no caret, no keyboard.
              onJumpToSection={scrollToSection}
              passageSelection={liveBodySelection}
              reveal={phonePropertiesReveal}
              onRevealed={clearPropertiesReveal}
            />
          </Suspense>
        ) : null}
        {propertiesShown && !isCompact && (
          <PanelFrame sheet={inspectorIsSheet ? (linesShown ? { title: 'Search', closeLabel: 'Close search', onClose: closeLines } : { title: 'Properties', closeLabel: 'Hide properties', onClose: closeTouchSheet }) : null}>
          <PropertiesPanel
            withComments={!isCompact}
            activeTab={propertiesTab}
            onTabChange={setPropertiesTab}
            onCollapse={() => setShowProperties(false)}
            onResizeStart={startResize('right')}
            resizerValue={rightWidth}
            resizerMin={RIGHT_MIN}
            resizerMax={RIGHT_MAX}
            resizerDefault={RIGHT_DEFAULT}
            onResizerChange={setRightWidth}
            section={selectedSection}
            format={activeFormat}
            status={activeFormat?.goesOut && activeDocument.episodeStage === activeFormat.goesOut.id ? activeFormat.goesOut.id : statusOf(activeDocument)}
            statuses={DOC_STATUSES}
            onSetStatus={setStatus}
            readout={readout}
            createdAt={activeDocument.createdAt}
            updatedAt={activeDocument.updatedAt}
            tempo={tempo}
            heldBeatComposerOpen={heldBeatComposerOpen}
            onHeldBeatComposerOpenChange={setHeldBeatComposerOpen}
            onRequestAddHeldBeat={openHeldBeatComposer}
            revealHeldBeats={revealHeldBeats}
            revealWorries={revealWorries}
            onWorriesRevealed={clearPropertiesReveal}
            onHeldBeatsRevealed={clearPropertiesReveal}
            // The box for a new comment is in the margin now (ADR 0237 C-4); the
            // Inspector's own composer stays dormant until C-4 takes the comments out of it.
            comments={activeDocument.comments ?? NO_COMMENTS}
            pickedCommentId={pickedComment?.id ?? null}
            onPickComment={goToCommentRow}
            onReleaseComment={releaseFromCard}
            commentReplyHere={replyInCommentsTab}
            commentLinkTo={commentLinkTo}
            onJumpPassage={jumpToPassage}
            onGoToWords={goToWords}
            onLinkWords={openPassageTarget}
            onJumpSourcePassage={jumpToSourcePassage}
            // The Keywords card's click-through to every section a keyword is on
            // (ADR 0079, IDE-001/002) — the same jump a locator row in the project
            // tree already takes, never a second mechanism.
            onJumpToSection={(id) => locateSection(id)}
            onRepinManuscriptPassage={(linkId, sectionId, start, end) => reattachMaterialPassage(linkId, 'manuscript', sectionId, start, end)}
            passageSelection={liveBodySelection}
            revealSourceLink={revealSourceLink}
            onSourceLinkRevealed={clearPropertiesReveal}
            // The per-section note the project's hand-off recipe declares (ADR 0195).
            // Undefined for a production kind that declares none, and the dock then
            // shows no such card — availability follows the pack, not this file.
            sectionNote={sectionNote}
            replacedBy={
              versionsOpen
                ? {
                    title: 'Version history',
                    body: (
                      <Suspense fallback={null}>
                        <VersionHistoryPanel picked={versionView?.entry.key ?? null} beside={versionView?.beside?.key} onPick={pickVersion} onRestored={closeVersions} />
                      </Suspense>
                    ),
                  }
                : linesShown
                  ? {
                      title: 'Search',
                      body: <linesShown.Dock onClose={closeLines} over={inspectorIsSheet} />,
                      // The sheet has its own.
                      onClose: inspectorIsSheet ? undefined : closeLines,
                    }
                  : undefined
            }
          />
          </PanelFrame>
        )}

        {/* The Shelf is positioned ALONG the manuscript (findings to jump to, the
            rhythm strip). With a project view in the middle there is no manuscript
            under it to be along, so it stands down rather than pointing at a page that
            is not showing. It returns, in the same state, when the script does. */}
        {shelfOnScreen && !isCompact && shelfProps && (
          <Suspense fallback={null}>
          <Shelf
            activeTab={shelfTab}
            onTabChange={setShelfTab}
            onCollapse={() => setShowShelf(false)}
            onResizeStart={startResize('shelf')}
            resizerValue={shelfHeight}
            resizerMin={SHELF_MIN}
            resizerMax={SHELF_MAX}
            resizerDefault={SHELF_DEFAULT}
            onResizerChange={setShelfHeight}
            {...shelfProps}
          />
          </Suspense>
        )}
        {isCompact && (shelfOnScreen || phoneRound !== null) && shelfProps ? (
          <Suspense fallback={null}>
            <PhoneReview
              onClose={closeTouchSheet}
              tab={shelfTab}
              onTab={setShelfTab}
              round={phoneRound}
              onStartRound={startPhoneRound}
              onEndRound={endPhoneRound}
              onMark={setPhoneRoundMark}
              {...shelfProps}
            />
          </Suspense>
        ) : null}
      </div>

      {/* The right-click menu (N5). It is `position: fixed` and anchored to the
          pointer, so it renders here — last, once — rather than inside whichever
          surface was clicked; a menu owned by a scrolling panel would travel with it.
          Which rows it holds is decided by the shell's command registry, never here. */}
      {builtContextMenu && contextMenuAt ? (
        <ContextMenu
          // A fresh opening is a fresh menu: the key makes React mount a new one rather
          // than re-use the last, so placement and first-row focus both run again
          // instead of being skipped as "already done".
          key={`${contextMenuAt.kind}-${contextMenuAt.x}-${contextMenuAt.y}`}
          label={contextMenuAt.title ?? builtContextMenu.label}
          items={builtContextMenu.items}
          x={contextMenuAt.x}
          y={contextMenuAt.y}
          anchor={contextMenuAt.anchor}
          onClose={closeContextMenu}
          // A right-click menu flips to the pointer's other side near an edge of the
          // window (`the-text-context-menu.md`, Steps 2), whichever surface it opened on.
          opensAtPointer
        />
      ) : null}

      {/* File ▸ Version history ▸ Name current version (S-14): its window, once asked for. */}
      {namingVersion ? (
        <Suspense fallback={null}>
          <NameCurrentVersionWindow open onClose={() => setNamingVersion(false)} />
        </Suspense>
      ) : null}

      {/* A material's Delete for good (C9-4): what goes, and where its words stand on the pages. */}
      {forGood ? (
        <Suspense fallback={null}>
          <ForGoodWindow
            asked={forGood}
            onAsk={setForGood}
            onGoTo={(place) => {
              goToTermPlace(place)
              setPhoneList(null)
              setPhoneScreen('document')
            }}
          />
        </Suspense>
      ) : null}

      {/* Request edit access from a phone's document More (S-16): its window, once asked for. */}
      {requestingEdit ? (
        <Suspense fallback={null}>
          <NoAccessWindow
            open
            mode="edit"
            projectId={activeProject?.sharedId ?? null}
            onSent={() => showNotice(infoNotice('Your request to edit was sent.'))}
            onClose={() => setRequestingEdit(false)}
          />
        </Suspense>
      ) : null}

      {/* The Outline's header menu (ADR 0250), at the pointer like every right-click menu. */}
      {outlineMenuRows && outlineMenu ? (
        <ContextMenu
          key={`outline-${outlineMenu.column}-${outlineMenu.x}-${outlineMenu.y}`}
          label="Outline columns"
          items={outlineMenuRows}
          x={outlineMenu.x}
          y={outlineMenu.y}
          onClose={() => setOutlineMenu(null)}
          opensAtPointer
        />
      ) : null}

      {/* The stacked-marks chooser (ADR 0054): a plain click found SEVERAL records on
          the same words, so the ONE ContextMenu implementation opens at the pointer
          with one row per record, each worded exactly as Findings words it. The label
          is the View menu's own family name for these kinds — "Marks" — because that
          is what the click landed on. Same anchoring rule as the menu above. */}
      {isCompact && phoneComments && activeDocument ? (
        <Suspense fallback={null}>
          <PhoneComments
            at={phoneComments}
            comments={activeDocument.comments ?? NO_COMMENTS}
            order={activeDocument.sections.map((section) => section.id)}
            measure={(comment) => (comment.anchor.state === 'attached' ? measureBodyRange(comment.anchor.sectionId, comment.anchor.start, comment.anchor.end) : null)}
            linkTo={commentLinkTo}
            onShowList={() => leavePhoneThread({ page: 'list' })}
            onShowThread={showPhoneThread}
            onClose={() => leavePhoneThread(null)}
            onCompose={(...composed) => {
              setPhoneComments(null)
              composeComment(...composed)
            }}
            onCancelCompose={(selection) => {
              setPhoneComments(null)
              cancelCompose(selection)
            }}
          />
        </Suspense>
      ) : null}

      {recordChooser && recordChooserRows.length > 0 ? (
        <ContextMenu
          key={`marks-${recordChooser.x}-${recordChooser.y}`}
          label="Marks"
          items={recordChooserRows}
          x={recordChooser.x}
          y={recordChooser.y}
          onClose={closeRecordChooser}
        />
      ) : null}

      {/* The Navigator's "+" for materials: the ways a material comes in (ADR 0244 §2),
          the ONE ContextMenu anchored under the button, as the status bar's kebab is. */}
      {addMaterialMenu.at ? (
        <ContextMenu
          key={`add-material-${addMaterialMenu.at.x}-${addMaterialMenu.at.y}`}
          label="Add material"
          items={addMaterialRows}
          x={addMaterialMenu.at.x}
          y={addMaterialMenu.at.y}
          onClose={addMaterialMenu.close}
        />
      ) : null}

      {/* The bottom status bar (the mockup's `.statusbar`): format · save-state · both
          clocks · length, and — since N5 — two quiet panel toggles at the trailing end.

          THE "NO BUTTONS" RULE, REVISED DELIBERATELY. This comment used to read "No
          buttons; the Save action stays in the toolbar (explicit-save model, ADR
          0011)", and it was doing two jobs at once. The half about SAVE still stands
          and is unchanged: saving is an explicit act with a menu row and ⌘S, and it is
          not getting a button here. The half that banned buttons outright was never a
          rule anybody wrote down — no ADR says a status bar is read-only — and it cost
          the studio something real. The interaction QA (finding 14) measured it:
          Findings then had no menu item, no shortcut and no button of its own, so a
          whole class of writing checks was reachable only by knowing that "Shelf" — a
          word that appears nowhere in the feature's own name — is the container, and
          that Findings is a tab inside it (Tools ▸ Review writing now carries the
          named route). The design audit (§C) found the matching gap for
          the Shelf itself: collapse it and the app looks exactly as if it never
          existed, with nothing hinting it can come back short of the View menu.

          A status-bar panel toggle is the convention that answers both — VS Code keeps
          a permanent panel toggle in its status bar at all times, and Word's status bar
          carries its own view controls. So Shelf and Findings landed here in N5 — and
          on 2026-08-28 the owner folded the two into ONE (register row 54, ADR 0137
          addendum): from the writer's seat both buttons raised the same panel, so the
          Shelf toggle alone remains, icon-wearing like the rest of the cluster, and
          the tab is chosen inside the panel.

          THE CLUSTER NOW HOLDS TWELVE, AND THE BUDGET IS STILL SIX. F5 moved the
          five read lenses and Materials out of the manuscript's own masthead and into
          this cluster (C-055), on the citation ADR 0033 already used for it: Word puts
          its view buttons AND its Focus toggle in the status bar, and no surveyed tool
          aligns a view switcher to a text column's margins. ADR 0137 then made the bar
          the VIEW RAIL: the three project views (Brief · Packaging · Deliverables)
          became registry commands and joined the cluster as a second bounded run
          beside the lenses. ADR 0013 caps this bar at SIX SLOTS and it holds five —
          format · save-state · clocks · length · target, of which SAVE-STATE and
          TARGET are the conditional ones (not the last two). The project's language
          (ADR 0243 §1) is counted WITH the format, the accounting ADR 0015 made for the
          two clocks and ADR 0114 for save and storage: the format and the language are
          two facts answering the one question "what am I writing", so they sit side by
          side in one slot rather than opening a seventh. The thirteen toggles are
          ONE of the remaining slots, not twelve of them: a single trailing cluster
          of view controls, which is how VS Code groups its own, read as one thing and
          counted as one. That is the same move ADR 0033 made when it counted Shelf +
          Findings as one (the pair itself since merged to one toggle — row 54, above),
          and ADR 0137's three view buttons extend that ONE
          view-switching slot rather than opening a seventh, so no budget is broken.
          Six stands.

          NAVIGATOR AND PROPERTIES JOINED THE SAME CLUSTER (ADR 0033 §3 addendum). They
          were the two containers with a way IN (a View-menu row) but no way BACK short of
          it once collapsed — `NavigatorDock`'s and `PropertiesPanel`'s own headers carry
          only a collapse chevron, never a reopen. VS Code, Xcode and Ulysses all cluster
          every panel toggle into ONE group at ONE chrome end rather than splitting across
          the window's two edges; where a real mirror shows up is the ORDER within that one
          cluster, tracking each panel's own screen position — Xcode's own Navigator /
          Debug / Inspector trio, left-panel button first and right-panel button last
          (docs/studio/research/view-switchers-and-window-chrome.md, "Where dock and panel
          toggles live — checked 2026-08-21"). So Navigator sits FIRST here (the left dock)
          and Properties sits LAST (the right dock), with the six already here unmoved in
          between — the same "added at the edge closest to the panel's own side" reading
          that put Materials right after the lenses and never disturbed Shelf/Findings.

          TWO CLOCKS (ADR 0015): the reading time and the speaking time sit side by
          side, because apart they can't be compared and "reads short, plays long" is
          exactly what a writer needs to catch. Nothing new is computed — they are the
          two numbers the app already had. The tooltip carries the method, the way
          every proxy here must (ADR 0004).

          ONE NUMBER ONCE (ADR 0042 §4, widened by ADR 0169): the length ticker just to
          the right already reads the SPEAKING figure for a spoken Format — "N min run",
          "45 sec" — which is the same number `formatTwoClocks` would print again as
          "Speaking ≈ …". So a spoken Format shows Reading alone here and leaves the
          speaking figure to the ticker.

          The test used to be `lengthUnit === 'run-min'`, which was wrong at both ends: a
          Short is spoken and measured in seconds, so it printed the duplicate the rule
          exists to stop; and a Newsletter, Thread or Article is never said out loud at
          all, so its "Speaking ≈ …" was a pace for a delivery that never happens
          (`clockTempos` falls back to the core speaking rate for any Format that names
          no spoken clock of its own). The test is now the SURFACE — is this written to
          be read aloud — so every Format states one honest clock here. */}
      {/* Under 840 the status bar's facts are the readout's and its sheet's (ADR 0247 point 7). */}
      {touchShell ? touchStatus : (
      <footer className="ed-statusbar" ref={statusBarRef}>
        {/* The Navigator toggle sits at the bar's LEADING corner — the owner's decision
            (2026-08-21), over the majority one-cluster convention and recorded as such
            in the ADR 0033 §3 addendum: the edge-mirroring family (Scrivener's binder
            toggle, Final Cut's sidebar) puts a left panel's control at the left edge,
            so the button sits beside the dock it controls. Properties keeps the
            cluster's trailing slot — both ends still mirror their panels. */}
        <Tooltip label="Navigator">
          <button
            type="button"
            className="ed-statusbar-toggle ed-statusbar-toggle--icon"
            aria-pressed={navigatorShown}
            aria-label="Navigator"
            onClick={() => setShowNavigator(!navigatorShown)}
          >
            <PanelLeftIcon />
          </button>
        </Tooltip>
        {landed ? null : <span className="ed-statusbar-item">{formatLabel}</span>}
        {/* THE PROJECT'S LANGUAGE (ADR 0243 §1), beside the format and counted in its slot
            (the footer's comment above has the arithmetic). It names the choice in force,
            Automatic included, and pressing it opens the same rows as File ▸ Language:
            the indicator that is the control (Obsidian's, `reference/patterns/a-documents-
            language-and-direction.md`, element 14). Word keeps its language in the same bar. */}
        {contextMenu ? (
          <Tooltip label="Language">
            <button
              type="button"
              className="ed-statusbar-toggle ed-statusbar-language"
              aria-haspopup="menu"
              aria-expanded={languageMenu.at !== null}
              ref={languageMenu.buttonRef}
              onMouseDown={languageMenu.onKebabMouseDown}
              onClick={languageMenu.onKebabClick}
            >
              <span className="ed-statusbar-language-name">{projectLanguage.label}</span>
            </button>
          </Tooltip>
        ) : null}
        {languageRows && languageMenu.at ? (
          <ContextMenu
            key={`statusbar-language-${languageMenu.at.x}-${languageMenu.at.y}`}
            label={languageRows.label}
            items={languageRows.items}
            x={languageMenu.at.x}
            y={languageMenu.at.y}
            onClose={languageMenu.close}
          />
        ) : null}
        {liveSaveState !== null ? (
          <>
            <span className="ed-statusbar-sep" aria-hidden="true" />
            <SaveStatus state={liveSaveState} waiting={liveSaveDetail?.waiting ?? 0} onDevice={liveSaveDetail?.onDevice ?? false} />
          </>
        ) : saveState ? (
          <>
            <span className="ed-statusbar-sep" aria-hidden="true" />
            <span className="ed-statusbar-item ed-statusbar-saved">{saveState}</span>
          </>
        ) : null}
                {/* ADR 0162 supersedes ADR 0114's placement: there is NO always-on storage
            line here. The fact still exists and still updates — it lives in
            Preferences ▸ Backups, beside the backup folder and the storage estimate,
            which is draw.io's at-the-decision-point precedent and the one place a
            writer can act on it. A permanent "Storage at risk" chip is the pattern
            Excalidraw shipped, was challenged on, and revised. */}
        {/* THE LENGTH LEADS (the phone design's Part 2, decision 3, ADR 0247): the format's own
            unit is the bar's first figure, before any reading clock, as on a phone.
            THE SPEAKING FIGURE'S OWN BASIS (ADR 0042 §1). On a run-minutes Format this
            ticker's "N min run" IS the speaking figure — the one §4 above stopped
            printing a second time — so it carries the same method sentence its
            neighbour does rather than being the only pace-bearing number in the bar
            with nothing to say for itself. Every other unit states a reading figure,
            whose method the clocks item beside it already carries in full. */}
        <span
          className="ed-statusbar-item ed-statusbar-length"
          title={
            spokenSurface
              ? twoClocksMethod(activeDocument, activeFormat, twoClocks, pace)
              : undefined
          }
        >
          {landed || activeFormat?.ownPage ? null : readout}
        </span>
        {/* NO CLOCK WHERE THE FORMAT STATES NO PACE (ADR 0215), the same rule the
            Inspector's own Time row follows one pane over. A naming sheet is a shortlist
            and a search ad is met in a result list; neither is read at a pace, and
            "Reading ≈ 0 min" on a page of single lines is a figure for a delivery that
            never happens — one layer up from the speaking pace ADR 0169 stopped quoting
            for a Format nobody speaks. The condition is the Format's own omitted
            `tempoWpm`, not a list of length units written here: the unit list was true of
            the ads and false of every `lines` Format with the same defect. The `length`
            item before this one still prints, in whatever this Format is really measured
            in. */}
        {statesAPace(activeFormat) && !planned ? (
          <span
            className="ed-statusbar-item ed-statusbar-clocks"
            title={
              spokenSurface
                ? twoClocksMethod(activeDocument, activeFormat, twoClocks, pace)
                : readingClockMethod(twoClocks, pace)
            }
          >
            {`Reading ≈ ${formatMinutes(twoClocks.readingMinutes)}`}
          </span>
        ) : null}
        {/* A runtime target is "I am aiming at an eight-minute video" — it is defined in
            minutes of SPEECH and counted on the speaking clock (`targets.ts`). A
            Newsletter, Thread or Article is read silently, so the figure is not a smaller
            version of the same fact; there is no such fact (ADR 0169). The Inspector
            hides the field for the same reason, so no new target can be set on one; a
            target stored before this stays on disk and is simply not shown. */}
        {targetLive && planned && !landed ? <span className="ed-statusbar-item ed-statusbar-target">{`Target ${targetLive.minutes} min`}</span> : null}
        {targetLive && spokenSurface && !planned ? (
          // Promoted from a hover-only tooltip to a basis card (ADR 0079, IDE-039): the
          // status bar sits at the bottom of the window, so the card opens upward.
          <BasisCard
            basis={paceValueBasis(paceBasis(activeDocument, activeFormat, pace), targetLive)}
            label="Runtime target"
            className="ed-statusbar-item ed-statusbar-target"
            openDirection="up"
          >
            {targetLine}
          </BasisCard>
        ) : null}
        {/* ONE slot — the view rail plus the panel toggles — see the footer's comment
            for the budget arithmetic. `aria-pressed` rather than a checkbox: these are
            toggle buttons for a thing that is showing or not, which is what a screen
            reader should hear.

            The read lenses plus Materials joined this cluster in F5 (C-055),
            relocated out of the manuscript masthead: measured at 566px into this
            slot's 303px gap at 1280px width, they fit only as icon-only controls
            with a tooltip carrying the name — HIG's own rule for an icon-only
            control, and exactly what this phase's icon language exists to supply.
            No surveyed tool (Scrivener, Docs, Obsidian, Word) aligns a view
            switcher to a text column's margins; Word puts its OWN Focus toggle
            in the status bar, beside its view buttons, which is the shape this
            follows. Icon-only rather than icon-plus-label because six more
            labelled chips is exactly the width that did not fit; the icon alone
            plus the `title` tooltip is what HIG asks for past three controls in
            a row. (Shelf, the last worded holdout, joined the icon family with
            the row-54 merge.)

            THE READ LENSES GO THERE FROM ANYWHERE (ADR 0137; they greyed here from F5
            until then). A real view rail never greys a button because its own view is
            not the one showing — Resolve's page bar, Premiere's header tabs
            (research/view-switchers-and-window-chrome.md, third addendum) — and the
            correct shape was already shipped one control over: Materials clears the
            project view on its way. A lens press from a Brief or a Packaging now does
            that same two-step (see `pressReadLens`), so the six stay live wherever the
            writer is; pressed still means "actually showing", which is why it reads
            `manuscriptOnScreen && on`.

            THE PROJECT VIEWS ARE THE RAIL'S SECOND RUN (ADR 0137): Brief, Packaging
            and Deliverables, each a real registry command now (`view.brief` and
            siblings), in the Navigator tree's own top-to-bottom order — which is also
            the workflow order a page bar reads in (Resolve's Media→…→Deliver). One
            view-switching family, two bounded runs, separated by the bar's own sep
            dot from each other's kind: the lenses switch how the SCRIPT is drawn,
            these switch what the centre SHOWS, and the panel toggles after the second
            sep AUGMENT whichever view is up rather than replacing it. Each view
            button greys only on the per-TYPE condition (this kind of project does not
            declare it — the same pack data that decides whether the tree draws the
            row), never on the current view; `aria-disabled` and the reason, never the
            `disabled` attribute, because a natively disabled button never shows its
            `title` (ADR 0047 §2), and the sentence is `commandFacts`' own, so the
            View menu and this rail cannot say different things. Hand off is not here:
            the project bar's trailing control is its standing home (F6, C-044).

            MATERIALS DOES NOT GREY, and looks like it should. `toggleBesidePane` clears
            the project view on its way, so asking for the pane from inside Packaging
            takes you back to the script and opens it beside the writing. It always does
            what it says, which is the only test that matters here — and it is the
            pattern the lenses above now follow.

            NAVIGATOR AND PROPERTIES DO NOT GREY EITHER, on the same posture as Materials
            just above: the two docks exist on EVERY view — Brief, Packaging,
            Deliverables, the manuscript itself — so showing or hiding either always
            does something visible, whichever screen is up.

            AND THE CLUSTER NEVER CLIPS (ADR 0137 addendum — the deferral that ADR
            recorded, closed): when the bar runs out of width, trailing entries tuck
            into the "More actions" kebab instead of falling off the window's edge —
            the panel toggles first, the readouts and the Navigator toggle never (see
            `statusClusterEntries` above and `shared/overflowCollapse.ts`). The kebab
            and its menu are part of the SAME one trailing slot, not a seventh: it
            only ever holds what the cluster already counted. */}
        <span className="ed-statusbar-toggles">
          {/* The cluster's rows come from `statusClusterEntries` above — one
              declaration for the bar's buttons AND the kebab's menu rows, split live
              by the shared overflow collapse. */}
          {statusBarRows.map((entry) =>
            entry.kind === 'separator' ? (
              <span key={entry.id} className="ed-statusbar-sep" aria-hidden="true" />
            ) : (
              <Tooltip
                key={entry.label}
                label={
                  entry.disabled
                    ? (entry.disabledReason ?? entry.label)
                    : (entry.tooltip ?? entry.label)
                }
              >
                <button
                  type="button"
                  className={
                    entry.Icon
                      ? 'ed-statusbar-toggle ed-statusbar-toggle--icon'
                      : 'ed-statusbar-toggle'
                  }
                  aria-pressed={entry.pressed}
                  aria-label={entry.Icon ? entry.label : undefined}
                  aria-disabled={entry.disabled || undefined}
                  onClick={() => {
                    if (!entry.disabled) entry.press()
                  }}
                >
                  {entry.Icon ? <entry.Icon /> : entry.label}
                </button>
              </Tooltip>
            ),
          )}
          {statusKebabNeeded && (
            <Tooltip label="More actions">
              <button
                type="button"
                className="ed-statusbar-toggle ed-statusbar-toggle--icon"
                aria-label="More actions"
                aria-haspopup="menu"
                aria-expanded={statusKebab.at !== null}
                ref={statusKebab.buttonRef}
                onMouseDown={statusKebab.onKebabMouseDown}
                onClick={statusKebab.onKebabClick}
              >
                <MoreIcon />
              </button>
            </Tooltip>
          )}
          {/* The kebab's popup — `ContextMenu` itself, never a second menu
              implementation (ADR 0046). Anchored under the button; the menu clamps
              itself back inside the viewport, which at the window's bottom edge means
              it opens upward over the bar. Its rows are recomputed from the entries on
              every render while open, so pressed and greyed states stay live. */}
          {statusKebabNeeded && statusKebab.at && (
            <ContextMenu
              // A fresh opening is a fresh menu, the same keying rule the page's
              // right-click menu uses.
              key={`statusbar-overflow-${statusKebab.at.x}-${statusKebab.at.y}`}
              label="More actions"
              items={statusMenuRows}
              x={statusKebab.at.x}
              y={statusKebab.at.y}
              onClose={statusKebab.close}
            />
          )}
        </span>
      </footer>
      )}
      {[typeParts?.Over, ...(typeParts?.overs ?? [])].map((Over, at) => (Over ? <Over key={at} page={phonePage} tempo={spokenTempo} /> : null))}
      </div>
    {whyLimited === null ? null : (
      <Suspense>
        <LimitReasons reason={whyLimited} />
      </Suspense>
    )}
    </CommentDraftsContext.Provider>
    </ProjectLimit.Provider>
    </PagesOnly.Provider>
    </TypeContext.Provider>
  )
}
