import { type PointerEvent as ReactPointerEvent } from 'react'
import { type CheckFinding, type DocTakes, type FindingDismissal, type FindingDismissalGrain, type Format, type MaterialPassageLink, type ScreenNote, type Section, type ShotListRow, type StudioDocument, type LexiconEntry, type WordsPlace } from '@katib/core'
import { ChevronDownIcon } from '@/shared/icons'
import { FindingsPanel, type OpenPromiseRow } from './FindingsPanel'
import { Resizer } from './Resizer'
import { RhythmTab } from './RhythmTab'
import { TensionStrip } from './TensionStrip'
import { TimelineLanes } from './TimelineLanes'
import { TabPanel, TabStrip } from './TabStrip'
import { SHELF_TABS, type ShelfTab } from './shelfTabs'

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
  /** The size a double-click on the divider puts back. */
  resizerDefault: number
  onResizerChange: (next: number) => void

  // Findings data — the deterministic writing checks.
  findings: CheckFinding[] | null
  /** What this kind of project calls its main document, for the rows that name it (pack data). */
  documentWord: string
  onRunChecks: () => void
  /** Whether the manuscript is predominantly Arabic — turns on Findings' standing line
   *  about what the English-only checks can read (ADR 0163). */
  arabicManuscript?: boolean
  /** Whether this project type's Findings read the whole job (ADR 0193). */
  readsWholeJob?: boolean
  onJump: (sectionId: string) => void
  /** Apply a finding's one correction (ADR 0176) — passed straight to `FindingsPanel`. */
  onFixFinding?: (finding: CheckFinding) => string | null
  /** Add a spelling finding's word to the project's own names and terms (ADR 0186). */
  onAddOwnWord?: (word: string) => void
  /** Set a finding aside at one of its two scopes, and take one back (ADR 0177). */
  onIgnoreFinding?: (finding: CheckFinding, grain: FindingDismissalGrain) => string | null
  dismissals?: readonly FindingDismissal[]
  onRestoreDismissal?: (key: string) => void
  /** A name in two forms (ADR 0257 VD-4), as `FindingsPanel` takes it. */
  terms: readonly LexiconEntry[]
  onGoToPlace: (place: WordsPlace) => void
  onChangeWords: (change: (document: StudioDocument) => StudioDocument) => string | null
  /**
   * The promises still waiting for a payoff (ADR 0015). They sit in Findings as their
   * own category: an open promise is exactly a jumpable row — "you promised this
   * here" — so it belongs in the list that already jumps.
   */
  promises: OpenPromiseRow[]
  sourceLinks?: MaterialPassageLink[]
  onJumpSourceLink?: (link: MaterialPassageLink) => void
  /** Detached quote cards and on-screen text, caller-filtered (C-018). */
  screenNotes?: ScreenNote[]
  onJumpScreenNote?: (note: ScreenNote) => void
  /** Detached shot-list rows, caller-filtered (ADR 0025 addendum). */
  shotRows?: ShotListRow[]
  onJumpShotRow?: (row: ShotListRow) => void
  /** Structural search's two condition sets (ADR 0079, IDE-007) — `sections`/`format`
   *  below already carry the rest of what the query needs. */
  noMaterialSectionIds?: ReadonlySet<string>
  noTranslationSectionIds?: ReadonlySet<string>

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
  /**
   * The ONE resolved, pace-aware spoken tempo (ADR 0042 §3), threaded from EditorPage.
   * A Timeline card's width IS its duration, so it must count at the same pace the rest
   * of the studio does — the writer's own, if they set one. The Shelf never re-derives it
   * from the bare Format clock, which is exactly the drift that made the cards count at
   * 150 while the status bar already honoured the writer.
   */
  timelineTempoWpm: number
}

/** The dock's own id, which its divider names as the pane it sizes (`aria-controls`). */
const SHELF_ID = 'ed-shelf'

