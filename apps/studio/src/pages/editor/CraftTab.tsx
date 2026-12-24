import {
  Suspense,
  lazy,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import {
  ACT_CHOICES,
  DEFAULT_ACTS,
  actRuler,
  activeConstraint,
  beatMarked,
  briefField,
  hasSceneCard,
  markedBeatCount,
  markedStepCount,
  projectTypeIdOf,
  resurfacedFrom,
  resurfacedLine,
  scaffoldStepMarked,
  sectionOptions,
  slotMemory,
  sceneCard,
  sparkOf,
  takePreview,
  worriesOf,
  wordingRulesOf,
  type ActiveConstraint,
  type ConstraintId,
  type ConstraintValue,
  type IdeaQuestionSetId,
  type Section,
  type WordingRule,
  chromeCount,
} from '@katib/core'
// Its own path, not the barrel: the barrel sits in the entry chunk, and this module
// joins its catalogues at module scope, so re-exported there its credits ride in the
// first file a writer downloads (ADR 0187 §9).
import {
  BEAT_SHEET,
  CONSTRAINT_KINDS,
  craftInstrument,
  craftTemplate,
  type ConstraintSpec,
  type CraftTemplate,
} from '@katib/core/craftCatalogue'
// Its own path too, and for the same reason ADR 0187 §9 gives above: the copy-scaffold
// catalogue's credits and step notes belong in this drawer's chunk, not in the first
// file a writer downloads (ADR 0192).
import {
  awarenessMove,
  copyScaffold,
  copyScaffoldSuits,
  sophisticationMove,
  type CopyScaffold,
  type LadderChoice,
} from '@katib/core/copyScaffolds'
import { craftProfileFor, projectTypeFor } from '@katib/packs'
import { Bidi, cn, autoDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage, type KeyValueStore } from '@/shared/persistence/studioStorage'
import { SAVE_LINE_WHY } from '@/shared/commandFacts'
import { useWrites } from '@/shared/projectLimit'
import { selectedText, useHasSelectedText } from '@/shared/selection'
import { Tooltip } from '@/shared/Tooltip'
import { ChipRadioGroup } from './ChipRadioGroup'
import { CraftCardBox } from './CraftCardBox'
import { tabButtonId, tabPanelId, TabStrip, type TabSpec } from './TabStrip'
import './craft.css'

/**
 * The CRAFT drawer — the third and last tab of the right dock (ADR 0013 budget: ≤3,
 * and this fills it). Roadmap Phase 3: "structure templates (plain, attributed names)
 * · idea prompts (one small engine) · your saved-lines memory with gentle resurfacing"
 * — which is exactly the three things inside it: Method · Ideate · Memory.
 *
 * THE POSTURE (Charter principle 6, and the reason this is a drawer and not a wizard):
 * craft is OPTIONAL, PULL-ONLY and POST-HOC. Nothing in here appears until the writer
 * opens it and picks something; nothing rewrites, scores or grades a word of their
 * prose; and nothing nags — the memory has no badge and no unread count, because a
 * line you saved is not a task.
 *
 * THE IP LINE (ADR 0004, hard): every method is named plainly and credited in a
 * caption underneath. No trademarked or branded method title appears anywhere a writer
 * can read it — not as a name, not as a beat, not in help text. The beat names live in
 * `@katib/core`'s `craft.ts` and Ideate's catalogue in its `ideaSets.ts`, where a test
 * enforces it.
 *
 * WHAT IS IN THIS FILE, since ADR 0180: Method and Memory, and the drawer's own tab
 * strip and remembered view. Ideate is a module of its own, reached through
 * `React.lazy` below, so its nineteen named sets are downloaded when a writer opens
 * that tab rather than when the app starts.
 *
 * Precedent: research/craft-assistant-panels.md — Method and Ideate transcribe
 * Sudowrite's Brainstorm/Story Bible panels. Memory's own precedent (a bookmarks/
 * reading-list pattern — Safari Reading List, Pocket) is named in that entry but not
 * yet independently checked; flagged there for a follow-up pass, not claimed as grounded.
 * Memory's SCOPED pool (ADR 0194) is grounded separately, in
 * research/ideation-and-thinking-tools.md §C, which names a scoped pool as one of the
 * two mechanisms real gentle-resurfacing implementations ship that this studio did not.
 *
 * THE FOUR RECLAIMED INSTRUMENTS (ADR 0187) join the three tabs rather than adding a
 * fourth, because each already belongs to one of them: the constraint family is a
 * named, credited way of working laid over the piece, which is what Method's picker
 * has always held; the obvious takes are a ritual over the SUBJECT, which is Ideate's
 * own job; and "why you started" and the parked worries are things set down beside the
 * piece to be read later, which is Memory's.
 *
 * Precedent for those three, all in research/craft-instruments-spark-worry-constraint-obvious.md
 * (2026-09-04): the notes-kept-outside-the-manuscript form is Scrivener's Inspector
 * Document Notes and Ulysses' Material Sheets; the one-line capture that does not stop
 * the work is Cirillo's pomodoro interruption sheet and FigJam's first-party Parking Lot
 * template; and the constraint surface's posture — flag the crossing, never block the
 * keystroke — is transcribed from the Up-Goer Five Text Editor, which marks disallowed
 * words as you type and lets you type them. Two mechanics that pass had NO precedent and
 * the entry says so with what was searched: freezing a note against the writer's own
 * edits (only Notion's generic, reversible page lock), and pinning an obvious take as
 * "TAKEN" (no ideation tool ships a claimed/off-limits state) — neither ships here.
 *
 * Precedent for the WORDING RULES in that same rack (ADR 0227), both recorded with their
 * form in research/copywriting-discovery-reviewers-eye-and-adjacent-trades.md, so this is
 * a transcription rather than a claim: F8 is Vale (vale.sh, plus Google's and Microsoft's
 * published styles), where one rule is a small record matching a pattern and a style is a
 * named folder of related rules, and a style's rules over a document give "a list of
 * flagged spans with the rule that fired", binary or a severity, never a score. F20 is
 * ASD-STE100, the older and larger case of the same shape: ~900 approved words, one
 * meaning each, 53 rules, checked mechanically by Boeing's own Simplified English
 * Checker, "entirely mechanical, plain pass/fail against a fixed list — no score". The
 * rule's upkeep is research/copywriting-discovery-the-copywriters-day.md F22, whose
 * living guide carries "changes that carry a date and the REASON for the change, not just
 * the new text" — this rule's reason field and its date — and F27, where the guide a
 * client does not have is written small, inside the first job, which is the size shipped
 * here.
 *
 * Ideate's fourth card, the named ways into a subject, has NO software precedent to
 * transcribe and that is a checked finding, not an omission:
 * research/ideation-and-thinking-tools.md §R found no mainstream writing editor
 * shipping a non-AI prompt deck at all, and §E found no tool anywhere shipping the
 * topics or stasis theory as a control. Its form is transcribed from the traditions
 * themselves, cited per set in `ideaSets.ts`; it reuses this file's own already-checked
 * picker shape (ADR 0046) rather than inventing a second one. The same holds for the
 * sets added by ADR 0180: research/idea-generation-methods.md checked the one product
 * the owner pointed at (a web catalogue of numbered tools run one at a time against a
 * brief) and found its craft to be classical rhetoric and 20th-century method
 * literature under new names, so what is transcribed there is those older traditions
 * with their own sources, never that product's wording.
 */

type CraftSubTab = 'method' | 'ideate' | 'memory'

const SUB_TABS: TabSpec<CraftSubTab>[] = [
  { id: 'method', label: 'Method' },
  { id: 'ideate', label: 'Ideate' },
  { id: 'memory', label: 'Memory' },
]

/**
 * IDEATE ARRIVES WHEN IT IS ASKED FOR (ADR 0180, holding ADR 0129's budgets).
 *
 * Ideate's nineteen named ways into a subject are the largest single body of text in
 * the drawer, and two of the three sub-tabs never show them. So the panel is its own
 * module behind `React.lazy` — the same re-map to a default export that `AppShell`
 * uses for the editor and the Help window (ADR 0130) — and the catalogue is
 * downloaded when a writer first opens the Ideate tab, not when the app starts. Its
 * chunk carries its own budget row; it is excluded from the total a writer loads by
 * using the studio precisely BECAUSE most sessions never fetch it.
 *
 * The two things that make the split real, and that a later edit could quietly undo:
 * nothing eagerly imported here may name a value from `@katib/core`'s `ideaSets.ts`
 * (which is why `isQuestionSetId` below no longer reads the catalogue), and the
 * panel's own module may not import back into this one. `scriptExportRoutes.test.ts`
 * holds the budget rows; `craftQuestions.test.tsx` holds the seam.
 */
const IdeatePanel = lazy(() =>
  import('./IdeatePanel').then((m) => ({ default: m.IdeatePanel })),
)
/* Copying rules from another project (ADR 0257 VD-17), fetched when the rack is opened. A part that
   could not be fetched leaves its button out and the rack as it is. */
const CopyRules = lazy(() => import('./CopyRules').catch(() => ({ default: () => null })))

/* ---- the drawer's own small view state ---------------------------------- */
/* Which sub-tab is showing, which template is open and how many acts the ruler is
   drawn in are VIEW choices, not document data — so they are remembered the same way
   the panel layout is (one localStorage key, best-effort, never throws). Coming back
   to the drawer should find it as you left it. */

const VIEW_KEY = 'katib.craft.v1'

/** What Method has open: one of its templates, the constraint rack, or the picker. */
/* One of the project type's declared methods, or the constraint rack. A plain string
   since ADR 0192: which methods exist for a project is DATA on its type, so this file
   no longer holds a closed union of them. */
type MethodPanelId = string

export interface CraftView {
  sub: CraftSubTab
  template: MethodPanelId | null
  acts: number
  /** Which named question set is open in Ideate, if any — the same kind of choice
   *  as `template`, remembered the same way. */
  questions: IdeaQuestionSetId | null
}

const DEFAULT_VIEW: CraftView = {
  sub: 'method',
  template: null,
  acts: DEFAULT_ACTS,
  questions: null,
}

const isSubTab = (v: unknown): v is CraftSubTab => SUB_TABS.some((t) => t.id === v)
/* Deliberately NOT checked against a catalogue: the row a writer left open may belong to
   a project type this window is not showing, and an id that names no method opens the
   picker — exactly where a writer with a stale id wants to be. */
const isTemplateId = (v: unknown): v is MethodPanelId => typeof v === 'string'
/* Which set was open is remembered as a plain string, deliberately NOT checked
   against the catalogue: reading `IDEA_QUESTION_SETS` here would pull the whole of it
   back into the always-loaded bundle and undo the split above. Nothing is risked by
   the looser check — the panel looks the id up when it mounts, and an id that names
   no set opens the picker, which is exactly where a writer with a stale id wants to
   be. */
const isQuestionSetId = (v: unknown): v is IdeaQuestionSetId => typeof v === 'string'

export function readCraftView(viewState: KeyValueStore): CraftView {
  try {
    const raw = viewState.get(VIEW_KEY)
    if (!raw) return DEFAULT_VIEW
    const parsed = JSON.parse(raw) as Record<string, unknown>
    return {
      sub: isSubTab(parsed.sub) ? parsed.sub : DEFAULT_VIEW.sub,
      template: isTemplateId(parsed.template) ? parsed.template : null,
      acts:
        typeof parsed.acts === 'number' && ACT_CHOICES.includes(parsed.acts as 2 | 3 | 4 | 5)
          ? parsed.acts
          : DEFAULT_ACTS,
      questions: isQuestionSetId(parsed.questions) ? parsed.questions : null,
    }
  } catch {
    return DEFAULT_VIEW
  }
}

export function writeCraftView(view: CraftView, viewState: KeyValueStore): void {
  // A blocked or full localStorage must never break the drawer — this is only a
  // convenience, and the default view is always usable (`viewState.set` itself is
  // already best-effort, see `shared/persistence/studioStorage.ts`).
  viewState.set(VIEW_KEY, JSON.stringify(view))
}

/** A percentage, said the way a writer reads it: "at 50%" or "50–75%". */
const positionLabel = (at: number, to?: number): string =>
  to === undefined ? `at ${at}%` : `${at}–${to}%`

/** "12 Feb" — plain and short; the list is browsed, not audited. */
function whenSaved(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
}


/* ========================================================================== */
/* METHOD — the structure templates                                           */
/* ========================================================================== */

/**
 * One row of the Method picker, whichever catalogue it came from.
 *
 * Two catalogues meet here — the story structures in core's `craft.ts` and the published
 * copy structures in its `copyScaffolds.ts` — and the picker draws them the same way
 * because they ARE the same thing to a writer: a named, credited method laid over the
 * piece. `scaffold` is set only for the second, and only so the row can be asked whether
 * a source says it suits the rung chosen on the brief.
 */
export interface MethodRow {
  id: string
  name: string
  summary: string
  attribution: string
  scaffold: CopyScaffold | null
}

/**
 * The rows this project type declares, in the order the picker shows them (ADR 0192).
 *
 * The LIST is the project type's, by way of its craft profile — so a campaign is offered
 * the published copy structures and a video project the story ones, and neither is
 * offered the other's. An id no catalogue resolves is skipped rather than drawn as a row
 * that opens onto nothing, the rule the Format pack's leaf ids follow.
 *
 * The ORDER is the profile's, with one stable move: the sheets a published source says
 * suit the rung chosen on the brief come first. Nothing is hidden and nothing is greyed
 * — a writer who wants the fourth sheet finds it where it always was — and with nothing
 * chosen, or a rung nothing is claimed for, the profile's own order is what shows.
 */
export function methodRows(methodIds: readonly string[], choice: LadderChoice): MethodRow[] {
  const rows: MethodRow[] = []
  for (const id of methodIds) {
    const template: CraftTemplate | null = craftTemplate(id)
    if (template) {
      rows.push({ ...template, scaffold: null })
      continue
    }
    const scaffold = copyScaffold(id)
    if (scaffold) rows.push({ ...scaffold, scaffold })
  }
  const suits = (row: MethodRow): boolean =>
    row.scaffold !== null && copyScaffoldSuits(row.scaffold, choice)
  const first = rows.filter(suits)
  return first.length === 0 ? rows : [...first, ...rows.filter((row) => !suits(row))]
}

/**
 * What the published doctrine says the copy has to do, given the two rungs chosen on the
 * brief. One line each, with its source under it.
 *
 * A restatement of a source, sitting where the writer is choosing a method — never a
 * reading of the writing and never a verdict on it (ADR 0004). Nothing shows until the
 * writer has chosen a rung, which is the drawer's own pull-only posture: an empty brief
 * leaves this space empty.
 */
export function LadderNote({ choice }: { choice: LadderChoice }) {
  const rungs = [awarenessMove(choice.awareness), sophisticationMove(choice.sophistication)]
    .filter((rung) => rung !== null)
  if (rungs.length === 0) return null
  return (
    <div className="ed-craft-ladder">
      {rungs.map((rung) => (
        <p key={rung.move} className="ed-craft-ladder-rung">
          <span className="w-value ed-craft-ladder-move">{rung.move}</span>
          <span className="w-meta ed-craft-ladder-basis">{rung.basis}</span>
        </p>
      ))}
    </div>
  )
}

/**
 * A copy scaffold — a checklist, the same instrument the story sheet below is. The step
 * names are the formula's own generic words and the credit is a caption under the title,
 * never part of it (ADR 0004). Ticking one is an ordinary undoable edit on the document,
 * and nothing anywhere reads the ticks back against the writing.
 */
function CopyScaffoldSheet({ scaffold }: { scaffold: CopyScaffold }) {
  const edits = useWrites()
  const { activeDocument, toggleScaffoldStep } = useStudio()
  if (!activeDocument) return null
  const stepIds = scaffold.steps.map((step) => step.id)
  const done = markedStepCount(activeDocument, scaffold.id, stepIds)

  return (
    <>
      <p className="w-meta ed-craft-count">
        {done} of {scaffold.steps.length} ticked
      </p>
      <ul className="ed-craft-beats">
        {scaffold.steps.map((step) => (
          <li key={step.id} className="ed-craft-beat">
            <label className="ed-craft-beat-label" {...edits.around}>
              <input
                type="checkbox"
                className="ed-craft-beat-box"
                checked={scaffoldStepMarked(activeDocument, scaffold.id, step.id)}
                {...edits.tick(() => toggleScaffoldStep(scaffold.id, step.id, stepIds))}
              />
              <span className="ed-craft-beat-body">
                <span className="w-value ed-craft-beat-name">{step.name}</span>
                <span className="w-note ed-craft-beat-note">{step.note}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </>
  )
}

/**
 * The picker. Plain names, with the credit as a caption underneath — the ADR 0004
 * shape used everywhere else in this app (a role marker shows the Format's human
 * label, never the internal id).
 */
export function TemplatePicker({
  rows,
  choice,
  onOpen,
}: {
  rows: readonly MethodRow[]
  choice: LadderChoice
  onOpen: (id: MethodPanelId) => void
}) {
  return (
    <>
      {/* No lede here: "pick one, nothing here changes a word of your page" restated the
          Craft drawer's own umbrella promise a level down, and "more methods join this
          list" was a roadmap note rather than a description of anything on screen — Help
          content is not a place to promise a future feature (ADR 0034's own "not
          included, deliberately" list). The umbrella promise is stated once, on the Help
          "craft" page, and asserted in helpContent.test.ts
          (research/view-headers-and-standing-explainers.md, 2026-08-21 census). */}
      <LadderNote choice={choice} />
      <ul className="ed-craft-picker">
        {rows.map((row) => (
          <li key={row.id}>
            <button type="button" className="ed-craft-pick" onClick={() => onOpen(row.id)}>
              <span className="w-row-title ed-craft-pick-name">{row.name}</span>
              <span className="w-note ed-craft-pick-summary">{row.summary}</span>
              <span className="w-meta ed-craft-pick-credit">{row.attribution}</span>
            </button>
          </li>
        ))}
        {/* The constraint rack is the fourth row and not a fourth TAB: it is a named,
            credited way of working laid over the piece, which is what every row above it
            already is (ADR 0187). Its credits are per constraint, so the row itself
            carries none — the only difference from the three above. */}
        <li>
          <button type="button" className="ed-craft-pick" onClick={() => onOpen('constraints')}>
            <span className="w-row-title ed-craft-pick-name">Constraints</span>
            <span className="w-note ed-craft-pick-summary">
              Rules you set yourself for this piece. Nothing is blocked; where the writing
              crosses one, Findings says so.
            </span>
          </button>
        </li>
      </ul>
    </>
  )
}

/**
 * The act-structure ruler — a READ-ONLY overlay. It measures the piece in words and
 * says which section each act break lands in. It stores nothing and changes nothing,
 * so trying a five-act ruler on an essay costs exactly nothing.
 */
function ActRulerView({ acts, onActs }: { acts: number; onActs: (n: number) => void }) {
  const { activeDocument } = useStudio()
  if (!activeDocument) return null
  const view = actRuler(activeDocument, acts)
  const titleOf = (id: string | null): string => {
    if (!id) return ''
    const found = view.sections.find((s) => s.id === id)
    return found?.title.trim() || 'Untitled section'
  }

  return (
    <>
      <ChipRadioGroup
        legend="Acts"
        name="craft-acts"
        className="ed-craft-seg"
        optionClassName="ed-craft-seg-btn"
        options={ACT_CHOICES.map((n) => ({ id: String(n), label: `${n} acts` }))}
        value={String(acts)}
        onChange={(id) => onActs(Number(id))}
      />

      {view.totalWords === 0 ? (
        <p className="w-empty ed-insp-empty">
          Nothing written yet. The ruler measures words, so it has nothing to measure.
        </p>
      ) : (
        <>
          <div
            className="ed-craft-ruler"
            role="img"
            aria-label={`${view.sections.length} sections with ${acts} acts marked`}
          >
            {view.sections.map((s) => (
              <span
                key={s.id}
                className="ed-craft-ruler-span"
                style={{ '--ed-span': `${Math.max(0, s.endPct - s.startPct)}%` } as CSSProperties}
                title={`${s.title.trim() || 'Untitled section'} — ${chromeCount(s.words)} words`}
              />
            ))}
            {view.markers.map((m) => (
              <span
                key={m.label}
                className="ed-craft-ruler-mark"
                style={{ '--ed-at': `${m.at}%` } as CSSProperties}
                aria-hidden="true"
              />
            ))}
          </div>

          <ul className="ed-craft-rows">
            <li className="ed-craft-row">
              <span className="w-label ed-craft-row-key">Act 1</span>
              <span className="w-value ed-craft-row-val">starts the piece</span>
            </li>
            {view.markers.map((m) => (
              <li key={m.label} className="ed-craft-row">
                <span className="w-label ed-craft-row-key">{m.label}</span>
                <span className="w-value ed-craft-row-val">
                  {m.sectionId ? (
                    <>
                      at {m.at}% — inside <Bidi>{titleOf(m.sectionId)}</Bidi>
                    </>
                  ) : (
                    `at ${m.at}%`
                  )}
                </span>
              </li>
            ))}
          </ul>
          {/* "The ruler is a way of looking — it never moves anything" removed: the same
              promise the Craft drawer already states once (Help "craft" page), so only
              the live value stays here. */}
          <p className="w-note ed-craft-note">
            {chromeCount(view.totalWords)} words measured.
          </p>
        </>
      )}
    </>
  )
}

/**
 * The 15-beat sheet — a checklist. The beats carry plain descriptions written for this
 * tool and the positions they are usually taught with; the published set of names that
 * goes with this method is trademarked and never appears (ADR 0004). Ticking one is an
 * ordinary undoable edit on the document.
 */
function BeatSheetView() {
  const edits = useWrites()
  const { activeDocument, toggleBeat } = useStudio()
  if (!activeDocument) return null
  const done = markedBeatCount(activeDocument)

  return (
    <>
      {/* "Nothing here says your piece is wrong" removed: the same pull-only promise the
          Craft drawer already states once (Help "craft" page). */}
      <p className="w-meta ed-craft-count">
        {done} of {BEAT_SHEET.length} ticked
      </p>
      <ul className="ed-craft-beats">
        {BEAT_SHEET.map((beat) => {
          const marked = beatMarked(activeDocument, beat.id)
          return (
            <li key={beat.id} className="ed-craft-beat">
              <label className="ed-craft-beat-label" {...edits.around}>
                <input
                  type="checkbox"
                  className="ed-craft-beat-box"
                  checked={marked}
                  {...edits.tick(() => toggleBeat(beat.id))}
                />
                <span className="ed-craft-beat-body">
                  <span className="w-value ed-craft-beat-name">
                    {beat.name}
                    <span className="w-meta ed-craft-beat-at">{positionLabel(beat.at, beat.to)}</span>
                  </span>
                  <span className="w-note ed-craft-beat-note">{beat.note}</span>
                </span>
              </label>
            </li>
          )
        })}
      </ul>
    </>
  )
}

/**
 * The scene intention / obstacle card — two optional notes on the SELECTED section.
 * Blanking a field leaves nothing behind, so a card you tried and cleared is the same
 * as one you never opened.
 */
function SceneCardView({ section }: { section: Section | null }) {
  const edits = useWrites()
  const { activeDocument, setSceneCard } = useStudio()
  const withCards = (activeDocument?.sections ?? []).filter(hasSceneCard).length
  const total = activeDocument?.sections.length ?? 0

  return (
    <>
      {section ? (
        <>
          <div className="w-row-title ed-craft-section-name">
            <Bidi>{section.title.trim() || 'Untitled section'}</Bidi>
          </div>
          <label className="ed-craft-field">
            <span className="w-label ed-craft-field-label">Who wants what</span>
            <textarea
              className="ed-input ed-craft-input"
              rows={2}
              {...autoDir(sceneCard(section).intention)}
              value={sceneCard(section).intention}
              placeholder="She wants the letter back."
              {...edits.type((e) => setSceneCard(section.id, { intention: e.target.value }))}
            />
          </label>
          <label className="ed-craft-field">
            <span className="w-label ed-craft-field-label">What blocks it</span>
            <textarea
              className="ed-input ed-craft-input"
              rows={2}
              {...autoDir(sceneCard(section).obstacle)}
              value={sceneCard(section).obstacle}
              placeholder="Her brother burned it."
              {...edits.type((e) => setSceneCard(section.id, { obstacle: e.target.value }))}
            />
          </label>
        </>
      ) : (
        <p className="w-empty ed-insp-empty">No section selected. Click a section to fill in its card.</p>
      )}
      {total > 0 && (
        <p className="w-note ed-craft-note">
          {withCards} of {total} sections have a card.
        </p>
      )}
    </>
  )
}

function MethodPanel({
  template,
  acts,
  section,
  rows,
  choice,
  onOpen,
  onActs,
}: {
  template: MethodPanelId | null
  acts: number
  section: Section | null
  rows: readonly MethodRow[]
  choice: LadderChoice
  onOpen: (id: MethodPanelId | null) => void
  onActs: (n: number) => void
}) {
  const picker = <TemplatePicker rows={rows} choice={choice} onOpen={onOpen} />
  if (template === null) return picker
  if (template === 'constraints') {
    return (
      <>
        <button type="button" className="ed-link ed-craft-back" onClick={() => onOpen(null)}>
          ‹ All methods
        </button>
        <h4 className="w-view-title ed-craft-title">Constraints</h4>
        <ConstraintRack />
      </>
    )
  }
  // The row has to be one THIS project type declares: a method remembered from another
  // kind of project is not offered here, so it opens the picker rather than a panel the
  // writer cannot get back to from the list.
  const spec = rows.find((row) => row.id === template)
  if (!spec) return picker

  return (
    <>
      <button type="button" className="ed-link ed-craft-back" onClick={() => onOpen(null)}>
        ‹ All methods
      </button>
      <h4 className="w-view-title ed-craft-title">{spec.name}</h4>
      {/* The credit lives HERE — a caption under a plain name, never in the name. */}
      <p className="w-meta ed-craft-credit">{spec.attribution}</p>
      {template === 'act-ruler' && <ActRulerView acts={acts} onActs={onActs} />}
      {template === 'beat-sheet' && <BeatSheetView />}
      {template === 'scene-card' && <SceneCardView section={section} />}
      {spec.scaffold && <CopyScaffoldSheet scaffold={spec.scaffold} />}
    </>
  )
}

/**
 * THE CONSTRAINT RACK — the rules the writer has pulled on.
 *
 * One row per constraint in the catalogue: a checkbox that turns it on, the plain name,
 * the credit as a caption underneath (ADR 0004), and — when it is on — the one control
 * it needs. Nothing here blocks a keystroke; the crossings arrive in Findings with every
 * other observation about the text (ADR 0013). The reasoning is in `craftInstruments.ts`.
 *
 * Three rows are this PIECE'S and one is the whole JOB'S (ADR 0227). The rack does not
 * know which: it reads `spec.scope` and writes through whichever door that names.
 */
export function ConstraintRack() {
  const edits = useWrites()
  const { activeDocument, setConstraint, jobConstraints, setJobConstraint } = useStudio()
  /*
   * A constraint with nothing set is not STORED — an avoid-list with no words in it
   * constrains nothing, and storing it would leave residue on the document for a rule
   * that can never be crossed. But the writer has to be able to tick the box and THEN
   * type the words, so the ticked-and-still-empty state lives here, in the panel, for
   * as long as the panel is open. It is a view fact, not a document fact.
   */
  const [opened, setOpened] = useState<readonly ConstraintId[]>([])
  /*
   * The same rule for a wording rule that has no word in it yet (ADR 0227): it cannot be
   * stored, and the writer has to be able to start one and then type. A started rule
   * that gains a word moves into the stored list on that keystroke, and the ones still
   * empty stay here, after them, until the drawer closes.
   */
  const [started, setStarted] = useState<Partial<Record<ConstraintId, readonly WordingRule[]>>>({})
  const start = (id: ConstraintId, rules: readonly WordingRule[]) => setStarted((now) => ({ ...now, [id]: rules }))
  const rackId = useId()
  if (!activeDocument) return null

  /* WHICH RECORD A ROW READS is the shape's own answer (ADR 0227): the caps and the
     avoid-list are this document's, the wording rules are the whole job's. The rack asks
     `spec.scope` rather than any id, so a second job-scoped constraint needs no change
     here at all. */
  const on = (spec: ConstraintSpec): ActiveConstraint | null =>
    spec.scope === 'job'
      ? (jobConstraints.find((c) => c.id === spec.id) ?? null)
      : activeConstraint(activeDocument, spec.id)
  const set = (spec: ConstraintSpec, value: ConstraintValue | null) => {
    if (spec.scope === 'job') setJobConstraint(spec.id, value)
    else setConstraint(spec.id, value)
  }
  const isOn = (spec: ConstraintSpec) => on(spec) !== null || opened.includes(spec.id)
  // The words to check are no constraint: nothing is crossed, and Findings has them under their own name.
  const count = CONSTRAINT_KINDS.filter((kind) => kind.id !== 'review-list' && on(kind) !== null).length

  const toggle = (spec: ConstraintSpec, next: boolean) => {
    setOpened((cur) => (next ? [...cur, spec.id] : cur.filter((id) => id !== spec.id)))
    if (!next) {
      set(spec, null)
      start(spec.id, [])
      return
    }
    if (spec.parameter === 'number') set(spec, { number: spec.defaultNumber ?? 1 })
    else if (spec.parameter === 'none') set(spec, {})
    else if (spec.parameter === 'wording' && on(spec) === null) start(spec.id, [{ avoid: [] }])
  }

  /*
   * Write the whole list back. A rule with no word in it cannot fire, so it stays here
   * as a started one; the rest are the job's, in the order the writer keeps them. The
   * date is stamped by the caller that changed a rule, never here, so opening the rack
   * and closing it again leaves every date where it was.
   */
  const writeRules = (spec: ConstraintSpec, next: readonly WordingRule[]) => {
    const hasWord = (rule: WordingRule) => rule.avoid.some((word) => word.trim() !== '')
    const keep = next.filter(hasWord)
    start(spec.id, next.filter((rule) => !hasWord(rule)))
    set(spec, keep.length > 0 ? { rules: keep } : null)
  }

  return (
    <>
      <ul className="ed-craft-constraints">
        {CONSTRAINT_KINDS.map((spec) => {
          const active = on(spec)
          return (
            <li key={spec.id} className="ed-craft-constraint">
              <label className="ed-craft-constraint-label" {...edits.around}>
                <input
                  type="checkbox"
                  className="ed-craft-constraint-box"
                  checked={isOn(spec)}
                  {...edits.tick((e) => toggle(spec, e.target.checked))}
                />
                <span className="ed-craft-constraint-body">
                  <span className="w-value ed-craft-constraint-name">{spec.name}</span>
                  {/* Where a row holds is part of what declaring it DOES, so it is in the
                      catalogue's own one-line summary and said nowhere else on the row. */}
                  <span className="w-note ed-craft-constraint-summary">{spec.summary}</span>
                  <span className="w-meta ed-craft-constraint-credit">{spec.attribution}</span>
                </span>
              </label>

              {isOn(spec) && spec.parameter === 'number' && (
                <p className="ed-craft-constraint-set">
                  <RackField label={spec.unitLabel}>
                    <input
                      type="number"
                      min={1}
                      className="ed-control ed-craft-constraint-number"
                      value={active?.number ?? spec.defaultNumber ?? 1}
                      {...edits.type((e) => set(spec, { number: Number(e.target.value) }))}
                    />
                  </RackField>
                </p>
              )}

              {isOn(spec) && spec.parameter === 'words' && (
                <p className="ed-craft-constraint-set">
                  <RackField label="One word or phrase a line">
                    <textarea
                      className="ed-control ed-craft-constraint-words"
                      rows={3}
                      {...autoDir((active?.words ?? []).join('\n'))}
                      value={(active?.words ?? []).join('\n')}
                      {...edits.type((e) => set(spec, { words: e.target.value.split('\n') }))}
                    />
                  </RackField>
                </p>
              )}

              {isOn(spec) && spec.parameter === 'wording' && (
                <WordingRules
                  words={spec.id === 'review-list' ? TO_CHECK : TO_SAY}
                  rules={[...wordingRulesOf(jobConstraints, spec.id), ...(started[spec.id] ?? [])]}
                  baseId={`${rackId}-${spec.id}`}
                  onChange={(next) => writeRules(spec, next)}
                />
              )}
            </li>
          )
        })}
      </ul>
      <Suspense fallback={null}>
        <CopyRules />
      </Suspense>
      {/* Conditional on purpose: it says where the live crossings of the constraints
          actually on will appear, so it is a status line rather than a standing
          explanation (ADR 0034 §5). With nothing pulled on there is nothing to say. */}
      {count > 0 && (
        <p className="w-note ed-craft-note">
          {count === 1 ? 'One constraint is on' : `${count} constraints are on`}. Where the
          writing crosses one, it is listed in Findings under Constraints.
        </p>
      )}
    </>
  )
}

/** A field of a constraint, under its name. */
function RackField({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <label className="w-label ed-craft-constraint-field">
      <span>{label}</span>
      {children}
    </label>
  )
}

/** What a rule of each kind is called on the rack; words to check have no word to say instead (VD-17). */
interface RuleWords {
  name: string
  list: string
  lines: readonly (readonly ['instead' | 'reason', string])[]
}
const WHY = ['reason', 'Why'] as const
const TO_SAY: RuleWords = { name: 'Instead of', list: 'Words you do not use, one a line', lines: [['instead', 'Say instead'], WHY] }
const TO_CHECK: RuleWords = { name: 'Check', list: 'Words to check, one a line', lines: [WHY] }

/**
 * THE WORDING RULES (ADR 0227) — the words this job does not use, and what it says.
 *
 * One field group per rule: the words, the word to say instead, and the reason, which is
 * the field that makes it a rule and not a second avoid-list. Findings quotes the reason
 * back where the word appears, so it is written once and read where it is needed.
 *
 * The group is a `fieldset` with its own `legend`, and the date it last changed is its
 * `aria-describedby` — never a `title` attribute, which is invisible to a keyboard and
 * absent on touch (`titleAttribute.test.ts`). `dir="auto"` on every field, and no
 * language select: the letters already say which way the words run, which is the
 * decision Names and terms already took for the same reason.
 */
function WordingRules({
  words,
  rules,
  baseId,
  onChange,
}: {
  words: RuleWords
  rules: readonly WordingRule[]
  baseId: string
  onChange: (next: readonly WordingRule[]) => void
}) {
  const edits = useWrites()
  /* The date is the writer's own maintenance record, so it moves when THEY move a rule
     and not when the rack is opened (the corpus's own point: a living guide's changes
     carry a date and the reason, not just the new text). */
  const edit = (at: number, change: Partial<WordingRule>) =>
    onChange(
      rules.map((rule, i) =>
        i === at ? { ...rule, ...change, changed: new Date().toISOString() } : rule,
      ),
    )

  return (
    <div className="ed-craft-constraint-set">
      {rules.map((rule, i) => {
        const changedId = `${baseId}-${i}-changed`
        const first = rule.avoid.find((word) => word.trim() !== '')
        return (
          <fieldset
            key={i}
            className="ed-craft-rule"
            {...(rule.changed ? { 'aria-describedby': changedId } : {})}
          >
            <legend className="w-label">{first ? `${words.name} "${first}"` : 'A new rule'}</legend>
            <RackField label={words.list}>
              <textarea
                className="ed-control ed-craft-constraint-words"
                rows={2}
                {...autoDir(rule.avoid.join('\n'))}
                value={rule.avoid.join('\n')}
                {...edits.type((e) => edit(i, { avoid: e.target.value.split('\n') }))}
              />
            </RackField>
            {words.lines.map(([field, label]) => (
              <RackField key={field} label={label}>
                <input
                  className="ed-control ed-craft-constraint-words"
                  {...autoDir(rule[field] ?? '')}
                  value={rule[field] ?? ''}
                  {...edits.type((e) => edit(i, { [field]: e.target.value }))}
                />
              </RackField>
            ))}
            <p className="ed-craft-rule-foot">
              {rule.changed && (
                <span id={changedId} className="w-meta">
                  Changed {whenSaved(rule.changed)}
                </span>
              )}
              <button
                type="button"
                className="ed-link"
                {...edits.press(() => onChange(rules.filter((_, at) => at !== i)))}
              >
                {first ? `Delete "${first}"` : 'Delete this rule'}
              </button>
            </p>
          </fieldset>
        )
      })}
      <button
        type="button"
        className="ed-control"
        {...edits.press(() => onChange([...rules, { avoid: [] }]))}
      >
        Add a rule
      </button>
    </div>
  )
}

/* ========================================================================== */
/* MEMORY — saved lines, resurfaced gently                                    */
/* ========================================================================== */

/**
 * WHY YOU STARTED — the founding note, and the two dates that keep it honest.
 *
 * `writtenAt` is when the note was first set down and never moves; `rewrittenAt`
 * appears only if the words were changed afterwards. The exploratory record called this
 * an IMMUTABLE note, and the immutability is deliberately not built: the 2026-09-04
 * grounding pass found no craft tool anywhere that freezes a note against its own
 * writer (Notion's page lock is generic and reversible by design), and refusing a
 * writer's edit to their own note would be the one thing ADR 0003 does not allow
 * anywhere else in this studio. What the instrument really buys is that the beginning
 * is DATED and shown as first written — so the card says exactly that and nothing more.
 */
function SparkCard() {
  const edits = useWrites()
  const { activeDocument, setSpark } = useStudio()
  const spec = craftInstrument('spark')
  if (!activeDocument || !spec) return null
  const spark = sparkOf(activeDocument)

  return (
    <CraftCardBox title={spec.name}>
      <p className="w-meta ed-craft-credit">{spec.attribution}</p>
      <textarea
        className="ed-control ed-craft-spark"
        rows={3}
        {...autoDir(spark?.text ?? '')}
        aria-label={spec.name}
        placeholder={spec.summary}
        value={spark?.text ?? ''}
        {...edits.type((e) => setSpark(e.target.value))}
      />
      {spark && (
        <p className="w-meta ed-craft-from">
          Written {whenSaved(spark.writtenAt)}
          {spark.rewrittenAt ? ` · rewritten ${whenSaved(spark.rewrittenAt)}` : ''}
        </p>
      )}
    </CraftCardBox>
  )
}

/**
 * PARKED WORRIES — one line, out of your head, without stopping.
 *
 * The capture is the instrument, so it is one field and one key: type the line, press
 * Enter, and the field clears ready for the next one. Edit ▸ Park a worry (⌥⌘W) opens
 * this tab and puts the caret here from anywhere in the manuscript, which is as close
 * to "without leaving the draft" as this studio gets — ADR 0013 allows no overlay over
 * the manuscript, so a floating capture box is not available and is not faked.
 *
 * Nothing is burned. The exploratory record's read-or-burn ritual becomes a plain tick
 * (settled) and an ordinary undoable removal, because a worry you decided was groundless
 * is worth seeing at the end of a draft, and because nothing in this studio is destroyed
 * to make a point.
 */
function WorriesCard({
  focusToken,
  onFocused,
}: {
  focusToken: number | null
  onFocused?: () => void
}) {
  const edits = useWrites()
  const { activeDocument, parkWorry, setWorrySettled, removeWorry } = useStudio()
  const [draft, setDraft] = useState('')
  const field = useRef<HTMLInputElement>(null)
  // The request is cleared HERE and not where it was raised: the field only exists once
  // the drawer has switched tabs and this card has rendered, so clearing it any earlier
  // would take the request away before there was anything to focus.
  const ready = activeDocument !== null
  useEffect(() => {
    if (focusToken === null || !ready) return
    field.current?.focus()
    onFocused?.()
    // `onFocused` is a fresh closure each render of the dock; the token is what changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusToken, ready])
  const spec = craftInstrument('worries')
  if (!activeDocument || !spec) return null
  const worries = worriesOf(activeDocument)

  const park = () => {
    if (draft.trim() === '') return
    parkWorry(draft)
    setDraft('')
  }

  return (
    <CraftCardBox title={spec.name}>
      <p className="w-meta ed-craft-credit">{spec.attribution}</p>
      <p className="ed-craft-park">
        <input
          ref={field}
          type="text"
          className="ed-control ed-craft-park-field"
          {...autoDir(draft)}
          aria-label={spec.name}
          placeholder="What is nagging you?"
          value={draft}
          {...edits.type((e) => setDraft(e.target.value))}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return
            e.preventDefault()
            park()
          }}
        />
        <button type="button" className="ed-control ed-craft-btn" {...edits.press(park)}>
          Park it
        </button>
      </p>
      {worries.length > 0 && (
        <ul className="ed-craft-worries">
          {worries.map((worry) => (
            <li key={worry.id} className="ed-craft-worry">
              <label className="ed-craft-worry-label" {...edits.around}>
                <input
                  type="checkbox"
                  className="ed-craft-worry-box"
                  checked={worry.settled === true}
                  {...edits.tick((e) => setWorrySettled(worry.id, e.target.checked))}
                />
                <span
                  className={cn('w-value ed-craft-worry-text', worry.settled && 'is-settled')}
                  {...autoDir(worry.text)}
                >
                  {worry.text}
                </span>
              </label>
              <button
                type="button"
                className="ed-link ed-craft-forget"
                aria-label={`Let this worry go: ${takePreview(worry.text)}`}
                {...edits.press(() => removeWorry(worry.id))}
              >
                Let it go
              </button>
            </li>
          ))}
        </ul>
      )}
    </CraftCardBox>
  )
}

/**
 * "Wake me when you've forgotten me." One line from something else you wrote, shown
 * when you open this tab and again when you ask for another. Deliberately NOT a
 * reminder queue: no badge on the tab, no unread count, no notification — and never a
 * line from the piece already in front of you.
 */
function MemoryPanel({
  section,
  worryFocusToken,
  onWorryFocused,
}: {
  section: Section | null
  worryFocusToken: number | null
  onWorryFocused?: () => void
}) {
  const edits = useWrites()
  const { savedLines, saveLine, forgetSavedLine, activeDocument, takes } = useStudio()
  // Greyed with its reason until there are words to keep, as Edit > Save this line is
  // (ADR 0047): pressing it with none says nothing of its own (ADR 0237 C-4).
  const hasLineToSave = useHasSelectedText()
  // One seed per opening of the tab: the line stays put while you read it, and only
  // changes when you ask.
  const [seed, setSeed] = useState(() => Date.now())

  /**
   * ON A SLOT, THE MEMORY IS THE SLOT'S OWN (ADR 0194). A writer working the Proposition
   * wants the propositions — the ones saved from a slot of that name in any piece, and
   * the versions filed against this very slot and not presently in it, kept and cut
   * alike. That is the whole of pain 6: the killed lines and the reasons vanish.
   *
   * The ambient rule below ("anything BUT what is open") still governs when no slot is
   * selected, or when the slot has nothing of its own to offer. A scoped pool is a real
   * shipped mechanism rather than an invented one — research/ideation-and-thinking-
   * tools.md §C names it as one of the two this studio did not yet have.
   */
  const slot = section?.title.trim() ?? ''
  const onSlot = useMemo(() => {
    if (slot.length === 0) return []
    return slotMemory({
      lines: savedLines,
      options: sectionOptions(takes, activeDocument?.sections ?? []),
      slot,
      liveText: section?.body ?? '',
    })
  }, [slot, savedLines, takes, activeDocument, section])
  const fromSlot = resurfacedFrom(onSlot, seed)
  const surfaced = fromSlot
    ? null
    : resurfacedLine(savedLines, { seed, excludeDocId: activeDocument?.id ?? null })

  return (
    <>
      {/* The two note cards come first, in the order a piece is written: why you started,
          then what has been nagging you since (ADR 0187). The saved lines follow, because
          they are the tab's oldest inhabitant and the only one that reaches across
          documents. */}
      <SparkCard />
      <WorriesCard focusToken={worryFocusToken} onFocused={onWorryFocused} />

      <p className="w-sub ed-craft-sub">Lines you kept</p>
      <Tooltip label={hasLineToSave ? undefined : SAVE_LINE_WHY}>
        <button
          type="button"
          className="ed-control ed-craft-btn ed-craft-btn--wide"
          // Same trick as the lens button: never steal the selection we are about to save.
          onMouseDown={(e) => e.preventDefault()}
          {...edits.press(() => saveLine(selectedText(), section?.id ?? null), !hasLineToSave)}
        >
          Save the selected line
        </button>
      </Tooltip>

      {fromSlot && (
        <CraftCardBox title={`From what you have written for ${slot}`}>
          <blockquote className="w-prose ed-craft-quote" {...autoDir(fromSlot.text)}>
            {fromSlot.text}
          </blockquote>
          <p className="w-meta ed-craft-from">
            <Bidi>{fromSlot.from || 'Untitled'}</Bidi>
          </p>
          <button type="button" className="ed-control ed-craft-btn" onClick={() => setSeed((s) => s + 1)}>
            Show another
          </button>
        </CraftCardBox>
      )}

      {surfaced && (
        <CraftCardBox title="From something you wrote before">
          <blockquote className="w-prose ed-craft-quote" {...autoDir(surfaced.text)}>
            {surfaced.text}
          </blockquote>
          <p className="w-meta ed-craft-from">
            <Bidi>{surfaced.docTitle || 'Untitled'}</Bidi>
            {surfaced.sectionTitle ? ` · ${surfaced.sectionTitle}` : ''}
          </p>
          <button type="button" className="ed-control ed-craft-btn" onClick={() => setSeed((s) => s + 1)}>
            Show another
          </button>
        </CraftCardBox>
      )}

      <p className="w-sub ed-craft-sub">Saved lines</p>
      {savedLines.length === 0 ? (
        <p className="w-empty ed-insp-empty">
          Nothing saved yet. Select a line you like and save it — it will come back to you
          while you are writing something else.
        </p>
      ) : (
        <ul className="ed-craft-lines">
          {savedLines.map((line) => (
            <li key={line.id} className="ed-craft-line">
              <span className="w-prose ed-craft-line-text" {...autoDir(line.text)}>
                {takePreview(line.text)}
              </span>
              <span className="w-meta ed-craft-line-from">
                <Bidi>{line.docTitle || 'Untitled'}</Bidi>
                {` · ${whenSaved(line.savedAt)}`}
              </span>
              <button
                type="button"
                className="ed-link ed-craft-forget"
                aria-label={`Forget this line: ${takePreview(line.text)}`}
                {...edits.press(() => forgetSavedLine(line.id))}
              >
                Forget
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

/* ========================================================================== */

export function CraftTab({
  section,
  revealWorries,
  onWorriesRevealed,
}: {
  section: Section | null
  /**
   * Edit ▸ Park a worry was run: show Memory and put the caret in the capture field.
   * The `{ token }` + `onRevealed` shape is the dock's own reveal-request pattern
   * (`revealSourceLink`, `revealHeldBeats`), reused rather than invented (ADR 0046).
   */
  revealWorries?: { token: number } | null
  onWorriesRevealed?: () => void
}) {
  const { viewState } = useStudioStorage()
  const [view, setView] = useState<CraftView>(() => readCraftView(viewState))
  const { activeProject, projectBrief } = useStudio()
  /* WHICH methods this drawer offers, and in what order, are two facts about the project
     rather than about this component: the project type names a craft profile (ADR 0192),
     and the brief's two closed choices decide which of the profile's sheets come first.
     Both are read here, at the top, so the picker and the open panel can never disagree
     about what is on offer. */
  const awareness = briefField(projectBrief, 'reader-awareness') || undefined
  const sophistication = briefField(projectBrief, 'market-sophistication') || undefined
  /* The two rungs as ONE value, memoised on the two strings: an object literal is a new
     reference every render, which would recompute the rows on every keystroke anywhere. */
  const choice: LadderChoice = useMemo(
    () => ({ awareness, sophistication }),
    [awareness, sophistication],
  )
  const profile = craftProfileFor(
    projectTypeFor(activeProject ? projectTypeIdOf(activeProject) : null).craftProfileId,
  )
  const rows = useMemo(() => methodRows(profile?.methodIds ?? [], choice), [profile, choice])
  const token = revealWorries?.token ?? null
  useEffect(() => {
    if (token === null) return
    setView((cur) => {
      const next = { ...cur, sub: 'memory' as const }
      writeCraftView(next, viewState)
      return next
    })
  }, [token, viewState])
  const update = (patch: Partial<CraftView>) => {
    setView((cur) => {
      const next = { ...cur, ...patch }
      writeCraftView(next, viewState)
      return next
    })
  }

  return (
    <div className="ed-craft">
      <div className="ed-craft-switch">
        <TabStrip
          container="Craft"
          tabs={SUB_TABS}
          active={view.sub}
          onChange={(sub) => update({ sub })}
        />
      </div>

      <div
        className="ed-craft-body"
        role="tabpanel"
        id={tabPanelId('Craft', view.sub)}
        aria-labelledby={tabButtonId('Craft', view.sub)}
      >
        {view.sub === 'method' && (
          <MethodPanel
            template={view.template}
            acts={view.acts}
            section={section}
            rows={rows}
            choice={choice}
            onOpen={(template) => update({ template })}
            onActs={(acts) => update({ acts })}
          />
        )}
        {view.sub === 'ideate' && (
          /* One honest status line while the chunk arrives, the same shape the shell
             uses for the editor itself — not a spinner, and not nothing: this is a
             deliberate click, and on a slow connection an empty panel would read as
             a broken tab. */
          <Suspense fallback={<p className="w-empty ed-insp-empty">Opening…</p>}>
            <IdeatePanel
              section={section}
              questions={view.questions}
              /* `update`, not a bare `setView`: which set is open is remembered the
                 same way the open template is, which is what the view type above has
                 always said. The set-id branch shipped with ADR 0165 wrote it to
                 state only, so it survived a tab switch and was lost on reopening the
                 project — a plain accident of that commit, found by this unit's own
                 browser pass. */
              onQuestions={(questions) => update({ questions })}
            />
          </Suspense>
        )}
        {view.sub === 'memory' && (
          <MemoryPanel
            section={section}
            worryFocusToken={token}
            onWorryFocused={onWorriesRevealed}
          />
        )}
      </div>
    </div>
  )
}
