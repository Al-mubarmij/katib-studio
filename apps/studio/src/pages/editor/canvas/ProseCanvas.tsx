/**
 * The manuscript, drawn by the document editor engine (ADR 0014).
 *
 * Same page, same reading column, same type: the writer should not be able to tell by
 * looking. What changed is underneath — the whole piece is now ONE editable document
 * instead of a stack of separate text boxes, which is what makes cross-section
 * selection, inline find highlights and a caret-driven Focus lens possible at all.
 *
 * It plugs into the studio through the existing provider actions, so save,
 * dirty, the crash backup, version history, the Cuts tray, the binder and the Inspector
 * all keep working with nothing changed on their side.
 *
 * Its parity paths remain ordinary studio behavior:
 *  · find and replace paints every hit on the page, and Replace goes out through the
 *    ordinary `editSection` — see `onChange` and the note on the find box below;
 *  · every section carries its tool row again (add after · remove · Reel · N takes);
 *  · Focus dims to the PARAGRAPH holding the caret, not the whole section;
 *  · the Outline and Reels replace the writing page, and
 *    the lens chips above the canvas are literally the same component (ManuscriptMasthead).
 */
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import type { EditorView } from 'prosemirror-view'
import {
  deliverablesOf,
  documentIsPredominantlyArabic,
  linkedMaterialsFor,
  marksOf,
  namedByFirstLine,
  paragraphDirectionsOf,
  partWord,
  unitTitle,
  rowAs,
  sameTextMarks,
  sourceNeedsOf,
  validHeldBeats,
  type RangeAnchor,
  type Section,
  type ParagraphDirectionSpan,
  type TextMark,
  type TextMarkKind,
} from '@katib/core'
import { scriptVarietyOf, type DeliverablesProfile, type PreviewFrame } from '@katib/packs'
import { cn } from '@katib/ui'
import { PlusIcon } from '@/shared/icons'
import {
  CROSS_SECTION_ANCHOR_WHY,
  FORMAT_MARK_WHY,
  PARAGRAPH_DIRECTION_WHY,
  SINGLE_SECTION_SELECTION_WHY,
} from '@/shared/commandFacts'
import { useStudio, type EditOptions } from '@/features/session/StudioProvider'
import { useWrites } from '@/shared/projectLimit'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { roleLimit } from '@/features/sharing/roleLimits'
import { type BuiltContextMenu, type ScreenBarActs } from '../ContextMenu'
import { type MenuBarAction } from '../MenuBar'
import { roleLabel } from '../InspectorTab'
import { type OutlineSettings } from '../outlineColumns'
import type { RehearsalKind, RehearsalMove } from '../teleprompterView'
import { ManuscriptMasthead, soloSectionCounts } from '../ManuscriptMasthead'
import type { OutlineFilter } from '../outlineFilter'
import { useSourceNeeds } from '../useSourceNeeds'

/**
 * The read lenses, fetched on the first press of one (ADR 0188).
 *
 * They are a way of READING what is written — the Outline, Reels, the teleprompter,
 * Preview and Side by side — and only one can be up at a time, so a writer who stays on the canvas
 * never downloads any of them. One module boundary (`readLenses.ts`) for the whole
 * family, because pressing one lens after another is one piece of work. Each named
 * export re-maps to a default for `React.lazy`, the shape the app shell already ships
 * (`research/code-splitting-and-bundle-budgets.md` §2).
 */
// The "@" and "/" menus, with the first of either character that opens one (ADR 0129, 2026-12-28).
const AtMenu = lazy(() => import('./AtMenu').then((m) => ({ default: m.AtMenu })))
const OutlineView = lazy(() => import('../readLenses').then((m) => ({ default: m.OutlineView })))
const ReelsLens = lazy(() => import('../readLenses').then((m) => ({ default: m.ReelsLens })))
const TeleprompterLens = lazy(() =>
  import('../readLenses').then((m) => ({ default: m.TeleprompterLens })),
)
const PreviewLens = lazy(() => import('../readLenses').then((m) => ({ default: m.PreviewLens })))
const SideBySideLens = lazy(() =>
  import('../readLenses').then((m) => ({ default: m.SideBySideLens })),
)
const AdCardLens = lazy(() => import('../readLenses').then((m) => ({ default: m.AdCardLens })))

/**
 * THE OUTLINE ON A PHONE (ADR 0247; the phone design's §6.10): whether its sheet is up, its
 * filter (null while every section shows), and what the page does with the writer's acts in
 * it. The canvas draws the rows from the sections' facts it already holds for the headings'
 * small lines, and dims on the page the sections the filter leaves out, as the desk's Keywords
 * filter does. The sheet and the filter's rule are the phone's code, handed in with the small
 * line (`PhoneSectionLine`).
 */
export interface CanvasOutline {
  open: boolean
  onClose: () => void
  filter: OutlineFilter | null
  onFilter: (filter: OutlineFilter | null) => void
  /** The section in view on the page. */
  currentId: string | null
  onPick: (id: string) => void
  onOpenWordCount: () => void
  onMove: (fromId: string, toId: string) => void
  /** The document's length, the status bar's figure. */
  length: string
}
import {
  NO_PARAGRAPH,
  useProseCanvas,
  type AtMenuOpen,
  type CanvasBodySelection,
  type CanvasChangeMeta,
  type CanvasSelectionSpan,
  type ParagraphChange,
  type ParagraphState,
} from './useProseCanvas'
import { type AtMenuBox } from './atTrigger'
import { FormattingToolbar, type KeyboardBar, type KeyboardFormatSheet } from './FormattingToolbar'
import { swatchToApply, type SwatchMemory } from './swatches'
import { onPen } from '@/shared/pen/onPen'
import {
  ALL_MARKS_SHOWN,
  type AnchoredRecordRef,
  type CanvasChrome,
  type CanvasFind,
  type CanvasMarkVisibility,
} from './chrome'
import { useCapSentence } from '../capSentence'
import { useType } from '../typeParts'
import { type PhoneSectionLine, type SectionToolsHandlers, type SectionToolsInfo } from './sectionTools'
import { type CanvasDoc } from './sync'
import '../takes.css'
import '../clips.css'
import './canvas.css'
import './marks.css'

