import { type PointerEvent as ReactPointerEvent } from 'react'
import {
  type DocStatus,
  type DocumentVersion,
  type Format,
  type MaterialPassageLink,
  type Section,
} from '@katib/core'
import { CraftTab } from './CraftTab'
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
  commentSelection: CanvasBodySelection | null
  onCommentSelectionChange: (selection: CanvasBodySelection | null) => void
  onJumpPassage?: (link: MaterialPassageLink) => void
  onJumpSourcePassage?: (link: MaterialPassageLink) => void
  onRepinManuscriptPassage?: (linkId: string, sectionId: string, start: number, end: number) => void
  passageSelection?: CanvasBodySelection | null

  // History data (the version graph + Lock draft)
  versions: DocumentVersion[]
  comparisonSelection: readonly string[]
  onComparisonSelectionChange: (ids: string[]) => void
  onCompareVersions: () => void
  onRestore: (versionId: string) => void
  onRenameVersion: (versionId: string, label: string) => void
  onLockDraft: (label: string) => void
}

function CollapseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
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
  commentSelection,
  onCommentSelectionChange,
  onJumpPassage,
  onJumpSourcePassage,
  onRepinManuscriptPassage,
  passageSelection,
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
          <CollapseIcon />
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
            commentSelection={commentSelection}
            onCommentSelectionChange={onCommentSelectionChange}
            onJumpPassage={onJumpPassage}
            onJumpSourcePassage={onJumpSourcePassage}
            onRepinManuscriptPassage={onRepinManuscriptPassage}
            passageSelection={passageSelection}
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
        {activeTab === 'craft' && <CraftTab section={section} />}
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
