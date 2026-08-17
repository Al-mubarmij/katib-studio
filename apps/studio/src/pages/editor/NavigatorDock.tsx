import { type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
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
import {
  NAVIGATOR_PANELS,
  type NavigatorPanelId,
  type NavigatorSectionId,
  type TreeRow,
} from './projectTreeModel'

/**
 * The left dock — the NAVIGATOR (ADR 0013, container 1): the browsable lists you jump
 * to, or later drag FROM. Analog: the Scrivener binder / the Premiere project panel.
 *
 * ADR 0023 replaced this dock's four tabs with ONE project tree. The four things the
 * tabs held are all still here, and none of them moved container:
 *
 *   Sections  → the outline, as the tree's own rows under each document
 *   Clips     → "Shorts to cut" rows (the code id stays `reel`; only the word changed)
 *   Cuts      → still its own section — the tray also holds removed TAKES, which are
 *               not sections and have no row shape in a tree
 *   Materials → still its own section — its rows are editable and are the drag source
 *               for source links, which is exactly why ADR 0013 put them on this side
 *
 * N2 (ADR 0023 addendum, 2026-08-17) finishes the shape this file's own comment used to
 * claim. It said "the VS Code sidebar shape (a tree plus a view beneath it)", and VS
 * Code's sidebar is not a tree plus ONE view slot: it is a view CONTAINER holding
 * several stacked Views, each with its own header, its own chevron and its own state.
 * So the dock is now a STACK of sections — the tree on top (primary, default open),
 * then Materials and Cuts as real sections — and any number of them can be open at
 * once. That is the right family here because these are COMPLEMENTS, not substitutes:
 * a writer wants the tree open (to see where they are) WHILE Materials is open (to
 * link a source). Tabs, which Scrivener's Collections and Final Cut's three sidebar
 * panes use, are for substitutes, and are deliberately not resurrected here.
 *
 * Two controls, two different acts, both of which the old single panel lacked entirely:
 * the chevron COLLAPSES a section to its header (it stays in the dock), and the × CLOSES
 * it (it leaves the dock, and the tree row that opened it opens it again). The tree has
 * a chevron but no ×: navigation is never something you can lose from in here.
 *
 * Semantics are the WAI-ARIA APG Accordion — a heading holding one button that carries
 * `aria-expanded` and `aria-controls`, over a region labelled by that button — which is
 * the sibling of the APG Tree View pattern the tree itself already follows.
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
  /**
   * Which auxiliary lists are OPEN in the dock. Order here does not matter: sections
   * render in the one declared order (`NAVIGATOR_PANELS`), so the dock reads the same
   * whichever the writer opened first — VS Code's fixed view order, not a stack.
   */
  panels: readonly NavigatorPanelId[]
  /** Which sections are collapsed to their header. Absent means open. */
  collapsedSections: ReadonlySet<NavigatorSectionId>
  /** The chevron: fold a section to its header, or unfold it, in place. */
  onToggleSection: (section: NavigatorSectionId) => void
  /** The ×: take a section out of the dock. Its tree row brings it back. */
  onClosePanel: (panel: NavigatorPanelId) => void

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
  /** Open a Material's own reading surface in the middle (ADR 0031). */
  onOpenMaterial?: (materialId: string) => void
  /** Put a Material in the Centre's companion pane, or take it out (ADR 0031). */
  onReadBeside?: (materialId: string) => void
  /** Which Material is in that pane now, so its row can show a pressed state. */
  besideMaterialId?: string | null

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

/** The same disclosure the tree's rows use, so one dock speaks with one voice. */
function SectionTwisty() {
  return (
    <svg
      className="ed-nav-section__twisty"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
    </svg>
  )
}

/** The plain heading over each section, so it always says what it is showing. */
const SECTION_LABELS: Record<NavigatorSectionId, string> = {
  tree: 'Project',
  materials: 'Materials',
  cuts: 'Cuts',
}

interface DockSectionProps {
  id: NavigatorSectionId
  expanded: boolean
  onToggle: () => void
  /** Absent for the tree: the one section that can be folded but never taken away. */
  onClose?: () => void
  /** How this section shares the column: the tree takes the slack, a panel gives it. */
  variant: 'tree' | 'panel'
  children: ReactNode
}

/**
 * ONE section of the stack, as the APG Accordion has it: a heading whose only content
 * is the toggle button, then the region that button controls.
 *
 * The × sits BESIDE the heading rather than inside it, because a button cannot contain
 * a button and because the heading's accessible name should be the section's name and
 * nothing else. A collapsed region is `hidden`, not merely unstyled, so it leaves the
 * tab order and the screen reader's view with it.
 */
function DockSection({ id, expanded, onToggle, onClose, variant, children }: DockSectionProps) {
  const label = SECTION_LABELS[id]
  const buttonId = `ed-nav-${id}-toggle`
  const regionId = `ed-nav-${id}-region`
  return (
    <section
      className={[
        'ed-nav-section',
        `ed-nav-section--${variant}`,
        expanded ? '' : 'ed-nav-section--collapsed',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="ed-nav-section__head">
        <h3 className="ed-nav-section__heading">
          <button
            type="button"
            id={buttonId}
            className="ed-nav-section__toggle w-card-title"
            aria-expanded={expanded}
            aria-controls={regionId}
            onClick={onToggle}
          >
            <SectionTwisty />
            <span>{label}</span>
          </button>
        </h3>
        {onClose && (
          <button
            type="button"
            className="ed-dock-collapse ed-nav-section__close"
            aria-label={`Close ${label}`}
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        )}
      </div>
      <div
        id={regionId}
        role="region"
        aria-labelledby={buttonId}
        className="ed-nav-section__body"
        hidden={!expanded}
      >
        {children}
      </div>
    </section>
  )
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
  panels,
  collapsedSections,
  onToggleSection,
  onClosePanel,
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
  onOpenMaterial,
  onReadBeside,
  besideMaterialId = null,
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

      {/* The stack. Every open section is here at once, each scrolling its own body;
          when the floors together outgrow the dock, THIS column scrolls, which is what
          keeps a section from being squeezed out of existence at a short height. */}
      <div className="ed-nav-sections">
        <DockSection
          id="tree"
          variant="tree"
          expanded={!collapsedSections.has('tree')}
          onToggle={() => onToggleSection('tree')}
        >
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
        </DockSection>

        {NAVIGATOR_PANELS.filter((panel) => panels.includes(panel)).map((panel) => (
          <DockSection
            key={panel}
            id={panel}
            variant="panel"
            expanded={!collapsedSections.has(panel)}
            onToggle={() => onToggleSection(panel)}
            onClose={() => onClosePanel(panel)}
          >
            {panel === 'materials' ? (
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
                onOpenMaterial={onOpenMaterial}
                onReadBeside={onReadBeside}
                besideMaterialId={besideMaterialId}
              />
            ) : (
              <CutsTab cuts={cuts} onRestore={onRestoreCut} />
            )}
          </DockSection>
        ))}
      </div>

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