interface ProseCanvasProps {
  /** The scrolling element, shared with the binder's jump-to and the scroll-spy. */
  scrollRef: RefObject<HTMLDivElement | null>
  /** Hand each section's element to the page for navigation and scroll tracking. */
  registerSection: (id: string, el: HTMLElement | null) => void
  registerRangeActions?: (actions: { read: () => CanvasBodySelection | null; readCaret: () => { sectionId: string; position: number } | null; focus: (sectionId: string, start: number, end: number, options?: { quiet?: boolean; title?: boolean }) => void; focusSection: (sectionId: string, options?: { least?: boolean }) => void; measure: (sectionId: string, start: number, end: number) => { top: number; bottom: number } | null; view: RefObject<EditorView | null> } | null) => void
  /**
   * The margin beside the words — the comments' cards (ADR 0237 C-4, `comments/CommentMargin.tsx`),
   * rendered inside the manuscript's own scroller so the cards move with the page. A node
   * rather than the cards themselves, for the reason `lineage` and `banner` are: the canvas
   * has no business knowing what a comment is.
   */
  margin?: ReactNode
  /** The comment whose card is picked in the margin: its words draw stronger (the comments record, row 10). */
  pickedCommentId?: string | null
  /** The words a new comment is being written on, washed while its box stands on a phone's keyboard (§6.11). */
  composingComment?: { sectionId: string; start: number; end: number } | null
  /** A plain click landed on commented words, or the caret moved into them: pick that comment, so its card lights (row 9). */
  onPickComment?: (id: string) => void
  /** The caret moved out of the picked comment's words: let go of it (ADR 0237 C-4). */
  onReleaseComment?: () => void
  /**
   * Hand the FORMATTING toggle up while this canvas is on screen, so ⌘B and the Edit
   * menu reach the same engine call the persistent toolbar's own buttons make (ADR
   * 0035 §7). Same shape and same lifetime as `registerRangeActions` above: only the
   * canvas can mark a range.
   */
  registerFormatting?: (toggle: ((kind: TextMarkKind) => void) | null) => void
  /** Hand Clear text formatting up on the same seam (ADR 0245 §3). */
  registerClearFormatting?: (clear: (() => void) | null) => void
  /**
   * Whether there is anything to format right now — ANY real selection, which is a
   * looser test than the anchored kinds' `onBodySelectionChange`. Reported separately so
   * the Edit menu greys exactly when the bar's own row would be useless.
   */
  onCanFormatChange?: (can: boolean) => void
  /**
   * Whether the selection is a REAL one — text actually chosen, not just a caret —
   * which is what Cut, Copy and Delete need (`the-edit-menu.md` rows 3-4 and 7,
   * `the-text-context-menu.md` rows 5-6). Stricter than `onCanFormatChange` above,
   * which a bare caret already satisfies; scoped to the writing body the same way that
   * one is, so the Edit menu's new rows grey exactly where the bar's own formatting
   * rows would.
   */
  onHasSelectionChange?: (has: boolean) => void
  /**
   * Hand the CLIPBOARD actions up while this canvas is on screen (ADR 0237's
   * `the-edit-menu.md` and `the-text-context-menu.md`) — Cut, Copy, Paste, Delete and
   * Select All, the same two-part seam `registerFormatting`/`onCanFormatChange` use:
   * only the canvas holds the one ProseMirror view these act on.
   */
  registerClipboardActions?: (
    actions: {
      cut: () => void
      copy: () => void
      paste: (plain?: boolean) => void
      deleteSelection: () => void
      selectAll: () => void
    } | null,
  ) => void
  /**
   * Hand the PARAGRAPH's setter up, and report what the caret's paragraph currently
   * carries (ADR 0175, ADR 0257 VD-18) — the same pair `registerFormatting` and
   * `onCanFormatChange` above make, for the same reason: the Edit menu's rows and this
   * bar's two buttons must reach one engine call and grey on one condition.
   */
  registerParagraph?: (set: ((settings: ParagraphChange) => void) | null) => void
  onParagraphChange?: (state: ParagraphState) => void
  onBodySelectionChange?: (selection: CanvasBodySelection | null) => void
  /**
   * Start a comment on the current body selection — the persistent toolbar's own Comment
   * button routes here (ADR 0055), the exact same path as Edit ▸ Add comment (ADR 0019).
   */
  onAddComment?: () => void
  /**
   * Link the current manuscript selection to a source passage — the toolbar's own
   * "Link" button (F5) routes here, the exact same path as Edit ▸ Link source
   * passage (ADR 0020).
   */
  onLinkSourcePassage?: () => void
  /**
   * Whether the toolbar draws an Emphasis button at all (ADR 0002): a kind of project
   * with no spoken read anywhere in it has no use for a spoken-delivery mark, so the
   * button is not there rather than greyed. Resolved by the page from the pack
   * (`formatsOfProjectType`); `emphasisAllowed` below is the OPEN document's own answer
   * and still greys the button per Format. Default true, so a bare mount keeps its row.
   */
  emphasisOffered?: boolean
  /**
   * The toolbar's five selection-action rows (ADR 0136 + its addendum), resolved by
   * the shell from the one command registry. Passed straight through to
   * `FormattingToolbar`, which renders them as its own icon buttons and owns the
   * narrow-width "More actions" collapse.
   */
  toolbarOverflow?: () => BuiltContextMenu
  /**
   * The "@" menu's rows (ADR 0145), resolved by the shell from the same registry: the
   * sources this document has, and the marking acts. Typing `@` at the start of a word
   * in the script opens them at the caret. Optional — without it the trigger simply
   * never opens anything and `@` is an ordinary character.
   */
  atMenu?: () => BuiltContextMenu
  /**
   * The "/" menu's rows (ADR 0145 addendum, register row 51), resolved by the shell:
   * the whole command registry, greyed-with-reason intact. Same trigger plugin, second
   * character; without it `/` is an ordinary character.
   */
  slashMenu?: () => BuiltContextMenu
  /**
   * The acts Tab can open an INLINE ENTRY for (unit 2, ADR 0145 addendum 3) — data
   * from the shell, like the menus themselves. Optional: without it Tab keeps its
   * standing meaning everywhere and no entry ever opens.
   */
  entryActIds?: readonly string[]
  /**
   * An inline entry was committed: run this act with the annotation's text. The plugin
   * has already taken its ghost out of the writing by the time this is called.
   */
  onEntryAct?: (actId: string, text: string) => void
  /**
   * True while a project view fills the middle and the manuscript is hidden.
   *
   * The canvas stays MOUNTED when that happens (ADR 0023), which is the whole point —
   * the caret and the undo history survive, and Edit ▸ Add comment must not read as live
   * over writing nobody can see. `canFormatSelection` and `canAnchorSelection` below both
   * gate on it for exactly that reason, and the persistent toolbar hides under the same
   * flag rather than floating over Packaging or a Deliverable (ADR 0025).
   */
  manuscriptHidden?: boolean
  /** The caret moved into a section — what the section commands and the Inspector act on. */
  onSelectSection?: (id: string) => void
  /**
   * Add a section and REVEAL it (N1). Optional: without it the canvas adds one through
   * the provider exactly as it always did, and the page simply does not move.
   */
  onAddSection?: (afterId?: string) => void
  /** Take the writer to a section's role, from the marker that prints it (N1). */
  onEditRole?: (id: string) => void
  /**
   * A delivery-mark id ("delivery.to-camera-2") as writer-facing words, or '' when
   * this production declares no delivery vocabulary (`FR-U264`; on the ROW per
   * ADR 0058). Resolved above the canvas because the vocabulary is pack DATA — the
   * canvas holds the row's id and is told the word, never how to find it.
   */
  deliveryLabels?: (markId: string) => string
  /** Take the writer to that ROW in the shot list — the mark's one home (ADR 0058). */
  onOpenDelivery?: (rowId: string) => void
  /** Take the writer to a pronunciation TERM, from the inline guide after its first mention (ADR 0073). */
  onOpenPronunciation?: (termId: string) => void
  /** Remove a breath mark directly — the mark's own home (ADR 0091 piece 2; ADR 0003). */
  onRemoveBreathMark?: (id: string) => void
  /**
   * Take the writer to the Inspector's Promises card, from the Setup/Payoff badge in a
   * marked section's heading (ADR 0133 addendum) — the one home a promise mark has
   * (ADR 0013).
   */
  onOpenPromises?: (sectionId: string) => void
  /**
   * Take the writer to the Inspector's Held Beats card, from the badge in a section's
   * own heading (register row 49) — the one home a Held Beat mark has (ADR 0013).
   */
  onOpenHeldBeats?: (sectionId: string) => void
  /**
   * A click landed on a marked range: the record(s) whose marks cover it, and where the
   * pointer was (ADR 0054). The page routes one record to its home and raises its
   * chooser for several — the canvas only reports. Optional, like `onEditRole`: without
   * it the marks are simply inert, never broken.
   */
  onOpenAnchoredRecords?: (records: readonly AnchoredRecordRef[], at: { x: number; y: number }) => void
  /** Which anchored kinds are drawn (View ▸ Marks). All of them by default. */
  marks?: CanvasMarkVisibility
  /** Remove a section reversibly — the shell's Cuts-tray + undo-toast path. */
  onRemove: (section: Section, index: number) => void
  /** The lanes that exist in this document (the Lanes chip's options). */
  threads: string[]
  /** What the find bar is asking to be painted, or `null` while it is closed. */
  find: CanvasFind | null
  /**
   * The lenses. Owned by the page above; the status bar's own toggle cluster is the
   * one handle on them since F5 relocated it out of the masthead (C-055) — only the
   * live BOOLEANS are read here, for the paragraph-dimming and lens-content rendering
   * this canvas still owns.
   */
  focus: boolean
  /** Put whichever lens is up away: the page again. */
  onLeaveLens: () => void
  /** The Outline (ADR 0250): every section as a row, every fact as a column. */
  outline: boolean
  /** Its columns, its sort, the length figure and the header's menu, from the page. */
  outlineSettings: OutlineSettings
  reels: boolean
  /** A temporary read-only History comparison that replaces, but never unmounts, the canvas. */
  /** The teleprompter lens (ADR 0036 §1) — the fourth member of the exclusive family; with its
   *  timings being rehearsed (ADR 0257 VD-8), and where that takes the page. */
  prompter: boolean | RehearsalKind
  onRehearsal: (to: RehearsalMove) => void
  /** The Preview lens (ADR 0074) — the script played through as a video mockup; fifth of the family. */
  preview: boolean
  /**
   * The frame this Format's destination gives it, or null (ADR 0233) — pack data, read
   * once above and passed down, the same way `deliverableProfile` is. It decides WHICH
   * card Preview draws; whether Preview is reachable at all is the page's own
   * `previewFrameDeclared`, so the two answers stay one question each.
   */
  previewFrame: PreviewFrame | null
  /**
   * Side by side (ADR 0232) — the job's alternatives read against each other; sixth of
   * this family and the seventh lens. It takes no `on…Change` partner, unlike the five
   * above: those exist only so `pickSection` can leave a lens and drop the writer into
   * the section they pressed, and this lens has no row to press — it is the job's OTHER
   * documents beside this one, and nothing in it names a place in the open manuscript.
   */
  sideBySide: boolean
  /** The deliverable profile (the pack seam) the Preview lens reads for its layer availability and caption norms. */
  deliverableProfile: DeliverablesProfile | null
  /** The one resolved, pace-aware spoken tempo (words a minute) the Preview clock times the script by. */
  tempo: number
  comparisonLens?: ReactNode
  /**
   * The session-recovery notice (G20, OPEN-QUESTIONS §B7c / owner register row 40).
   * Rendered here, below the formatting toolbar and above the find bar and the
   * manuscript body, so it pushes the writing down instead of covering the toolbar
   * (Word's AutoRecover yellow bar — a reserved slot the toolbar's own layout already
   * accounts for, not an overlay on top of it).
   */
  banner?: ReactNode
  /** Optional bar pinned to the top of the page (the find-bar slot). */
  findBar?: ReactNode
  /**
   * The page on a phone (ADR 0247; the phone design's §6.2 and §6.3): each heading's small
   * line above its title, the ⋯ on the caret's section opening `onOpenSectionMenu`, and no
   * caret put in the page as it opens (a phone opens a document to be read, and iOS raises
   * no keyboard for a focus nobody tapped).
   */
  phone?: boolean
  /** The small line's code, fetched with the phone's document screen. */
  phoneLine?: PhoneSectionLine
  /** The section's menu, from a phone heading's ⋯. */
  onOpenSectionMenu?: (sectionId: string, button: HTMLElement) => void
  /** The Outline on a phone (`CanvasOutline`), a sheet over the page rather than a lens. */
  phoneOutline?: CanvasOutline
  /**
   * The bar on the keyboard (`FormattingToolbar.tsx`'s head comment; the phone design's
   * §6.4): Undo and Redo, resolved live the same way the desk's own bar buttons are
   * (`app/phoneMenus.ts`'s `buildPhoneBarActs`). Absent, the bar draws without them.
   */
  barActs?: () => ScreenBarActs | null
  /** "View comment" was pressed on the bar: the picked comment's thread opens (P2B's Comments sheet). */
  onViewComment?: () => void
  /** The Insert sheet's rows, resolved live (`app/phoneMenus.ts`'s `buildPhoneInsertMenu`). */
  insertMenu?: () => BuiltContextMenu
  /** A finding's bar stands in the bar's place on the keyboard (the phone design's §6.13). */
  keyboardBarAway?: boolean
  /** The Format sheet's Arabic rows, resolved live (`buildPhoneFormatArabic`). */
  arabicMenu?: () => BuiltContextMenu
  /**
   * Format or Insert stands in the keyboard's place: the top bar's own second reason to stay
   * Writing, alongside Find's `findOpen` (`FormattingToolbar.tsx`'s own doc, `EditorPage.tsx`).
   */
  onKeyboardSheetOpenChange?: (open: boolean) => void
  /** The top bar's Done closing an open sheet without raising the keyboard back up — the
   *  same register seam `registerFormatting` and its neighbours use, below. */
  registerEndKeyboardSheet?: (end: (() => void) | null) => void
  /**
   * Reading View (the phone design's §6.16): the page is read, never typed in, the keyboard
   * never rises, and a tap on a mark opens its place.
   */
  readingView?: boolean
  /**
   * How far from the window's edges the caret is kept when the page brings it into view:
   * a phone's page scrolls the window under its bars (the top bar over it, and the bar on
   * the keyboard under it), so the caret keeps clear of both.
   */
  scrollMargin?: { top: number; bottom: number }
  /**
   * The line a DERIVED document draws at the top of its page — where it came from, and
   * whether that source has been saved since (ADR 0038). A node rather than a flag,
   * because the canvas has no business knowing what lineage is; absent for every ordinary
   * document, which is the whole library today.
   */
  lineage?: ReactNode
}

