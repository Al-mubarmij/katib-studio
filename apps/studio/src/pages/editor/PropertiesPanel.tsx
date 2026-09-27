import { lazy, Suspense, type PointerEvent as ReactPointerEvent } from 'react'
import {
  type DocStatus,
  type Format,
  type MaterialPassageLink,
  type RangeComment,
  type Section,
} from '@katib/core'
import { ChevronRightIcon } from '@/shared/icons'
import { InspectorTab } from './InspectorTab'
import { Resizer } from './Resizer'
import { type CanvasBodySelection } from './canvas/useProseCanvas'
import { TabPanel, TabStrip, type TabSpec } from './TabStrip'
import type { HistoryEntry } from './versionHistoryModel'
import './properties.css'

// Craft, fetched when the writer opens the Craft tab (ADR 0188). The dock opens on the
// Inspector; the craft instruments are a tab a writer chooses, and the ones who never
// choose it never download it. Named export re-mapped to a default for `React.lazy`, the
// shape the app shell already ships (research/code-splitting-and-bundle-budgets.md §2).
const CraftTab = lazy(() => import('./CraftTab').then((m) => ({ default: m.CraftTab })))

// Version history, fetched when the writer opens its tab (S-7), the same way: the dock opens
// on the Inspector, and a writer who never looks back through their versions never downloads
// the list.
const VersionHistoryPanel = lazy(() => import('./VersionHistoryPanel').then((m) => ({ default: m.VersionHistoryPanel })))
const CommentsTab = lazy(() => import('./comments/CommentsTab').then((m) => ({ default: m.CommentsTab })))

/**
 * The right dock — PROPERTIES (ADR 0013, container 4): properties of what is selected,
 * plus time. The studio convention (After Effects "Properties", Premiere "Effect
 * Controls"): a docked, always-in-place pane with a tab strip and one panel at a time.
 *
 * It holds exactly three tabs and the budget is now FULL (ADR 0013 reserved the third
 * for Craft: "Craft (Method/Ideate/Memory) joins when built"). Inspector is where every
 * new selection-driven capability arrives — as a collapsible GROUP inside it, never as
 * another tab — Version history is every version of the open document (S-7, Google Docs'
 * version history panel; it replaced the version graph), and Craft is the pull-only drawer of
 * structure templates, idea prompts and saved lines. Anything after this replaces
 * something here or needs its own ADR. Materials, Cuts, Review and Rhythm left for the
 * Navigator and the Shelf, which is what stopped this dock being a junk drawer.
 * Collapsible from its header (mirrors View ▸ Show properties) and resizable from its
 * inline-start edge.
 *
 * Precedent: research/inspector-and-properties-panels.md — After Effects' Properties
 * panel and Premiere's Effect Controls, the docked tab-strip-over-one-panel form.
 */
export type PropertiesTab = 'inspector' | 'comments' | 'history' | 'craft'

/**
 * The strip: Inspector, Comments, Craft (ADR 0237 C-4; the comments record's Differences
 * row 1). Version history is not a tab of the dock (`version-history-in-a-document.md`,
 * Differences row 6: a panel in the dock's place, its own unit's build): until that lands,
 * File ▸ Version history shows it under the strip with no tab lit, and any tab leaves it.
 */
const TABS: TabSpec<PropertiesTab>[] = [
  { id: 'inspector', label: 'Inspector' },
  { id: 'comments', label: 'Comments' },
  { id: 'craft', label: 'Craft' },
]
const ALL_TABS: readonly PropertiesTab[] = ['inspector', 'comments', 'history', 'craft']

/** Is this a tab this dock actually has? Guards what comes back out of a saved layout. */
export function isPropertiesTab(value: unknown): value is PropertiesTab {
  return typeof value === 'string' && (ALL_TABS as readonly string[]).includes(value)
}

