import { type PointerEvent as ReactPointerEvent } from 'react'
import { DEFAULT_WPM, type CheckFinding, type DocTakes, type Format, type MaterialPassageLink, type RangeComment, type ScreenNote, type Section, type StudioDocument } from '@katib/core'
import { FindingsPanel, type OpenPromiseRow } from './FindingsPanel'
import { Resizer } from './Resizer'
import { RhythmTab } from './RhythmTab'
import { TensionStrip } from './TensionStrip'
import { TimelineLanes } from './TimelineLanes'
import { TabPanel, TabStrip, type TabSpec } from './TabStrip'

/**
 * The bottom SHELF (ADR 0013, container 3) — the workspace's missing fourth region,
 * the one every studio tool has: Premiere's timeline, Logic's editors, VS Code's
 * panel. It holds the things that run ALONG the piece, and the jumpable lists of
 * findings — never properties of a selection (those are the right dock's job).
 *
 * Findings is the writing checks as one flat list PLUS the open promises (both are
 * jumpable rows, so they share one home rather than asking for a tab each); Rhythm is
 * the sentence strip, with the opening strip as a second row beneath it. Collapsible
 * (View ▸ Show shelf, ⌘J — VS Code's own panel key), and draggable from its top edge
 * like the side docks.
 *
 * The tab budget is TWO (ADR 0013). That is why both of the strips live in Rhythm and
 * both of the jumpable lists live in Findings: a new reading of the piece arrives as a
 * row or a category inside an existing tab, never as a third tab.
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
  /** The shelf's own height, and its bounds — arrow keys and Home/End resize it too. */
  resizerValue: number
  resizerMin: number
  resizerMax: number
  onResizerChange: (next: number) => void

  // Findings data — the deterministic writing checks.
  findings: CheckFinding[] | null
  onRunChecks: () => void
  onJump: (sectionId: string) => void
  /**
   * The promises still waiting for a payoff (ADR 0015). They sit in Findings as their
   * own category: an open promise is exactly a jumpable row — "you promised this
   * here" — so it belongs in the list that already jumps.
   */
  promises: OpenPromiseRow[]
  comments: RangeComment[]
  onJumpComment: (comment: RangeComment) => void
  sourceLinks?: MaterialPassageLink[]
  onJumpSourceLink?: (link: MaterialPassageLink) => void
  /** Detached quote cards and on-screen text, caller-filtered (C-018). */
  screenNotes?: ScreenNote[]
  onJumpScreenNote?: (note: ScreenNote) => void

  // Rhythm data — the manuscript's sections, read for the sentence strip.
  sections: Section[]
  /** The active format alone declares which existing Timeline lanes appear. */
  format: Format | null
  /** The live document supplies all Timeline lane data; there is no second state model. */
  document: StudioDocument
  /**
   * The alternates, for the Takes lane (N5). They are stored beside the document rather
   * than on it, so they arrive as their own prop — the one lane whose data the document
   * does not carry.
   */
  takes: DocTakes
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
  resizerValue,
  resizerMin,
  resizerMax,
  onResizerChange,
  findings,
  onRunChecks,
  onJump,
  promises,
  comments,
  sourceLinks,
  onJumpSourceLink,
  screenNotes,
  onJumpScreenNote,
  onJumpComment,
  sections,
  format,
  document,
  takes,
}: ShelfProps) {
  return (
    <section className="ed-shelf" aria-label="Shelf">
      <Resizer
        edge="block-start"
        label="Resize shelf"
        value={resizerValue}
        min={resizerMin}
        max={resizerMax}
        onChange={onResizerChange}
        onResizeStart={onResizeStart}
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
          <FindingsPanel
            findings={findings}
            promises={promises}
            comments={comments}
            sourceLinks={sourceLinks}
            onJumpSourceLink={onJumpSourceLink}
            screenNotes={screenNotes}
            onJumpScreenNote={onJumpScreenNote}
            onJumpComment={onJumpComment}
            onRun={onRunChecks}
            onJump={onJump}
          />
        )}
        {activeTab === 'rhythm' && (
          <div className="ed-shelf-rows">
            <RhythmTab sections={sections} />
            <TimelineLanes
              document={document}
              lanes={format?.timelineLanes ?? []}
              onJump={onJump}
              renderCurve={() => <TensionStrip />}
              takes={takes}
              // A card's width is its duration, so the lanes need the Format's own
              // spoken tempo — the same number the status bar's speaking clock uses.
              // A document with no Format falls back to the studio default rather than
              // drawing every card the same, which would silently say "these are all
              // the same length".
              tempoWpm={format?.tempoWpm ?? DEFAULT_WPM}
            />
          </div>
        )}
      </TabPanel>
    </section>
  )
}