/** An anchored record's place on the page: its id, its words' range, and whether they are there. */
const placed = ({ id, anchor: { sectionId, start, end, state } }: { id: string; anchor: RangeAnchor }) => ({ id, sectionId, start, end, attached: state === 'attached' })

export function ProseCanvas({
  scrollRef,
  registerSection,
  registerFormatting,
  registerClearFormatting,
  onCanFormatChange,
  onHasSelectionChange,
  registerClipboardActions,
  registerParagraph,
  onParagraphChange,
  registerRangeActions,
  onBodySelectionChange,
  onAddComment,
  onLinkSourcePassage,
  emphasisOffered = true,
  toolbarOverflow,
  atMenu,
  slashMenu,
  entryActIds,
  onEntryAct,
  manuscriptHidden,
  onSelectSection,
  onAddSection,
  onEditRole,
  deliveryLabels,
  onOpenDelivery,
  onOpenPronunciation,
  onRemoveBreathMark,
  onOpenPromises,
  onOpenHeldBeats,
  onOpenAnchoredRecords,
  margin,
  pickedCommentId,
  composingComment,
  onPickComment,
  onReleaseComment,
  marks,
  onRemove,
  threads,
  find,
  focus,
  outline,
  onLeaveLens,
  outlineSettings,
  reels,
  prompter,
  onRehearsal,
  preview,
  previewFrame,
  sideBySide,
  deliverableProfile,
  tempo,
  comparisonLens,
  banner,
  findBar,
  lineage,
  phone = false,
  phoneLine,
  onOpenSectionMenu,
  phoneOutline,
  barActs,
  onViewComment,
  insertMenu,
  keyboardBarAway = false,
  arabicMenu,
  onKeyboardSheetOpenChange,
  registerEndKeyboardSheet,
  readingView = false,
  scrollMargin,
}: ProseCanvasProps) {
  const {
    activeDocument,
    activeFormat,
    addSection,
    editSection,
    renameActive,
    capturePaste,
    registerCanvasHistory,
    keptPage,
    undo,
    redo,
    takesForSection,
    liveRole,
    applyDocumentOperation,
    projectLanguage,
    activeProject,
    freshNote,
  } = useStudio()
  const contentLanguage = projectLanguage.language

  // Nothing to mount an editor over until there is at least one section. The page then
  // shows the calm empty state instead.
  const source = activeDocument && activeDocument.sections.length > 0 ? activeDocument : null
  const sections = useMemo(() => activeDocument?.sections ?? [], [activeDocument])
  // The way the document's lines run, for the ones with no letters to say it: the language the
  // project is set to, or else the writing's.
  const arabic = contentLanguage ? contentLanguage === 'ar' : activeDocument !== null && documentIsPredominantlyArabic(activeDocument)
  const lineDirection = arabic ? 'rtl' : 'ltr'

  // Solo a lane — the same local read lens the standard page has. It is held here (not
  // in the masthead) because each canvas does something different with the answer: the
  // standard page dims section components, this one dims section NODES.
  const [solo, setSolo] = useState<string | null>(null)
  const activeSolo = solo !== null && threads.includes(solo) ? solo : null

  // The Outline, Reels and the rest all REPLACE the page with a read view, so "am I
  // reading?" is one question with one answer.
  const lensOn =
    outline || reels || !!prompter || preview || sideBySide || comparisonLens != null

  // The scene marker (HOOK, COLD OPEN) beside a heading. It earns its place only when
  // the writer's own title says something different — otherwise the line would read
  // "— HOOK Hook", twice over, down the whole page. The word is the role's name in the
  // project's language, its part in that language's own structure (ADR 0243 §2), and a
  // title still holding the role's name in ANY language the pack names it in is the same
  // thing said once, so a section seeded in one language shows no marker in another. A
  // role that structure names no part for has no word there, so it shows no marker.
  const marker = useCallback(
    (section: { role?: string; title: string }) => {
      const role = section.role
      if (!role) return ''
      const label = roleLabel(role, activeFormat, contentLanguage)
      const slot = activeFormat?.structureTemplate.find((candidate) => candidate.role === role)
      const title = section.title.trim().toLowerCase()
      const forms = [
        label,
        ...(slot ? [slot.label, ...Object.values(slot.labels ?? {})] : []),
        ...Object.values(activeFormat?.structureIn ?? {}).flatMap((parts) =>
          parts.filter((part) => part.role === role).map((part) => part.title),
        ),
      ].filter((form) => form.trim() !== '')
      return forms.some((form) => form.trim().toLowerCase() === title) ? '' : label
    },
    [activeFormat, contentLanguage],
  )

  // What the writer typed, on its way back into the studio. Only what actually changed
  // is sent, and it goes through the ordinary actions — so the document goes dirty and
  // the crash backup arms itself through the same provider path.
  //
  // `record: false` is the one difference, and it is the whole of stage 3's undo story:
  // the canvas's own history ALREADY holds this keystroke, at text grain and with the
  // caret. Recording it in the studio's stack as well would mean two stacks holding the
  // same edit — and a ⌘Z that took it back twice (ADR 0014 stage 3).
  //
  // Replace and Replace all take this SAME road from the other end: the find bar edits
  // the document through `editSection` (recorded, because nothing in the canvas made
  // it), the document comes back down, and the canvas patches it in. The echo guard
  // cannot swallow that, because the echo is a fingerprint of the WRITING — and a
  // replace, by definition, changed the writing.
  const onChange = useCallback(
    (next: CanvasDoc, meta: CanvasChangeMeta) => {
      const doc = activeDocument
      if (!doc) return
      const options: EditOptions = {
        record: false,
        historyNavigation: meta.historyNavigation,
      }
      if (next.title !== doc.title) renameActive(next.title, options)
      const before = new Map(doc.sections.map((s) => [s.id, s]))
      for (const section of next.sections) {
        const old = before.get(section.id)
        // A section the document doesn't know about can only come from a structural
        // edit, which the canvas doesn't allow (see keymap.ts). Leave it alone rather
        // than inventing one.
        if (!old) continue
        const patch: {
          title?: string
          body?: string
          marks?: readonly TextMark[]
          paragraphDirections?: readonly ParagraphDirectionSpan[]
        } = {}
        if (old.title !== section.title) patch.title = section.title
        // Changed words are written with their marks and directions whatever those are,
        // so the two are compared only for a section whose words stand (ADR 0153's second
        // leftover): the marks, then the directions (ADR 0175), since a format or a
        // direction button changes no words.
        if (
          old.body !== section.body ||
          !sameTextMarks(marksOf(old), section.marks, section.body) ||
          JSON.stringify(paragraphDirectionsOf(old)) !== JSON.stringify(section.paragraphDirections)
        ) {
          patch.body = section.body
          // The canvas ALWAYS supplies its marks with its body (ADR 0035 §5): it is the
          // one place that knows where every span landed after the keystroke, so the
          // provider never has to fall back to the conservative remap for an edit
          // nothing had to guess about. Its directions ride along for the same reason —
          // it is the one place that knows which paragraph each one ended up on after a
          // split, a join or a paste.
          patch.marks = section.marks
          patch.paragraphDirections = section.paragraphDirections
        }
        if (patch.title !== undefined || patch.body !== undefined) {
          editSection(section.id, patch, options)
        }
      }
    },
    [activeDocument, editSection, renameActive],
  )

  // The Outline's filter, a phone's alone (§6.10): the sections it leaves out are dimmed on the
  // page the way a keyword's solo dims them on the desk.
  const outlineFilter = phone && phoneLine ? (phoneOutline?.filter ?? null) : null

  const canChange = roleLimit(liveRole, 'edit') === null
  const type = useType()
  const own = useMemo(
    () => (!lensOn && activeDocument && activeFormat && type?.parts.page?.({ document: activeDocument, format: activeFormat, language: contentLanguage ?? null, direction: lineDirection, project: activeProject, tempo, acts: type.acts, canChange, phone, change: applyDocumentOperation })) || null,
    [lensOn, activeDocument, activeFormat, type, contentLanguage, lineDirection, activeProject, tempo, canChange, phone, applyDocumentOperation],
  )

  // What each section's tool row is showing. Every fact comes from its existing owner:
  // takes from the provider and source lineage from the core document query.
  const lengthOf = useCapSentence(phone ? activeFormat?.structureTemplate.find((slot) => slot.cap)?.cap : undefined)
  const sectionInfo = useMemo(() => {
    const map = new Map<string, SectionToolsInfo>()
    for (const section of sections) {
      const alternates = takesForSection(section.id)
      // A capped slot's count, in the Inspector's words (`SectionCapRow`), for the phone's
      // small line; every beat of a script has none.
      const cap = phone ? activeFormat?.structureTemplate.find((slot) => slot.role === section.role)?.cap : undefined
      const sources = activeDocument
        ? linkedMaterialsFor(activeDocument, section.id).map((material) => material.title.trim() || 'Untitled material')
        : []
      map.set(section.id, {
        label: unitTitle(section, sections, activeFormat) || 'Untitled section',
        ...(phone ? { roleWord: rowAs(section, sections, activeFormat)?.name ?? marker(section) } : {}),
        ...(cap && lengthOf(section, cap) ? { capLine: lengthOf(section, cap)! } : {}),
        ...(phone && own?.smallLine?.(section.id) ? { typeLine: own.smallLine(section.id)! } : {}),
        reel: section.reel === true,
        // The count includes the live version, because that is what a writer counts.
        takes: alternates.length > 0 ? alternates.length + 1 : 0,
        sources,
        offLane:
          (activeSolo !== null && !(section.threads ?? []).includes(activeSolo)) ||
          (outlineFilter !== null && phoneLine?.kept(outlineFilter, section, sources.length) === false),
        ...(canChange ? {} : { canChange: false }),
      })
    }
    return map
  }, [activeDocument, sections, takesForSection, activeSolo, phone, activeFormat, marker, outlineFilter, phoneLine, canChange, own, lengthOf])

  // The handle the canvas hands back, so a chip can put the writer in a section.
  // A ref, because the tool-row handlers below are built before the editor exists.
  const focusSectionRef = useRef<(id: string) => void>(() => {})

  // Adding a section goes through the page when it is there, because REVEALING the new
  // one (scroll · caret in its title · pulse) needs the jump machinery the page owns —
  // and because the "+" chip, the button at the foot of the page and the Edit-menu row
  // must all do the same thing (QA 11).
  const addSectionHere = useCallback(
    (afterId?: string) => (onAddSection ? onAddSection(afterId) : addSection(afterId)),
    [onAddSection, addSection],
  )

  const handlers = useMemo<SectionToolsHandlers>(
    () => ({
      onAddAfter: (id) => addSectionHere(id),
      onRemove: (id) => {
        const index = sections.findIndex((s) => s.id === id)
        const section = sections[index]
        if (section) onRemove(section, index)
      },
      // The Inspector already follows the caret, so a chip just puts the writer in this
      // section and the Takes / Reel rows are looking at it by the time they arrive.
      onPick: (id) => focusSectionRef.current(id),
      onEditRole,
      onOpenDelivery,
      onOpenPronunciation,
      // Without it the mark is greyed: a role that may not change the page may not take one off.
      ...(canChange ? { onRemoveBreathMark } : {}),
      onOpenPromises,
      onOpenHeldBeats,
      ...(phone && onOpenSectionMenu ? { onOpenSectionMenu } : {}),
    }),
    [addSectionHere, onRemove, sections, onEditRole, onOpenDelivery, onOpenPronunciation, onRemoveBreathMark, canChange, onOpenPromises, onOpenHeldBeats, phone, onOpenSectionMenu],
  )

  // The promise marks' canvas trace (ADR 0133 addendum): how many setups and payoffs
  // each section carries, folded once from the same `doc.promises` list the Inspector's
  // own helpers (`openPromises` / `paidOffPromises` / `promisesSetUpIn`) filter. A
  // paid-off promise still counts for its setup section — paying a promise off never
  // un-marks where it was set up.
  const promiseTrace = useMemo(() => {
    const counts = new Map<string, { sectionId: string; setups: number; payoffs: number }>()
    const at = (sectionId: string) => {
      let entry = counts.get(sectionId)
      if (!entry) {
        entry = { sectionId, setups: 0, payoffs: 0 }
        counts.set(sectionId, entry)
      }
      return entry
    }
    for (const promise of activeDocument?.promises ?? []) {
      at(promise.setupSectionId).setups += 1
      if (promise.payoffSectionId) at(promise.payoffSectionId).payoffs += 1
    }
    return [...counts.values()]
  }, [activeDocument])

  // The Held Beat badges' canvas trace (register row 49): how many valid Held Beats
  // each section carries, folded once — the same one-pass shape `promiseTrace` above
  // uses. Integrity-broken beats are excluded (`validHeldBeats`), matching what the
  // Inspector's own Held Beats card counts and edits.
  const heldBeatTrace = useMemo(() => {
    const counts = new Map<string, number>()
    for (const beat of activeDocument ? validHeldBeats(activeDocument) : []) {
      counts.set(beat.sectionId, (counts.get(beat.sectionId) ?? 0) + 1)
    }
    return [...counts.entries()].map(([sectionId, count]) => ({ sectionId, count }))
  }, [activeDocument])

  const outlineOpen = phone && phoneOutline?.open === true
  const deliverables = useMemo(() => (activeDocument ? deliverablesOf(activeDocument) : null), [activeDocument])
  const sourceNeeds = useMemo(() => sections.flatMap((section) => sourceNeedsOf(section).map((need) => ({ ...need, sectionId: section.id, attached: true }))), [sections])
  const sourceNeedMark = useSourceNeeds(sourceNeeds.length > 0)?.sourceNeedMark

  const chrome = useMemo<CanvasChrome>(
    // A read lens replaces the page, so nothing is drawn over it while one is up.
    () => ({
      find: lensOn ? null : find,
      focus: focus && !lensOn,
      sections: sectionInfo,
      handlers,
      own,
      marks: marks ?? ALL_MARKS_SHOWN,
      // The anchored records, each at its own words (`placed`, below): a detached one has no
      // words left and draws nothing (ADR 0025, ADR 0054, ADR 0072).
      screenNotes: (deliverables?.screenNotes ?? []).map(placed),
      // A shot carries its row's delivery as the pack's words (`FR-U264`, ADR 0058), resolved
      // through the page's lookup, so its marker stands at the passage.
      shots: (deliverables?.shots ?? []).map((shot) => {
        const delivery = shot.delivery && deliveryLabels?.(shot.delivery)
        return { ...placed(shot), ...(delivery ? { delivery } : {}) }
      }),
      comments: (activeDocument?.comments ?? []).map((comment) => ({ ...placed(comment), state: comment.state })),
      passageLinks: (activeDocument?.passageLinks ?? []).map(({ id, manuscript }) => placed({ id, anchor: manuscript })),
      // Words that need a source (ADR 0257 VD-15), and what draws the mark after them.
      sourceNeeds,
      sourceNeedMark,
      doNotTranslate: (deliverables?.doNotTranslate ?? []).map(placed),
      // The pronunciation guides (ADR 0073): a term is document-wide until it is anchored to
      // its first mention, and only an anchored one draws.
      pronunciation: (deliverables?.terms ?? []).flatMap(({ id, anchor, respelling, variant }) =>
        anchor ? { ...placed({ id, anchor }), respelling, ...(variant ? { variant } : {}) } : [],
      ),
      // Breath marks (ADR 0091 piece 2) — a plain top-level field, not a Deliverables
      // list, so they are read directly off the document rather than through
      // `deliverablesOf`.
      breathMarks: activeDocument?.breathMarks ?? [],
      // The promise marks' canvas trace (ADR 0133 addendum), folded above.
      promises: promiseTrace,
      // The Held Beat badges' canvas trace (register row 49), folded above.
      heldBeats: heldBeatTrace,
      onOpenAnchoredRecords,
      // The picked comment's words draw stronger; a plain click on commented words, or the
      // caret moved into them, picks, and the caret moved out lets go (ADR 0237 C-4).
      pickedCommentId: pickedCommentId ?? null,
      composing: composingComment ?? null,
      onPickComment,
      onReleaseComment,
      phone,
      phoneLine,
      readingView,
    }),
    [
      deliverables,
      sourceNeeds,
      sourceNeedMark,
      own,
      phone,
      phoneLine,
      readingView,
      find,
      focus,
      lensOn,
      sectionInfo,
      handlers,
      marks,
      onOpenAnchoredRecords,
      pickedCommentId,
      composingComment,
      onPickComment,
      onReleaseComment,
      deliveryLabels,
      promiseTrace,
      heldBeatTrace,
      // The whole document, because the screen-note anchors are read through
      // `deliverablesOf` rather than off a field of their own. The repaint is still
      // guarded by `chromeSignature`, so an ordinary keystroke costs a memo and nothing
      // more (see useProseCanvas).
      activeDocument,
    ],
  )

  // A plain forward of the engine's own selection reads up to the page, which is what
  // keeps `canAddComment` (and the persistent toolbar's Comment button, and the
  // right-click menu it gates) reading the SAME body selection the engine holds.
  const handleBodySelectionChange = useCallback(
    (selection: CanvasBodySelection | null) => {
      onBodySelectionChange?.(selection)
    },
    [onBodySelectionChange],
  )
  // How far the selection reaches, which is not the same question as whether an action
  // can act on it — a cross-section selection is real and gets an answer (QA 4).
  const [selectionSpan, setSelectionSpan] = useState<{ span: CanvasSelectionSpan; token: string }>({
    span: 'none',
    token: '',
  })
  const handleSelectionSpanChange = useCallback(
    (span: CanvasSelectionSpan, token: string) => setSelectionSpan({ span, token }),
    [],
  )
  /*
   * Which formatting the buttons draw as pressed. The ENGINE is the only thing that
   * knows — what covers the whole of a selection, and what the next typed character
   * would carry at a caret — so it PUSHES the answer here on every transaction that
   * changes it (F5). It used to be pulled after a hand-bumped tick, which could not see
   * a ⌘B at a caret at all: that changes the answer without changing either the
   * selection or the document, so nothing the page was watching moved.
   */
  const [activeMarkList, setActiveMarkList] = useState<
    readonly { kind: TextMarkKind; value?: string }[]
  >([])

  /*
   * Which of the two direction buttons draws as pressed, and whether either may be
   * pressed at all (ADR 0175). Held here for the same reason the marks above are, and
   * pushed by the same mechanism: the answer changes when the caret merely MOVES between
   * paragraphs, which is neither a document change nor a selection the page can see.
   */
  const [paragraph, setParagraphState] = useState<ParagraphState>(NO_PARAGRAPH)

  /*
   * The last-used swatch for the two valued marks, owned HERE rather than inside the
   * button (F5). Two reasons, and each was a real defect:
   *
   *  · `FormatMarkControls` used to be mounted TWICE — the persistent toolbar and the
   *    floating selection bar (removed, ADR 0055) — so while the memory lived in the
   *    component each copy kept its own, and picking Purple in one left the other still
   *    offering Green. One mount now, but the memory stays here rather than moving back
   *    into the toolbar, because the Edit menu and the palette below still need it.
   *  · The Edit menu and the palette had no memory to read at all. `edit.mark.highlight`
   *    reaches `toggleFormatMark(kind)` with no value, so nothing resolved a swatch and
   *    the mark was stored with an empty one — which paints the BROWSER's default yellow,
   *    a colour ADR 0035 §2 says this studio does not have.
   *
   * One memory, one resolution rule (`swatches.ts`), four routes.
   */
  const [lastSwatch, setLastSwatch] = useState<SwatchMemory>({})
  const rememberSwatch = useCallback((kind: TextMarkKind, id: string) => {
    setLastSwatch((current) => ({ ...current, [kind]: id }))
  }, [])

  /**
   * THE "@" MENU (ADR 0145). Three pieces meet here and nowhere else: the plugin's own
   * small box (how an open menu answers a navigation key while the caret stays in the
   * writing), the live trigger the engine pushes up, and the rows the shell resolves.
   */
  const atMenuBox = useRef<AtMenuBox>({ onKey: null, onEntryCommit: null })
  const [atMenuOpen, setAtMenuOpen] = useState<AtMenuOpen | null>(null)
  const [atMenuAsked, setAtMenuAsked] = useState(false)
  if (atMenuOpen && !atMenuAsked) setAtMenuAsked(true)

  // The entry's commit callback rides the same box the navigation keys do (unit 2):
  // the plugin calls it after taking its ghost out of the writing, and the shell's
  // handler then runs the act with the annotation's text. Kept current in an effect
  // because the handler closes over live shell state.
  useEffect(() => {
    const box = atMenuBox.current
    box.onEntryCommit = onEntryAct ?? null
    return () => {
      box.onEntryCommit = null
    }
  }, [onEntryAct])

  // The Tab-capable rows as the Set the menu checks — data from the shell, like the
  // rows themselves (unit 2).
  const entryIdSet = useMemo(
    () => (entryActIds && entryActIds.length > 0 ? new Set(entryActIds) : undefined),
    [entryActIds],
  )

  // A document in a shared project is edited on the shared state (S-6a, ADR 0236 §4), which
  // the storage door hands over; the writer's own document has none.
  const { live } = useStudioStorage()
  const manuscript = source ? live.manuscript(source.id) : null
  // A viewer's and a commenter's page cannot be typed into or formatted (S-6b; ADR 0236
  // §1.8), and says why where a control greys; the one roles table decides (`roleLimit`).
  const editLimit = roleLimit(liveRole, 'edit')
  const edits = useWrites()

  const {
    mountRef,
    focusSection,
    readBodySelection,
    readInsertPoint,
    focusBodyRange,
    measureBodyRange,
    viewRef,
    placeCaretNear,
    toggleMark,
    clearFormatting,
    setParagraph,
    focusWriting,
    revealCaret,
    takeAtMenu,
    leaveAtMenu,
    enterAtEntry,
    cut,
    copy,
    paste,
    deleteSelection,
    selectAll,
  } = useProseCanvas({
    doc: source,
    marker,
    onChange,
    manuscript,
    // A commenter's page takes suggestions on the desk (S-17); a phone's waits for its own design.
    editable: (editLimit === null || (liveRole === 'commenter' && !phone)) && !readingView,
    scrollMargin,
    onPaste: capturePaste,
    onSelectSection,
    onBodySelectionChange: handleBodySelectionChange,
    onSelectionSpanChange: handleSelectionSpanChange,
    onActiveMarksChange: setActiveMarkList,
    onParagraphChange: setParagraphState,
    scriptVariety: scriptVarietyOf(projectLanguage),
    lineDirection,
    atMenu: atMenuBox.current,
    onAtMenuChange: setAtMenuOpen,
    // The caret lands in the writing when a document opens — unless the manuscript is
    // not what is on screen, in which case there is nothing to land in yet.
    // Not on a phone, where a document opens to be read, as Notes, Pages and Docs open one:
    // iOS raises no keyboard for a focus nobody tapped (`phone-keyboard-findings.md` §4.7).
    // A note just started is opened to be written in, and its press brought the keyboard (ADR 0262).
    autoFocus: !manuscriptHidden && (!phone || freshNote() === source?.id),
    oneField: activeFormat?.drawnBy !== undefined,
    registerSection,
    chrome,
    // ⌘Z reaches the canvas through the studio, not through a key bound in here, so
    // there is one visible undo and one honest Edit menu (ADR 0014 stage 3).
    onHistory: registerCanvasHistory,
    keptPage,
    // Native Edit-menu and platform editing gestures arrive as beforeinput rather than
    // keydown. They still enter through the same two-ledger provider commands.
    onHistoryUndo: undo,
    onHistoryRedo: redo,
  })
  useEffect(() => {
    focusSectionRef.current = focusSection
  }, [focusSection])

  /**
   * The manuscript's own editable element, looked up only while the "@" menu is open —
   * it is what wears the combobox ARIA for that stretch (ADR 0145). ProseMirror owns
   * that node, so it is found rather than rendered.
   */
  const [editorEl, setEditorEl] = useState<HTMLElement | null>(null)
  useEffect(() => {
    if (!atMenuOpen) return
    const el = mountRef.current?.querySelector<HTMLElement>('.ProseMirror') ?? null
    setEditorEl((previous) => (previous === el ? previous : el))
  }, [atMenuOpen, mountRef])

  // A pen writes anywhere on the page (ADR 0252, PEN-1): the page's reach is fetched where a
  // pen exists, never on a desk.
  useEffect(() => {
    let stop: (() => void) | null | undefined
    const off = onPen(() => {
      void import('./penReach').then((pen) => {
        if (stop !== null && scrollRef.current) stop = pen.keepPageInReach(scrollRef.current)
      })
    })
    return () => {
      off()
      stop?.()
      stop = null
    }
  }, [scrollRef])

  /**
   * A row was chosen. The typed `@` and its filter come OUT of the writing first — they
   * were a way of reaching a command, never words in the script — and only then does the
   * command run, against a document that reads as if they had never been typed. If no
   * menu was really open (a stale click), nothing runs at all.
   */
  const chooseAtMenuRow = useCallback(
    (item: MenuBarAction) => {
      if (!takeAtMenu()) return
      item.run()
    },
    [takeAtMenu],
  )

  /*
   * ANYWHERE IN THE WRITING IS ENOUGH TO FORMAT (F5).
   *
   * This used to read "a caret is not a selection", and greyed all six marks until the
   * writer had words in hand — which is the owner's report: in every other editor you
   * press B and then write. A caret in a body paragraph now arms them, because
   * `toggleMark` really does something there (ProseMirror `storedMarks`). The span is
   * 'none' only where there is genuinely nothing to format: the document title, a
   * section heading, or no caret in the writing at all.
   *
   * The SAME condition drives the Edit menu (through `onCanFormatChange`) and the
   * toolbar below, so a button cannot read as live in one place and dead in the other.
   */
  const canFormatSelection = selectionSpan.span !== 'none' && !lensOn && !manuscriptHidden
  /*
   * And the OTHER condition, for the two anchored actions the toolbar also carries. This
   * IS the registry's `canAddComment`, not a second opinion about it: the page sets that
   * flag from `onBodySelectionChange`, and `readCanvasSelectionSpan` returns 'single'
   * exactly when `readCanvasBodySelection` returns a range — the same call, published in
   * the same update (`publishBodySelection`). Before F5's review the toolbar greyed Link
   * and Comment on `canFormatSelection`, so both read as live over a cross-section
   * selection while `openPassageTarget` quietly returned and did nothing.
   */
  const canAnchorSelection = selectionSpan.span === 'single' && !lensOn && !manuscriptHidden
  /**
   * Emphasis's own gate (ADR 0091): a spoken-delivery aid, so it needs a Format with a
   * spoken read — the same `editorSurface === 'teleprompter'` condition `publish.ts`
   * already gates the teleprompter script/chapters/shot list on (2026-08-23b). Every
   * other mark stays on `canFormatSelection` alone; this is the ONE additional,
   * per-Format condition (the feature-availability-is-data rule), not a hardcoded
   * assumption that every project type wants a delivery aid.
   */
  const emphasisAllowed = activeFormat?.editorSurface === 'teleprompter'
  useEffect(() => {
    onCanFormatChange?.(canFormatSelection)
  }, [onCanFormatChange, canFormatSelection])
  /**
   * Cut, Copy and Delete need MORE than `canFormatSelection` above — a caret alone
   * cannot be cut, only a real range can (`the-edit-menu.md` rows 3-4 and 7,
   * `the-text-context-menu.md` rows 5-6, both explicit: "not on an empty caret"). A
   * cross-section range still counts, the same as formatting does, so this is
   * `canFormatSelection`'s own condition minus the 'caret' span alone.
   */
  const hasSelection =
    (selectionSpan.span === 'single' || selectionSpan.span === 'cross') && !lensOn && !manuscriptHidden
  useEffect(() => {
    onHasSelectionChange?.(hasSelection)
  }, [onHasSelectionChange, hasSelection])
  useEffect(() => {
    if (!registerClipboardActions) return
    registerClipboardActions({ cut, copy, paste, deleteSelection, selectAll })
    return () => registerClipboardActions(null)
  }, [registerClipboardActions, cut, copy, paste, deleteSelection, selectAll])
  /*
   * THE ONE FORMATTING ROUTE (F5). Everything that can turn a mark on — the toolbar
   * button, the Edit menu row, the command palette and ⌘B/⌘I/⌘U — arrives here, and a
   * caller that names no swatch gets the shared rule's answer rather than nothing.
   * Before this, the registry's two valued rows passed no value at all and the mark was
   * stored with an empty one.
   *
   * A caller that DOES name a swatch (the swatch list) is left alone: an explicit choice
   * outranks the memory, which is the next thing the memory will be set to anyway.
   */
  const applyMark = useCallback(
    (kind: TextMarkKind, value?: string) => {
      toggleMark(kind, value ?? swatchToApply(kind, activeMarkList, lastSwatch))
    },
    [toggleMark, activeMarkList, lastSwatch],
  )
  useEffect(() => {
    if (!registerFormatting) return
    registerFormatting(applyMark)
    return () => registerFormatting(null)
  }, [registerFormatting, applyMark])
  useEffect(() => {
    if (!registerClearFormatting) return
    registerClearFormatting(clearFormatting)
    return () => registerClearFormatting(null)
  }, [registerClearFormatting, clearFormatting])
  // The paragraph's own half of the same seam (ADR 0175). On a phone the row pressed is in a
  // sheet that stands in the keyboard's place, so the press leaves the keyboard down.
  useEffect(() => {
    if (!registerParagraph) return
    registerParagraph((settings) => setParagraph(settings, { quiet: phone }))
    return () => registerParagraph(null)
  }, [registerParagraph, setParagraph, phone])
  useEffect(() => {
    onParagraphChange?.(paragraph)
  }, [onParagraphChange, paragraph])
  useEffect(() => {
    if (!registerRangeActions) return
    registerRangeActions({
      read: readBodySelection,
      readCaret: readInsertPoint,
      focus: focusBodyRange,
      focusSection,
      measure: measureBodyRange,
      view: viewRef,
    })
    return () => registerRangeActions(null)
  }, [registerRangeActions, readBodySelection, readInsertPoint, focusBodyRange, focusSection, measureBodyRange, viewRef])

  /**
   * ONE CONTINUOUS PAGE TO CLICK AT (ADR 0003, QA 9).
   *
   * Clicking the gap between two sections, or the run of page under the last one, did
   * nothing at all: focus stayed on `<body>` and no caret appeared, so the sections read
   * as separate inert blocks rather than one document. Now the nearest place in the
   * writing takes the caret, which is what Word and Google Docs do with the same click.
   *
   * This half answers the clicks that never reach the editor at all, and only those: a
   * press on the page's own empty areas, the scroller itself, the reading column's
   * padding and the editor's host around the writing (the run of page under the last
   * section). Named rather than excluded (C-4 round 5): the rule used to take every press
   * that was not the writing or a control, so a press on a comment's card in the margin
   * put the caret in the writing and kept the focus from the card. Whatever else stands
   * inside or beside the page (the masthead, the lineage line, a lens, the comments'
   * lane, its cards, the box for a new comment, the icons) is left exactly as it was.
   * Clicks INSIDE the editor — the gap between two sections is a section's margin, and
   * still inside it — are the drawing plugin's, because ProseMirror settles its own mouse
   * selection on mouse-UP and would otherwise overwrite anything decided out here (see
   * chrome.ts).
   */
  const handlePageMouseDown = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      if (event.button !== 0 || lensOn) return
      const target = event.target
      if (!(target instanceof Element)) return
      if (target !== event.currentTarget && !target.matches('.ed-column, .pc-mount')) return
      if (placeCaretNear(event.clientX, event.clientY)) event.preventDefault()
    },
    [lensOn, placeCaretNear],
  )

  // Picking a row out of a read lens means: leave the lens and take me to that section.
  // The editor is still mounted underneath (the lens only hides it), so the caret can be
  // placed straight away — no waiting for a re-render, and the undo history survives.
  const pickSection = useCallback(
    (id: string) => {
      onLeaveLens()
      requestAnimationFrame(() => focusSection(id))
    },
    [onLeaveLens, focusSection],
  )

  /**
   * THE BAR ON THE KEYBOARD, AND ITS TWO SHEETS (`FormattingToolbar.tsx`'s head comment; the
   * phone design's §6.4 and §6.6) — built here, not passed whole from the shell, because the
   * quiet routes are this hook's own (`toggleMark`, `setParagraph`, `clearFormatting`,
   * `options: { quiet: true }`) and `onReturn` is this hook's own way back to the writing
   * (`focusWriting`, then `revealCaret` once the keyboard has room again).
   */
  const keyboardBar: KeyboardBar | undefined = phone
    ? {
        acts: barActs,
        // A caret, not a selection, in a comment's words: `chrome.ts` picked that comment as the
        // caret moved in, and lets it go as the caret leaves (`a-comment-on-a-phone.md` row 6).
        commentPicked: Boolean(pickedCommentId) && selectionSpan.span === 'caret',
        onViewComment,
        insertMenu,
        away: keyboardBarAway,
        // A commenter's page takes no keyboard: the bar stands while words are selected.
        shownWithoutKeyboard:
          editLimit !== null &&
          roleLimit(liveRole, 'comment') === null &&
          (selectionSpan.span === 'single' || selectionSpan.span === 'cross'),
      }
    : undefined
  const formatSheetSpec: KeyboardFormatSheet | undefined = phone
    ? {
        onToggleMarkQuietly: (kind, value) => toggleMark(kind, value, { quiet: true }),
        onSetDirectionQuietly: (dir) => setParagraph({ dir: dir ?? '' }, { quiet: true }),
        onClearFormattingQuietly: () => clearFormatting({ quiet: true }),
        arabicMenu: arabicMenu ?? (() => ({ label: 'Arabic', items: [] })),
        onReturn: () => {
          focusWriting()
          revealCaret()
        },
      }
    : undefined

  // THE MIDDLE IS THE `main` LANDMARK, AND IT IS NAMED (F6, C-050). A landmark with no
  // accessible name is announced as "main" and nothing else, which is fine while a page
  // has exactly one — but this middle SWAPS (a project view fills it and the manuscript
  // is hidden behind it, `EditorPage`), so both halves of the swap carry a name and a
  // reader can always tell which one they are in. "Manuscript" is this studio's own word
  // for this surface and is already the editable's own name (`useProseCanvas.ts`), so the
  // landmark and the text it holds agree rather than inventing a second word for it.
  return (
    <main className="ed-manuscript" aria-label="Manuscript">
      {/* THE PERSISTENT FORMATTING TOOLBAR (F5; C-053) — Scrivener's Format Bar
          position, above the manuscript and spanning the PANE rather than the
          reading column, on the same citation that moved the lens chips out of the
          column (C-055): no surveyed tool aligns chrome to a text measure. Hidden
          under a read lens or a project view, where there is no writing to format —
          the same `!lensOn` gate the "Add section" button below already uses. */}
      {!lensOn && !manuscriptHidden && (
        <FormattingToolbar
          activeMarks={activeMarkList}
          onToggleMark={applyMark}
          lastSwatch={lastSwatch}
          onSwatchPicked={rememberSwatch}
          onLinkSourcePassage={onLinkSourcePassage}
          onAddComment={onAddComment}
          overflowMenu={toolbarOverflow}
          marks={{ enabled: canFormatSelection && editLimit === null, whyDisabled: editLimit ?? FORMAT_MARK_WHY }}
          emphasisAllowed={emphasisAllowed}
          emphasisOffered={emphasisOffered}
          anchored={{
            enabled: canAnchorSelection,
            // Two conditions, two sentences: a selection that reaches across a break gets
            // the same words this row has shown for it since N1 (the floating bar that
            // first carried them is gone, ADR 0055); no selection at all gets the one
            // both anchored commands share.
            whyDisabled:
              selectionSpan.span === 'cross'
                ? CROSS_SECTION_ANCHOR_WHY
                : SINGLE_SECTION_SELECTION_WHY,
          }}
          selectionToken={selectionSpan.token}
          direction={{
            value: paragraph.dir,
            availability: {
              enabled: paragraph.available && editLimit === null,
              whyDisabled: editLimit ?? PARAGRAPH_DIRECTION_WHY,
            },
            onSet: (dir) => setParagraph({ dir: dir ?? '' }),
          }}
          keyboard={phone ? keyboardBar : undefined}
          formatSheet={phone ? formatSheetSpec : undefined}
          onSheetOpenChange={phone ? onKeyboardSheetOpenChange : undefined}
          registerEndKeyboardSheet={phone ? registerEndKeyboardSheet : undefined}
        />
      )}
      {/* THE SESSION-RECOVERY BANNER'S OWN SLOT (G20; C-021 reconciled) — a normal-flow
          row directly BELOW the formatting toolbar above, never over it. The toolbar
          stays a `flex: none` row ahead of this one in the manuscript's own flex column,
          so its position never changes when this banner mounts or unmounts; only the
          find bar and the writing below shift, the same way Word's AutoRecover yellow
          bar sits in its own reserved slot under the ribbon without ever displacing it. */}
      {banner}
      {findBar}
      {/* THE "@" MENU (ADR 0145) — a caret-anchored list, portalled onto the body by the
          component itself, so nothing about the manuscript's own layout has to make room
          for it. It renders only when the shell handed rows down and only over live
          writing: under a read lens or a project view there is no caret to hang from. */}
      {(atMenu || slashMenu) && atMenuAsked && !lensOn && !manuscriptHidden ? (
        <Suspense fallback={null}>
        <AtMenu
          open={atMenuOpen}
          // WHICH contents by WHICH character (ADR 0145 + row-51 addendum): `@` is the
          // sources-and-acts menu, `/` is the command registry. A trigger whose builder
          // was not handed down builds an empty list rather than the wrong one.
          build={
            atMenuOpen?.char === '/'
              ? (slashMenu ?? (() => ({ label: 'Commands', items: [] })))
              : (atMenu ?? (() => ({ label: 'Sources and actions', items: [] })))
          }
          box={atMenuBox.current}
          editorEl={editorEl}
          onChoose={chooseAtMenuRow}
          entryIds={entryIdSet}
          onEntry={(item) => enterAtEntry(item.id)}
          onDismiss={leaveAtMenu}
        />
        </Suspense>
      ) : null}
      {/* Not a control: this places the caret when the writer clicks the page's empty
          margin, resolved by ProseMirror itself (ADR 0028's smooth-page contract). The
          keyboard equivalent is the caret, already inside the editable region. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div className="ed-ms-scroll" ref={scrollRef} onMouseDown={handlePageMouseDown}>
        <div className={cn('ed-column pc-column', prompter && 'is-prompter', outline && 'is-outline')}>
          {/* On a phone the Keywords filter is the Outline's (§6.10), so nothing is drawn
              above the writing. */}
          {phone ? null : (
            <ManuscriptMasthead
              bare={!lensOn}
              dir={lensOn ? undefined : lineDirection}
              threads={threads}
              solo={activeSolo}
              // The stated count (row 56): computed from the same section data the
              // solo-lane dim reads, so the number and the paint cannot disagree.
              counts={soloSectionCounts(sections, activeSolo) ?? undefined}
              onSoloChange={setSolo}
            />
          )}

          {/* Above the writing and inside the column, so it is read on arrival and then
              left behind. It stays up under a read lens too: it is a fact about the whole
              document, not about the manuscript view. */}
          {lineage}

          {/* THE MANUSCRIPT'S OWN H1 (ADR 0123 addendum, 2026-08-26) — axe's
              `page-has-heading-one` (a document must have exactly one, kept by
              `LibraryPage`'s "Your projects" everywhere else) explicitly accepts a
              screen-reader-only heading; this is that. Screen-reader-only rather than
              printed, because the page draws no line for the document's name: the bar
              above the page and the Navigator's row show it (`titleOffPage.ts`, the
              owner's ruling of 2026-09-26). A sibling of `.pc-mount` (the editor host below), never inside
              it — ProseMirror owns that subtree's DOM and a React-rendered child
              there would fight it for control. Reuses `.w-visually-hidden`
              (`packages/ui/src/base.css`), the same technique `CharacterCount.tsx`'s
              live region uses, rather than a second copy (ADR 0046). */}
          <h1 className="w-visually-hidden">{activeDocument?.title.trim() || (activeFormat?.drawnBy ? 'New note' : 'Untitled')}</h1>

          {/* The editor is HIDDEN, not unmounted, while a read lens is up: it keeps the
              writer's cursor and its undo history, so coming back from the Outline lands you
              where you left rather than at the top of a freshly built page. */}
          {source ? (
            <div className="pc-mount" ref={mountRef} hidden={lensOn} />
          ) : (
            !lensOn && (
              <p className="ed-empty" style={arabic ? { textAlign: 'end' } : undefined}>This page has no sections yet. Add one to start writing.</p>
            )
          )}

          {/* The manuscript is HIDDEN rather than unmounted behind a lens (above), so
              the page keeps its height while a lens is fetched and one honest line
              stands where the lens will be — the app shell's own wording for the same
              wait (ADR 0046, one implementation, two render sites). */}
          <Suspense fallback={<p className="app-shell__view-loading">Opening…</p>}>
            {outline && activeDocument && (
              <OutlineView
                document={activeDocument}
                format={activeFormat}
                marker={marker}
                tempo={tempo}
                settings={outlineSettings}
                onPick={pickSection}
              />
            )}
            {reels && <ReelsLens onPick={pickSection} />}
            {prompter && <TeleprompterLens onPick={pickSection} rehearsing={prompter} onMove={onRehearsal} />}
            {sideBySide && <SideBySideLens />}
            {/* ONE LENS, TWO FRAMES (ADR 0233). Preview draws the piece inside the frame
                its destination gives it, and a Format declares which through pack data:
                a video frame (`aspectRatio`) plays through as the video mockup, an ad
                Format's card draws the search result or the feed post. The video frame
                is asked first, so it wins if a Format ever declares both — the mockup is
                the older reading and nothing should change under a writer because a card
                record was added beside it. */}
            {preview && activeDocument && (
              activeFormat?.aspectRatio !== undefined ? (
                <PreviewLens
                  document={activeDocument}
                  project={activeProject}
                  format={activeFormat}
                  profile={deliverableProfile}
                  tempo={tempo}
                  onPick={pickSection}
                />
              ) : previewFrame ? (
                <AdCardLens
                  document={activeDocument}
                  project={activeProject}
                  format={activeFormat}
                  frame={previewFrame}
                  onPick={pickSection}
                />
              ) : null
            )}
          </Suspense>
          {comparisonLens}
          {outlineOpen && phoneOutline && phoneLine ? (
            <Suspense fallback={null}>
              <phoneLine.Outline
                {...phoneOutline}
                onSectionMenu={onOpenSectionMenu}
                sections={sections}
                threads={threads}
                info={sectionInfo}
                promises={promiseTrace}
                heldBeats={heldBeatTrace}
                line={phoneLine}
                tempo={tempo}
              />
            </Suspense>
          ) : null}

          {!lensOn && activeFormat?.drawnBy === undefined && !namedByFirstLine(activeFormat, activeProject) && (
            <button type="button" className="ed-add-section" dir={lineDirection} {...edits.press(() => addSectionHere())}>
              <span className="ed-add-section-icon" aria-hidden="true">
                <PlusIcon />
              </span>
              Add {partWord(activeFormat).toLowerCase()}
            </button>
          )}
        </div>
        {/* THE MARGIN (ADR 0237 C-4) — the comments' cards beside their words, a child of the
            scroller and not of the column, so it stands at the page's inline end whatever the
            column's width, and scrolls with the words. Not under a read lens or a project view:
            there are no words on screen to stand beside. */}
        {!lensOn && !manuscriptHidden && source ? margin : null}
      </div>
    </main>
  )
}
