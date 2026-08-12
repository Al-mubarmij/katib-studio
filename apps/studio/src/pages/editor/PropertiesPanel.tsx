import { type PointerEvent as ReactPointerEvent } from 'react'
import {
  type DocStatus,
  type DocumentVersion,
  type Format,
  type Section,
} from '@katib/core'
import { InspectorTab } from './InspectorTab'
import { VersionsTab } from './VersionsTab'
import { TabPanel, TabStrip, type TabSpec } from './TabStrip'
import './properties.css'

/**
 * The right dock — PROPERTIES (ADR 0013, container 4): properties of what is selected,
 * plus time. The studio convention (After Effects "Properties", Premiere "Effect
 * Controls"): a docked, always-in-place pane with a tab strip and one panel at a time.
 *
 * It holds exactly two tabs and is meant to keep holding two: Inspector is where every
 * new selection-driven capability arrives — as a collapsible GROUP inside it, never as
 * another tab — and History is the version graph. Materials, Cuts, Review and Rhythm
 * left for the Navigator and the Shelf, which is what stopped this dock being a junk
 * drawer. Collapsible from its header (mirrors View ▸ Show properties) and resizable
 * from its inline-start edge.
 */
export type PropertiesTab = 'inspector' | 'history'

const TABS: TabSpec<PropertiesTab>[] = [
  { id: 'inspector', label: 'Inspector' },
  { id: 'history', label: 'History' },
]

/** Is this a tab this dock actually has? Guards what comes back out of a saved layout. */
export function isPropertiesTab(value: unknown): value is PropertiesTab {
  return typeof value === 'string' && TABS.some((t) => t.id === value)
}

interface PropertiesPanelProps {
  activeTab: PropertiesTab
  onTabChange: (tab: PropertiesTab) => void
  onCollapse: () => void
  /** Pointer-drag to resize the dock's width (a progressive enhancement). */
  onResizeStart: (e: ReactPointerEvent) => void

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

  // History data (the version graph + Lock draft)
  versions: DocumentVersion[]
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
  section,
  format,
  status,
  statuses,
  onSetStatus,
  readout,
  createdAt,
  updatedAt,
  tempo,
  versions,
  onRestore,
  onRenameVersion,
  onLockDraft,
}: PropertiesPanelProps) {
  return (
    <aside className="ed-dock ed-dock--right" aria-label="Properties">
      <header className="ed-dock-head">
        <span className="ed-dock-title">Properties</span>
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
          />
        )}
        {activeTab === 'history' && (
          <VersionsTab
            versions={versions}
            onRestore={onRestore}
            onRename={onRenameVersion}
            onLock={onLockDraft}
          />
        )}
      </TabPanel>

      <div
        className="ed-resizer ed-resizer--start"
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize properties"
        onPointerDown={onResizeStart}
      />
    </aside>
  )
}
