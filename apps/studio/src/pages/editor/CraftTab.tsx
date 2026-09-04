import { Suspense, lazy, useMemo, useState, type CSSProperties } from 'react'
import {
  ACT_CHOICES,
  BEAT_SHEET,
  CRAFT_TEMPLATES,
  DEFAULT_ACTS,
  actRuler,
  beatMarked,
  hasSceneCard,
  markedBeatCount,
  resurfacedFrom,
  resurfacedLine,
  sectionOptions,
  slotMemory,
  sceneCard,
  takePreview,
  type CraftTemplateId,
  type IdeaQuestionSetId,
  type Section,
} from '@katib/core'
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
 * Sudowrite's Brainstorm/Story Bible panels. Memory's own precedent (a bookmarks/
 * reading-list pattern — Safari Reading List, Pocket) is named in that entry but not
 * yet independently checked; flagged there for a follow-up pass, not claimed as grounded.
 * Memory's SCOPED pool (ADR 0194) is grounded separately, in
 * research/ideation-and-thinking-tools.md §C, which names a scoped pool as one of the
 * two mechanisms real gentle-resurfacing implementations ship that this studio did not.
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
/* MEMORY — saved lines, resurfaced gently                                    */
/* ========================================================================== */

/**
 * "Wake me when you've forgotten me." One line from something else you wrote, shown
 * when you open this tab and again when you ask for another. Deliberately NOT a
 * reminder queue: no badge on the tab, no unread count, no notification — and never a
 * line from the piece already in front of you.
 */
function MemoryPanel({ section }: { section: Section | null }) {
  const { savedLines, saveLine, forgetSavedLine, activeDocument, takes } = useStudio()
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
      <button
        type="button"
        className="ed-control ed-craft-btn ed-craft-btn--wide"
        // Same trick as the lens button: never steal the selection we are about to save.
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => saveLine(selectedText(), section?.id ?? null)}
      >
        Save the selected line
      </button>

      {fromSlot && (
        <CraftCardBox title={`From what you have written for ${slot}`}>
          <blockquote className="w-prose ed-craft-quote" dir="auto">
            <Bidi>{fromSlot.text}</Bidi>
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
