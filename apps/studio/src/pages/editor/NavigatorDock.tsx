import { type PointerEvent as ReactPointerEvent } from 'react'
import {
  type DocumentMaterialUsage,
  type Lineage,
  type MaterialItem,
  type MaterialPassageLink,
  type Section,
} from '@katib/core'
import { type Cut } from '@/shared/persistence/cutsStore'
import { MaterialsTab } from './MaterialsTab'
import { CutsTab } from './CutsTab'
import { ProjectTree } from './ProjectTree'
import { type NavigatorPanelId, type TreeRow } from './projectTreeModel'

/**
 * The left dock — the NAVIGATOR (ADR 0013, container 1): the browsable lists you jump
 * to, or later drag FROM. Analog: the Scrivener binder / the Premiere project panel.
 *
 * ADR 0023 replaces this dock's four tabs with ONE project tree. The four things the
 * tabs held are all still here, and none of them moved container:
 *
 *   Sections  → the outline, as the tree's own rows under each document
 *   Clips     → "Shorts to cut" rows (the code id stays `reel`; only the word changed)
 *   Cuts      → still its own panel, below the tree — the tray also holds removed
 *               TAKES, which are not sections and have no row shape in a tree
 *   Materials → still its own panel — its rows are editable and are the drag source
 *               for source links, which is exactly why ADR 0013 put them on this side
 *
 * So the tree is the NAVIGATION and the panel is the WORKBENCH: selecting Materials or
 * Cuts fills the panel beneath the tree, and everything else the tree can express it
 * expresses as rows. This is the VS Code sidebar shape (a tree plus a view beneath it),
 * and it keeps the dock at ZERO tabs — comfortably inside ADR 0013's budget of four.
 *
 * The frame (.ed-dock, its header, the resizer) is the same one the Properties dock
 * uses. Collapsible from its header (mirrors View ▸ Show navigator) and resizable from
 * its inline-end edge.
 */
interface NavigatorDockProps {
  onCollapse: () => void
  /** Pointer-drag to resize the dock's width (a progressive enhancement). */
  onResizeStart: (e: ReactPointerEvent) => void

  // The project tree
  rows: readonly TreeRow[]
  treeFocusedId: string | null
  onTreeFocusedIdChange: (id: string) => void
  treeSelectedId: string | null
  expanded: ReadonlySet<string>
  onToggleNode: (id: string) => void
  onActivateNode: (row: TreeRow, moveFocus: boolean) => void
  /** Drag/keyboard reorder inside a reorderable group (the section outline today). */
  onReorderNode: (fromId: string, toId: string) => void
  /** Which list fills the panel under the tree, or null when the tree alone is showing. */
  panel: NavigatorPanelId | null

  // Materials (research kept as a linked sibling of the draft)
  sections: Section[]
  onNavigate: (id: string) => void
  materials: MaterialItem[]
  /** Which sources have made it into the writing, derived from the existing links. */
  materialUsage: DocumentMaterialUsage
  onAddMaterial: () => void
  onEditMaterial: (
    id: string,
    patch: { title?: string; source?: string; body?: string; quotation?: string; rights?: string },
  ) => void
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

/** The plain heading over the panel, so it always says what it is showing. */
const PANEL_LABELS: Record<NavigatorPanelId, string> = {
  materials: 'Materials',
  cuts: 'Cuts',
}

export function NavigatorDock({
  onCollapse,
  onResizeStart,
  rows,
  treeFocusedId,
  onTreeFocusedIdChange,
  treeSelectedId,
  expanded,
  onToggleNode,
  onActivateNode,
  onReorderNode,
  panel,
  sections,
  onNavigate,
  materials,
  materialUsage,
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
        <span className="w-card-title ed-dock-title">Navigator</span>
        <button
          type="button"
          className="ed-dock-collapse"
          aria-label="Hide navigator"
          onClick={onCollapse}
        >
          <CollapseLeftIcon />
        </button>
      </header>

      {/* The tree scrolls itself and keeps its own share of the dock; the panel below
          takes the rest only when there is one, so the tree is full-height otherwise. */}
      <div className="ed-nav-tree">
        <ProjectTree
          rows={rows}
          focusedId={treeFocusedId}
          onFocusedIdChange={onTreeFocusedIdChange}
          selectedId={treeSelectedId}
          expanded={expanded}
          onToggle={onToggleNode}
          onActivate={onActivateNode}
          onReorder={onReorderNode}
        />
      </div>

      {panel && (
        <section className="ed-nav-panel" aria-label={PANEL_LABELS[panel]}>
          <h3 className="w-card-title ed-nav-panel-title">{PANEL_LABELS[panel]}</h3>
          <div className="ed-nav-panel-body">
            {panel === 'materials' && (
              /* Materials reuses the tree's own jump (`onNavigate`) — a linked section
                 is one click from the page it lives on. */
              <MaterialsTab
                materials={materials}
                usage={materialUsage}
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
            {panel === 'cuts' && <CutsTab cuts={cuts} onRestore={onRestoreCut} />}
          </div>
        </section>
      )}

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
