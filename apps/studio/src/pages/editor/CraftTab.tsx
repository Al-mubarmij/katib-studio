import { useState, type CSSProperties, type ReactNode } from 'react'
import {
  ACT_CHOICES,
  BEAT_SHEET,
  CRAFT_TEMPLATES,
  DEFAULT_ACTS,
  IDEA_QUESTION_SETS,
  actRuler,
  beatMarked,
  drawCombination,
  drawLenses,
  drawPair,
  drawPrompt,
  hasSceneCard,
  ideaQuestionSet,
  ideaSetsIn,
  markedBeatCount,
  resurfacedLine,
  sceneCard,
  takePreview,
  type CraftTemplateId,
  type IdeaQuestionSet,
  type IdeaQuestionSetId,
  type Section,
} from '@katib/core'
import { Bidi } from '@katib/ui'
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
 * Ideate's fourth card, the named question sets, has NO software precedent to
 * transcribe and that is a checked finding, not an omission:
 * research/ideation-and-thinking-tools.md §R found no mainstream writing editor
 * shipping a non-AI prompt deck at all, and §E found no tool anywhere shipping the
 * topics or stasis theory as a control. Its form is transcribed from the traditions
 * themselves, cited per set in `craft.ts`; it reuses this file's own already-checked
 * picker shape (ADR 0046) rather than inventing a second one. The same holds for the
 * six sets added by ADR 0180: research/idea-generation-methods.md checked the one
 * product the owner pointed at (a web catalogue of numbered tools run one at a time
 * against a brief) and found its craft to be classical rhetoric and 20th-century
 * method literature under new names, so what is transcribed here is those older
 * traditions with their own sources, never that product's wording. The two headings
 * over one catalogue are this file's own picker rendered twice.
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

interface CraftView {
  sub: CraftSubTab
  template: CraftTemplateId | null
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
const isTemplateId = (v: unknown): v is CraftTemplateId => CRAFT_TEMPLATES.some((t) => t.id === v)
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
function TemplatePicker({ onOpen }: { onOpen: (id: CraftTemplateId) => void }) {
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
  template: CraftTemplateId | null
  acts: number
  section: Section | null
  onOpen: (id: CraftTemplateId | null) => void
  onActs: (n: number) => void
}) {
  if (template === null) return <TemplatePicker onOpen={onOpen} />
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
export function QuestionSetPicker({
  sets,
  onOpen,
}: {
  sets: readonly IdeaQuestionSet[]
  onOpen: (id: IdeaQuestionSetId) => void
}) {
  return (
    <ul className="ed-craft-picker">
      {sets.map((set) => (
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
        ‹ All ways in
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
          <h5 className="w-sub ed-craft-sub">Two of them together</h5>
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

      <CraftCardBox title="Ways into a subject">
        {openSet ? (
          <QuestionSetView set={openSet} onClose={() => onQuestions(null)} />
        ) : (
          <>
            {/* Two headings over one catalogue, because that is the choice a writer
                actually makes: put questions to the subject, or do something to it and
                read what falls out. The picker is the same component either side. */}
            <h5 className="w-sub ed-craft-sub">Questions to put to it</h5>
            <QuestionSetPicker sets={ideaSetsIn('ask')} onOpen={onQuestions} />
            <h5 className="w-sub ed-craft-sub">Something to do with it</h5>
            <QuestionSetPicker sets={ideaSetsIn('do')} onOpen={onQuestions} />
          </>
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
        {view.sub === 'memory' && <MemoryPanel section={section} />}
      </div>
    </div>
  )
}
