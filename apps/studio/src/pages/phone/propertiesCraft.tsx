/**
 * CRAFT ON A PHONE (ADR 0247; the phone design's §6.12, mocks 24 and 24b): the pages the
 * Properties sheet pushes from its Craft rows. On each, the desk's cards stack in one column:
 *
 *  · METHOD: the methods as rows of the name, the summary (up to two lines) and the credit,
 *    each pushing its page: a checklist as rows with checkmarks, the act ruler's Acts as a
 *    choice of four over its ruler, the scene card's two fields, the constraint rack.
 *  · IDEATE: the desk's cards (`IdeatePanel`).
 *  · MEMORY: the Spark field, the Worries (Park it; Let it go as the swipe) and the lines kept.
 *
 * Every mark is the desk's own and one ⌘Z step; which act count and which question set were
 * last open are the desk drawer's remembered view (`readCraftView`).
 *
 * Its own module, beside the desk drawer's chunk, fetched the first time a phone opens a Craft
 * page, so a writer who never opens Craft never downloads it.
 *
 * Precedent: `reference/patterns/a-sheet-and-its-heights.md` and
 * `reference/patterns/rows-and-lists-on-a-phone.md`, with `reference/patterns/swipe-actions-on-a-row.md`.
 */
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import {
  ACT_CHOICES,
  actRuler,
  beatMarked,
  briefField,
  chromeCount,
  hasSceneCard,
  markedBeatCount,
  markedStepCount,
  projectTypeIdOf,
  resurfacedFrom,
  resurfacedLine,
  scaffoldStepMarked,
  sceneCard,
  sectionOptions,
  slotMemory,
  sparkOf,
  takePreview,
  worriesOf,
  type IdeaQuestionSetId,
  type Section,
} from '@katib/core'
import { BEAT_SHEET, craftInstrument } from '@katib/core/craftCatalogue'
import { craftProfileFor, projectTypeFor } from '@katib/packs'
import { autoDir, Bidi, cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { CheckIcon } from '@/shared/icons'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { SAVE_LINE_WHY } from '@/shared/commandFacts'
import { useWrites } from '@/shared/projectLimit'
import { selectedText, useHasSelectedText } from '@/shared/selection'
import { ChipRadioGroup } from '@/pages/editor/ChipRadioGroup'
import { ConstraintRack, LadderNote, methodRows, readCraftView, writeCraftView } from '@/pages/editor/CraftTab'
import { type MenuBarItem } from '@/pages/editor/MenuBar'
import { FactRow, PhoneField } from '@/shared/phone/controls'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { SwipeRow } from '@/shared/phone/SwipeRow'
import { MoreButton } from './MoreButton'
import { type CraftPageId } from './propertiesSheet'
import '@/pages/editor/craft.css'

const IdeatePanel = lazy(() => import('@/pages/editor/IdeatePanel').then((m) => ({ default: m.IdeatePanel })))

export interface CraftPageProps {
  page: CraftPageId
  section: Section | null
  /** Edit ▸ Park a worry: the Worries field takes the caret. */
  worryToken: number | null
  onOpenMethod: (id: string, title: string) => void
}

/** "at 50%" or "50–75%", the desk's beat positions. */
const positionLabel = (at: number, to?: number): string => (to === undefined ? `at ${at}%` : `${at}–${to}%`)

/** "12 Feb", the desk's dates for a saved line and a spark. */
function whenSaved(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

/** The methods this project type offers, in the desk drawer's order (ADR 0192). */
function useMethodRows() {
  const { activeProject, projectBrief } = useStudio()
  const awareness = briefField(projectBrief, 'reader-awareness') || undefined
  const sophistication = briefField(projectBrief, 'market-sophistication') || undefined
  const choice = useMemo(() => ({ awareness, sophistication }), [awareness, sophistication])
  const profile = craftProfileFor(projectTypeFor(activeProject ? projectTypeIdOf(activeProject) : null).craftProfileId)
  const rows = useMemo(() => methodRows(profile?.methodIds ?? [], choice), [profile, choice])
  return { rows, choice }
}

export function CraftPage({ page, section, worryToken, onOpenMethod }: CraftPageProps) {
  if (page === 'method') return <MethodList onOpen={onOpenMethod} />
  if (page === 'ideate') return <Ideate section={section} />
  if (page === 'memory') return <Memory section={section} worryToken={worryToken} />
  return <MethodSheet id={page.method} section={section} />
}

/** The methods, a row each: name, summary and credit (mock 24b). */
function MethodList({ onOpen }: { onOpen: (id: string, title: string) => void }) {
  const { rows, choice } = useMethodRows()
  return (
    <>
      <div className="phone-craft__ladder">
        <LadderNote choice={choice} />
      </div>
      <ListGroup className="phone-craft__methods">
        {rows.map((row) => (
          <ListRow key={row.id} title={row.name} detail={row.summary} extra={row.attribution} detailWraps chevron onPress={() => onOpen(row.id, row.name)} />
        ))}
        <ListRow
          title="Constraints"
          detail="Rules you set yourself for this piece. Nothing is blocked; where the writing crosses one, Findings says so."
          detailWraps
          chevron
          onPress={() => onOpen('constraints', 'Constraints')}
        />
      </ListGroup>
    </>
  )
}

/** One method, open: its credit, then its checklist, ruler, card or rack. */
function MethodSheet({ id, section }: { id: string; section: Section | null }) {
  const { rows } = useMethodRows()
  if (id === 'constraints') {
    return (
      <div className="phone-craft__rack ed-craft">
        <ConstraintRack />
      </div>
    )
  }
  const spec = rows.find((row) => row.id === id)
  if (!spec) return null
  return (
    <>
      <p className="phone-craft__credit">{spec.attribution}</p>
      {id === 'act-ruler' ? <ActRuler /> : null}
      {id === 'beat-sheet' ? <BeatSheet /> : null}
      {id === 'scene-card' ? <SceneCard section={section} /> : null}
      {spec.scaffold ? <Scaffold scaffold={spec.scaffold} /> : null}
    </>
  )
}

/** The act ruler: Acts as a choice of four, the ruler, and where each act breaks. */
function ActRuler() {
  const { activeDocument } = useStudio()
  const { viewState } = useStudioStorage()
  const [acts, setActs] = useState(() => readCraftView(viewState).acts)
  if (!activeDocument) return null
  const view = actRuler(activeDocument, acts)
  const titleOf = (id: string | null): string => {
    const found = id ? view.sections.find((s) => s.id === id) : undefined
    return found?.title.trim() || 'Untitled section'
  }
  return (
    <>
      <div className="phone-craft__acts">
        <ChipRadioGroup
          legend="Acts"
          name="phone-craft-acts"
          className="ed-craft-seg phone-craft__seg"
          optionClassName="ed-craft-seg-btn"
          options={ACT_CHOICES.map((n) => ({ id: String(n), label: `${n} acts` }))}
          value={String(acts)}
          onChange={(next) => {
            setActs(Number(next))
            writeCraftView({ ...readCraftView(viewState), acts: Number(next) }, viewState)
          }}
        />
      </div>
      {view.totalWords === 0 ? (
        <ListGroup>
          <ListRow title="Nothing written yet. The ruler measures words, so it has nothing to measure." className="phone-item--none" />
        </ListGroup>
      ) : (
        <ListGroup footer={`${chromeCount(view.totalWords)} words measured.`}>
          <li className="phone-craft__ruler-row">
            <div className="ed-craft-ruler" role="img" aria-label={`${view.sections.length} sections with ${acts} acts marked`}>
              {view.sections.map((s) => (
                <span key={s.id} className="ed-craft-ruler-span" style={{ '--ed-span': `${Math.max(0, s.endPct - s.startPct)}%` } as CSSProperties} />
              ))}
              {view.markers.map((m) => (
                <span key={m.label} className="ed-craft-ruler-mark" style={{ '--ed-at': `${m.at}%` } as CSSProperties} aria-hidden="true" />
              ))}
            </div>
          </li>
          <FactRow label="Act 1" value="starts the piece" />
          {view.markers.map((m) => (
            <FactRow
              key={m.label}
              label={m.label}
              value={
                m.sectionId ? (
                  <>
                    at {m.at}% — inside <Bidi>{titleOf(m.sectionId)}</Bidi>
                  </>
                ) : (
                  `at ${m.at}%`
                )
              }
            />
          ))}
        </ListGroup>
      )}
    </>
  )
}

/** The 15-beat sheet: a row a beat, ticked at its leading end. */
function BeatSheet() {
  const { activeDocument, toggleBeat } = useStudio()
  if (!activeDocument) return null
  return (
    <ListGroup heading={`${markedBeatCount(activeDocument)} of ${BEAT_SHEET.length} ticked`}>
      {BEAT_SHEET.map((beat) => (
        <ListRow
          key={beat.id}
          title={beat.name}
          value={positionLabel(beat.at, beat.to)}
          detail={beat.note}
          detailWraps
          checked={beatMarked(activeDocument, beat.id)}
          checkAt="leading"
          writes
          onPress={() => toggleBeat(beat.id)}
        />
      ))}
    </ListGroup>
  )
}

/** A copy structure's steps, ticked as the beat sheet's are. */
function Scaffold({ scaffold }: { scaffold: { id: string; steps: readonly { id: string; name: string; note: string }[] } }) {
  const { activeDocument, toggleScaffoldStep } = useStudio()
  if (!activeDocument) return null
  const stepIds = scaffold.steps.map((step) => step.id)
  return (
    <ListGroup heading={`${markedStepCount(activeDocument, scaffold.id, stepIds)} of ${scaffold.steps.length} ticked`}>
      {scaffold.steps.map((step) => (
        <ListRow
          key={step.id}
          title={step.name}
          detail={step.note}
          detailWraps
          checked={scaffoldStepMarked(activeDocument, scaffold.id, step.id)}
          checkAt="leading"
          writes
          onPress={() => toggleScaffoldStep(scaffold.id, step.id, stepIds)}
        />
      ))}
    </ListGroup>
  )
}

/** The scene card's two notes on the section in view. */
function SceneCard({ section }: { section: Section | null }) {
  const { activeDocument, setSceneCard } = useStudio()
  const total = activeDocument?.sections.length ?? 0
  const withCards = (activeDocument?.sections ?? []).filter(hasSceneCard).length
  if (!section) {
    return (
      <ListGroup>
        <ListRow title="No section selected." className="phone-item--none" />
      </ListGroup>
    )
  }
  const card = sceneCard(section)
  return (
    <section className="phone-group phone-properties__form">
      <h2 className="phone-group__heading phone-group__heading--typed" {...autoDir(section.title.trim() || 'Untitled section')}>
        {section.title.trim() || 'Untitled section'}
      </h2>
      <PhoneField label="Who wants what" value={card.intention} placeholder="She wants the letter back." multiline onChange={(intention) => setSceneCard(section.id, { intention })} />
      <PhoneField label="What blocks it" value={card.obstacle} placeholder="Her brother burned it." multiline onChange={(obstacle) => setSceneCard(section.id, { obstacle })} />
      {total > 0 ? <p className="phone-group__footer">{`${withCards} of ${total} sections have a card.`}</p> : null}
    </section>
  )
}

/** Ideate: the desk's cards, stacked. */
function Ideate({ section }: { section: Section | null }) {
  const { viewState } = useStudioStorage()
  const [questions, setQuestions] = useState<IdeaQuestionSetId | null>(() => readCraftView(viewState).questions)
  return (
    <div className="phone-craft__cards ed-craft">
      <Suspense fallback={null}>
        <IdeatePanel
          section={section}
          questions={questions}
          onQuestions={(next) => {
            setQuestions(next)
            writeCraftView({ ...readCraftView(viewState), questions: next }, viewState)
          }}
        />
      </Suspense>
    </div>
  )
}

/** Memory: why you started, what is nagging you, and the lines you kept. */
function Memory({ section, worryToken }: { section: Section | null; worryToken: number | null }) {
  const edits = useWrites()
  const { activeDocument, setSpark, parkWorry, setWorrySettled, removeWorry, savedLines, saveLine, forgetSavedLine, takes } = useStudio()
  const hasLineToSave = useHasSelectedText()
  const [draft, setDraft] = useState('')
  const [seed, setSeed] = useState(() => Date.now())
  const worryField = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null)
  useEffect(() => {
    if (worryToken !== null) worryField.current?.focus()
  }, [worryToken])
  const slot = section?.title.trim() ?? ''
  const onSlot = useMemo(
    () =>
      slot.length === 0
        ? []
        : slotMemory({ lines: savedLines, options: sectionOptions(takes, activeDocument?.sections ?? []), slot, liveText: section?.body ?? '' }),
    [slot, savedLines, takes, activeDocument, section],
  )
  const spark = craftInstrument('spark')
  const worries = craftInstrument('worries')
  if (!activeDocument) return null
  const sparkNote = sparkOf(activeDocument)
  const parked = worriesOf(activeDocument)
  const fromSlot = resurfacedFrom(onSlot, seed)
  const surfaced = fromSlot ? null : resurfacedLine(savedLines, { seed, excludeDocId: activeDocument.id })
  const park = () => {
    if (draft.trim() === '') return
    parkWorry(draft)
    setDraft('')
  }
  return (
    <>
      {spark ? (
        <section className="phone-group phone-properties__form">
          <h2 className="phone-group__heading">{spark.name}</h2>
          <PhoneField label={spark.name} labelHidden multiline value={sparkNote?.text ?? ''} placeholder={spark.summary} onChange={setSpark} />
          <p className="phone-group__footer">
            {spark.attribution}
            {sparkNote ? ` · Written ${whenSaved(sparkNote.writtenAt)}${sparkNote.rewrittenAt ? ` · rewritten ${whenSaved(sparkNote.rewrittenAt)}` : ''}` : ''}
          </p>
        </section>
      ) : null}
      {worries ? (
        <section className="phone-group phone-properties__form phone-craft__worries">
          <h2 className="phone-group__heading">{worries.name}</h2>
          <PhoneField
            label={worries.name}
            labelHidden
            value={draft}
            placeholder="What is nagging you?"
            enterKeyHint="done"
            onReturn={park}
            inputRef={worryField}
            onChange={setDraft}
          />
          <ul className="phone-items phone-items--grouped">
            <ListRow title="Park it" tone="act" disabled={draft.trim() === ''} writes onPress={park} />
            {parked.map((worry) => {
              const menu: MenuBarItem[] = [edits.row({ kind: 'action', id: 'let-go', label: 'Let it go', run: () => removeWorry(worry.id) })]
              return (
                <SwipeRow key={worry.id} className="phone-item phone-item--1" fullSwipe acts={[{ id: 'let-go', label: 'Let it go', onAct: () => removeWorry(worry.id) }]}>
                  <button
                    type="button"
                    className="phone-item__main"
                    aria-pressed={worry.settled === true}
                    {...edits.press(() => setWorrySettled(worry.id, worry.settled !== true))}
                  >
                    <span className={cn('phone-item__check', worry.settled !== true && 'is-off')} aria-hidden="true">
                      <CheckIcon size={20} />
                    </span>
                    <span className="phone-item__text">
                      <span className={cn('phone-item__line1', worry.settled && 'phone-craft__settled')} {...autoDir(worry.text)}>
                        {worry.text}
                      </span>
                    </span>
                  </button>
                  <span className="phone-item__trailing">
                    <MoreButton place="row" items={menu} label={`More actions for ${takePreview(worry.text)}`} hint="More actions" menuLabel={takePreview(worry.text)} />
                  </span>
                </SwipeRow>
              )
            })}
          </ul>
          <p className="phone-group__footer">{worries.attribution}</p>
        </section>
      ) : null}
      <ListGroup heading="Lines you kept">
        <ListRow
          title="Save the selected line"
          tone="act"
          disabled={!hasLineToSave}
          reason={SAVE_LINE_WHY}
          writes
          onPress={() => saveLine(selectedText(), section?.id ?? null)}
        />
      </ListGroup>
      {fromSlot || surfaced ? (
        <ListGroup heading={fromSlot ? `From what you have written for ${slot}` : 'From something you wrote before'}>
          <ListRow
            title={(fromSlot ?? surfaced)!.text}
            detail={fromSlot ? fromSlot.from || 'Untitled' : `${surfaced!.docTitle || 'Untitled'}${surfaced!.sectionTitle ? ` · ${surfaced!.sectionTitle}` : ''}`}
            titleWraps
            className="phone-craft__quote"
          />
          <ListRow title="Show another" tone="act" onPress={() => setSeed((s) => s + 1)} />
        </ListGroup>
      ) : null}
      <ListGroup heading="Saved lines">
        {savedLines.length === 0 ? (
          <ListRow title="Nothing saved yet." className="phone-item--none" />
        ) : (
          savedLines.map((line) => (
            <SwipeRow key={line.id} className="phone-item phone-item--2" fullSwipe acts={[{ id: 'forget', label: 'Forget', onAct: () => forgetSavedLine(line.id) }]}>
              <div className="phone-item__main">
                <span className="phone-item__text">
                  <span className="phone-item__line1" {...autoDir(line.text)}>
                    {takePreview(line.text)}
                  </span>
                  <span className="phone-item__line2">
                    <Bidi>{line.docTitle || 'Untitled'}</Bidi>
                    {` · ${whenSaved(line.savedAt)}`}
                  </span>
                </span>
              </div>
              <span className="phone-item__trailing">
                <MoreButton
                  place="row"
                  items={[edits.row({ kind: 'action', id: 'forget', label: 'Forget', run: () => forgetSavedLine(line.id) })]}
                  label={`More actions for ${takePreview(line.text)}`}
                  hint="More actions"
                  menuLabel={takePreview(line.text)}
                />
              </span>
            </SwipeRow>
          ))
        )}
      </ListGroup>
    </>
  )
}
