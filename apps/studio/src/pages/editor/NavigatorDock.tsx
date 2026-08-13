import { type PointerEvent as ReactPointerEvent } from 'react'
import { type Lineage, type MaterialItem, type MaterialPassageLink, type Section } from '@katib/core'
import { type Cut } from '@/shared/persistence/cutsStore'
import { Binder } from './Binder'
import { MaterialsTab } from './MaterialsTab'
import { CutsTab } from './CutsTab'
import { ClipsTab } from './ClipsTab'
import { TabPanel, TabStrip, type TabSpec } from './TabStrip'

/**
 * The left dock — the NAVIGATOR (ADR 0013, container 1): the browsable lists you jump
 * to, or later drag FROM. Analog: the Scrivener binder / the Premiere project panel.
 *
 * Sections is the binder (the derived outline of the one continuous page). Materials
 * and Cuts moved here out of the right dock, because they are lists of THINGS, not
 * properties of the current selection — and a list you will one day drag a card out of
 * belongs on the binder side of the screen.
 *
 * The frame (.ed-dock, its header, the resizer) is the same one the Properties dock
 * uses; the tab strip is the shared one (TabStrip). Collapsible from its header
 * (mirrors View ▸ Show navigator) and resizable from its inline-end edge.
 */

export type NavigatorTab = 'sections' | 'materials' | 'cuts' | 'clips'

const TABS: TabSpec<NavigatorTab>[] = [
  { id: 'sections', label: 'Sections' },
  { id: 'materials', label: 'Materials' },
  { id: 'cuts', label: 'Cuts' },
  // Clips — the moments marked for a reel (surface brief 002). The fourth and LAST
  // tab this dock gets: ADR 0013 budgets the Navigator at four, and it is now full.
  { id: 'clips', label: 'Clips' },
]

/** Is this a tab this dock actually has? Guards what comes back out of a saved layout. */
export function isNavigatorTab(value: unknown): value is NavigatorTab {
  return typeof value === 'string' && TABS.some((t) => t.id === value)
}

interface NavigatorDockProps {
  activeTab: NavigatorTab
  onTabChange: (tab: NavigatorTab) => void
  onCollapse: () => void
  /** Pointer-drag to resize the dock's width (a progressive enhancement). */
  onResizeStart: (e: ReactPointerEvent) => void

  // Sections (the binder)
  sections: Section[]
  /** The section on screen — the binder highlight follows the scroll, not the caret. */
  visibleSectionId: string | null
  onNavigate: (id: string) => void
  onReorder: (fromId: string, toId: string) => void

  // Materials (research kept as a linked sibling of the draft)
  materials: MaterialItem[]
  onAddMaterial: () => void
  onEditMaterial: (id: string, patch: { title?: string; source?: string; body?: string }) => void
  onRemoveMaterial: (id: string) => void
  /** Which material feeds which section — so a material card can say where it is used. */
  links: Lineage[]
  /** Take one Material↔Section link off. */
  onUnlinkMaterial: (linkId: string) => void
  passageLinks?: MaterialPassageLink[]
  passageTarget?: { sectionId: string; start: number; end: number; quote: string } | null
  onCancelPassageTarget?: () => void
  onLinkPassage?: (materialId: string, start: number, end: number) => string | null
  onJumpPassage?: (link: MaterialPassageLink) => void
  onUnlinkPassage?: (linkId: string) => void
  onRepinMaterialPassage?: (linkId: string, materialId: string, start: number, end: number) => void
  sourceJumpLinkId?: string | null
  onSourceJumpHandled?: () => void

  // Cuts (removed sections, kept so nothing is lost)
  cuts: Cut[]
  onRestoreCut: (cutId: string) => void
}

function CollapseLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function NavigatorDock({
  activeTab,
  onTabChange,
  onCollapse,
  onResizeStart,
  sections,
  visibleSectionId,
  onNavigate,
  onReorder,
  materials,
  onAddMaterial,
  onEditMaterial,
  onRemoveMaterial,
  links,
  onUnlinkMaterial,
  passageLinks,
  passageTarget,
  onCancelPassageTarget,
  onLinkPassage,
  onJumpPassage,
  onUnlinkPassage,
  onRepinMaterialPassage,
  sourceJumpLinkId,
  onSourceJumpHandled,
  cuts,
  onRestoreCut,
}: NavigatorDockProps) {
  return (
    <aside className="ed-dock ed-dock--left" aria-label="Navigator">
      <header className="ed-dock-head">
        <span className="ed-dock-title">Navigator</span>
        <button
          type="button"
          className="ed-dock-collapse"
          aria-label="Hide navigator"
          onClick={onCollapse}
        >
          <CollapseLeftIcon />
        </button>
      </header>

      <TabStrip container="Navigator" tabs={TABS} active={activeTab} onChange={onTabChange} />

      {/* The binder scrolls itself, so its panel stays flush — no padding, no second
          scrollbar. Materials and Cuts are ordinary padded panel bodies. */}
      <TabPanel container="Navigator" active={activeTab} flush={activeTab === 'sections'}>
        {activeTab === 'sections' && (
          <Binder
            sections={sections}
            activeId={visibleSectionId}
            onNavigate={onNavigate}
            onReorder={onReorder}
          />
        )}
        {activeTab === 'materials' && (
          /* Materials reuses the binder's own jump (`onNavigate`), exactly as Clips
             does — a linked section is one click from the page it lives on. */
          <MaterialsTab
            materials={materials}
            onAdd={onAddMaterial}
            onEdit={onEditMaterial}
            onRemove={onRemoveMaterial}
            links={links}
            sections={sections}
            onJump={onNavigate}
            onUnlink={onUnlinkMaterial}
            passageLinks={passageLinks}
            passageTarget={passageTarget}
            onCancelPassageTarget={onCancelPassageTarget}
            onLinkPassage={onLinkPassage}
            onJumpPassage={onJumpPassage}
            onUnlinkPassage={onUnlinkPassage}
            onRepinMaterialPassage={onRepinMaterialPassage}
            sourceJumpLinkId={sourceJumpLinkId}
            onSourceJumpHandled={onSourceJumpHandled}
          />
        )}
        {activeTab === 'cuts' && <CutsTab cuts={cuts} onRestore={onRestoreCut} />}
        {/* Clips reuses the binder's own jump (`onNavigate`), so a marked moment is one
            click from the page it lives on — no second scrolling mechanism. */}
        {activeTab === 'clips' && <ClipsTab sections={sections} onNavigate={onNavigate} />}
      </TabPanel>

      <div
        className="ed-resizer ed-resizer--end"
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize navigator"
        onPointerDown={onResizeStart}
      />
    </aside>
  )
}
