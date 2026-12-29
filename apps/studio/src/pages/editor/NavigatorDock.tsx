import { Suspense, lazy, type ComponentType, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { type Cut } from '@/shared/persistence/cutsStore'
import { type KebabMenu } from '@/shared/overflowCollapse'
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '@/shared/icons'
import { ProjectTree, type ProjectTreeProps } from './ProjectTree'
import { Resizer } from './Resizer'
import {
  NAVIGATOR_PANELS,
  treeSelectionFor,
  type NavigatorPanelId,
  type NavigatorSectionId,
  type TreeRow,
} from './projectTreeModel'

// Cuts, fetched when the writer shows the panel (View ▸ Cuts), as the right dock's Comments and
// Craft are: nothing of it is on screen before (ADR 0129).
const CutsTab = lazy(() => import('./CutsTab').then((m) => ({ default: m.CutsTab })))

/**
 * The left dock — the NAVIGATOR (ADR 0013, container 1): the browsable lists you jump
 * to, or later drag FROM. Analog: the Scrivener binder / the Premiere project panel.
 *
 * ADR 0023 replaced this dock's four tabs with ONE project tree. Of the four things the
 * tabs held, three are still here:
 *
 *   Sections  → the outline, as the tree's own rows under each document
 *   Clips     → "Shorts to cut" rows (the code id stays `reel`; only the word changed)
 *   Cuts      → still its own section — the tray also holds removed TAKES, which are
 *               not sections and have no row shape in a tree
 *
 * Materials is the fourth, and ADR 0040's second addendum removed it from this dock
 * outright — not just its edit form (the first Addendum's own move), the SECTION
 * itself. No surveyed tool keeps a second sidebar research list beside its tree
 * (Scrivener has the Binder, VS Code the Explorer — one list each), so the tree's own
 * Materials branch (`ProjectTree.tsx`) is now the one list: it carries the used/unused
 * mark on each source row, and an "Add material" action on its own branch header. A
 * saved layout still naming `'materials'` in `navigatorPanels` reads forward as absent
 * (`isNavigatorPanel`, `EditorPage.tsx`) rather than crashing or reviving the section.
 *
 * N2 (ADR 0023 addendum, 2026-08-17) gave this dock the shape its own comment used to
 * only claim. It said "the VS Code sidebar shape (a tree plus a view beneath it)", and
 * VS Code's sidebar is not a tree plus ONE view slot: it is a view CONTAINER holding
 * several stacked Views, each with its own header, its own chevron and its own state.
 * So the dock is a STACK of sections — the tree on top (primary, default open), then
 * whatever panels are open, and any number of them can be open at once. Only Cuts
 * remains a panel after ADR 0040's second addendum; the stack shape stays regardless,
 * since a panel could rejoin it with no change here.
 *
 * Two controls, two different acts: the chevron COLLAPSES a section to its header (it
 * stays in the dock), and the × CLOSES it (it leaves the dock, and the tree row that
 * opened it opens it again). The tree has a chevron but no ×: navigation is never
 * something you can lose from in here.
 *
 * Semantics are the WAI-ARIA APG Accordion — a heading holding one button that carries
 * `aria-expanded` and `aria-controls`, over a region labelled by that button — which is
 * the sibling of the APG Tree View pattern the tree itself already follows.
 *
 * The frame (.ed-dock, its header, the resizer) is the same one the Properties dock
 * uses. Collapsible from its header (mirrors View ▸ Show navigator) and resizable from
 * its inline-end edge.
 *
 * UNDER 840 (`touch`, ADR 0247 points 1 and 8) the dock is the phone's project screen or the
 * tablet's sidebar, and the screen's top bar holds what its header did: the project's title
 * on a phone, the sidebar button on a tablet. So the header, the tree's own fold heading and
 * the divider stand down (the tablet's divider is the desk's, from 840:
 * `the-tablet-sidebar-and-split-layouts.md`, element 5); the panels keep their sections.
 *
 * Precedent: research/view-switchers-and-window-chrome.md — the dock-chrome and
 * panel-cluster conventions (VS Code, Xcode, Final Cut Pro) this dock's frame and
 * collapse/close controls transcribe, beside the Explorer/Binder tree cited above.
 */
interface NavigatorDockProps {
  /** Under 840: the phone's project screen or the tablet's sidebar (the head comment). */
  touch?: boolean
  /** What the project's type puts in place of the dock's own name and header (`TypeParts.Sidebar`), and
   *  whether the project's tree still stands under it. */
  Own?: ComponentType
  tree?: boolean
  /** A tablet's sidebar head: the project's name and its More (the tablet design's Part 4.3). */
  head?: ReactNode
  /**
   * A tablet's sidebar opened over the page, where the Inspector stands and the page cannot
   * keep its line beside both (`reference/tablet-navigation-design-2026-10-16.md`): the same
   * sidebar, laid over the page's leading edge with the overlay's shadow, and no divider, since
   * it is there for one pick. The page owns the dim, the inert page behind and Escape.
   */
  overPage?: boolean
  /** Whether the divider is drawn: on the desk and on a tablet, never on a phone's screen. */
  resizes?: boolean
  /** A tablet's tree takes a held finger through this ref (the tablet design's Part 4.3). */
  treeHold?: (element: HTMLElement | null) => void | (() => void)
  onCollapse: () => void
  /** Pointer-drag to resize the dock's width. */
  onResizeStart: (e: ReactPointerEvent) => void
  /** The dock's own width, and its bounds — arrow keys and Home/End resize it too. */
  resizerValue: number
  resizerMin: number
  resizerMax: number
  /** The width a double-click on the divider puts back. */
  resizerDefault: number
  onResizerChange: (next: number) => void

  /** The field over a long tree (`folders/findPage.tsx`). */
  find?: ReactNode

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
  /** A page or a folder moved (`ProjectTreeProps.onArrange`). */
  onArrangeNode: ProjectTreeProps['onArrange']
  /** A material's row lifted to link a section (`ProjectTreeProps.onDragMaterial`). */
  onDragMaterial?: ProjectTreeProps['onDragMaterial']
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
  /**
   * The tree's own Materials-branch "+" (ADR 0040 second addendum): a menu button whose
   * menu, the ways a material comes in, the page owns (ADR 0244 §2). Threaded straight
   * through to `ProjectTree`, which is the only thing here that knows which row carries
   * `addAction`.
   */
  addMaterialMenu: KebabMenu
  /** The open document's name as a field in its row (`ProjectTree`'s own prop). */
  renaming?: ProjectTreeProps['renaming']

  // Cuts (removed sections, kept so nothing is lost)
  cuts: Cut[]
  /** One of them to show, asked for from Find in project. */
  shownCut?: { id: string } | null
  /** Put a cut back; why it could not come back, for its row in the tray, or null. */
  onRestoreCut: (cutId: string) => string | null
}

/** The same disclosure the tree's rows use, so one dock speaks with one voice. */
function SectionTwisty() {
  return <ChevronRightIcon className="ed-nav-section__twisty" />
}

/** The plain heading over each section, so it always says what it is showing. */
const SECTION_LABELS: Record<NavigatorSectionId, string> = {
  tree: 'Project',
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

/** The dock's own id, which its divider names as the pane it sizes (`aria-controls`). */
export const NAVIGATOR_ID = 'ed-navigator'

export function NavigatorDock({
  touch = false,
  Own,
  tree: showsTree = true,
  head,
  overPage = false,
  resizes = !touch,
  treeHold,
  onCollapse,
  onResizeStart,
  resizerValue,
  resizerMin,
  resizerMax,
  resizerDefault,
  onResizerChange,
  find,
  rows,
  treeFocusedId,
  onTreeFocusedIdChange,
  treeSelectedId,
  expanded,
  onToggleNode,
  onActivateNode,
  onReorderNode,
  onArrangeNode,
  onDragMaterial,
  panels,
  collapsedSections,
  onToggleSection,
  onClosePanel,
  addMaterialMenu,
  renaming,
  cuts,
  shownCut,
  onRestoreCut,
}: NavigatorDockProps) {
  const tree = (
    <ProjectTree
      rows={rows}
      focusedId={treeFocusedId}
      onFocusedIdChange={onTreeFocusedIdChange}
      // The writer's last tree click, UNLESS the surface now showing has no row
      // of its own (Hand off — F6, C-044): then the previous row would keep
      // reading as selected for a page it no longer names (P10, ADR 0096).
      selectedId={treeSelectionFor(rows, treeSelectedId)}
      expanded={expanded}
      onToggle={onToggleNode}
      onActivate={onActivateNode}
      onReorder={onReorderNode}
      onArrange={onArrangeNode}
      onDragMaterial={onDragMaterial}
      addMaterialMenu={addMaterialMenu}
      renaming={renaming}
    />
  )
  return (
    <aside id={NAVIGATOR_ID} className={overPage ? 'ed-dock ed-dock--left ed-dock--over-page' : 'ed-dock ed-dock--left'} aria-label="Navigator">
      {Own ? (
        // A finger held on a row asks for its menu here as in the tree.
        <div className="ed-dock-own" ref={treeHold}>
          <Own />
        </div>
      ) : touch ? head : (
        <header className="ed-dock-head">
          <span className="w-card-title ed-dock-title">Navigator</span>
          <button
            type="button"
            className="ed-dock-collapse"
            aria-label="Hide navigator"
            onClick={onCollapse}
          >
            <ChevronLeftIcon />
          </button>
        </header>
      )}

      {/* The stack. Every open section is here at once, each scrolling its own body;
          when the floors together outgrow the dock, THIS column scrolls, which is what
          keeps a section from being squeezed out of existence at a short height. */}
      {showsTree ? <div className="ed-nav-sections">
        {touch ? (
          <section className="ed-nav-section ed-nav-section--tree">
            <div className="ed-nav-section__body" ref={treeHold}>
              {find}
              {tree}
            </div>
          </section>
        ) : (
          <DockSection
            id="tree"
            variant="tree"
            expanded={!collapsedSections.has('tree')}
            onToggle={() => onToggleSection('tree')}
          >
            {find}
            {tree}
          </DockSection>
        )}

        {NAVIGATOR_PANELS.filter((panel) => panels.includes(panel)).map((panel) => (
          <DockSection
            key={panel}
            id={panel}
            variant="panel"
            expanded={!collapsedSections.has(panel)}
            onToggle={() => onToggleSection(panel)}
            onClose={() => onClosePanel(panel)}
          >
            <Suspense fallback={null}>
              <CutsTab cuts={cuts} shown={shownCut} onRestore={onRestoreCut} />
            </Suspense>
          </DockSection>
        ))}
      </div> : null}

      {!resizes ? null : (
        <Resizer
          edge="end"
          label="Resize navigator"
          value={resizerValue}
          min={resizerMin}
          max={resizerMax}
          defaultValue={resizerDefault}
          controls={NAVIGATOR_ID}
          onChange={onResizerChange}
          onResizeStart={onResizeStart}
        />
      )}
    </aside>
  )
}
