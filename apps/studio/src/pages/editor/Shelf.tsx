import { type PointerEvent as ReactPointerEvent } from 'react'
import { type CheckFinding, type Section } from '@katib/core'
import { FindingsPanel } from './FindingsPanel'
import { RhythmTab } from './RhythmTab'
import { TabPanel, TabStrip, type TabSpec } from './TabStrip'

/**
 * The bottom SHELF (ADR 0013, container 3) — the workspace's missing fourth region,
 * the one every studio tool has: Premiere's timeline, Logic's editors, VS Code's
 * panel. It holds the things that run ALONG the piece, and the jumpable lists of
 * findings — never properties of a selection (those are the right dock's job).
 *
 * Findings is the writing checks as one flat list; Rhythm is the sentence strip,
 * which reads far better wide than tall. Collapsible (View ▸ Show shelf, ⌘J — VS
 * Code's own panel key), and draggable from its top edge like the side docks.
 */

export type ShelfTab = 'findings' | 'rhythm'

const TABS: TabSpec<ShelfTab>[] = [
  { id: 'findings', label: 'Findings' },
  { id: 'rhythm', label: 'Rhythm' },
]

/** Is this a tab the shelf actually has? Guards what comes back out of a saved layout. */
export function isShelfTab(value: unknown): value is ShelfTab {
  return typeof value === 'string' && TABS.some((t) => t.id === value)
}

interface ShelfProps {
  activeTab: ShelfTab
  onTabChange: (tab: ShelfTab) => void
  onCollapse: () => void
  /** Pointer-drag on the top edge to resize the shelf's height. */
  onResizeStart: (e: ReactPointerEvent) => void

  // Findings data — the deterministic writing checks.
  findings: CheckFinding[] | null
  onRunChecks: () => void
  onJump: (sectionId: string) => void

  // Rhythm data — the manuscript's sections, read for the sentence strip.
  sections: Section[]
}

function CollapseDownIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Shelf({
  activeTab,
  onTabChange,
  onCollapse,
  onResizeStart,
  findings,
  onRunChecks,
  onJump,
  sections,
}: ShelfProps) {
  return (
    <section className="ed-shelf" aria-label="Shelf">
      <div
        className="ed-resizer ed-resizer--block-start"
        role="separator"
        aria-orientation="horizontal"
        aria-label="Resize shelf"
        onPointerDown={onResizeStart}
      />

      {/* The panel convention: the tab strip IS the header, with the panel's own
          controls at its trailing edge — no second title bar to repeat the tabs. */}
      <header className="ed-shelf-head">
        <TabStrip container="Shelf" tabs={TABS} active={activeTab} onChange={onTabChange} />
        <button
          type="button"
          className="ed-dock-collapse"
          aria-label="Hide shelf"
          onClick={onCollapse}
        >
          <CollapseDownIcon />
        </button>
      </header>

      <TabPanel container="Shelf" active={activeTab}>
        {activeTab === 'findings' && (
          <FindingsPanel findings={findings} onRun={onRunChecks} onJump={onJump} />
        )}
        {activeTab === 'rhythm' && <RhythmTab sections={sections} />}
      </TabPanel>
    </section>
  )
}
