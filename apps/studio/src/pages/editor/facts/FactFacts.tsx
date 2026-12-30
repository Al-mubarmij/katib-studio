/**
 * WHAT IS KNOWN OF THE FACT THAT IS OPEN, in the Inspector (ADR 0259 point 5): whether it is settled, by whom,
 * when and why; when only it is true; who said it and what proves it; while it is open, whom it waits for;
 * how it was said before; and who answered about it.
 *
 * Precedent: `reference/patterns/a-fact-and-its-places.md`, in the Inspector's own cards and rows.
 */
import { lazy, Suspense, useId, useState } from 'react'
import { alreadyApproved } from '@katib/core/answers'
import {
  askAboutFact,
  askedOfFact,
  earlierOf,
  factsOf,
  forgetWording,
  pageOfFact,
  setFactField,
  settleFact,
  type Fact,
} from '@katib/core/projectFacts'
import { cameFromOf, factCameFrom } from '@katib/core/cameFrom'
import { isDay } from '@katib/core/posts'
import { fieldDir, Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { commentChangeLimit } from '@/features/sharing/commentLimits'
import { roleLimit } from '@/features/sharing/roleLimits'
import { useSomePages, useWrites } from '@/shared/projectLimit'
import { DAY_AND_YEAR, when } from '@/shared/when'
import { AnswerActs } from '../answers/AnswerActs'
import { answerLimit } from '../answers/answering'
import { AnsweredBy } from '../answers/AnsweredBy'
import { DayField } from '../calendar/DayField'
import { ByField, ForField } from '../catchUp/AskFields'
import { useDays } from '../catchUp/useDays'
import { materialName } from '../materials/materialName'
import { useType } from '../typeParts'
import { Row } from '../typeViews/facts'
import { MenuButton } from '../typeViews/MenuButton'
import { answerFact, editFact } from './factActs'
import { useHeldText } from './heldText'
import { STATES, stateOf } from './useFacts'
import { waitForProof } from './waitingProof'
import '../answers/answers.css'
import './facts.css'

const FirstRow = lazy(() => import('../cameFrom/FirstRow'))
/** The project it was copied from, on what came with it. */
export function FactFrom({ fact, phone }: { fact: Fact; phone: boolean }) {
  const { activeProject } = useStudio()
  const from = factCameFrom(activeProject, fact) ? cameFromOf(activeProject) : null
  return from ? (
    <Suspense fallback={null}>
      <FirstRow from={from} at={{ fact: fact.id }} phone={phone} />
    </Suspense>
  ) : null
}

export function FactFacts() {
  const { activeProject } = useStudio()
  const open = useType()?.acts.fact
  const fact = factsOf(activeProject).find(({ id }) => id === open)
  return fact ? <OneFact key={fact.id} fact={fact} /> : <p className="w-empty">No fact selected.</p>
}

export type FactState = keyof typeof STATES
/** The acts of the Inspector's fields and a phone's, made once. */
export function useFactFields(fact: Fact) {
  const studio = useStudio()
  const edit = (run: (fact: Fact) => Fact) => editFact(studio, fact.id, run)
  const { today } = useDays()
  const asked = askedOfFact(fact)
  const stamp = () => ({ id: crypto.randomUUID(), now: new Date().toISOString(), ...(studio.liveMe && { author: studio.liveMe }) })
  return {
    edit,
    asked,
    /** Why this person may not ask about it, or change what somebody else asked. */
    askLimit: asked && !studio.mayChangeComment(asked) ? commentChangeLimit(studio.liveRole, studio.liveWithoutAccount) : answerLimit(studio),
    state: (next: FactState) => edit((now) => settleFact(now, next === 'open' ? undefined : next, { by: studio.liveMe?.name, on: today, now: new Date().toISOString() })),
    ask: (next: Parameters<typeof askAboutFact>[1]) => edit((now) => askAboutFact(now, { for: asked?.for, by: asked?.by, ...next }, stamp())),
  }
}
function TextRow({ label, value, onKeep }: { label: string; value: string; onKeep: (text: string) => void }) {
  const id = useId()
  const edits = useWrites()
  const text = useHeldText(value, onKeep)
  return (
    <Row label={label} htmlFor={id}>
      <input
        id={id}
        type="text"
        className="w-value ed-insp-number fc-text"
        autoComplete="off"
        {...fieldDir(text.value)}
        value={text.value}
        {...edits.type((event) => text.type(event.target.value))}
        onBlur={text.settle}
        onKeyDown={(event) => event.key === 'Enter' && text.settle()}
      />
    </Row>
  )
}
/** A field of more than a few words: its name over it. */
function NoteField({ label, value, onKeep }: { label: string; value: string; onKeep: (text: string) => void }) {
  const id = useId()
  const edits = useWrites()
  const text = useHeldText(value, onKeep)
  return (
    <div className="ed-insp-row fc-note">
      <label className="w-label" htmlFor={id}>
        {label}
      </label>
      <textarea id={id} rows={1} className="ed-input ed-insp-note-input" {...fieldDir(text.value)} value={text.value} {...edits.type((event) => text.type(event.target.value))} onBlur={text.settle} />
    </div>
  )
}

function OneFact({ fact }: { fact: Fact }) {
  const id = useId()
  const edits = useWrites()
  const { edit, state, ask, asked, askLimit } = useFactFields(fact)
  const { days } = useDays()
  const earlier = earlierOf(fact)
  const isOpen = fact.state === undefined
  const stands = stateOf(fact, useStudio().activeProject)
  // Who settled it and why, who said it, its proof and what was answered are the project's (ADR 0259 point 10).
  const somePages = useSomePages()
  return (
    <>
      <section className="ed-insp-card fc-card" aria-label="Fact">
        <h3 className="w-card-title ed-insp-card-title">Fact</h3>
        <Row label="State" htmlFor={`${id}-state`}>
          <select id={`${id}-state`} className="w-value ed-insp-select" value={fact.state ?? 'open'} {...edits.choose((event) => state(event.target.value as FactState))}>
            {Object.entries(STATES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Row>
        {stands === STATES[fact.state ?? 'open'] ? null : (
          <div className="ed-insp-row">
            <span className="w-label ed-insp-key">{stands}</span>
          </div>
        )}
        {isOpen ? null : (
          <>
            {somePages ? null : <TextRow label="By" value={fact.settledBy ?? ''} onKeep={(text) => edit((now) => setFactField(now, 'settledBy', text))} />}
            <Row label="On" htmlFor={`${id}-on`}>
              <DayField id={`${id}-on`} value={isDay(fact.on ?? '') ? fact.on! : null} words={days} onChange={(day) => edit((now) => setFactField(now, 'on', day ?? ''))} />
            </Row>
            {somePages ? null : <NoteField label="Why" value={fact.why ?? ''} onKeep={(text) => edit((now) => setFactField(now, 'why', text))} />}
          </>
        )}
        <FactFrom fact={fact} phone={false} />
        <NoteField label="Only if" value={fact.condition ?? ''} onKeep={(text) => edit((now) => setFactField(now, 'condition', text))} />
        {somePages ? null : (
          <>
            <TextRow label="Said by" value={fact.source ?? ''} onKeep={(text) => edit((now) => setFactField(now, 'source', text))} />
            <Proof fact={fact} edit={edit} />
          </>
        )}
      </section>
      {isOpen ? (
        <section className="ed-insp-card fc-card" aria-label="Question">
          <h3 className="w-card-title ed-insp-card-title">Question</h3>
          <Row label="For" htmlFor={`${id}-for`}>
            <ForField id={`${id}-for`} value={asked?.for} onChange={(person) => ask({ for: person ?? undefined })} limit={askLimit} />
          </Row>
          <Row label="By" htmlFor={`${id}-by`}>
            <ByField id={`${id}-by`} value={asked?.by} onChange={(by) => ask({ by: by ?? undefined })} limit={askLimit} />
          </Row>
        </section>
      ) : null}
      {earlier.length > 0 ? (
        <section className="ed-insp-card fc-card" aria-label="Before">
          <h3 className="w-card-title ed-insp-card-title">Before</h3>
          {earlier.map((one) => (
            <div key={one.id} className="fc-before">
              <div className="fc-before__words">
                <Words className="w-value fc-was fc-says">{one.words}</Words>
                <button type="button" className="ed-control" aria-label={`Remove “${one.words}”`} {...edits.press(() => edit((now) => forgetWording(now, one.id)))}>
                  Remove
                </button>
              </div>
              <Row label="From">
                <span className="w-value ed-insp-val">{when(one.at, DAY_AND_YEAR)}</span>
              </Row>
              <Row label="Until">
                <span className="w-value ed-insp-val">{when(one.until ?? one.at, DAY_AND_YEAR)}</span>
              </Row>
            </div>
          ))}
        </section>
      ) : null}
      {somePages ? null : <Answers fact={fact} />}
    </>
  )
}

function Proof({ fact, edit }: { fact: Fact; edit: (run: (fact: Fact) => Fact) => void }) {
  const { projectMaterials, activeDocument } = useStudio()
  const acts = useType()!.acts
  const edits = useWrites()
  const { proof } = fact
  const material = projectMaterials.find(({ id }) => id === proof?.materialId)
  const read = (id: string, words?: { start: number; end: number }) => activeDocument && acts.goToView(activeDocument.id, 'material', id, words)
  return (
    <div className="ed-insp-row fc-note">
      <span className="w-label">Proof</span>
      {proof ? (
        <>
          <Words className="w-body-sm fc-quote fc-says">{proof.quote}</Words>
          {material ? <Words className="w-meta">{materialName(material)}</Words> : null}
        </>
      ) : null}
      <span className="fc-acts">
        {material && proof ? (
          <button type="button" className="ed-control" onClick={() => read(material.id, proof)}>
            Open
          </button>
        ) : null}
        {projectMaterials.length > 0 ? (
          <MenuButton
            name="Proof"
            items={() =>
              projectMaterials.map((one) => ({
                kind: 'action',
                id: one.id,
                label: materialName(one),
                run: () => {
                  waitForProof(fact.id)
                  read(one.id)
                },
              }))
            }
          >
            {proof ? 'Change' : 'Choose…'}
          </MenuButton>
        ) : (
          <span className="w-value">None</span>
        )}
        {proof ? (
          <button type="button" className="ed-control" aria-label="Remove the proof" {...edits.press(() => edit(({ proof: _proof, ...rest }) => rest))}>
            Remove
          </button>
        ) : null}
      </span>
    </div>
  )
}

const focusOnce = (field: HTMLTextAreaElement | null) => field?.focus()
/** Who answered, and what somebody in the project may answer here. */
function Answers({ fact }: { fact: Fact }) {
  const studio = useStudio()
  const [asking, setAsking] = useState(false)
  const [note, setNote] = useState('')
  const page = pageOfFact(fact)
  const shared = studio.liveRole !== null
  const answered = fact.comments?.some(({ verdict }) => verdict)
  if ((!shared && !answered) || page.sections.length === 0) return null
  const mine = studio.liveMe !== null && alreadyApproved(page, { page: true }, studio.liveMe.id)
  const send = () => {
    if (note.trim() === '') return
    answerFact(studio, fact.id, 'change', note)
    setNote('')
    setAsking(false)
  }
  return (
    <section className="ed-insp-card fc-card" aria-label="Answers">
      <h3 className="w-card-title ed-insp-card-title">Answers</h3>
      <ul className="an-people">
        <AnsweredBy document={page} phone={false} words whole />
      </ul>
      {shared ? (
        <div className="an-acts">
          {asking ? (
            <>
              <textarea className="ed-input ed-insp-note-input" aria-label="Change" rows={3} ref={focusOnce} {...fieldDir(note)} value={note} onChange={(event) => setNote(event.target.value)} />
              <AnswerActs acts={[{ label: 'Cancel', run: () => setAsking(false) }, { label: 'Send', run: send, off: note.trim() === '', primary: true }]} />
            </>
          ) : (
            <AnswerActs
              acts={[
                { label: mine ? 'Approved' : 'Approve', run: () => answerFact(studio, fact.id, 'approved'), off: mine, primary: roleLimit(studio.liveRole, 'edit') !== null },
                { label: 'Request a change…', run: () => setAsking(true) },
              ]}
            />
          )}
        </div>
      ) : null}
    </section>
  )
}
