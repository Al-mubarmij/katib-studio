import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  ACT_CHOICES,
  DEFAULT_ACTS,
  IDEA_QUESTION_SETS,
  OBVIOUS_LIST_SLOTS,
  actRuler,
  activeConstraint,
  beatMarked,
  drawCombination,
  drawLenses,
  drawPair,
  drawPrompt,
  hasSceneCard,
  ideaQuestionSet,
  markedBeatCount,
  obviousTakesOf,
  resurfacedLine,
  sceneCard,
  sparkOf,
  takePreview,
  worriesOf,
  type ConstraintId,
  type CraftTemplateId,
  type IdeaQuestionSet,
  type IdeaQuestionSetId,
  type Section,
} from '@katib/core'
// Its own path, not the barrel: everything the barrel re-exports rides in the entry
// chunk, and the drawer's catalogue belongs in the drawer's own chunk (ADR 0187 §9).
import {
  BEAT_SHEET,
  CONSTRAINT_KINDS,
  CRAFT_TEMPLATES,
  craftInstrument,
  type ConstraintSpec,
} from '@katib/core/craftCatalogue'
import { Bidi, cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { selectedText } from '@/shared/selection'
import { ChipRadioGroup } from './ChipRadioGroup'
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
 * can read it — not as a name, not as a beat, not in help text. The catalogue and the
 * beat names live in `@katib/core`'s `craft.ts`, where a test enforces it.
 *
 * Precedent: research/craft-assistant-panels.md — Method and Ideate transcribe
 * Sudowrite's Brainstorm/Story Bible panels. Memory's own precedent (a bookmarks/
 * reading-list pattern — Safari Reading List, Pocket) is named in that entry but not
 * yet independently checked; flagged there for a follow-up pass, not claimed as grounded.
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
 * Ideate's fourth card, the named question sets, has NO software precedent to
 * transcribe and that is a checked finding, not an omission:
 * research/ideation-and-thinking-tools.md §R found no mainstream writing editor
 * shipping a non-AI prompt deck at all, and §E found no tool anywhere shipping the
 * topics or stasis theory as a control. Its form is transcribed from the traditions
 * themselves, cited per set in `craft.ts`; it reuses this file's own already-checked
 * picker shape (ADR 0046) rather than inventing a second one.
 */

type CraftSubTab = 'method' | 'ideate' | 'memory'

const SUB_TABS: TabSpec<CraftSubTab>[] = [
  { id: 'method', label: 'Method' },
  { id: 'ideate', label: 'Ideate' },
  { id: 'memory', label: 'Memory' },
]

/* ---- the drawer's own small view state ---------------------------------- */
/* Which sub-tab is showing, which template is open and how many acts the ruler is
   drawn in are VIEW choices, not document data — so they are remembered the same way
   the panel layout is (one localStorage key, best-effort, never throws). Coming back
   to the drawer should find it as you left it. */

const VIEW_KEY = 'katib.craft.v1'

/** What Method has open: one of its templates, the constraint rack, or the picker. */
type MethodPanelId = CraftTemplateId | 'constraints'

interface CraftView {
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
const isTemplateId = (v: unknown): v is MethodPanelId =>
  v === 'constraints' || CRAFT_TEMPLATES.some((t) => t.id === v)
const isQuestionSetId = (v: unknown): v is IdeaQuestionSetId =>
  IDEA_QUESTION_SETS.some((s) => s.id === v)

function readView(): CraftView {
  try {
    const raw = localStorage.getItem(VIEW_KEY)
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

/** A card in the drawer — the Inspector's own card shape, so the dock reads as one thing. */
function CraftCardBox({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="ed-insp-card" aria-label={title}>
      <h3 className="w-card-title ed-insp-card-title">{title}</h3>
      {children}
    </section>
  )
}

/* ========================================================================== */
/* METHOD — the structure templates                                           */
/* ========================================================================== */

/**
 * The picker. Plain names, with the credit as a caption underneath — the ADR 0004
 * shape used everywhere else in this app (a role marker shows the Format's human
 * label, never the internal id).
 */
function TemplatePicker({ onOpen }: { onOpen: (id: MethodPanelId) => void }) {
  return (
    <>
      {/* No lede here: "pick one, nothing here changes a word of your page" restated the
          Craft drawer's own umbrella promise a level down, and "more methods join this
          list" was a roadmap note rather than a description of anything on screen — Help
          content is not a place to promise a future feature (ADR 0034's own "not
          included, deliberately" list). The umbrella promise is stated once, on the Help
          "craft" page, and asserted in helpContent.test.ts
          (research/view-headers-and-standing-explainers.md, 2026-08-21 census). */}
      <ul className="ed-craft-picker">
        {CRAFT_TEMPLATES.map((t) => (
          <li key={t.id}>
            <button type="button" className="ed-craft-pick" onClick={() => onOpen(t.id)}>
              <span className="w-row-title ed-craft-pick-name">{t.name}</span>
              <span className="w-note ed-craft-pick-summary">{t.summary}</span>
              <span className="w-meta ed-craft-pick-credit">{t.attribution}</span>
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
  onOpen,
  onActs,
}: {
  template: MethodPanelId | null
  acts: number
  section: Section | null
  onOpen: (id: MethodPanelId | null) => void
  onActs: (n: number) => void
}) {
  if (template === null) return <TemplatePicker onOpen={onOpen} />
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
  const spec = CRAFT_TEMPLATES.find((t) => t.id === template)
  if (!spec) return <TemplatePicker onOpen={onOpen} />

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
    </>
  )
}

/**
 * THE CONSTRAINT RACK — the rules the writer has pulled on for this piece.
 *
 * One row per constraint in the catalogue: a checkbox that turns it on, the plain name,
 * the credit as a caption underneath (ADR 0004), and — when it is on — the one control
 * it needs. Nothing here blocks a keystroke; the crossings arrive in Findings with every
 * other observation about the text (ADR 0013). The reasoning is in `craftInstruments.ts`.
 */
function ConstraintRack() {
  const { activeDocument, setConstraint } = useStudio()
  /*
   * A constraint with nothing set is not STORED — an avoid-list with no words in it
   * constrains nothing, and storing it would leave residue on the document for a rule
   * that can never be crossed. But the writer has to be able to tick the box and THEN
   * type the words, so the ticked-and-still-empty state lives here, in the panel, for
   * as long as the panel is open. It is a view fact, not a document fact.
   */
  const [opened, setOpened] = useState<readonly ConstraintId[]>([])
  if (!activeDocument) return null
  const on = (id: ConstraintId) => activeConstraint(activeDocument, id)
  const isOn = (id: ConstraintId) => on(id) !== null || opened.includes(id)
  const count = CONSTRAINT_KINDS.filter((kind) => on(kind.id) !== null).length

  const toggle = (spec: ConstraintSpec, next: boolean) => {
    setOpened((cur) => (next ? [...cur, spec.id] : cur.filter((id) => id !== spec.id)))
    if (!next) {
      setConstraint(spec.id, null)
      return
    }
    if (spec.parameter === 'number') setConstraint(spec.id, { number: spec.defaultNumber ?? 1 })
    else if (spec.parameter === 'none') setConstraint(spec.id, {})
  }

  return (
    <>
      <ul className="ed-craft-constraints">
        {CONSTRAINT_KINDS.map((spec) => {
          const active = on(spec.id)
          return (
            <li key={spec.id} className="ed-craft-constraint">
              <label className="ed-craft-constraint-label">
                <input
                  type="checkbox"
                  className="ed-craft-constraint-box"
                  checked={isOn(spec.id)}
                  onChange={(e) => toggle(spec, e.target.checked)}
                />
                <span className="ed-craft-constraint-body">
                  <span className="w-value ed-craft-constraint-name">{spec.name}</span>
                  <span className="w-note ed-craft-constraint-summary">{spec.summary}</span>
                  <span className="w-meta ed-craft-constraint-credit">{spec.attribution}</span>
                </span>
              </label>

              {isOn(spec.id) && spec.parameter === 'number' && (
                <p className="ed-craft-constraint-set">
                  <label className="w-label ed-craft-constraint-field">
                    <span>{spec.unitLabel}</span>
                    <input
                      type="number"
                      min={1}
                      className="ed-control ed-craft-constraint-number"
                      value={active?.number ?? spec.defaultNumber ?? 1}
                      onChange={(e) => setConstraint(spec.id, { number: Number(e.target.value) })}
                    />
                  </label>
                </p>
              )}

              {isOn(spec.id) && spec.parameter === 'words' && (
                <p className="ed-craft-constraint-set">
                  <label className="w-label ed-craft-constraint-field">
                    <span>One word or phrase a line</span>
                    <textarea
                      className="ed-control ed-craft-constraint-words"
                      rows={3}
                      dir="auto"
                      value={(active?.words ?? []).join('\n')}
                      onChange={(e) => setConstraint(spec.id, { words: e.target.value.split('\n') })}
                    />
                  </label>
                </p>
              )}
            </li>
          )
        })}
      </ul>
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

/* ========================================================================== */
/* IDEATE — three drawn primitives, and the named question sets               */
/* ========================================================================== */

/**
 * The picker for the named sets — the SAME shape as `TemplatePicker` one section up,
 * deliberately: a plain name, one line of what running it does, and the credit as a
 * caption underneath (ADR 0004). One pattern, one implementation (ADR 0046).
 *
 * Never called a "method" anywhere a writer reads it: the drawer's first tab is
 * already Method, and there the word means a structure template (ADR 0039).
 */
export function QuestionSetPicker({ onOpen }: { onOpen: (id: IdeaQuestionSetId) => void }) {
  return (
    <ul className="ed-craft-picker">
      {IDEA_QUESTION_SETS.map((set) => (
        <li key={set.id}>
          <button type="button" className="ed-craft-pick" onClick={() => onOpen(set.id)}>
            <span className="w-row-title ed-craft-pick-name">{set.name}</span>
            <span className="w-note ed-craft-pick-summary">{set.summary}</span>
            <span className="w-meta ed-craft-pick-credit">{set.attribution}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

/**
 * One set, open. The list is an `<ol>` when the order carries meaning and a `<ul>`
 * when it does not — which is not decoration: stasis theory works by stopping at the
 * first question your readers would answer differently, and the pre-mortem's first
 * step has to be first, while the topics and the reporter's six are a menu.
 *
 * The pairing block only appears for the set whose generative move IS the pairing.
 */
export function QuestionSetView({ set, onClose }: { set: IdeaQuestionSet; onClose: () => void }) {
  const [pairSeed, setPairSeed] = useState(() => Date.now())
  const pair = set.run === 'in-pairs' ? drawPair(set.steps, pairSeed) : null
  const steps = set.steps.map((step) => (
    <li key={step.id} className="ed-craft-step">
      <span className="w-row-title ed-craft-step-term">{step.term}</span>
      <span className="w-value ed-craft-step-question" dir="auto">
        {step.question}
      </span>
    </li>
  ))

  return (
    <>
      <button type="button" className="ed-link ed-craft-back" onClick={onClose}>
        ‹ All question sets
      </button>
      <h4 className="w-view-title ed-craft-title">{set.name}</h4>
      {/* The credit lives HERE — a caption under a plain name, never in the name. */}
      <p className="w-meta ed-craft-credit">{set.attribution}</p>
      {/* The summary is NOT repeated here: the writer read it in the picker one click
          ago, and the questions below say the same thing by being the questions. A
          second copy is exactly the standing prose the 2026-08-21 census emptied. */}
      {set.run === 'in-order' ? (
        <ol className="ed-craft-steps ed-craft-steps--ordered">{steps}</ol>
      ) : (
        <ul className="ed-craft-steps">{steps}</ul>
      )}
      {pair && (
        <>
          <h5 className="w-card-title ed-craft-sub">Two of them together</h5>
          <p className="ed-craft-combo">
            <span className="w-subject ed-craft-combo-word">{pair[0].term}</span>
            <span className="w-meta ed-craft-combo-plus" aria-hidden="true">
              ×
            </span>
            <span className="w-subject ed-craft-combo-word">{pair[1].term}</span>
          </p>
          <p className="w-note ed-craft-note">How does each of these bear on the other?</p>
          <button
            type="button"
            className="ed-control ed-craft-btn"
            onClick={() => setPairSeed((s) => s + 1)}
          >
            Another pair
          </button>
        </>
      )}
    </>
  )
}

/**
 * THE OBVIOUS TAKES — five slots the writer fills in themselves, before the piece.
 *
 * The five is the instrument: an open-ended list is a brainstorm and gets abandoned at
 * two, and a fixed small number is a ritual that finishes. Nothing generates a take,
 * nothing judges one, and no slot has to be filled — three written is three written.
 *
 * What the exploratory record asked for and did NOT ship: pinning each take as "TAKEN".
 * The 2026-09-04 grounding pass searched for a claimed/off-limits state in ideation and
 * whiteboard tools and found none anywhere (FigJam's Parking Lot and Readwise's discard
 * both mean "set aside", not "used up"), so the label is not invented here. The takes
 * simply sit under a heading that says what they are.
 */
function ObviousTakesCard() {
  const { activeDocument, setObviousTake } = useStudio()
  const spec = craftInstrument('obvious-takes')
  if (!activeDocument || !spec) return null
  const takes = obviousTakesOf(activeDocument)
  const written = takes.filter((t) => t.trim() !== '').length

  return (
    <CraftCardBox title={spec.name}>
      <p className="w-meta ed-craft-credit">{spec.attribution}</p>
      <ol className="ed-craft-obvious">
        {Array.from({ length: OBVIOUS_LIST_SLOTS }, (_, i) => (
          <li key={i} className="ed-craft-obvious-row">
            <label className="ed-craft-obvious-label">
              <span className="w-label ed-craft-obvious-n">{i + 1}</span>
              <input
                type="text"
                className="ed-control ed-craft-obvious-input"
                dir="auto"
                value={takes[i] ?? ''}
                aria-label={`Obvious take ${i + 1}`}
                onChange={(e) => setObviousTake(i, e.target.value)}
              />
            </label>
          </li>
        ))}
      </ol>
      <p className="w-meta ed-craft-count">
        {written} of {OBVIOUS_LIST_SLOTS} written
      </p>
    </CraftCardBox>
  )
}

/**
 * Draw · lens · combine, and the named question sets. Curated cards written for this
 * tool, drawn deterministically — no model is called, nothing is generated, and
 * nothing reads the writing to judge it. They are prompts. The honest label at the
 * bottom says exactly that.
 *
 * The fourth card is not a draw. The three above hand the writer a one-off card; the
 * question sets hand them a named, credited procedure with its own order, run over
 * the SUBJECT rather than over the words already on the page — which is what the
 * lens card does. `research/ideation-and-thinking-tools.md` §E is why they are here
 * and §R is why they are not transcribed from another editor: no mainstream writing
 * editor ships a non-AI prompt deck at all, and the pass found no tool anywhere that
 * ships the topics or stasis as a control. The form comes from the tradition itself.
 */
function IdeatePanel({
  section,
  questions,
  onQuestions,
}: {
  section: Section | null
  questions: IdeaQuestionSetId | null
  onQuestions: (id: IdeaQuestionSetId | null) => void
}) {
  const [promptSeed, setPromptSeed] = useState(() => Date.now())
  const [lensSeed, setLensSeed] = useState(() => Date.now() + 1)
  const [comboSeed, setComboSeed] = useState(() => Date.now() + 2)
  // The words the lens is held over, taken when the panel drew: the writer's live
  // selection if there is one, otherwise the first line of the section they are in.
  const [held, setHeld] = useState<string>(() => selectedText())

  const prompt = drawPrompt(promptSeed)
  const lenses = drawLenses(lensSeed)
  const combo = drawCombination(comboSeed)
  const openSet = questions ? ideaQuestionSet(questions) : null
  const fallback = section ? takePreview(section.body) : ''
  const words = held.trim() || fallback

  return (
    <>
      {/* First card in the tab, because it is the one that comes before the words: the
          obvious takes are written at the start, and the three draws are reached for at
          any point after (ADR 0187). */}
      <ObviousTakesCard />

      <CraftCardBox title="Draw a prompt">
        <p className="w-value ed-craft-prompt" dir="auto">
          {prompt.text}
        </p>
        <button
          type="button"
          className="ed-control ed-craft-btn"
          onClick={() => setPromptSeed((s) => s + 1)}
        >
          Draw another
        </button>
      </CraftCardBox>

      <CraftCardBox title="A lens over your words">
        {words ? (
          <blockquote className="w-prose ed-craft-quote" dir="auto">
            <Bidi>{takePreview(words)}</Bidi>
          </blockquote>
        ) : (
          <p className="w-empty ed-insp-empty">
            Select a line in your page (or click into a section), then take a lens.
          </p>
        )}
        <ul className="ed-craft-lenses">
          {lenses.map((lens) => (
            <li key={lens.id} className="w-value ed-craft-lens">
              {lens.text}
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="ed-control ed-craft-btn"
          // Keep the writer's selection alive: taking focus away from the page would
          // drop it, so the button never takes focus in the first place (the way a
          // formatting toolbar behaves).
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            setHeld(selectedText())
            setLensSeed((s) => s + 1)
          }}
        >
          Other lenses
        </button>
      </CraftCardBox>

      <CraftCardBox title="Two cards together">
        <p className="ed-craft-combo">
          <span className="w-subject ed-craft-combo-word">{combo.tone}</span>
          <span className="w-meta ed-craft-combo-plus" aria-hidden="true">
            ×
          </span>
          <span className="w-subject ed-craft-combo-word">{combo.form}</span>
        </p>
        <p className="w-note ed-craft-note">Write one paragraph that is both.</p>
        <button type="button" className="ed-control ed-craft-btn" onClick={() => setComboSeed((s) => s + 1)}>
          Shuffle
        </button>
      </CraftCardBox>

      <CraftCardBox title="Questions over a subject">
        {openSet ? (
          <QuestionSetView set={openSet} onClose={() => onQuestions(null)} />
        ) : (
          <QuestionSetPicker onOpen={onQuestions} />
        )}
      </CraftCardBox>
      {/* "These are prompts, not judgments..." removed: a near-verbatim restatement of
          the Craft drawer's own umbrella promise (Help "craft" page's opening sentence),
          the clearest duplication the 2026-08-21 census found in this file. */}
    </>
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
        dir="auto"
        aria-label={spec.name}
        placeholder={spec.summary}
        value={spark?.text ?? ''}
        onChange={(e) => setSpark(e.target.value)}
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
          dir="auto"
          aria-label={spec.name}
          placeholder="What is nagging you?"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return
            e.preventDefault()
            park()
          }}
        />
        <button type="button" className="ed-control ed-craft-btn" onClick={park}>
          Park it
        </button>
      </p>
      {worries.length > 0 && (
        <ul className="ed-craft-worries">
          {worries.map((worry) => (
            <li key={worry.id} className="ed-craft-worry">
              <label className="ed-craft-worry-label">
                <input
                  type="checkbox"
                  className="ed-craft-worry-box"
                  checked={worry.settled === true}
                  onChange={(e) => setWorrySettled(worry.id, e.target.checked)}
                />
                <span
                  className={cn('w-value ed-craft-worry-text', worry.settled && 'is-settled')}
                  dir="auto"
                >
                  <Bidi>{worry.text}</Bidi>
                </span>
              </label>
              <button
                type="button"
                className="ed-link ed-craft-forget"
                aria-label={`Let this worry go: ${takePreview(worry.text)}`}
                onClick={() => removeWorry(worry.id)}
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
      {/* The two note cards come first, in the order a piece is written: why you started,
          then what has been nagging you since (ADR 0187). The saved lines follow, because
          they are the tab's oldest inhabitant and the only one that reaches across
          documents. */}
      <SparkCard />
      <WorriesCard focusToken={worryFocusToken} onFocused={onWorryFocused} />

      <p className="w-sub ed-craft-sub">Lines you kept</p>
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

export function CraftTab({
  section,
  revealWorries,
  onWorriesRevealed,
}: {
  section: Section | null
  /**
   * Edit ▸ Park a worry was run: show Memory and put the caret in the capture field.
   * The `{ token }` + `onRevealed` shape is the dock's own reveal-request pattern
   * (`revealComment`, `revealHeldBeats`), reused rather than invented (ADR 0046).
   */
  revealWorries?: { token: number } | null
  onWorriesRevealed?: () => void
}) {
  const [view, setView] = useState<CraftView>(readView)
  const token = revealWorries?.token ?? null
  useEffect(() => {
    if (token === null) return
    setView((cur) => {
      const next = { ...cur, sub: 'memory' as const }
      writeView(next)
      return next
    })
  }, [token])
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
            onOpen={(template) => update({ template })}
            onActs={(acts) => update({ acts })}
          />
        )}
        {view.sub === 'ideate' && (
          <IdeatePanel
            section={section}
            questions={view.questions}
            onQuestions={(questions) => setView((v) => ({ ...v, questions }))}
          />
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
