import { Suspense, lazy, useMemo, useState, type CSSProperties } from 'react'
import {
  ACT_CHOICES,
  BEAT_SHEET,
  DEFAULT_ACTS,
  actRuler,
  beatMarked,
  briefField,
  craftTemplate,
  hasSceneCard,
  markedBeatCount,
  markedStepCount,
  projectTypeIdOf,
  resurfacedLine,
  scaffoldStepMarked,
  sceneCard,
  takePreview,
  type CraftTemplate,
  type IdeaQuestionSetId,
  type Section,
} from '@katib/core'
// Its own path, not the barrel: the catalogue's credits and step notes belong in this
// drawer's own chunk, not in the first file a writer downloads (ADR 0192, taking the
// shape ADR 0187 §9 measured).
import {
  awarenessMove,
  copyScaffold,
  copyScaffoldSuits,
  sophisticationMove,
  type CopyScaffold,
  type LadderChoice,
} from '@katib/core/copyScaffolds'
import { craftProfileFor, projectTypeFor } from '@katib/packs'
import { Bidi } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { selectedText } from '@/shared/selection'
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
 * Sudowrite's Brainstorm/Story Bible panels. The copy scaffolds added by ADR 0192 add no
 * new form at all: they are rows in that same picker and, opened, the same ticked
 * checklist the story sheet already is. What is new is their CONTENT, and every line of
 * it is transcribed from research/copy-scaffolds-and-reader-awareness.md (2026-09-04),
 * which names each structure's publisher, its date and how contested the attribution is.
 * Memory's own precedent (a bookmarks/
 * reading-list pattern — Safari Reading List, Pocket) is named in that entry but not
 * yet independently checked; flagged there for a follow-up pass, not claimed as grounded.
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

/* ---- the drawer's own small view state ---------------------------------- */
/* Which sub-tab is showing, which template is open and how many acts the ruler is
   drawn in are VIEW choices, not document data — so they are remembered the same way
   the panel layout is (one localStorage key, best-effort, never throws). Coming back
   to the drawer should find it as you left it. */

const VIEW_KEY = 'katib.craft.v1'

