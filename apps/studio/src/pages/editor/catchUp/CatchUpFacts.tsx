/**
 * THE LINE CHOSEN IN CATCH UP, in the Inspector (ADR 0259 point 7): a question with whom it is for, by
 * when and what it holds up, each changed here; of any other line, its words and its page.
 *
 * Precedent: `reference/patterns/ask-and-catch-up.md`, in the Inspector's own rows.
 */
import { useId } from 'react'
import { resolveRangeComment } from '@katib/core'
import { autoDir, Words } from '@katib/ui'
import { withQuestion, type QuestionChange } from '@katib/core/catchUp'
import { factsOf } from '@katib/core/projectFacts'
import { useStudio } from '@/features/session/StudioProvider'
import { errorNotice } from '@/features/session/notice'
import { changePageOrFact } from '../facts/changePageOrFact'
import { Row } from '../typeViews/facts'
import { ByField, ForField, HoldsField } from './AskFields'
import { useCaught, useSelected } from './caught'
import { useGroups, useLineActs, type Entry } from './catchUpLines'
import { HeldFacts } from './HeldLines'
import { heldUp, momentWords, titleOf, whenWords } from './catchUpWords'
import { useDays } from './useDays'
import './catchUp.css'

const KIND = { question: 'Question', mention: 'Mention', change: 'Change asked for', suggestion: 'Suggestion', moved: 'Moved', until: 'Until a day' } as const

export function CatchUpFacts() {
  const selected = useSelected()
  const lines = useGroups().flatMap((group) => group.lines)
  const line = lines.find(({ key }) => key === selected) ?? lines[0]
  return line ? <Facts key={line.key} line={line} /> : <p className="w-empty">Nothing waits for you.</p>
}

function Facts({ line }: { line: Entry }) {
  const { go } = useLineActs()
  const { pages } = useCaught()
  const studio = useStudio()
  const { days } = useDays()
  const { mayChangeComment, showNotice } = studio
  const isFact = factsOf(studio.activeProject).some(({ id }) => id === line.pageId)
  const id = useId()
  const { of } = line
  const kind = 'kind' in of ? KIND[of.kind] : 'Changed'
  const moved = 'moved' in of ? of.moved : undefined
  const question = 'kind' in of && of.kind === 'question' ? of.comment : null
  const edits = question !== null && mayChangeComment(question)
  const write = async (run: Parameters<typeof changePageOrFact>[2]) => {
    if (!(await changePageOrFact(studio, line.pageId, run))) showNotice(errorNotice('Sorry, that could not be changed.'))
  }
  const change = (next: QuestionChange) => question && void write((doc) => withQuestion(doc, question.id, next))
  const holds = question && heldUp(question, pages)
  if ('kind' in of && of.kind === 'until')
    return (
      <section className="ed-insp-card" aria-label={kind}>
        <h3 className="w-card-title ed-insp-card-title">{kind}</h3>
        <p className="w-body-sm cu-words">{line.title}</p>
        <HeldFacts of={of} />
      </section>
    )
  return (
    <section className="ed-insp-card" aria-label={kind}>
      <h3 className="w-card-title ed-insp-card-title">{kind}</h3>
      <p className="w-body-sm cu-words" {...(line.typed ? autoDir(line.title) : {})}>
        {line.title}
      </p>
      {question && edits ? (
        <>
          <Row label="For" htmlFor={`${id}-for`}>
            <ForField id={`${id}-for`} value={question.for} onChange={(person) => change({ for: person })} />
          </Row>
          <Row label="By" htmlFor={`${id}-by`}>
            <ByField id={`${id}-by`} value={question.by} onChange={(by) => change({ by })} />
          </Row>
          <Row label="Holds up">
            <HoldsField question={question} pageId={line.pageId} onChange={(next) => change({ holds: next })} />
          </Row>
        </>
      ) : null}
      {question ? (
        <Row label="Asked">
          <span className="w-value ed-insp-val">{momentWords(question.createdAt).at}</span>
        </Row>
      ) : null}
      {question && !edits && holds ? <p className="w-meta">{holds}</p> : null}
      {moved
        ? (['from', 'to'] as const).map((end) => (
            <Row key={end} label={end === 'from' ? 'From' : 'To'}>
              <Words className="w-value ed-insp-val">{whenWords(moved[end], days)}</Words>
            </Row>
          ))
        : null}
      <Row label={isFact ? 'Fact' : 'Page'}>
        <Words className="w-value ed-insp-val">{titleOf(pages.get(line.pageId))}</Words>
      </Row>
      <div className="cu-acts">
        <button type="button" className="ed-control" onClick={() => go(line)}>
          Open
        </button>
        {question && edits ? (
          <button type="button" className="ed-control" onClick={() => void write((doc) => resolveRangeComment(doc, question.id, new Date().toISOString()))}>
            Resolve
          </button>
        ) : null}
      </div>
    </section>
  )
}
