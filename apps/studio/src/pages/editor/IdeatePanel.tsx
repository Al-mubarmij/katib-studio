import { useWrites } from '@/shared/projectLimit'
import { useState } from 'react'
import {
  OBVIOUS_LIST_SLOTS,
  drawCombination,
  drawLenses,
  drawPair,
  drawPrompt,
  ideaQuestionSet,
  ideaSetsIn,
  obviousTakesOf,
  takePreview,
  type IdeaQuestionSet,
  type IdeaQuestionSetId,
  type Section,
} from '@katib/core'
import { autoDir } from '@katib/ui'
import { craftInstrument } from '@katib/core/craftCatalogue'
import { useStudio } from '@/features/session/StudioProvider'
import { selectedText } from '@/shared/selection'
import { CraftCardBox } from './CraftCardBox'

/**
 * IDEATE — three drawn primitives, and the named ways into a subject.
 *
 * THE CHUNK (ADR 0180, holding ADR 0129's budgets). This is a MODULE of its own, and
 * `CraftTab.tsx` reaches it through `React.lazy`, because the catalogue it renders is
 * the largest single body of text the studio ships to the drawer: nineteen sets, each
 * with its steps, its summary and its credit. Held in the always-loaded bundle it
 * would push the total every writer downloads past its budget, and a budget is not
 * answered by raising it. Held here it is downloaded the moment a writer opens the
 * Ideate tab and never before — the seam ADR 0130 opened for the editor and ADR 0143
 * used for the Word encoder, one level down. The catalogue itself lives in
 * `@katib/core`'s `ideaSets.ts`, split out of `craft.ts` for the same reason: the app
 * shell reads the saved-lines half of that module, so anything sharing the file with
 * it is loaded at startup whether or not it is ever read.
 *
 * Nothing about the panel's behaviour changes across that boundary. The view state it
 * is handed — which set is open — still lives in `CraftTab`'s one remembered view, so
 * coming back to the drawer still finds it as you left it.
 *
 * THE IP LINE (ADR 0004, hard): every set is named plainly and credited in a caption
 * underneath. No trademarked or branded title appears anywhere a writer can read it.
 *
 * Precedent: research/ideation-and-thinking-tools.md §R and §E, and
 * research/idea-generation-methods.md — carried over from `CraftTab.tsx`, where this
 * panel was written and where its full precedent note stands.
 */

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
      <span className="w-value ed-craft-step-question" {...autoDir(step.question)}>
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
export function ObviousTakesCard() {
  const edits = useWrites()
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
                {...autoDir(takes[i] ?? '')}
                value={takes[i] ?? ''}
                aria-label={`Obvious take ${i + 1}`}
                {...edits.type((e) => setObviousTake(i, e.target.value))}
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
export function IdeatePanel({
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
      <ObviousTakesCard />

      <CraftCardBox title="Draw a prompt">
        <p className="w-value ed-craft-prompt" {...autoDir(prompt.text)}>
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
          <blockquote className="w-prose ed-craft-quote" {...autoDir(words)}>
            {takePreview(words)}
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
            {/* Three headings over one catalogue, because that is the choice a writer
                actually makes: put questions to the subject, do something to it and read
                what falls out, or work through it in stages. The picker is the same
                component under each. */}
            <h5 className="w-sub ed-craft-sub">Questions to put to it</h5>
            <QuestionSetPicker sets={ideaSetsIn('ask')} onOpen={onQuestions} />
            <h5 className="w-sub ed-craft-sub">Something to do with it</h5>
            <QuestionSetPicker sets={ideaSetsIn('do')} onOpen={onQuestions} />
            <h5 className="w-sub ed-craft-sub">A way of working through it</h5>
            <QuestionSetPicker sets={ideaSetsIn('work')} onOpen={onQuestions} />
          </>
        )}
      </CraftCardBox>
      {/* "These are prompts, not judgments..." removed: a near-verbatim restatement of
          the Craft drawer's own umbrella promise (Help "craft" page's opening sentence),
          the clearest duplication the 2026-08-21 census found in this file. */}
    </>
  )
}