interface CraftView {
  sub: CraftSubTab
  /** The open method's id — one of the type's declared methods, or null for the picker. */
  template: string | null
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
/* Which method was open is remembered as a plain string, deliberately NOT checked
   against a catalogue: the row a writer left open may belong to a project type this
   window is not showing, and an id that names no method opens the picker, which is
   exactly where a writer with a stale id wants to be. */
const isMethodId = (v: unknown): v is string => typeof v === 'string'
/* Which set was open is remembered as a plain string, deliberately NOT checked
   against the catalogue: reading `IDEA_QUESTION_SETS` here would pull the whole of it
   back into the always-loaded bundle and undo the split above. Nothing is risked by
   the looser check — the panel looks the id up when it mounts, and an id that names
   no set opens the picker, which is exactly where a writer with a stale id wants to
   be. */
const isQuestionSetId = (v: unknown): v is IdeaQuestionSetId => typeof v === 'string'

function readView(): CraftView {
  try {
    const raw = localStorage.getItem(VIEW_KEY)
    if (!raw) return DEFAULT_VIEW
    const parsed = JSON.parse(raw) as Record<string, unknown>
    return {
      sub: isSubTab(parsed.sub) ? parsed.sub : DEFAULT_VIEW.sub,
      template: isMethodId(parsed.template) ? parsed.template : null,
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

function writeView(view: CraftView): void {
  try {
    localStorage.setItem(VIEW_KEY, JSON.stringify(view))
  } catch {
    // A blocked or full localStorage must never break the drawer — this is only a
    // convenience, and the default view is always usable.
  }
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
 * Two catalogues meet here — the story structures in core's `craft.ts` and the
 * published copy structures in its `copyScaffolds.ts` — and the picker draws them the
 * same way because they ARE the same thing to a writer: a named, credited method laid
 * over the piece. `scaffold` is set only for the second, and only so the row can be
 * asked whether the source says it suits the rung on the brief.
 */
export interface MethodRow {
  id: string
  name: string
  summary: string
  attribution: string
  scaffold: CopyScaffold | null
}

/**
 * The rows this project type declares, in the order the picker shows them.
 *
 * The LIST is the project type's, by way of its craft profile (ADR 0192) — so a
 * campaign is offered the published copy structures and a video project the story ones,
 * and neither is offered the other's. An id no catalogue resolves is skipped rather
 * than drawn as a row that opens onto nothing, the same rule the Format pack's leaf ids
 * follow.
 *
 * The ORDER is the profile's, with one stable move: the sheets a published source says
 * suit the rung chosen on the brief come first. Nothing is hidden and nothing is
 * greyed — a writer who wants the fourth sheet finds it in the same place it always
 * was — and with nothing chosen, or with a rung nothing is claimed for, the profile's
 * own order is what shows.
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
 * What the published doctrine says the copy has to do, given the two rungs chosen on
 * the brief. One line each, with its source under it.
 *
 * It is a restatement of a source, sitting where the writer is choosing a method —
 * never a reading of the writing and never a verdict on it (ADR 0004). Nothing is shown
 * at all until the writer has chosen a rung, which is the drawer's own pull-only
 * posture: an empty brief leaves this space empty.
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
  onOpen: (id: string) => void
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
      {rows.length === 0 ? (
        <p className="w-empty ed-insp-empty">This kind of project declares no methods.</p>
      ) : (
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
        </ul>
      )}
    </>
  )
}

/**
 * A copy scaffold — a checklist, the same instrument the story sheet above is. The step
 * names are the formula's own generic words and the credit is a caption under the
 * title, never part of it (ADR 0004). Ticking one is an ordinary undoable edit on the
 * document, and nothing anywhere reads the ticks back against the writing.
 */
function CopyScaffoldSheet({ scaffold }: { scaffold: CopyScaffold }) {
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
            <label className="ed-craft-beat-label">
              <input
                type="checkbox"
                className="ed-craft-beat-box"
                checked={scaffoldStepMarked(activeDocument, scaffold.id, step.id)}
                onChange={() => toggleScaffoldStep(scaffold.id, step.id, stepIds)}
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
                title={`${s.title.trim() || 'Untitled section'} — ${s.words.toLocaleString('en-US')} words`}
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
            {view.totalWords.toLocaleString('en-US')} words measured.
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
              <label className="ed-craft-beat-label">
                <input
                  type="checkbox"
                  className="ed-craft-beat-box"
                  checked={marked}
                  onChange={() => toggleBeat(beat.id)}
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
              dir="auto"
              value={sceneCard(section).intention}
              placeholder="She wants the letter back."
              onChange={(e) => setSceneCard(section.id, { intention: e.target.value })}
            />
          </label>
          <label className="ed-craft-field">
            <span className="w-label ed-craft-field-label">What blocks it</span>
            <textarea
              className="ed-input ed-craft-input"
              rows={2}
              dir="auto"
              value={sceneCard(section).obstacle}
              placeholder="Her brother burned it."
              onChange={(e) => setSceneCard(section.id, { obstacle: e.target.value })}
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
  template: string | null
  acts: number
  section: Section | null
  rows: readonly MethodRow[]
  choice: LadderChoice
  onOpen: (id: string | null) => void
  onActs: (n: number) => void
}) {
  const picker = <TemplatePicker rows={rows} choice={choice} onOpen={onOpen} />
  if (template === null) return picker
  // The row has to be one THIS project type declares: a method remembered from another
  // kind of project is not offered here, so it opens the picker rather than a panel the
  // writer cannot get back to from the list.
  const row = rows.find((r) => r.id === template)
  if (!row) return picker

  return (
    <>
      <button type="button" className="ed-link ed-craft-back" onClick={() => onOpen(null)}>
        ‹ All methods
      </button>
      <h4 className="w-view-title ed-craft-title">{row.name}</h4>
      {/* The credit lives HERE — a caption under a plain name, never in the name. */}
      <p className="w-meta ed-craft-credit">{row.attribution}</p>
      {template === 'act-ruler' && <ActRulerView acts={acts} onActs={onActs} />}
      {template === 'beat-sheet' && <BeatSheetView />}
      {template === 'scene-card' && <SceneCardView section={section} />}
      {row.scaffold && <CopyScaffoldSheet scaffold={row.scaffold} />}
    </>
  )
}

/* ========================================================================== */
/* MEMORY — saved lines, resurfaced gently                                    */
/* ========================================================================== */

/**
 * "Wake me when you've forgotten me." One line from something else you wrote, shown
 * when you open this tab and again when you ask for another. Deliberately NOT a
 * reminder queue: no badge on the tab, no unread count, no notification — and never a
 * line from the piece already in front of you.
 */
function MemoryPanel({ section }: { section: Section | null }) {
  const { savedLines, saveLine, forgetSavedLine, activeDocument } = useStudio()
  // One seed per opening of the tab: the line stays put while you read it, and only
  // changes when you ask.
  const [seed, setSeed] = useState(() => Date.now())
  const surfaced = resurfacedLine(savedLines, {
    seed,
    excludeDocId: activeDocument?.id ?? null,
  })

  return (
    <>
      <button
        type="button"
        className="ed-control ed-craft-btn ed-craft-btn--wide"
        // Same trick as the lens button: never steal the selection we are about to save.
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => saveLine(selectedText(), section?.id ?? null)}
      >
        Save the selected line
      </button>

      {surfaced && (
        <CraftCardBox title="From something you wrote before">
          <blockquote className="w-prose ed-craft-quote" dir="auto">
            <Bidi>{surfaced.text}</Bidi>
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
              <span className="w-prose ed-craft-line-text" dir="auto">
                <Bidi>{takePreview(line.text)}</Bidi>
              </span>
              <span className="w-meta ed-craft-line-from">
                <Bidi>{line.docTitle || 'Untitled'}</Bidi>
                {` · ${whenSaved(line.savedAt)}`}
              </span>
              <button
                type="button"
                className="ed-link ed-craft-forget"
                aria-label={`Forget this line: ${takePreview(line.text)}`}
                onClick={() => forgetSavedLine(line.id)}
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

export function CraftTab({ section }: { section: Section | null }) {
  const [view, setView] = useState<CraftView>(readView)
  const { activeProject, projectBrief } = useStudio()
  /* WHICH methods this drawer offers, and in what order, are two facts about the
     project rather than about this component: the project type names a craft profile
     (ADR 0192), and the brief's two closed choices decide which of the profile's
     sheets come first. Both are read here, at the top, so the picker and the open
     panel can never disagree about what is on offer. */
  const awareness = briefField(projectBrief, 'reader-awareness') || undefined
  const sophistication = briefField(projectBrief, 'market-sophistication') || undefined
  /* The two rungs as ONE value, memoised on the two strings rather than rebuilt each
     render: an object literal is a new reference every time, which would make the rows
     below recompute on every keystroke anywhere in the app. */
  const choice: LadderChoice = useMemo(
    () => ({ awareness, sophistication }),
    [awareness, sophistication],
  )
  const profile = craftProfileFor(
    projectTypeFor(activeProject ? projectTypeIdOf(activeProject) : null).craftProfileId,
  )
  const rows = useMemo(() => methodRows(profile?.methodIds ?? [], choice), [profile, choice])
  const update = (patch: Partial<CraftView>) => {
    setView((cur) => {
      const next = { ...cur, ...patch }
      writeView(next)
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
        {view.sub === 'memory' && <MemoryPanel section={section} />}
      </div>
    </div>
  )
}