interface PropertiesPanelProps {
  /**
   * The Comments tab: the desk's and the tablet's. A phone's comments are a sheet of their own
   * (the phone design's §6.11, `pages/phone/commentsSheet.tsx`), and its Properties sheet holds
   * the Inspector and Craft.
   */
  withComments?: boolean
  activeTab: PropertiesTab
  onTabChange: (tab: PropertiesTab) => void
  onCollapse: () => void
  /** Pointer-drag to resize the dock's width. */
  onResizeStart: (e: ReactPointerEvent) => void
  /** The dock's own width, and its bounds — arrow keys and Home/End resize it too. */
  resizerValue: number
  resizerMin: number
  resizerMax: number
  /** The size a double-click on the divider puts back. */
  resizerDefault: number
  onResizerChange: (next: number) => void

  // Inspector data
  section: Section | null
  format: Format | null
  status: DocStatus
  statuses: readonly DocStatus[]
  onSetStatus: (status: DocStatus) => void
  readout: string
  createdAt: string
  updatedAt: string
  tempo: number
  heldBeatComposerOpen: boolean
  onHeldBeatComposerOpenChange: (open: boolean) => void
  onRequestAddHeldBeat: () => void
  /**
   * The canvas's Held Beat badge was pressed (register row 49): light this section's
   * Held Beats card the same way `revealSourceLink` lights its row —
   * threaded, not owned.
   */
  revealHeldBeats?: { sectionId: string; token: number } | null
  onHeldBeatsRevealed?: () => void
  /**
   * Edit ▸ Park a worry was run (ADR 0187): show Craft's Memory tab and put the caret in
   * the capture field. The same threaded-reveal shape as `revealHeldBeats` above.
   */
  revealWorries?: { token: number } | null
  onWorriesRevealed?: () => void
  onJumpPassage?: (link: MaterialPassageLink) => void
  onJumpSourcePassage?: (link: MaterialPassageLink) => void
  onJumpToSection?: (sectionId: string) => void
  onRepinManuscriptPassage?: (linkId: string, sectionId: string, start: number, end: number) => void
  passageSelection?: CanvasBodySelection | null
  /**
   * A marked range was clicked in the manuscript (ADR 0054): light this source link's
   * row in the Inspector. The token distinguishes a repeat click from the same reveal
   * still standing; `onRevealed` reports the row has lit so the page can put the
   * request down. Threaded, not owned — the dock decides nothing.
   */
  revealSourceLink?: { id: string; token: number } | null
  onSourceLinkRevealed?: () => void
  /** The per-section note this project's hand-off recipe declares, if it declares one. */
  sectionNote?: { label: string; blurb: string; hint: string }

  // Version history (S-7): the panel reads the versions and their acts off `useStudio()`, as
  // Craft does; the page owns which version is showing in the centre.
  pickedVersion: string | null
  onPickVersion: (entry: HistoryEntry, entries: readonly HistoryEntry[]) => void
  onVersionRestored: () => void
  /** File ▸ Name this draft… asked for the name field. */
  revealLockDraft?: { token: number } | null
  onLockDraftRevealed?: () => void

  // The Comments tab (ADR 0237 C-4): the document's comments, the picked one, and the way
  // to its words; the page owns the pick, as it owns the margin's.
  comments: readonly RangeComment[]
  pickedCommentId: string | null
  onPickComment: (id: string) => void
  /** Let go of the picked comment: its Reply field's Cancel. */
  onReleaseComment?: () => void
  /** Whether the tab holds the picked comment's Reply field, not its card in the margin. */
  commentReplyHere?: boolean
  commentLinkTo?: (commentId: string) => string | null
}

/** The dock's own id, which its divider names as the pane it sizes (`aria-controls`). */
const PROPERTIES_ID = 'ed-properties'