export function Shelf({
  activeTab,
  onTabChange,
  onCollapse,
  onResizeStart,
  resizerValue,
  resizerMin,
  resizerMax,
  resizerDefault,
  onResizerChange,
  findings,
  documentWord,
  onRunChecks,
  arabicManuscript,
  readsWholeJob,
  onJump,
  onFixFinding,
  onAddOwnWord,
  onIgnoreFinding,
  dismissals,
  onRestoreDismissal,
  terms,
  onGoToPlace,
  onChangeWords,
  promises,
  sourceLinks,
  onJumpSourceLink,
  screenNotes,
  onJumpScreenNote,
  shotRows,
  onJumpShotRow,
  sections,
  format,
  document,
  takes,
  timelineTempoWpm,
  noMaterialSectionIds,
  noTranslationSectionIds,
}: ShelfProps) {
  return (
    <section id={SHELF_ID} className="ed-shelf" aria-label="Shelf">
      <Resizer
        edge="block-start"
        label="Resize shelf"
        value={resizerValue}
        min={resizerMin}
        max={resizerMax}
        defaultValue={resizerDefault}
        controls={SHELF_ID}
        onChange={onResizerChange}
        onResizeStart={onResizeStart}
      />

      {/* The panel convention: the tab strip IS the header, with the panel's own
          controls at its trailing edge — no second title bar to repeat the tabs. */}
      <header className="ed-shelf-head">
        <TabStrip container="Shelf" tabs={SHELF_TABS} active={activeTab} onChange={onTabChange} />
        <button
          type="button"
          className="ed-dock-collapse"
          aria-label="Hide shelf"
          onClick={onCollapse}
        >
          <ChevronDownIcon />
        </button>
      </header>

      <TabPanel container="Shelf" active={activeTab}>
        {activeTab === 'findings' && (
          <FindingsPanel
            findings={findings}
            documentWord={documentWord}
            promises={promises}
            sourceLinks={sourceLinks}
            onJumpSourceLink={onJumpSourceLink}
            screenNotes={screenNotes}
            onJumpScreenNote={onJumpScreenNote}
            shotRows={shotRows}
            onJumpShotRow={onJumpShotRow}
            onRun={onRunChecks}
            onJump={onJump}
            onFix={onFixFinding}
            onAddOwnWord={onAddOwnWord}
            onIgnore={onIgnoreFinding}
            dismissals={dismissals}
            onRestoreDismissal={onRestoreDismissal}
            names={{ document, terms, onGoToPlace, onChange: onChangeWords }}
            arabicManuscript={arabicManuscript}
            readsWholeJob={readsWholeJob}
            structuralSearch={
              noMaterialSectionIds && noTranslationSectionIds
                ? {
                    sections,
                    format,
                    noMaterialSectionIds,
                    noTranslationSectionIds,
                  }
                : undefined
            }
          />
        )}
        {activeTab === 'rhythm' && (
          <div className="ed-shelf-rows">
            <RhythmTab sections={sections} />
            <TimelineLanes
              document={document}
              lanes={format?.timelineLanes ?? []}
              onJump={onJump}
              onGoToWords={({ sectionId, start, end }) => onGoToPlace({ documentId: document.id, sectionId, field: 'body', start, end })}
              renderCurve={() => <TensionStrip />}
              takes={takes}
              // A card's width IS its duration, so it counts at the ONE resolved,
              // pace-aware tempo threaded from EditorPage (ADR 0042 §3) — the same number
              // the status bar, prompter, Reels, Packaging and Deliverables all use,
              // including the writer's own pace. Re-deriving it here from the bare Format
              // clock was the drift that made these cards count at 150 alone.
              tempoWpm={timelineTempoWpm}
              // The ladder the Format declares, for the Awareness lane's rung labels
              // (ADR 0216). Undefined on every Format that declares none, which is every
              // Format but the sales page.
              ladderId={format?.sectionLadderId}
              format={format}
            />
          </div>
        )}
      </TabPanel>
    </section>
  )
}
