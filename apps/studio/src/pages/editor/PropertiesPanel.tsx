import { useRef, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import {
  type CheckFinding,
  type DocStatus,
  type DocumentVersion,
  type Format,
  type MaterialItem,
  type Section,
} from '@katib/core'
import { cn } from '@katib/ui'
import { type Cut } from '@/shared/persistence/cutsStore'
import { InspectorTab } from './InspectorTab'
import { MaterialsTab } from './MaterialsTab'
import { RhythmTab } from './RhythmTab'
import { ReviewTab } from './ReviewTab'
import { VersionsTab } from './VersionsTab'
import { CutsTab } from './CutsTab'
import './properties.css'

/** The docked tabs. The active one names the visible tabpanel. */
export type PropertiesTab = 'inspector' | 'materials' | 'rhythm' | 'review' | 'versions' | 'cuts'

const TABS: { id: PropertiesTab; label: string }[] = [
  { id: 'inspector', label: 'Inspector' },
  { id: 'materials', label: 'Materials' },
  { id: 'rhythm', label: 'Rhythm' },
  { id: 'review', label: 'Review' },
  { id: 'versions', label: 'Versions' },
  { id: 'cuts', label: 'Cuts' },
]

/**
 * The right dock — a tabbed Properties panel, the studio convention (After Effects
 * "Properties", Premiere "Effect Controls"): a docked, always-in-place pane with a
 * `role="tablist"` header and one tabpanel at a time. It replaces the old slide-in
 * overlays; Inspector is context-sensitive, Review and Versions re-home the existing
 * features. Collapsible from its header (mirrors View ▸ Show properties) and
 * resizable from its inline-start edge.
 */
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

  // Materials data (research kept as a linked sibling of the draft, not the manuscript)
  materials: MaterialItem[]
  onAddMaterial: () => void
  onEditMaterial: (id: string, patch: { title?: string; source?: string; body?: string }) => void
  onRemoveMaterial: (id: string) => void

  // Rhythm data — the manuscript's sections, read for the sentence rhythm strip.
  sections: Section[]

  // Review data
  findings: CheckFinding[] | null
  onRunChecks: () => void
  onJump: (sectionId: string) => void

  // Versions data
  versions: DocumentVersion[]
  onRestore: (versionId: string) => void
  onRenameVersion: (versionId: string, label: string) => void
  onLockDraft: (label: string) => void

  // Cuts data (removed sections, kept so nothing is lost)
  cuts: Cut[]
  onRestoreCut: (cutId: string) => void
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
  materials,
  onAddMaterial,
  onEditMaterial,
  onRemoveMaterial,
  sections,
  findings,
  onRunChecks,
  onJump,
  versions,
  onRestore,
  onRenameVersion,
  onLockDraft,
  cuts,
  onRestoreCut,
}: PropertiesPanelProps) {
  const tabRefs = useRef(new Map<PropertiesTab, HTMLButtonElement | null>())

  // Arrow-key tab navigation with automatic activation (WAI-ARIA tabs pattern):
  // Left/Right cycle, Home/End jump; moving focus selects the tab.
  const onTabKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    const i = TABS.findIndex((t) => t.id === activeTab)
    let next = i
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = (i + 1) % TABS.length
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        next = (i - 1 + TABS.length) % TABS.length
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = TABS.length - 1
        break
      default:
        return
    }
    e.preventDefault()
    const target = TABS[next]
    if (!target) return
    onTabChange(target.id)
    tabRefs.current.get(target.id)?.focus()
  }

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

      <div className="ed-tabs" role="tablist" aria-label="Properties">
        {TABS.map((t) => {
          const selected = t.id === activeTab
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`ed-tab-${t.id}`}
              aria-selected={selected}
              aria-controls={`ed-tabpanel-${t.id}`}
              tabIndex={selected ? 0 : -1}
              className={cn('ed-tab', selected && 'is-active')}
              ref={(el) => {
                tabRefs.current.set(t.id, el)
              }}
              onClick={() => onTabChange(t.id)}
              onKeyDown={onTabKeyDown}
            >
              {t.label}
            </button>
          )
        })}
      </div>

      <div
        className="ed-tabpanel"
        role="tabpanel"
        id={`ed-tabpanel-${activeTab}`}
        aria-labelledby={`ed-tab-${activeTab}`}
        tabIndex={0}
      >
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
        {activeTab === 'materials' && (
          <MaterialsTab
            materials={materials}
            onAdd={onAddMaterial}
            onEdit={onEditMaterial}
            onRemove={onRemoveMaterial}
          />
        )}
        {activeTab === 'rhythm' && <RhythmTab sections={sections} />}
        {activeTab === 'review' && (
          <ReviewTab findings={findings} onRun={onRunChecks} onJump={onJump} />
        )}
        {activeTab === 'versions' && (
          <VersionsTab
            versions={versions}
            onRestore={onRestore}
            onRename={onRenameVersion}
            onLock={onLockDraft}
          />
        )}
        {activeTab === 'cuts' && <CutsTab cuts={cuts} onRestore={onRestoreCut} />}
      </div>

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