export function PropertiesPanel({
  onTabChange,
  onCollapse,
  onResizeStart,
  resizerValue,
  resizerMin,
  resizerMax,
  resizerDefault,
  onResizerChange,
  section,
  format,
  status,
  statuses,
  onSetStatus,
  readout,
  createdAt,
  updatedAt,
  tempo,
  heldBeatComposerOpen,
  onHeldBeatComposerOpenChange,
  onRequestAddHeldBeat,
  revealHeldBeats,
  onHeldBeatsRevealed,
  revealWorries,
  onWorriesRevealed,
  onJumpPassage,
  onJumpSourcePassage,
  onJumpToSection,
  onRepinManuscriptPassage,
  passageSelection,
  revealSourceLink,
  onSourceLinkRevealed,
  sectionNote,
  pickedVersion,
  onPickVersion,
  onVersionRestored,
  revealLockDraft,
  onLockDraftRevealed,
  comments,
  pickedCommentId,
  onPickComment,
  onReleaseComment,
  commentReplyHere = true,
  commentLinkTo,
  withComments = true,
  activeTab: chosenTab,
}: PropertiesPanelProps) {
  const activeTab = !withComments && chosenTab === 'comments' ? 'inspector' : chosenTab
  return (
    <aside id={PROPERTIES_ID} className="ed-dock ed-dock--right" aria-label="Properties">
      <header className="ed-dock-head">
        <span className="w-card-title ed-dock-title">Properties</span>
        <button
          type="button"
          className="ed-dock-collapse"
          aria-label="Hide properties"
          onClick={onCollapse}
        >
          <ChevronRightIcon />
        </button>
      </header>

      <TabStrip container="Properties" tabs={withComments ? TABS : TABS.filter((tab) => tab.id !== 'comments')} active={activeTab} onChange={onTabChange} />

      {activeTab === 'history' ? (
        // Not one of the strip's tabs (see `TABS`): its own region, under the strip.
        <section className="ed-tabpanel" aria-label="Version history">
          <Suspense fallback={null}>
            <VersionHistoryPanel
              picked={pickedVersion}
              onPick={onPickVersion}
              onRestored={onVersionRestored}
              revealLockDraft={revealLockDraft}
              onLockDraftRevealed={onLockDraftRevealed}
            />
          </Suspense>
        </section>
      ) : (
      <TabPanel container="Properties" active={activeTab}>
        {activeTab === 'inspector' && (
          <InspectorTab
            section={section}
            format={format}
            status={status}
            statuses={statuses}
            onSetStatus={onSetStatus}
            readout={readout}
            createdAt={createdAt}
            updatedAt={updatedAt}
            tempo={tempo}
            heldBeatComposerOpen={heldBeatComposerOpen}
            onHeldBeatComposerOpenChange={onHeldBeatComposerOpenChange}
            onRequestAddHeldBeat={onRequestAddHeldBeat}
            revealHeldBeats={revealHeldBeats}
            onHeldBeatsRevealed={onHeldBeatsRevealed}
            onJumpPassage={onJumpPassage}
            onJumpSourcePassage={onJumpSourcePassage}
            onJumpToSection={onJumpToSection}
            onRepinManuscriptPassage={onRepinManuscriptPassage}
            passageSelection={passageSelection}
            revealSourceLink={revealSourceLink}
            onSourceLinkRevealed={onSourceLinkRevealed}
            sectionNote={sectionNote}
          />
        )}
        {activeTab === 'comments' && (
          <Suspense fallback={null}>
            <CommentsTab comments={comments} pickedId={pickedCommentId} onPick={onPickComment} onRelease={onReleaseComment} replyHere={commentReplyHere} linkTo={commentLinkTo} />
          </Suspense>
        )}
        {/* Craft reads everything else it needs straight off `useStudio()` (the same
            shortcut the Inspector's Takes group takes), so the drawer can grow without
            threading new props through this dock. */}
        {activeTab === 'craft' && (
          // Fallback null: the tab strip has already moved, which is the visible
          // response, and the panel is small — the app shell's own bare `<Suspense>`
          // for a near-instant resolve (research/code-splitting-and-bundle-budgets.md §2).
          <Suspense fallback={null}>
            <CraftTab
              section={section}
              revealWorries={revealWorries}
              onWorriesRevealed={onWorriesRevealed}
            />
          </Suspense>
        )}
      </TabPanel>
      )}

      <Resizer
        edge="start"
        label="Resize properties"
        value={resizerValue}
        min={resizerMin}
        max={resizerMax}
        defaultValue={resizerDefault}
        controls={PROPERTIES_ID}
        onChange={onResizerChange}
        onResizeStart={onResizeStart}
      />
    </aside>
  )
}
