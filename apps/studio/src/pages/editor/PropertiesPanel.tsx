import { Suspense, lazy, type PointerEvent as ReactPointerEvent } from 'react'
import {
  type DocStatus,
  type DocumentVersion,
  type Format,
  type MaterialPassageLink,
  type Section,
} from '@katib/core'
import { ChevronRightIcon } from '@/shared/icons'
import { InspectorTab } from './InspectorTab'
import { Resizer } from './Resizer'
import { type CanvasBodySelection } from './canvas/useProseCanvas'
import { VersionsTab } from './VersionsTab'
import { TabPanel, TabStrip, type TabSpec } from './TabStrip'
import './properties.css'

/**
 * The right dock — PROPERTIES (ADR 0013, container 4): properties of what is selected,
 * plus time. The studio convention (After Effects "Properties", Premiere "Effect
 * Controls"): a docked, always-in-place pane with a tab strip and one panel at a time.
 *
 * It holds exactly three tabs and the budget is now FULL (ADR 0013 reserved the third
 * for Craft: "Craft (Method/Ideate/Memory) joins when built"). Inspector is where every
 * new selection-driven capability arrives — as a collapsible GROUP inside it, never as
 * another tab — History is the version graph, and Craft is the pull-only drawer of
 * structure templates, idea prompts and saved lines. Anything after this replaces
 * something here or needs its own ADR. Materials, Cuts, Review and Rhythm left for the
 * Navigator and the Shelf, which is what stopped this dock being a junk drawer.
 * Collapsible from its header (mirrors View ▸ Show properties) and resizable from its
 * inline-start edge.
 *
 * Precedent: research/inspector-and-properties-panels.md — After Effects' Properties
 * panel and Premiere's Effect Controls, the docked tab-strip-over-one-panel form.
 */
export type PropertiesTab = 'inspector' | 'history' | 'craft'

const TABS: TabSpec<PropertiesTab>[] = [
  { id: 'inspector', label: 'Inspector' },
  { id: 'history', label: 'History' },
  { id: 'craft', label: 'Craft' },
]

/** Is this a tab this dock actually has? Guards what comes back out of a saved layout. */
export function isPropertiesTab(value: unknown): value is PropertiesTab {
  return typeof value === 'string' && TABS.some((t) => t.id === value)
}

/**
 * Craft is the one tab in this dock a writer opens on purpose rather than lands on, so
 * it is the one that pays for itself on demand (ADR 0129, the bundle budget; the same
 * `React.lazy` shape `AppShell` uses for the editor and for Help). Its drawer carries
 * the four instruments' surfaces and `craft.css`, and neither is on the path to writing
 * a word — Inspector is the tab this dock opens on. Splitting it keeps both the "all JS
 * a writer loads" and the CSS budgets honest instead of raising them, and gives the
 * chunk its own row in `.size-limit.json`. `Section` and the reveal props stay plain
 * `import type`/props — types erase at build.
 */
const CraftTab = lazy(() => import('./CraftTab').then((m) => ({ default: m.CraftTab })))

interface PropertiesPanelProps {
  activeTab: PropertiesTab
  onTabChange: (tab: PropertiesTab) => void
  onCollapse: () => void
  /** Pointer-drag to resize the dock's width. */
  onResizeStart: (e: ReactPointerEvent) => void
  /** The dock's own width, and its bounds — arrow keys and Home/End resize it too. */
  resizerValue: number
  resizerMin: number
  resizerMax: number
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
   * Held Beats card the same way `revealComment`/`revealSourceLink` light theirs —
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
  commentSelection: CanvasBodySelection | null
  onCommentSelectionChange: (selection: CanvasBodySelection | null) => void
  onJumpPassage?: (link: MaterialPassageLink) => void
  onJumpSourcePassage?: (link: MaterialPassageLink) => void
  onJumpToSection?: (sectionId: string) => void
  onRepinManuscriptPassage?: (linkId: string, sectionId: string, start: number, end: number) => void
  passageSelection?: CanvasBodySelection | null
  /**
   * A marked range was clicked in the manuscript (ADR 0054): light this comment's card
   * / this source link's row in the Inspector. The token distinguishes a repeat click
   * from the same reveal still standing; `onRevealed` reports the card has lit so the
   * page can put the request down. Threaded, not owned — the dock decides nothing.
   */
  revealComment?: { id: string; token: number } | null
  onCommentRevealed?: () => void
  revealSourceLink?: { id: string; token: number } | null
  onSourceLinkRevealed?: () => void

  // History data (the version graph + Name this draft)
  versions: DocumentVersion[]
  comparisonSelection: readonly string[]
  onComparisonSelectionChange: (ids: string[]) => void
  onCompareVersions: () => void
  onRestore: (versionId: string) => void
  onRenameVersion: (versionId: string, label: string) => void
  onLockDraft: (label: string) => void
}

export function PropertiesPanel({
  activeTab,
  onTabChange,
  onCollapse,
  onResizeStart,
  resizerValue,
  resizerMin,
  resizerMax,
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
  commentSelection,
  onCommentSelectionChange,
  onJumpPassage,
  onJumpSourcePassage,
  onJumpToSection,
  onRepinManuscriptPassage,
  passageSelection,
  revealComment,
  onCommentRevealed,
  revealSourceLink,
  onSourceLinkRevealed,
  versions,
  comparisonSelection,
  onComparisonSelectionChange,
  onCompareVersions,
  onRestore,
  onRenameVersion,
  onLockDraft,
}: PropertiesPanelProps) {
  return (
    <aside className="ed-dock ed-dock--right" aria-label="Properties">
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

      <TabStrip container="Properties" tabs={TABS} active={activeTab} onChange={onTabChange} />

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
            commentSelection={commentSelection}
            onCommentSelectionChange={onCommentSelectionChange}
            onJumpPassage={onJumpPassage}
            onJumpSourcePassage={onJumpSourcePassage}
            onJumpToSection={onJumpToSection}
            onRepinManuscriptPassage={onRepinManuscriptPassage}
            passageSelection={passageSelection}
            revealComment={revealComment}
            onCommentRevealed={onCommentRevealed}
            revealSourceLink={revealSourceLink}
            onSourceLinkRevealed={onSourceLinkRevealed}
          />
        )}
        {activeTab === 'history' && (
          <VersionsTab
            versions={versions}
            comparisonSelection={comparisonSelection}
            onComparisonSelectionChange={onComparisonSelectionChange}
            onCompare={onCompareVersions}
            onRestore={onRestore}
            onRename={onRenameVersion}
            onLock={onLockDraft}
          />
        )}
        {/* Craft reads everything else it needs straight off `useStudio()` (the same
            shortcut the Inspector's Takes group takes), so the drawer can grow without
            threading new props through this dock. */}
        {activeTab === 'craft' && (
          <Suspense fallback={<p className="ed-props-loading">Opening…</p>}>
            <CraftTab
              section={section}
              revealWorries={revealWorries}
              onWorriesRevealed={onWorriesRevealed}
            />
          </Suspense>
        )}
      </TabPanel>

      <Resizer
        edge="start"
        label="Resize properties"
        value={resizerValue}
        min={resizerMin}
        max={resizerMax}
        onChange={onResizerChange}
        onResizeStart={onResizeStart}
      />
    </aside>
  )
}
